/**
 * Datos de contacto y configuración general de la tienda.
 * Datos tomados del LEEME del catálogo (diciembre 2026).
 */
export const site = {
  name: 'Toy a la Orden',
  /**
   * Dominio público (sin / final), ej. 'https://toyalaorden.com'. Hace falta para que la vista previa
   * al compartir por WhatsApp muestre la foto (og:image necesita URL absoluta). Variable VITE_SITE_URL.
   */
  url: ((import.meta.env.VITE_SITE_URL as string | undefined) || 'https://toyalaorden.com').replace(/\/+$/, ''),
  slogan: '¡Tu juguete favorito, a la orden!',
  city: 'Bogotá',
  description:
    'Juguetería en Bogotá: juguetes para todas las edades, atención cercana y la alegría de encontrar el regalo perfecto. Arma tu pedido y pídelo por WhatsApp.',
  /**
   * Número de WhatsApp en formato internacional, SOLO dígitos (sin +, espacios ni guiones).
   * Ej: Colombia (57) + celular 300 123 4567 → '573001234567'
   * Se puede sobreescribir con la variable de entorno VITE_WHATSAPP_NUMBER.
   */
  whatsappNumber: (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined) || '573143494227',
  whatsappDisplay: '+57 314 349 4227',
  /**
   * Sedes donde se pueden recoger los pedidos. Cada una tiene su WhatsApp: si el cliente elige
   * recoger en una sede, el pedido se envía al número de esa sede.
   */
  stores: [
    { id: 'santa-librada', name: 'Santa Librada', address: 'Cl. 74b Sur # 13-62', whatsapp: '573153930742', phoneDisplay: '315 393 0742' },
    { id: 'san-francisco', name: 'San Francisco', address: 'Cra 19D # 64-73 Sur', whatsapp: '573143494227', phoneDisplay: '314 349 4227' },
  ],
  hours: 'Todos los días · 10:00 a.m. a 8:00 p.m.',
  instagram: 'https://www.instagram.com/toy_alaorden/',
  instagramHandle: '@toy_alaorden',
  delivery: 'Domicilios en Bogotá',
} as const

export type Site = typeof site
export type Store = (typeof site.stores)[number]
export type StoreId = Store['id']
export const getStore = (id?: string) => site.stores.find((s) => s.id === id)

/** Convierte una ruta en URL absoluta si hay dominio configurado */
export const absoluteUrl = (path: string) => (site.url ? new URL(path, `${site.url}/`).href : path)
