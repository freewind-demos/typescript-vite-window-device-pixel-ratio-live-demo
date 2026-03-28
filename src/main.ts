import './style.css';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('#app missing');

app.innerHTML = `
  <header class="header">
    <h1>window.devicePixelRatio</h1>
    <p class="hint">大数字会每帧刷新；缩放页面（Ctrl/⌘ + / −）、换显示器或旋转设备时，注意 DPR 与 VisualViewport 是否变化。</p>
  </header>
  <section class="hero" aria-live="polite">
    <div class="dpr-label">当前 DPR</div>
    <div class="dpr-value" id="dpr">—</div>
  </section>
  <section class="grid">
    <div class="card">
      <h2>窗口与屏幕</h2>
      <pre class="mono" id="win-screen"></pre>
    </div>
    <div class="card">
      <h2>VisualViewport</h2>
      <pre class="mono" id="vv"></pre>
    </div>
    <div class="card card--wide">
      <h2>DPR 变化记录（最近 20 条）</h2>
      <ul class="log" id="log"></ul>
    </div>
  </section>
`;

const elDpr = document.querySelector<HTMLDivElement>('#dpr')!;
const elWin = document.querySelector<HTMLPreElement>('#win-screen')!;
const elVv = document.querySelector<HTMLPreElement>('#vv')!;
const elLog = document.querySelector<HTMLUListElement>('#log')!;

let lastDpr = Number.NaN;
const logEntries: string[] = [];

function pushLog(dpr: number): void {
  const t = new Date().toLocaleTimeString('zh-CN', { hour12: false });
  logEntries.unshift(`${t}  →  ${dpr}`);
  if (logEntries.length > 20) logEntries.pop();
  elLog.innerHTML = logEntries.map((line) => `<li>${line}</li>`).join('');
}

function formatWinScreen(): string {
  const w = window;
  return [
    `innerWidth × innerHeight: ${w.innerWidth} × ${w.innerHeight}`,
    `outerWidth × outerHeight: ${w.outerWidth} × ${w.outerHeight}`,
    `screen.width × screen.height: ${w.screen.width} × ${w.screen.height}`,
    `screen.avail* : ${w.screen.availWidth} × ${w.screen.availHeight}`,
    `DPR × innerWidth ≈ ${Math.round(w.devicePixelRatio * w.innerWidth)}（示意：逻辑宽度折算物理像素）`,
  ].join('\n');
}

function formatVv(): string {
  const vv = window.visualViewport;
  if (!vv) return '（当前环境无 visualViewport）';
  return [
    `scale: ${vv.scale}`,
    `width × height: ${vv.width.toFixed(2)} × ${vv.height.toFixed(2)}`,
    `offsetLeft / offsetTop: ${vv.offsetLeft.toFixed(2)} / ${vv.offsetTop.toFixed(2)}`,
    `pageLeft / pageTop: ${vv.pageLeft.toFixed(2)} / ${vv.pageTop.toFixed(2)}`,
  ].join('\n');
}

function tick(): void {
  const dpr = window.devicePixelRatio;
  elDpr.textContent = String(dpr);
  if (dpr !== lastDpr) {
    pushLog(dpr);
    lastDpr = dpr;
  }
  elWin.textContent = formatWinScreen();
  elVv.textContent = formatVv();
  requestAnimationFrame(tick);
}

requestAnimationFrame(tick);
