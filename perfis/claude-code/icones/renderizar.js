// Exporta os SVGs de svg/ para PNG (teclas 196x196, tela larga 458x196) e monta prévias por página.
// Uso: node renderizar.js   (precisa do pacote playwright com Chromium)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const AQUI = __dirname;
const SVG = path.join(AQUI, 'svg');
const PNG = path.join(AQUI, 'png');
const PREVIA = path.join(AQUI, 'previas');
const FONTES = path.resolve(AQUI, '../../../icones/fontes');

const fonteCss = ['Medium:500', 'Bold:700'].map(p => {
  const [n, w] = p.split(':');
  const b64 = fs.readFileSync(path.join(FONTES, `JetBrainsMono-${n}.ttf`)).toString('base64');
  return `@font-face{font-family:"JetBrains Mono";font-weight:${w};src:url(data:font/ttf;base64,${b64})}`;
}).join('');

const svg = n => fs.readFileSync(path.join(SVG, `${n}.svg`), 'utf8');

const PAGINAS = {
  'desktop': ['falar', 'enviar', 'parar', 'status-trabalhando', 'nova-sessao', 'modo-chat', 'modo-cowork', 'modo-code', 'modo', 'modelo', 'print', 'cmd-context', 'cmd-usage', 'tela-larga-desktop'],
  'cli': ['falar', 'enviar', 'parar', 'status-esperando', 'rewind', 'sim', 'sim-sempre', 'nao', 'modo', 'modelo', 'colar', 'cmd-context', 'cmd-usage', 'tela-larga-cli'],
  'status-e-perfis': ['status-trabalhando', 'status-esperando', 'status-pronto', 'status-compactando', 'status-erro', 'status-ocioso', 'perfil-desktop', 'perfil-cli', 'falar-enviar', 'quick-entry', 'colar', 'chat-lateral', 'cmd-clear'],
};

(async () => {
  fs.mkdirSync(PNG, { recursive: true });
  fs.mkdirSync(PREVIA, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ deviceScaleFactor: 1 });

  // 1) PNG individuais
  for (const f of fs.readdirSync(SVG).filter(f => f.endsWith('.svg'))) {
    const nome = f.replace('.svg', '');
    const largo = nome.startsWith('tela-larga');
    const [w, h] = largo ? [458, 196] : [196, 196];
    await page.setViewportSize({ width: w, height: h });
    await page.setContent(`<style>${fonteCss}html,body{margin:0;background:transparent}svg{display:block;width:${w}px;height:${h}px}</style>${svg(nome)}`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(PNG, `${nome}.png`), omitBackground: true });
  }

  // 2) Prévias no formato do D200H (3 x 5, tela larga no fim da última linha)
  const p2 = await browser.newPage({ deviceScaleFactor: 2 });
  for (const [nome, itens] of Object.entries(PAGINAS)) {
    const celulas = itens.map(n => n.startsWith('tela-larga')
      ? `<div class="larga">${svg(n)}</div>`
      : `<div class="k">${svg(n)}</div>`).join('');
    const html = `<style>${fonteCss}body{margin:0;background:#2b2a27;font-family:"JetBrains Mono"}
      .deck{display:grid;grid-template-columns:repeat(5,96px);gap:14px;padding:26px;width:max-content;background:#3a3936;border-radius:22px;margin:16px}
      .k svg{width:96px;height:96px;display:block}.larga{grid-column:span 2;position:relative}
      .larga svg{width:206px;height:96px;display:block;border-radius:14px}
      .hora{position:absolute;right:14px;top:30px;font:600 30px Inter,sans-serif;color:#F0EEE6}
      h1{color:#F0EEE6;font-size:15px;margin:16px 16px 0;font-weight:500}</style>
      <div id="c" style="width:max-content"><h1>${nome}</h1><div class="deck">${celulas}</div></div>`;
    await p2.setContent(html);
    await p2.evaluate(() => document.fonts.ready);
    await (await p2.$('#c')).screenshot({ path: path.join(PREVIA, `${nome}.png`) });
  }
  await browser.close();
  console.log('ok');
})();
