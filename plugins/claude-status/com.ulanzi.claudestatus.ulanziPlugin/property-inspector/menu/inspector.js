// Configuração da tecla "Opção de menu": qual menu do Claude e o que fazer nele.
// Número = escolher a opção pelo número; abrir = só abrir o menu; subir/descer/escolher = setas e Enter.
let SETTINGS = { menu: "modelo", opcao: 1, navegar: "" };
let form = null;

$UD.connect("com.evandrobm.ulanzi.claudestatus.menu");

const paraForm = (s) => ({ menu: s.menu || "modelo", acao: s.navegar || (Number(s.opcao) === 0 ? "abrir" : String(s.opcao || 1)) });
function deForm(v) {
  if (/^\d$/.test(v.acao)) return { menu: v.menu, opcao: Number(v.acao), navegar: "" };
  if (v.acao === "abrir") return { menu: v.menu, opcao: 0, navegar: "" };
  return { menu: v.menu, opcao: 0, navegar: v.acao };
}

function carregar(param) {
  if (param && typeof param === "object") SETTINGS = { ...SETTINGS, ...param };
  if (form) Utils.setFormValue(paraForm(SETTINGS), form);
}

$UD.onConnected(() => {
  form = document.querySelector("#property-inspector");
  document.querySelector(".uspi-wrapper").classList.remove("hidden");
  Utils.setFormValue(paraForm(SETTINGS), form);
  form.addEventListener("input", Utils.debounce(() => {
    SETTINGS = { ...SETTINGS, ...deForm(Utils.getFormValue(form)) };
    $UD.sendParamFromPlugin(SETTINGS);
    $UD.setSettings(SETTINGS);
  }));
});

$UD.onAdd((jsn) => carregar(jsn.param));
$UD.onParamFromApp((jsn) => carregar(jsn.param));
$UD.onDidReceiveSettings((jsn) => carregar(jsn.settings || jsn.param));
