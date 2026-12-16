import { config, collection, singleton, fields } from '@keystatic/core';

/* ------------------------------------------------------------------
   DÓNDE SE GUARDAN LOS CAMBIOS (login)
   - local : mientras programas en tu PC (sin login).  → npm run dev
   - github: en la web publicada. El cliente inicia sesión con GitHub.
   - cloud : alternativa con Keystatic Cloud (login propio de Keystatic).
   Se elige con PUBLIC_KEYSTATIC_STORAGE (ver README.md y .env.example)
------------------------------------------------------------------- */
const env = import.meta.env;
const modo: string = env.PUBLIC_KEYSTATIC_STORAGE || (env.PROD ? 'github' : 'local');
const [owner, name] = String(env.PUBLIC_KEYSTATIC_REPO || 'USUARIO/hamster-house-peru').split('/');

const storage =
  modo === 'cloud'
    ? ({ kind: 'cloud' } as const)
    : modo === 'github'
      ? ({ kind: 'github', repo: { owner, name } } as const)
      : ({ kind: 'local' } as const);

const imagen = (label: string, carpeta: string, description?: string) =>
  fields.image({
    label,
    description,
    directory: `src/assets/img/${carpeta}`,
    publicPath: `/src/assets/img/${carpeta}/`,
  });

const seo = {
  seoTitulo: fields.text({
    label: 'Título para Google (SEO)',
    description: 'Ideal: entre 50 y 65 caracteres. Es el título azul que aparece en Google.',
    validation: { isRequired: true, length: { max: 80 } },
  }),
  seoDescripcion: fields.text({
    label: 'Descripción para Google (SEO)',
    description: 'Ideal: entre 120 y 160 caracteres. Explica en una frase qué encontrará la persona.',
    multiline: true,
    validation: { isRequired: true, length: { max: 200 } },
  }),
};

const tarjetas = (label: string, emoji = false) =>
  fields.array(
    fields.object({
      ...(emoji ? { emoji: fields.text({ label: 'Emoji' }) } : {}),
      titulo: fields.text({ label: 'Título', validation: { isRequired: true } }),
      texto: fields.text({ label: 'Texto', multiline: true, validation: { isRequired: true } }),
    }),
    { label, itemLabel: (p) => p.fields.titulo.value || 'Nuevo' },
  );

const preguntas = (label: string) =>
  fields.array(
    fields.object({
      pregunta: fields.text({ label: 'Pregunta', validation: { isRequired: true } }),
      respuesta: fields.text({ label: 'Respuesta', multiline: true, validation: { isRequired: true } }),
    }),
    { label, itemLabel: (p) => p.fields.pregunta.value || 'Nueva pregunta' },
  );

const frases = (label: string, description?: string) =>
  fields.array(fields.text({ label: 'Frase', multiline: true }), {
    label,
    description,
    itemLabel: (p) => p.value.slice(0, 50) || 'Nueva frase',
  });

export default config({
  storage,
  ...(modo === 'cloud' ? { cloud: { project: String(env.PUBLIC_KEYSTATIC_CLOUD_PROJECT || 'equipo/hamster-house-peru') } } : {}),
  ui: {
    brand: { name: 'Hamster House Perú' },
    navigation: {
      'Páginas': ['inicio', 'contacto'],
      'Catálogo': ['categorias', 'productos'],
      'Ajustes': ['ajustes', 'patroclo'],
    },
  },

  singletons: {
    ajustes: singleton({
      label: 'Datos del negocio',
      path: 'src/content/ajustes',
      schema: {
        nombre: fields.text({ label: 'Nombre del negocio', validation: { isRequired: true } }),
        eslogan: fields.text({ label: 'Frase corta (eslogan)' }),
        logo: imagen('Logo', 'sitio'),
        whatsapp: fields.text({
          label: 'WhatsApp (solo números, con código de país)',
          description: 'Ejemplo: 51906900486. A este número llegan los pedidos.',
          validation: { isRequired: true, pattern: { regex: /^\d{9,15}$/, message: 'Solo números, sin espacios ni +' } },
        }),
        whatsappVisible: fields.text({ label: 'WhatsApp como se muestra (ej. 906 900 486)' }),
        instagram: fields.url({ label: 'Link de Instagram' }),
        tiktok: fields.url({ label: 'Link de TikTok' }),
        mensajePedido: fields.text({ label: 'Primera línea del mensaje de pedido por WhatsApp' }),
        notaCarrito: fields.text({ label: 'Nota debajo del total del carrito' }),
        fotosReferenciales: fields.text({ label: 'Aviso debajo de los productos' }),
        enviosTitulo: fields.text({ label: 'Título de la sección de envíos' }),
        enviosIntro: fields.text({ label: 'Texto de pagos (antes de los envíos)', multiline: true }),
        envios: tarjetas('Opciones de envío'),
        terminosTitulo: fields.text({ label: 'Título de términos' }),
        terminos: tarjetas('Términos'),
      },
    }),

    inicio: singleton({
      label: 'Página de inicio',
      path: 'src/content/inicio',
      schema: {
        ...seo,
        heroTitulo: fields.text({ label: 'Título principal', validation: { isRequired: true } }),
        heroTexto: fields.text({ label: 'Texto de presentación', multiline: true }),
        heroImagen: imagen('Imagen del banner', 'sitio'),
        botonPrincipal: fields.text({ label: 'Texto del botón principal' }),
        botonSecundario: fields.text({ label: 'Texto del botón de WhatsApp' }),
        categoriasTitulo: fields.text({ label: 'Título de la sección de categorías' }),
        destacadosTitulo: fields.text({ label: 'Título de productos destacados' }),
        pasosTitulo: fields.text({ label: 'Título de “cómo pedir”' }),
        pasos: tarjetas('Pasos para pedir', true),
        razonesTitulo: fields.text({ label: 'Título de “por qué elegirnos”' }),
        razones: tarjetas('Razones para elegirnos', true),
        preguntasTitulo: fields.text({ label: 'Título de preguntas frecuentes' }),
        preguntas: preguntas('Preguntas frecuentes'),
        ctaTitulo: fields.text({ label: 'Título del cierre' }),
        ctaTexto: fields.text({ label: 'Texto del cierre', multiline: true }),
      },
    }),

    contacto: singleton({
      label: 'Página de contacto',
      path: 'src/content/contacto',
      schema: {
        ...seo,
        titulo: fields.text({ label: 'Título', validation: { isRequired: true } }),
        intro: fields.text({ label: 'Texto de introducción', multiline: true }),
        zona: fields.text({ label: 'Zona de atención (ej. Lima, Perú)' }),
        horario: fields.text({ label: 'Horario de atención (opcional)', description: 'Si lo dejas vacío no se muestra.' }),
        formularioTitulo: fields.text({ label: 'Título del formulario' }),
        formularioTexto: fields.text({ label: 'Texto del formulario', multiline: true }),
      },
    }),

    patroclo: singleton({
      label: 'Patroclo (hámster virtual)',
      path: 'src/content/patroclo',
      schema: {
        activo: fields.checkbox({ label: 'Mostrar a Patroclo en la web', defaultValue: true }),
        nombre: fields.text({ label: 'Nombre' }),
        hola: frases('Saludos'),
        curiosidades: frases('Curiosidades de roedores'),
        secretos: frases('Frases secretas', 'Salen al tocar varias veces seguidas.'),
        alAgregar: frases('Cuando agregan algo al carrito'),
        enContacto: frases('En la página de contacto'),
      },
    }),
  },

  collections: {
    categorias: collection({
      label: 'Categorías (cada una es una página con SEO)',
      slugField: 'nombre',
      path: 'src/content/categorias/*',
      columns: ['orden', 'visible'],
      schema: {
        nombre: fields.slug({ name: { label: 'Nombre de la categoría', validation: { isRequired: true } } }),
        visible: fields.checkbox({ label: 'Mostrar en la web', defaultValue: true }),
        orden: fields.integer({ label: 'Orden (1 sale primero)', validation: { isRequired: true, min: 1 } }),
        emoji: fields.text({ label: 'Emoji' }),
        url: fields.text({
          label: 'Dirección de la página (URL)',
          description: 'Solo minúsculas, números y guiones. Ej: casitas-para-hamster. Si la cambias después de publicar, Google tardará en enterarse.',
          validation: { isRequired: true, pattern: { regex: /^[a-z0-9]+(-[a-z0-9]+)*$/, message: 'Usa solo minúsculas, números y guiones' } },
        }),
        subtitulo: fields.text({ label: 'Frase corta bajo el título', multiline: true }),
        imagen: imagen('Foto de portada (opcional)', 'categorias', 'Si la dejas vacía se usa la foto del primer producto.'),
        ...seo,
        intro: fields.text({
          label: 'Texto de introducción (bueno para SEO)',
          description: 'Separa los párrafos con una línea en blanco.',
          multiline: true,
        }),
        preguntas: preguntas('Preguntas frecuentes de esta categoría'),
        frasesPatroclo: frases('Frases de Patroclo en esta categoría'),
      },
    }),

    productos: collection({
      label: 'Productos',
      slugField: 'nombre',
      path: 'src/content/productos/*',
      columns: ['categoria', 'agotado'],
      schema: {
        nombre: fields.slug({ name: { label: 'Nombre del producto', validation: { isRequired: true } } }),
        categoria: fields.relationship({ label: 'Categoría', collection: 'categorias', validation: { isRequired: true } }),
        orden: fields.integer({ label: 'Orden dentro de la categoría (1 sale primero)', validation: { isRequired: true, min: 1 } }),
        imagen: imagen('Foto', 'productos', 'Sube una foto cuadrada si es posible. La web la reduce sola para que cargue rápido.'),
        descripcion: fields.text({ label: 'Descripción corta', multiline: true }),
        presentaciones: fields.array(
          fields.object({
            medida: fields.text({ label: 'Peso / medida', description: 'Ej: 250 g, 1 kg, 10 unid., 80 x 50 x 50 cm. Puede ir vacío si es una sola presentación.' }),
            precio: fields.number({ label: 'Precio (S/)', validation: { isRequired: true, min: 0 }, step: 0.5 }),
          }),
          {
            label: 'Precios y presentaciones',
            description: 'Agrega una fila por cada peso o medida. Si solo hay una, deja una sola fila.',
            itemLabel: (p) => `${p.fields.medida.value || 'Único'} · S/ ${p.fields.precio.value ?? ''}`,
          },
        ),
        detalle: fields.text({ label: 'Detalle (material, capacidad, colores, ofertas…)', multiline: true }),
        agotado: fields.checkbox({ label: 'Agotado (no se podrá pedir)', defaultValue: false }),
        destacado: fields.checkbox({ label: 'Mostrar en “Productos destacados” del inicio', defaultValue: false }),
      },
    }),
  },
});
