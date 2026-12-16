/* Carrito, ficha de producto y envío del pedido por WhatsApp (sin librerías). */
type Op = [string, number];
interface Prod { n: string; e: string; i: string; d: string; t: string; a: number; o: Op[] }
interface Item { id: string; n: string; l: string; p: number; q: number }

const $ = (id: string) => document.getElementById(id) as HTMLElement;
const json = <T,>(id: string, vacio: T): T => {
  try { return JSON.parse(document.getElementById(id)?.textContent || '') as T; } catch { return vacio; }
};
const cfg = json<{ whatsapp: string; mensaje: string; nota: string }>('hh-config', { whatsapp: '', mensaje: '', nota: '' });
const prods = json<Record<string, Prod>>('hh-productos', {});
const KEY = 'hh_cart_v2';
let cart: Item[] = [];
try { cart = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { /* sin almacenamiento */ }

const money = (n: number) => 'S/ ' + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, '');
const esc = (t: unknown) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch { /* nada */ } };
const total = () => cart.reduce((a, c) => a + c.p * c.q, 0);
const count = () => cart.reduce((a, c) => a + c.q, 0);
const label = (p: Prod, l: string) => l || (p.o.length > 1 ? 'Estándar' : '');

function toast(t: string) {
  const el = $('toast'); el.textContent = t; el.classList.add('on');
  setTimeout(() => el.classList.remove('on'), 4200);
}

/* ---------- capas ---------- */
const capas = () => ['ps', 'dr'].some((i) => $(i).classList.contains('on'));
function cerrar() {
  $('ps').classList.remove('on'); $('dr').classList.remove('on'); $('ov').classList.remove('on');
  document.body.classList.remove('lock');
}
function abrir(id: 'ps' | 'dr') {
  $('ps').classList.remove('on'); $('dr').classList.remove('on');
  $(id).classList.add('on'); $('ov').classList.add('on'); document.body.classList.add('lock');
}

/* ---------- ficha de producto ---------- */
let curId = '', curO = 0, curQ = 1;
function ficha() {
  const p = prods[curId]; if (!p) return;
  const o = p.o[curO] || ['', 0];
  const pills = !p.a && p.o.length > 1
    ? `<div class="pills">${p.o.map((e, j) => `<button type="button" class="pill${j === curO ? ' on' : ''}" data-o="${j}">${esc(label(p, e[0]))}<b>${money(e[1])}</b></button>`).join('')}</div>`
    : '';
  $('ps').innerHTML =
    `<div class="ph pph">${p.i ? `<img src="${esc(p.i)}" alt="${esc(p.n)}" decoding="async">` : `<span class="emo">${p.e}</span>`}` +
    `<button class="x pcl" type="button" data-close aria-label="Cerrar">✕</button></div>` +
    `<div class="pb"><h2>${esc(p.n)}</h2>${p.d ? `<p class="dsc">${esc(p.d)}</p>` : ''}${p.t ? `<p>${esc(p.t)}</p>` : ''}${pills}` +
    (p.a
      ? `<div class="prow"><button class="add big" type="button" disabled>Agotado por ahora</button></div>`
      : `<div class="prow"><div class="q"><button type="button" data-pq="-1" aria-label="Menos">−</button><span>${curQ}</span><button type="button" data-pq="1" aria-label="Más">+</button></div>` +
        `<button class="add big" type="button" data-padd>Agregar · ${money(o[1] * curQ)}</button></div>`) +
    `</div>`;
}
function abrirFicha(id: string) { if (!prods[id]) return; curId = id; curO = 0; curQ = 1; ficha(); abrir('ps'); }

/* ---------- carrito ---------- */
function agregar(id: string, op: number, q: number, origen?: HTMLElement) {
  const p = prods[id]; if (!p || p.a) return;
  const [l, pr] = p.o[op] || ['', 0];
  const f = cart.find((c) => c.id === id && c.l === l);
  if (f) { f.q += q; f.p = pr; } else cart.push({ id, n: p.n, l, p: pr, q });
  save(); pintar(); efecto(origen); document.dispatchEvent(new CustomEvent('hh:agregado'));
}
function efecto(t?: HTMLElement) {
  const b = $('bar'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
  if (!t || reduce) return;
  const r = t.getBoundingClientRect(), f = document.createElement('span');
  f.className = 'fly'; f.textContent = '🐹'; f.style.left = r.left + r.width / 2 - 14 + 'px'; f.style.top = r.top + 'px';
  document.body.appendChild(f);
  const br = b.getBoundingClientRect(), dx = br.left + 30 - (r.left + r.width / 2), dy = br.top - r.top;
  if (!f.animate) return f.remove();
  f.animate(
    [{ transform: 'translate(0,0) scale(1)' }, { transform: `translate(${dx * 0.4}px,-70px) scale(1.5)`, offset: 0.35 }, { transform: `translate(${dx}px,${dy}px) scale(.3)`, opacity: 0.3 }],
    { duration: 700, easing: 'cubic-bezier(.45,0,.3,1)' },
  ).onfinish = () => f.remove();
}
function pintar() {
  const n = count();
  const mapa: Record<string, number> = {};
  cart.forEach((c) => { mapa[c.id] = (mapa[c.id] || 0) + c.q; });
  document.querySelectorAll<HTMLElement>('.card[data-id]').forEach((c) => {
    const b = c.querySelector<HTMLElement>('.badge'); if (!b) return;
    const k = mapa[c.dataset.id!] || 0, antes = b.textContent;
    b.hidden = !k; b.textContent = k ? `×${k} en tu pedido` : ''; c.classList.toggle('in', !!k);
    if (k && antes !== b.textContent) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
  });
  $('bc').textContent = `🛒 ${n} ${n === 1 ? 'producto' : 'productos'} · ${money(total())}`;
  $('bar').classList.toggle('show', n > 0); document.body.classList.toggle('hc', n > 0);
  $('tt').textContent = money(total()); ($('sd') as HTMLButtonElement).disabled = !n;
  $('items').innerHTML = cart.length
    ? cart.map((c, i) =>
        `<div class="it"><div class="t">${esc(c.n)}<small>${c.l ? esc(c.l) + ' · ' : ''}${money(c.p)}</small></div>` +
        `<div class="q"><button type="button" data-m="${i}" aria-label="Menos">−</button><span>${c.q}</span><button type="button" data-a="${i}" aria-label="Más">+</button></div>` +
        `<div class="sum">${money(c.p * c.q)}</div></div>`).join('')
    : `<div class="empty">Aún no agregaste nada.<br>Elige productos del catálogo 🐹</div>`;
  if (!n && $('dr').classList.contains('on')) cerrar();
}

/* Revisa precios y “agotado” con el catálogo publicado, sin borrar el carrito */
async function sincronizar() {
  if (!cart.length) return;
  try {
    const r = await fetch('/catalogo.json', { cache: 'no-store' }); if (!r.ok) return;
    const cat = (await r.json()) as Record<string, { n: string; a: number; o: Op[] }>;
    const antes = cart.length, nuevo: Item[] = [];
    for (const c of cart) {
      const p = cat[c.id]; if (!p || p.a) continue;
      const o = p.o.find((x) => x[0] === c.l) || (p.o.length === 1 ? p.o[0] : undefined); if (!o) continue;
      nuevo.push({ ...c, n: p.n, l: o[0], p: o[1] });
    }
    cart = nuevo; save(); pintar();
    if (nuevo.length < antes) toast('Quitamos de tu pedido productos que ya no están disponibles.');
  } catch { /* sin conexión: se queda como está */ }
}

/* ---------- eventos ---------- */
document.addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  const b = t.closest<HTMLElement>('button'); if (!b) return;
  if (b.dataset.open) return abrirFicha(b.dataset.open);
  if (b.dataset.add) {
    const id = b.dataset.add, p = prods[id]; if (!p) return;
    if (p.o.length > 1) return abrirFicha(id);
    agregar(id, 0, 1, b); b.classList.add('ok'); b.textContent = '✓';
    setTimeout(() => { b.classList.remove('ok'); b.textContent = '+'; }, 900); return;
  }
  if (b.dataset.o) { curO = +b.dataset.o; return ficha(); }
  if (b.dataset.pq) { curQ = Math.max(1, curQ + +b.dataset.pq); return ficha(); }
  if (b.hasAttribute('data-padd')) { agregar(curId, curO, curQ, b); return cerrar(); }
  if (b.hasAttribute('data-close') || b.id === 'cl') return cerrar();
  if (b.id === 'bar') return abrir('dr');
  if (b.dataset.a !== undefined) { cart[+b.dataset.a].q++; save(); return pintar(); }
  if (b.dataset.m !== undefined) { const c = cart[+b.dataset.m]; if (--c.q < 1) cart.splice(+b.dataset.m, 1); save(); return pintar(); }
});
$('ov').addEventListener('click', cerrar);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && capas()) cerrar(); });
$('sd').addEventListener('click', () => {
  if (!cart.length) return;
  const v = (id: string) => ($(id) as HTMLInputElement).value.trim();
  let m = `${cfg.mensaje}\n\n` + cart.map((c) => `• ${c.q} x ${c.n}${c.l ? ` (${c.l})` : ''} – ${money(c.p * c.q)}`).join('\n') + `\n\nTotal productos: ${money(total())} (sin envío)`;
  if (v('nm')) m += `\nNombre: ${v('nm')}`;
  if (v('en')) m += `\nEntrega: ${v('en')}`;
  if (v('nt')) m += `\nNotas: ${v('nt')}`;
  const u = `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(m)}`;
  if (!window.open(u, '_blank')) location.href = u;
});

pintar();
sincronizar();
