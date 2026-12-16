/* Patroclo, el hámster virtual. Las frases se editan en el panel (Ajustes > Patroclo). */
interface Datos { activo: boolean; pagina: string[]; hola: string[]; curiosidades: string[]; secretos: string[]; alAgregar: string[] }
const el = document.getElementById('hh-patroclo');
const P = document.getElementById('pet'), B = document.getElementById('pb');
if (el && P && B) {
  const D = JSON.parse(el.textContent || '{}') as Datos;
  const ultimo: Record<string, number> = {};
  let tm: number, tc = 0, tt: number;
  const elegir = (k: string, a: string[]) => {
    if (!a?.length) return '';
    let i = 0;
    if (a.length > 1) do { i = Math.floor(Math.random() * a.length); } while (i === ultimo[k]);
    ultimo[k] = i; return a[i];
  };
  const decir = (k: string, a: string[], ms = 8000, secreto = false) => {
    const t = elegir(k, a); if (!t) return;
    clearTimeout(tm); B.classList.remove('on');
    setTimeout(() => {
      B.textContent = (secreto ? '🤫 ' : '') + t; B.classList.toggle('sec', secreto); B.classList.add('on');
      tm = window.setTimeout(() => B.classList.remove('on'), ms);
    }, 160);
    P.classList.remove('hop', 'spin', 'dance'); void P.offsetWidth; P.classList.add(secreto ? 'spin' : 'hop');
  };
  const svg = P.querySelector('svg')!;
  svg.addEventListener('animationend', (e) => { if (e.target === svg) P.classList.remove('hop', 'spin', 'dance'); });
  setInterval(() => {
    if (document.hidden || B.classList.contains('on') || /hop|spin|dance/.test(P.className)) return;
    P.classList.add(Math.random() < 0.5 ? 'spin' : 'dance');
  }, 12000);
  const tocar = () => {
    clearTimeout(tt); tc++; tt = window.setTimeout(() => { tc = 0; }, 1400);
    if (tc >= 3) { tc = 0; return decir('s', D.secretos, 9000, true); }
    const r = Math.random();
    if (r < 0.12) return decir('s', D.secretos, 9000, true);
    if (r < 0.5) return decir('c', D.curiosidades, 10000);
    decir('p', D.pagina);
  };
  P.addEventListener('click', tocar);
  P.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tocar(); } });
  document.addEventListener('hh:agregado', () => setTimeout(() => decir('y', D.alAgregar, 5000), 450));
  setTimeout(() => decir('p', D.pagina, 7000), 900);
}
