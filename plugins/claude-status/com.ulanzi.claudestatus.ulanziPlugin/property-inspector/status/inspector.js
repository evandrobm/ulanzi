// Configuração da tecla Status: qual app trazer para a frente e botão para conectar ao Claude Code.
let SETTINGS = { app: "auto" };
let form = null;

const $ = (id) => document.getElementById(id);
// Textos do <idioma>.json que a SDK já carregou para a tela (localizeUI).
const t = (k) => ($UD.localization && $UD.localization[k]) || k;

$UD.connect("com.evandrobm.ulanzi.claudestatus.status");

$UD.onConnected(() => {
  form = document.querySelector("#property-inspector");
  document.querySelector(".uspi-wrapper").classList.remove("hidden");
  Utils.setFormValue(SETTINGS, form);

  form.addEventListener("input", Utils.debounce(() => {
    SETTINGS = { ...SETTINGS, ...Utils.getFormValue(form) };
    $UD.sendParamFromPlugin(SETTINGS);
    $UD.setSettings(SETTINGS);
  }));

  $("conectar").addEventListener("click", () => {
    $("conectar").disabled = true;
    $("retorno").textContent = t("Checking");
    $("retorno").className = "retorno";
    $UD.sendToPlugin({ acao: "instalar" });
  });

  $("desconectar").addEventListener("click", () => {
    $("desconectar").disabled = true;
    $UD.sendToPlugin({ acao: "remover" });
  });

  $("usoConta").addEventListener("change", () => {
    $("retornoUso").className = "retorno";
    $("retornoUso").textContent = $("usoConta").checked ? t("Checking") : "";
    $UD.sendToPlugin({ acao: "uso-conta", ligado: $("usoConta").checked });
  });

  $UD.sendToPlugin({ acao: "verificar" });
});

const MSG_USO = { ok: "UsageOk", "sem-login": "UsageNoLogin", "login-expirado": "UsageExpired", "sem-rede": "UsageNoNetwork" };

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
  if (r.tipo !== "integracao") return;
  const ok = !!r.instalado;
  $("ponto").className = "ponto " + (ok ? "ok" : "falta");
  $("situacao").textContent = ok ? t("Connected") : t("NotConnected");
  $("conectar").textContent = ok ? t("Reconnect") : t("Connect");
  $("conectar").disabled = false;
  $("desconectar").disabled = false;
  $("desconectar").classList.toggle("hidden", !ok);
  if (typeof r.uso_pela_conta === "boolean") $("usoConta").checked = r.uso_pela_conta;
  if (r.uso_resultado) {
    $("retornoUso").className = "retorno" + (r.uso_resultado === "ok" ? "" : " erro");
    $("retornoUso").textContent = t(MSG_USO[r.uso_resultado] || "UsageFailed") + (MSG_USO[r.uso_resultado] ? "" : ` (${r.uso_resultado})`);
  }
  if (r.mensagem === "ok") {
    $("retorno").className = "retorno";
    $("retorno").textContent = t("Done");
  } else if (r.mensagem === "removido") {
    $("retorno").className = "retorno";
    $("retorno").textContent = t("Removed");
  } else if (r.mensagem === "erro") {
    $("retorno").className = "retorno erro";
    $("retorno").textContent = `${t("Failed")} ${r.erro || ""}`;
  } else {
    $("retorno").textContent = "";
  }
});
