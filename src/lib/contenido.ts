import { createReader } from '@keystatic/core/reader';
import type { ImageMetadata } from 'astro';
import keystaticConfig from '../../keystatic.config';

const reader = createReader(process.cwd(), keystaticConfig);

/* ---------- imágenes: todo lo que sube el cliente cae en src/assets/img ---------- */
const archivos = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/img/**/*.{webp,jpg,jpeg,png,avif,gif}',
  { eager: true },
);
export const foto = (ruta?: string | null): ImageMetadata | undefined =>
  ruta ? archivos[ruta]?.default : undefined;

/* ---------- tipos ---------- */
export interface Presentacion { medida: string; precio: number }
export interface Producto {
  id: string; nombre: string; categoria: string; orden: number;
  imagen?: ImageMetadata; descripcion: string; presentaciones: Presentacion[];
  detalle: string; agotado: boolean; destacado: boolean;
}
export interface Categoria {
  id: string; nombre: string; orden: number; emoji: string; url: string; ruta: string;
  subtitulo: string; imagen?: ImageMetadata; seoTitulo: string; seoDescripcion: string;
  intro: string[]; preguntas: { pregunta: string; respuesta: string }[]; frasesPatroclo: string[];
  productos: Producto[];
}

export const dinero = (n: number) =>
  'S/ ' + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, '');
export const precioDesde = (p: Producto) => {
  const v = p.presentaciones.map((x) => x.precio);
  return { min: v.length ? Math.min(...v) : 0, varias: v.length > 1 };
};
export const textoWhats = (num: string, msg: string) => `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;

/* ---------- carga (una sola vez por build) ---------- */
let cache: ReturnType<typeof cargar> | undefined;
async function cargar() {
  const [ajustes, inicio, contacto, patroclo, cats, prods] = await Promise.all([
    reader.singletons.ajustes.readOrThrow(),
    reader.singletons.inicio.readOrThrow(),
    reader.singletons.contacto.readOrThrow(),
    reader.singletons.patroclo.readOrThrow(),
    reader.collections.categorias.all(),
    reader.collections.productos.all(),
  ]);

  const productos: Producto[] = prods
    .map(({ slug, entry }) => ({
      id: slug,
      nombre: entry.nombre,
      categoria: entry.categoria ?? '',
      orden: entry.orden,
      imagen: foto(entry.imagen),
      descripcion: entry.descripcion ?? '',
      presentaciones: entry.presentaciones.map((p) => ({ medida: p.medida ?? '', precio: p.precio ?? 0 })),
      detalle: entry.detalle ?? '',
      agotado: !!entry.agotado,
      destacado: !!entry.destacado,
    }))
    .sort((a, b) => a.orden - b.orden);

  const categorias: Categoria[] = cats
    .filter(({ entry }) => entry.visible)
    .map(({ slug, entry }) => {
      const lista = productos.filter((p) => p.categoria === slug);
      return {
        id: slug, nombre: entry.nombre, orden: entry.orden, emoji: entry.emoji ?? '🐾',
        url: entry.url, ruta: `/${entry.url}/`, subtitulo: entry.subtitulo ?? '',
        imagen: foto(entry.imagen) ?? lista.find((p) => p.imagen && !p.agotado)?.imagen ?? lista.find((p) => p.imagen)?.imagen,
        seoTitulo: entry.seoTitulo, seoDescripcion: entry.seoDescripcion,
        intro: (entry.intro ?? '').split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean),
        preguntas: [...entry.preguntas], frasesPatroclo: [...entry.frasesPatroclo],
        productos: lista,
      };
    })
    .sort((a, b) => a.orden - b.orden);

  const visibles = new Set(categorias.map((c) => c.id));
  const destacados = productos.filter((p) => p.destacado && !p.agotado && visibles.has(p.categoria));
  return { ajustes, inicio, contacto, patroclo, categorias, productos: productos.filter((p) => visibles.has(p.categoria)), destacados };
}
export const contenido = () => (cache ??= cargar());

export const nombreCat = (cats: Categoria[], id: string) => cats.find((c) => c.id === id);
