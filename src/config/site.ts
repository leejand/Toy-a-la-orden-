/**
 * Datos de contacto y configuración general de la tienda.
 * ⚠️ Reemplaza los valores marcados con [ ] por los datos reales.
 */
export const site = {
  name: 'Toy a la Orden',
  slogan: '¡Tu juguete favorito, a la orden!',
  city: 'Bogotá',
  description:
    'Juguetería en Bogotá: juguetes para todas las edades, atención cercana y la alegría de encontrar el regalo perfecto. Arma tu pedido y pídelo por WhatsApp.',
  /**
   * Número de WhatsApp en formato internacional, SOLO dígitos (sin +, espacios ni guiones).
   * Ej: Colombia (57) + celular 300 123 4567 → '573001234567'
   * Se puede sobreescribir con la variable de entorno VITE_WHATSAPP_NUMBER.
   */
  whatsappNumber: (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined) || '573000000000',
  whatsappDisplay: '+57 300 000 0000',
  address: '[Dirección de la tienda], Bogotá',
  hours: 'Lun a Sáb · 9:00 a.m. – 7:00 p.m. · Dom 10:00 a.m. – 4:00 p.m.',
  instagram: 'https://instagram.com/',
  instagramHandle: '@[usuario]',
  delivery: 'Domicilios en Bogotá',
} as const

export type Site = typeof site
