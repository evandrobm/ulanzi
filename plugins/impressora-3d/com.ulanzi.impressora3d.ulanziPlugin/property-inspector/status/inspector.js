// Configuração da tecla Impressora: endereço (opcional) e situação da conexão.
let SETTINGS = { ip: "" };
let form = null;
const $ = (id) => document.getElementById(id);
const t = (k) => ($UD.localization && $UD.localization[k]) || k;

$UD.connect("com.evandrobm.ulanzi.impressora3d.status");

$UD.onConnected(() => {
  form = document.querySelector("#property-inspector");
  document.querySelector(".uspi-wrapper").classList.remove("hidden");
  Utils.setFormValue(SETTINGS, form);
  form.addEventListener("input", Utils.debounce(() => {
    SETTINGS = { ...SETTINGS, ...Utils.getFormValue(form) };
    $UD.sendParamFromPlugin(SETTINGS);
    $UD.setSettings(SETTINGS);
  }, 800));
  $("procurar").addEventListener("click", () => {
    $("procurar").disabled = true;
    $("situacao").textContent = t("Searching");
    $("ponto").className = "ponto";
    $UD.sendToPlugin({ acao: "procurar" });
  });
  $UD.sendToPlugin({ acao: "verificar" });
});

function carregar(param) {
  if (!param || typeof param !== "object") return;
  SETTINGS = { ...SETTINGS, ...param };
  if (form) Utils.setFormValue(SETTINGS, form);
}
$UD.onAdd((jsn) => carregar(jsn.param));
$UD.onParamFromApp((jsn) => carregar(jsn.param));
$UD.onDidReceiveSettings((jsn) => carregar(jsn.settings || jsn.param));

$UD.onSendToPropertyInspector((jsn) => {
  const r = jsn.payload || jsn.param || {};
  if (r.tipo !== "impressora") return;
  $("procurar").disabled = false;
  const ok = r.conexao === "conectada";
  $("ponto").className = "ponto " + (ok ? "ok" : r.conexao === "offline" ? "falta" : "");
  const alvo = r.alvo ? ` ${r.alvo.nome || ""} ${r.alvo.ip}`.trimEnd() : "";
  $("situacao").textContent = (ok ? t("Connected") : r.conexao === "offline" ? t("Offline") : t("Searching")) + (alvo ? ` ·${alvo}` : "");
  const u = r.ultima;
  if (u) {
    const rede = (u.achadas || []).map((a) => `${a.nome || a.modelo || "?"} ${a.ip}`).join(", ") || t("None");
    const orca = (u.doOrca || []).map((e) => e.ip).join(", ") || t("None");
    $("detalhes").textContent = `${t("Found")}: ${rede}. ${t("FromOrca")}: ${orca}.`;
  }
  if (r.pasta) $("pasta").textContent = `${t("Diagnostics")} ${r.pasta}`;
});
