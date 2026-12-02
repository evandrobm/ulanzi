// Cliente SDCP (Smart Device Control Protocol V3), usado pela Elegoo Centauri Carbon e pelas Saturn/Mars novas.
//   Descoberta: broadcast UDP "M99999" na porta 3000; a impressora responde com nome, IP e MainboardID.
//   Conexão:    ws://<ip>:3030/websocket. "ping" -> "pong" a cada 10 s.
//   Status:     pedido Cmd 0 (e Cmd 512 para a impressora mandar sozinha); chega em sdcp/status/<MainboardID>.
// Nada aqui manda comando que mexa na impressora: só leitura.
import dgram from "node:dgram";
import { EventEmitter } from "node:events";
import WebSocket from "ws";

export const PORTA_UDP = 3000;
export const PORTA_WS = 3030;

/** Procura impressoras SDCP na rede. Devolve [{ ip, nome, modelo, id, firmware }]. */
export function descobrir({ tempo = 2500, destinos = ["255.255.255.255"], porta = PORTA_UDP } = {}) {
  return new Promise((ok) => {
    const achadas = new Map();
    let sock;
    try {
      sock = dgram.createSocket({ type: "udp4", reuseAddr: true });
    } catch { return ok([]); }
    const fim = () => { try { sock.close(); } catch {} ok([...achadas.values()]); };
    sock.on("error", fim);
    sock.on("message", (buf, rinfo) => {
      try {
        const j = JSON.parse(buf.toString("utf8"));
        const d = j.Data || j.data || {};
        const ip = d.MainboardIP || rinfo.address;
        achadas.set(ip, {
          ip, nome: d.Name || d.MachineName || "Impressora", modelo: d.MachineName || "", marca: d.BrandName || "",
          id: d.MainboardID || "", firmware: d.FirmwareVersion || "", protocolo: d.ProtocolVersion || "",
        });
      } catch {}
    });
    sock.bind(0, () => {
      try { sock.setBroadcast(true); } catch {}
      for (const dst of destinos) sock.send(Buffer.from("M99999"), porta, dst, () => {});
      setTimeout(fim, tempo);
    });
  });
}

const rid = () => [...Array(16)].map(() => Math.floor(Math.random() * 16).toString(16)).join("");

/**
 * Conexão viva com uma impressora. Eventos:
 *   "status"  (status normalizado)  sempre que chega um status novo
 *   "estado"  ("conectando" | "conectada" | "offline")
 *   "bruto"   (mensagem JSON como veio) para o diagnóstico
 */
export class Impressora extends EventEmitter {
  constructor(ip, { id = "", porta = PORTA_WS, intervalo = 5000 } = {}) {
    super();
    this.ip = ip;
    this.porta = porta;
    this.intervalo = intervalo;
    this.id = id; // MainboardID: vem da descoberta (UDP) ou da primeira mensagem da impressora
    this.ws = null;
    this.vivo = false;
    this.parado = false;
    this.tentativas = 0;
    this.timers = [];
    this.ultimoStatus = null;
    this.atributos = {};
  }

  iniciar() {
    this.parado = false;
    this._abrir();
    return this;
  }

  parar() {
    this.parado = true;
    this._limpar();
    try { this.ws?.terminate(); } catch {}
    this.ws = null;
  }

  _limpar() {
    for (const t of this.timers) clearInterval(t), clearTimeout(t);
    this.timers = [];
  }

  _abrir() {
    if (this.parado) return;
    this.emit("estado", "conectando");
    const url = `ws://${this.ip}:${this.porta}/websocket`;
    let ws;
    try { ws = new WebSocket(url, { handshakeTimeout: 5000 }); } catch { return this._reabrir(); }
    this.ws = ws;
    let ultimaResposta = Date.now();
    ws.on("open", () => {
      this.tentativas = 0;
      this.vivo = true;
      this.emit("estado", "conectada");
      this.pedir(1);                                  // atributos: nome, MainboardID, firmware
      this.pedir(0);                                  // status agora
      this.pedir(512, { TimePeriod: this.intervalo }); // e de tempos em tempos, sozinha
      this.timers.push(setInterval(() => { try { ws.send("ping"); } catch {} }, 10000));
      this.timers.push(setInterval(() => {
        this.pedir(0);
        if (Date.now() - ultimaResposta > 35000) { try { ws.terminate(); } catch {} } // calada: reconecta
      }, this.intervalo));
    });
    ws.on("message", (dados) => {
      ultimaResposta = Date.now();
      const txt = dados.toString("utf8");
      if (txt === "pong") return;
      let j;
      try { j = JSON.parse(txt); } catch { return; }
      this._receber(j);
    });
    const caiu = () => {
      if (this.ws !== ws) return;
      this.vivo = false;
      this._limpar();
      this.emit("estado", "offline");
      this._reabrir();
    };
    ws.on("close", caiu);
    ws.on("error", caiu);
  }

  _reabrir() {
    if (this.parado) return;
    const espera = Math.min(30000, 2000 * 2 ** Math.min(this.tentativas++, 4));
    this.timers.push(setTimeout(() => this._abrir(), espera));
  }

  pedir(cmd, dados = {}) {
    const ws = this.ws;
    if (!ws || ws.readyState !== 1) return;
    const msg = {
      Id: "", Topic: `sdcp/request/${this.id}`,
      Data: { Cmd: cmd, Data: dados, RequestID: rid(), MainboardID: this.id, TimeStamp: Math.floor(Date.now() / 1000), From: 0 },
    };
    try { ws.send(JSON.stringify(msg)); } catch {}
  }

  _receber(j) {
    this.emit("bruto", j);
    const id = j.MainboardID || j.Data?.MainboardID;
    if (id && !this.id) this.id = id;
    const topico = String(j.Topic || "");
    if (j.Attributes || topico.includes("/attributes/")) {
      this.atributos = { ...this.atributos, ...(j.Attributes || j.Data?.Attributes || {}) };
      if (this.atributos.MainboardID && !this.id) this.id = this.atributos.MainboardID;
    }
    const st = j.Status || j.Data?.Status;
    if (st && typeof st === "object") {
      this.ultimoStatus = normalizar(st, this.atributos);
      this.emit("status", this.ultimoStatus);
    }
  }
}

// PrintInfo.Status (SDCP V3, com os códigos que as impressoras FDM da Elegoo usam).
const SUB = {
  0: "livre", 1: "preparando", 2: "preparando", 3: "imprimindo", 4: "imprimindo", 5: "pausando", 6: "pausada",
  7: "parando", 8: "parada", 9: "concluida", 10: "preparando", 12: "retomando", 13: "imprimindo", 15: "retomando",
  16: "aquecendo", 18: "preparando", 19: "preparando", 20: "nivelando", 21: "preparando",
};

const num = (v) => (typeof v === "number" && isFinite(v) ? v : typeof v === "string" && v.trim() !== "" && isFinite(+v) ? +v : null);

/** Duração em segundos a partir dos "Ticks". A Centauri Carbon manda segundos; as de resina, milissegundos. */
function segundos(ticks, total) {
  if (ticks == null) return null;
  return (total ?? ticks) > 7 * 24 * 3600 ? Math.round(ticks / 1000) : ticks;
}

/** Converte o status do SDCP no que a tecla mostra. Tolerante a campos que faltam. */
export function normalizar(st, atributos = {}) {
  const pi = st.PrintInfo || {};
  const atual = Array.isArray(st.CurrentStatus) ? st.CurrentStatus : st.CurrentStatus != null ? [st.CurrentStatus] : [];
  const sub = num(pi.Status);
  let fase = sub != null && SUB[sub] ? SUB[sub] : null;
  const imprimindoGeral = atual.includes(1);
  if (!fase) fase = imprimindoGeral ? "imprimindo" : "livre";
  // Status 0 com a máquina marcando impressão em andamento: confia no geral.
  if (fase === "livre" && imprimindoGeral) fase = "imprimindo";
  const erro = num(pi.ErrorNumber);
  if (erro && erro !== 0 && !["concluida", "livre"].includes(fase)) fase = "erro";

  const camada = num(pi.CurrentLayer), camadas = num(pi.TotalLayer);
  const total = num(pi.TotalTicks), feito = num(pi.CurrentTicks);
  let pct = num(pi.Progress);
  if (pct == null && camada != null && camadas) pct = Math.round((100 * camada) / camadas);
  if (pct == null && feito != null && total) pct = Math.round((100 * feito) / total);
  if (pct != null) pct = Math.max(0, Math.min(100, Math.round(pct)));
  const restante = total != null && feito != null && total >= feito ? segundos(total - feito, total) : null;

  const bico = num(st.TempOfNozzle), bicoAlvo = num(st.TempTargetNozzle);
  const mesa = num(st.TempOfHotbed), mesaAlvo = num(st.TempTargetHotbed);
  const camara = num(st.TempOfBox);
  // Começo da impressão: ainda na camada 0 e bico ou mesa longe do alvo = aquecendo.
  if (["imprimindo", "preparando"].includes(fase) && !camada &&
      ((bicoAlvo && bico != null && bico < bicoAlvo - 5) || (mesaAlvo && mesa != null && mesa < mesaAlvo - 3))) fase = "aquecendo";

  return {
    fase, pct, camada, camadas, restante,
    arquivo: pi.Filename || "",
    bico, bicoAlvo, mesa, mesaAlvo, camara,
    luz: st.LightStatus ? !!(st.LightStatus.SecondLight ?? st.LightStatus.LightStatus) : null,
    nome: atributos.Name || atributos.MachineName || "",
  };
}
