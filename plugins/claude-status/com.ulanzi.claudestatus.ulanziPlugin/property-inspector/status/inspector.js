// Configuração da tecla Status: qual app trazer para a frente e botão para conectar ao Claude Code.
let SETTINGS = { app: "auto" };
let form = null;

const $ = (id) => document.getElementById(id);
const t = (k) => ($UD.t ? $UD.t(k) : k);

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
  if (r.tipo !== "integracao") return;
  const ok = !!r.instalado;
  $("ponto").className = "ponto " + (ok ? "ok" : "falta");
  $("situacao").textContent = ok ? t("Connected") : t("NotConnected");
  $("conectar").textContent = ok ? t("Reconnect") : t("Connect");
  $("conectar").disabled = false;
  $("desconectar").disabled = false;
  $("desconectar").classList.toggle("hidden", !ok);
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
