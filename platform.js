/* Zet dit in elke app: <script src="../platform.js" defer></script>
   Het doet twee dingen: de offline-opslag aanzetten, en een klein huisje tonen waarmee je terug gaat naar het startscherm. */
(() => {
  const hier = document.currentScript ? document.currentScript.src : location.href;
  const basis = new URL('.', hier);
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register(new URL('sw.js', basis)).catch(() => {});
  }
  if (new URL('.', location.href).href === basis.href) return; // het startscherm zelf heeft geen huisje nodig

  const a = document.createElement('a');
  a.href = new URL('index.html', basis);
  a.setAttribute('aria-label', 'Terug naar Eagle Games');
  a.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5M6 10v9h4.5v-5h3v5H18v-9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  a.style.cssText = 'position:fixed;top:0;left:50%;transform:translateX(-50%);z-index:2147483000;display:flex;align-items:center;justify-content:center;' +
    'width:64px;height:34px;border-radius:0 0 16px 16px;background:#19203f;color:#fff;opacity:.82;box-shadow:0 2px 8px rgba(0,0,0,.25);' +
    '-webkit-tap-highlight-color:transparent;touch-action:manipulation';
  const zet = () => document.body.appendChild(a);
  document.body ? zet() : addEventListener('DOMContentLoaded', zet);
})();
