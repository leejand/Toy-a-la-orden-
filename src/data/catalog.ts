import type { ToyArtKey } from '@/components/toy-art'

/**
 * Catálogo de Toy a la Orden.
 * Para agregar un juguete basta con añadir un objeto a `products`.
 * - `image` (opcional): ruta a una foto real en /public (ej: '/productos/osito.webp').
 *   Si no hay foto, se muestra la ilustración `art` estilo sticker.
 */

export const categories = [
  {
    id: 'peluches',
    name: 'Peluches y bebés',
    short: 'Peluches',
    mascot: '/brand/pandilla/osito_miel.webp',
    mascotName: 'Osito Miel',
    color: '#E1760A',
    blurb: 'Tiernos, suaves y listos para un abrazo.',
  },
  {
    id: 'construccion',
    name: 'Construcción y didácticos',
    short: 'Construcción',
    mascot: '/brand/pandilla/bloqui.webp',
    mascotName: 'Bloqui',
    color: '#D50423',
    blurb: 'Para armar, crear y aprender jugando.',
  },
  {
    id: 'aventura',
    name: 'Aventura y figuras de acción',
    short: 'Aventura',
    mascot: '/brand/pandilla/dino_tito.webp',
    mascotName: 'Dino Tito',
    color: '#92C918',
    blurb: 'Dinos, héroes y vehículos que rugen de emoción.',
  },
  {
    id: 'tecnologia',
    name: 'Videojuegos y tecnología',
    short: 'Tecnología',
    mascot: '/brand/boxy/gamer.webp',
    mascotName: 'Boxy Gamer',
    color: '#0070D6',
    blurb: 'Robots, controles y juguetes con chispa.',
  },
  {
    id: 'aire-libre',
    name: 'Juegos al aire libre',
    short: 'Aire libre',
    mascot: '/brand/boxy/celebrando.webp',
    mascotName: 'Boxy Celebrando',
    color: '#FDD501',
    blurb: 'Pelotas, cometas y planes con sol.',
  },
  {
    id: 'mesa',
    name: 'Juegos de mesa y fiesta',
    short: 'Juegos de mesa',
    mascot: '/brand/boxy/guino.webp',
    mascotName: 'Boxy Buena onda',
    color: '#7023B8',
    blurb: 'Para jugar en familia y con amigos.',
  },
] as const

export type CategoryId = (typeof categories)[number]['id']
export type Category = (typeof categories)[number]

export const ageRanges = [
  { id: '0-2', label: '0 a 2 años', min: 0, max: 2 },
  { id: '3-5', label: '3 a 5 años', min: 3, max: 5 },
  { id: '6-8', label: '6 a 8 años', min: 6, max: 8 },
  { id: '9+', label: '9 años o más', min: 9, max: 99 },
] as const

export type AgeRangeId = (typeof ageRanges)[number]['id']

export type Product = {
  id: string
  slug: string
  name: string
  category: CategoryId
  price: number
  oldPrice?: number
  /** Edad mínima recomendada (años) */
  ageMin: number
  ageMax: number
  description: string
  highlights: string[]
  art: ToyArtKey
  /** Color de fondo de la tarjeta (paleta de marca) */
  bg: string
  image?: string
  badge?: 'nuevo' | 'oferta' | 'top'
  featured?: boolean
  stock?: number
}

export const products: Product[] = [
  {
    id: 'p01',
    slug: 'osito-miel-abrazos',
    name: 'Osito Abrazos',
    category: 'peluches',
    price: 69900,
    ageMin: 0,
    ageMax: 99,
    description: 'Peluche súper suave de 40 cm, con moño y bordados seguros. El compañero ideal para la siesta.',
    highlights: ['40 cm de altura', 'Bordados seguros (sin piezas pequeñas)', 'Lavable a mano'],
    art: 'teddy',
    bg: '#E1760A',
    badge: 'top',
    featured: true,
  },
  {
    id: 'p02',
    slug: 'conejita-algodon',
    name: 'Conejita Algodón',
    category: 'peluches',
    price: 54900,
    ageMin: 0,
    ageMax: 99,
    description: 'Orejas largas, nariz rosada y un abrazo esponjoso. Perfecta para regalar.',
    highlights: ['32 cm de altura', 'Tela hipoalergénica', 'Ideal para recién nacidos'],
    art: 'bunny',
    bg: '#FCF3E6',
  },
  {
    id: 'p03',
    slug: 'unicornio-arcoiris',
    name: 'Unicornio Arcoíris',
    category: 'peluches',
    price: 79900,
    oldPrice: 99900,
    ageMin: 2,
    ageMax: 99,
    description: 'Melena de colores y cuerno brillante. Un unicornio que llena el cuarto de magia.',
    highlights: ['45 cm de altura', 'Cuerno brillante', 'Melena de colores'],
    art: 'unicorn',
    bg: '#7023B8',
    badge: 'oferta',
    featured: true,
  },
  {
    id: 'p04',
    slug: 'sonajero-estrellita',
    name: 'Sonajero Estrellita',
    category: 'peluches',
    price: 29900,
    ageMin: 0,
    ageMax: 2,
    description: 'Sonajero liviano con agarre fácil y sonido suave para estimular a los más chiquitos.',
    highlights: ['Libre de BPA', 'Agarre ergonómico', 'Sonido suave'],
    art: 'rattle',
    bg: '#FDD501',
  },
  {
    id: 'p05',
    slug: 'patito-de-bano',
    name: 'Patitos de Baño x3',
    category: 'peluches',
    price: 24900,
    ageMin: 0,
    ageMax: 5,
    description: 'Tres patitos que flotan y chillan. ¡La hora del baño nunca fue tan divertida!',
    highlights: ['Set x3', 'Flotan y chillan', 'Material libre de BPA'],
    art: 'duck',
    bg: '#0070D6',
  },
  {
    id: 'p06',
    slug: 'bloques-constructor-120',
    name: 'Bloques Constructor x120',
    category: 'construccion',
    price: 89900,
    ageMin: 3,
    ageMax: 12,
    description: '120 bloques de colores compatibles entre sí para construir torres, casas y todo lo que imagines.',
    highlights: ['120 piezas', 'Compatibles con marcas líderes', 'Incluye caja organizadora'],
    art: 'blocks',
    bg: '#D50423',
    badge: 'top',
    featured: true,
  },
  {
    id: 'p07',
    slug: 'rompecabezas-mapa-colombia',
    name: 'Rompecabezas Mapa de Colombia',
    category: 'construccion',
    price: 45900,
    ageMin: 5,
    ageMax: 12,
    description: '100 piezas grandes para aprender los departamentos jugando en familia.',
    highlights: ['100 piezas', 'Cartón grueso', '60 × 40 cm armado'],
    art: 'puzzle',
    bg: '#92C918',
  },
  {
    id: 'p08',
    slug: 'xilofono-musical',
    name: 'Xilófono Musical',
    category: 'construccion',
    price: 59900,
    ageMin: 1,
    ageMax: 5,
    description: 'Ocho notas de colores y dos baquetas para los pequeños músicos de la casa.',
    highlights: ['8 notas afinadas', 'Madera y metal', 'Incluye 2 baquetas'],
    art: 'xylophone',
    bg: '#FCF3E6',
    badge: 'nuevo',
  },
  {
    id: 'p09',
    slug: 'tren-de-madera',
    name: 'Tren de Madera Choo-Choo',
    category: 'construccion',
    price: 74900,
    ageMin: 2,
    ageMax: 6,
    description: 'Locomotora con vagones encastrables y figuras para clasificar formas y colores.',
    highlights: ['4 vagones', 'Madera certificada', 'Pinturas a base de agua'],
    art: 'train',
    bg: '#FDD501',
  },
  {
    id: 'p10',
    slug: 'dino-rex-rugidor',
    name: 'Dino Rex Rugidor',
    category: 'aventura',
    price: 99900,
    ageMin: 4,
    ageMax: 12,
    description: 'Ruge, camina y se ilumina. El rey de los dinos llegó a la tienda.',
    highlights: ['Luces y sonidos', 'Camina solo', 'Funciona con 3 pilas AA'],
    art: 'dino',
    bg: '#92C918',
    badge: 'nuevo',
    featured: true,
  },
  {
    id: 'p11',
    slug: 'cohete-explorador',
    name: 'Cohete Explorador',
    category: 'aventura',
    price: 84900,
    ageMin: 4,
    ageMax: 10,
    description: 'Cohete con astronauta, luces y cuenta regresiva. ¡3, 2, 1… a jugar!',
    highlights: ['Incluye astronauta', 'Luces y sonidos', 'Compuerta que se abre'],
    art: 'rocket',
    bg: '#023684',
  },
  {
    id: 'p12',
    slug: 'carro-control-remoto',
    name: 'Carro Turbo Control Remoto',
    category: 'aventura',
    price: 129900,
    oldPrice: 159900,
    ageMin: 6,
    ageMax: 14,
    description: 'Velocidad, giros de 360° y batería recargable. Para pilotos que van a toda.',
    highlights: ['Batería recargable USB', 'Giros 360°', 'Alcance de 30 m'],
    art: 'car',
    bg: '#D50423',
    badge: 'oferta',
    featured: true,
  },
  {
    id: 'p13',
    slug: 'robot-programable',
    name: 'Robot Programable Bip',
    category: 'tecnologia',
    price: 149900,
    ageMin: 6,
    ageMax: 14,
    description: 'Aprende a programar con tarjetas y botones. Baila, habla y sigue rutas.',
    highlights: ['Programación sin pantalla', '50+ comandos', 'Recargable'],
    art: 'robot',
    bg: '#0070D6',
    badge: 'nuevo',
    featured: true,
  },
  {
    id: 'p14',
    slug: 'control-gamer-pro',
    name: 'Control Gamer Pro',
    category: 'tecnologia',
    price: 119900,
    ageMin: 8,
    ageMax: 99,
    description: 'Control inalámbrico con vibración y batería de larga duración. Compatible con PC y consolas.',
    highlights: ['Inalámbrico', 'Vibración dual', '20 h de batería'],
    art: 'gamepad',
    bg: '#7023B8',
    badge: 'top',
  },
  {
    id: 'p15',
    slug: 'pelota-saltarina',
    name: 'Pelota Estrella',
    category: 'aire-libre',
    price: 19900,
    ageMin: 3,
    ageMax: 99,
    description: 'Pelota liviana con estrella, perfecta para el parque, la playa o el patio.',
    highlights: ['22 cm de diámetro', 'Resistente', 'Fácil de inflar'],
    art: 'ball',
    bg: '#0070D6',
    featured: true,
  },
  {
    id: 'p16',
    slug: 'cometa-arcoiris',
    name: 'Cometa Arcoíris',
    category: 'aire-libre',
    price: 34900,
    ageMin: 5,
    ageMax: 99,
    description: 'La cometa ideal para los vientos de agosto: fácil de elevar y súper resistente.',
    highlights: ['Incluye 50 m de cuerda', 'Tela antidesgarre', 'Fácil de armar'],
    art: 'kite',
    bg: '#FDD501',
    badge: 'nuevo',
  },
  {
    id: 'p17',
    slug: 'set-de-playa',
    name: 'Set de Playa x6',
    category: 'aire-libre',
    price: 39900,
    ageMin: 2,
    ageMax: 8,
    description: 'Balde, pala, rastrillo y moldes para construir castillos en la arena o en el parque.',
    highlights: ['6 piezas', 'Plástico resistente', 'Colores vivos'],
    art: 'bucket',
    bg: '#E1760A',
  },
  {
    id: 'p18',
    slug: 'juego-de-mesa-parques',
    name: 'Parqués Familiar',
    category: 'mesa',
    price: 49900,
    ageMin: 6,
    ageMax: 99,
    description: 'El clásico colombiano para 4 o 6 jugadores. ¡Que ruede el dado!',
    highlights: ['Tablero doble cara (4 y 6)', 'Incluye fichas y dados', 'Para toda la familia'],
    art: 'dice',
    bg: '#D50423',
    badge: 'top',
    featured: true,
  },
  {
    id: 'p19',
    slug: 'tambor-fiesta',
    name: 'Tambor Fiestero',
    category: 'mesa',
    price: 32900,
    ageMin: 2,
    ageMax: 8,
    description: 'Tambor con baquetas para animar cumpleaños y fiestas. ¡Que suene la alegría!',
    highlights: ['Correa ajustable', 'Incluye 2 baquetas', 'Parche resistente'],
    art: 'drum',
    bg: '#92C918',
  },
]

export const getProduct = (slug: string) => products.find((p) => p.slug === slug)
export const getCategory = (id: string) => categories.find((c) => c.id === id)
export const featuredProducts = products.filter((p) => p.featured)

const copFormatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
})

export const formatPrice = (value: number) => copFormatter.format(value)

export const ageLabel = (p: Pick<Product, 'ageMin' | 'ageMax'>) => {
  if (p.ageMin === 0 && p.ageMax >= 99) return 'Todas las edades'
  if (p.ageMax >= 99) return `+${p.ageMin} años`
  if (p.ageMin === 0) return `0 a ${p.ageMax} años`
  return `${p.ageMin} a ${p.ageMax} años`
}

export const matchesAge = (p: Product, range: AgeRangeId) => {
  const r = ageRanges.find((a) => a.id === range)
  if (!r) return true
  return p.ageMin <= r.max && p.ageMax >= r.min
}
