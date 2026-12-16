import { getImage } from 'astro:assets';
import type { Categoria, Producto } from './contenido';

/* Datos mínimos que necesita el navegador para el carrito y la ficha del producto. */
export async function productosParaCliente(lista: Producto[], categorias: Categoria[]) {
  const emoji = Object.fromEntries(categorias.map((c) => [c.id, c.emoji]));
  const out: Record<string, unknown> = {};
  for (const p of lista) {
    let img = '';
    if (p.imagen) img = (await getImage({ src: p.imagen, width: Math.min(560, p.imagen.width), format: 'webp' })).src;
    out[p.id] = {
      n: p.nombre, e: emoji[p.categoria] ?? '🐾', i: img, d: p.descripcion, t: p.detalle,
      a: p.agotado ? 1 : 0, o: p.presentaciones.map((x) => [x.medida, x.precio]),
    };
  }
  return out;
}
