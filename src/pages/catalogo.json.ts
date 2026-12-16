import { contenido } from '../lib/contenido';

/* Catálogo liviano que el carrito revisa para actualizar precios y “agotado”. */
export async function GET() {
  const { productos } = await contenido();
  const data = Object.fromEntries(
    productos.map((p) => [p.id, { n: p.nombre, a: p.agotado ? 1 : 0, o: p.presentaciones.map((x) => [x.medida, x.precio]) }]),
  );
  return new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
