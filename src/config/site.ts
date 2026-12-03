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
  url: ((import.meta.env.VITE_SITE_URL as string | undefined) ?? '').replace(/\/+$/, ''),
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
  /** Segundo número de contacto: se puede llamar o escribir (no recibe los pedidos del carrito) */
  whatsappAltNumber: '573153930742',
  whatsappAltDisplay: '+57 315 393 0742',
  phone: '+573153930742',
  phoneDisplay: '315 393 0742',
  /** Punto donde se pasan a recoger los pedidos */
  address: 'Cl. 74b Sur # 13-62, Bogotá',
  hours: 'Todos los días · 10:00 a.m. a 8:00 p.m.',
  instagram: 'https://www.instagram.com/toy_alaorden/',
  instagramHandle: '@toy_alaorden',
  delivery: 'Domicilios en Bogotá',
} as const

export type Site = typeof site

/** Convierte una ruta en URL absoluta si hay dominio configurado */
export const absoluteUrl = (path: string) => (site.url ? new URL(path, `${site.url}/`).href : path)
