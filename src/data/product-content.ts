/**
 * Textos de cada producto (editables a mano).
 * La clave es el slug que genera `bun run catalog:import` a partir del nombre_web del CSV.
 *
 * - description: 1 o 2 frases para la ficha del producto.
 * - highlights: 2 o 3 puntos cortos (solo lo que se ve en la foto o en la caja).
 * - featured: aparece en "Elegidos por Boxy" (inicio). En el inicio se muestran los 4 primeros; los que tienen badge 'top' salen primero.
 * - badge: 'nuevo' | 'oferta' | 'top' (opcional). 'oferta' necesita oldPrice (precio anterior) para mostrar el descuento.
 */
export type ProductContent = {
  description: string
  highlights: string[]
  featured?: boolean
  badge?: 'nuevo' | 'oferta' | 'top'
  /** Precio anterior (pesos) para mostrar el descuento. Úsalo solo con un precio real anterior. */
  oldPrice?: number
  /** Modelo/color a elegir. El cliente debe escoger uno y llega en el mensaje de WhatsApp. */
  variants?: { label: string; options: string[] }
  /** Palabras extra para que el buscador lo encuentre (sinónimos) */
  keywords?: string[]
}

export const productContent: Record<string, ProductContent> = {
  // ── Peluches y mascotas ──────────────────────────────────────────
  'cactus-bailarin': {
    description: 'El cactus que baila y se mueve al ritmo de la música. Una carcajada asegurada para toda la familia.',
    highlights: ['Baila y se mueve', 'Suave al tacto, con maceta de tela', 'Llega en su caja Dancing Cactus'],
    featured: true,
    badge: 'top',
  },
  'pulpo-bailarin': {
    description: 'Un pulpo con audífonos y gafas que baila moviendo sus tentáculos. Viene en tres colores para escoger el favorito.',
    highlights: ['Colores: verde, rosado y café', 'Baila con luces y música', 'Tentáculos que se mueven'],
    variants: { label: 'Color', options: ['Verde', 'Rosado', 'Café'] },
  },
  'pollito-pio': {
    description: '¡El Pollito Pío llegó con gorra y audífonos! Canta y baila la canción que todos se saben.',
    highlights: ['Canta y baila', 'Gorra y audífonos', 'Llega en su caja original'],
  },
  'mascotas-interactivas-jerito': {
    description: 'Perritos y gatitos de peluche que caminan con su correa. Elige el que más te guste: pug, husky, yorkie, pomerania o gatito.',
    highlights: ['Caminan con su correa', 'Varios modelos de perro y gato', 'Pelaje suave'],
    variants: { label: 'Modelo', options: ['Pug', 'Husky', 'Yorkie', 'Pomerania', 'Gatito'] },
    keywords: ['perro', 'perrito', 'gato', 'peluche'],
    featured: true,
  },
  'perro-robot': {
    description: 'Un perro robot con estilo futurista y lanzador de hidrogel en el lomo. Para los que quieren una mascota de otro nivel.',
    highlights: ['Diseño robótico articulado', 'Lanzador de hidrogel en el lomo', 'Pantalla con ojos en la cara'],
  },

  // ── Control remoto ───────────────────────────────────────────────
  'carro-acrobatico-a-control-remoto': {
    description: 'Gira, se voltea y da vueltas sin parar. El carro acrobático que aguanta toda la acción.',
    highlights: ['Giros y vueltas de 360°', 'Ruedas grandes translúcidas', 'Incluye control remoto'],
  },
  'carro-armable-rc-cyberpunk-achko-70053': {
    description: 'Arma tu propio carro deportivo estilo cyberpunk con bloques y luego manéjalo a control remoto.',
    highlights: ['Bloques para armar', 'Control remoto 2.4 GHz', 'Escala 1:20'],
  },
  'carro-armable-rc-negro-achko-70058': {
    description: 'Un clásico negro para construir pieza por pieza y ponerlo a rodar con su control remoto.',
    highlights: ['Bloques para armar', 'Control remoto 2.4 GHz', 'Escala 1:20'],
  },
  'carro-rock-explorer-a-control-remoto': {
    description: 'Todoterreno de seis ruedas con carrocería metálica para subir, bajar y explorar donde sea.',
    highlights: ['Seis ruedas todoterreno', 'Carrocería de aleación', 'Incluye control remoto'],
  },
  'carro-armable-rc-azul-achko-70011': {
    description: 'Superdeportivo azul para armar con bloques. Cuando lo termines, ¡a correr con el control remoto!',
    highlights: ['Bloques para armar', 'Control remoto 2.4 GHz', 'Escala 1:16'],
  },
  'carro-armable-rc-rojo-achko-70019': {
    description: 'Un deportivo rojo con alerón para construir y manejar. Ideal para los que aman armar y correr.',
    highlights: ['Bloques para armar', 'Control remoto 2.4 GHz', 'Escala 1:16'],
  },
  'tanque-de-hidrogel-a-control-remoto': {
    description: 'Tanque con ruedas omnidireccionales que dispara bolitas de hidrogel. Se mueve hacia todos los lados.',
    highlights: ['Dispara hidrogel', 'Ruedas que giran en todas las direcciones', 'Incluye control remoto'],
  },
  'dron-de-hidrogel-con-camara-hd': {
    description: 'Un dron con cámara HD que además lanza bolitas de hidrogel. Despega, graba y juega desde el aire.',
    highlights: ['Cámara HD', 'Lanzador de hidrogel', 'Incluye control remoto'],
    featured: true,
    badge: 'nuevo',
  },

  // ── Pistas y trenes ──────────────────────────────────────────────
  'parqueadero-hot-wheels-serpiente-25-pzs': {
    description: 'Parqueadero de varios niveles con rampas y una serpiente gigante. Para armar y jugar con los carritos.',
    highlights: ['25 piezas', 'Incluye carritos', 'Rampas y varios niveles'],
  },
  'parqueadero-hot-wheels-tiburon-38-pzs': {
    description: 'Un tiburón enorme cuida este parqueadero lleno de rampas y pisos. ¡Que no se coma tus carros!',
    highlights: ['38 piezas', 'Incluye carritos', 'Rampas y varios niveles'],
  },
  'parqueadero-hot-wheels-tigre-31-pzs': {
    description: 'Parqueadero con tobogán en espiral y un tigre feroz. Arma la pista y lanza los carros a toda velocidad.',
    highlights: ['31 piezas', 'Incluye carritos', 'Rampa en espiral'],
  },
  'parqueadero-hot-wheels-escorpion-39-pzs': {
    description: 'Pista con rampas y loops custodiada por un escorpión del desierto. Mucha acción para los pilotos.',
    highlights: ['39 piezas', 'Incluye carritos', 'Rampas y señales de tránsito'],
  },
  'pista-camion-hot-wheels': {
    description: 'Un camión que se abre y se convierte en pista con loop y lanzador. Llévalo a donde quieras.',
    highlights: ['Camión 2 en 1: se transporta y se juega', 'Loop y lanzador', 'Incluye carritos'],
  },
  'pista-camion-cars': {
    description: 'La pista camión de Cars con loop gigante y lanzador. Rayo McQueen y sus amigos listos para correr.',
    highlights: ['Camión 2 en 1: se transporta y se juega', 'Loop y lanzador', 'Incluye carritos'],
  },
  'pista-camion-mario': {
    description: 'Pista camión de Mario con loop y lanzador para carreras llenas de color.',
    highlights: ['Camión 2 en 1: se transporta y se juega', 'Loop y lanzador', 'Incluye carritos'],
  },
  'parqueadero-hot-wheels-robot-58-pzs': {
    description: 'El parqueadero más grande: un robot gigante con muchos pisos, rampas y accesorios para armar.',
    highlights: ['58 piezas', 'Incluye carritos', 'Varios niveles y rampas'],
  },
  'tren-de-navidad': {
    description: 'Un tren navideño con locomotora, vagones y el trineo de Papá Noel. Arma la vía y deja que recorra el árbol.',
    highlights: ['Locomotora, vagones y trineo', 'Vías para armar', 'Perfecto para decorar en Navidad'],
    featured: true,
    badge: 'nuevo',
  },

  // ── Para niñas ───────────────────────────────────────────────────
  'maquillaje-en-figuras': {
    description: 'Estuches de maquillaje en forma de corazón, estrella o caballito, que se abren y traen sombras y brillos.',
    highlights: ['Tres figuras: corazón, estrella y caballito', 'Sombras, brillos y accesorios', 'Precio por cada figura'],
    variants: { label: 'Figura', options: ['Corazón', 'Estrella', 'Caballito'] },
  },
  'bolso-de-postres-dessert': {
    description: 'Un bolso que se abre y se convierte en una tienda de postres con helados, pasteles y accesorios.',
    highlights: ['Bolso 2 en 1', 'Postres y accesorios de juguete', 'Fácil de llevar'],
  },
  'kit-de-manicure-nail-glam': {
    description: 'Un salón de uñas en casa: esmaltes, decoraciones y secador para crear diseños propios.',
    highlights: ['Secador de uñas', 'Esmaltes y decoraciones', 'Esmalte que se retira fácil'],
  },
  'maquillaje-unicornio-all-in-one': {
    description: 'Estuche de unicornio con varios niveles llenos de sombras, labiales, esmaltes y accesorios.',
    highlights: ['Estuche de varios niveles', 'Sombras, labiales y esmaltes', 'Caja de unicornio para regalo'],
  },
  'morral-mascota-my-pets': {
    description: 'Un morral que se abre y se convierte en spa para su gatito, con bañera, plato y accesorios.',
    highlights: ['Morral 2 en 1', 'Incluye gatito', 'Accesorios de baño y comida'],
  },
  'tocador-dreamy-princess': {
    description: 'Tocador de princesa con espejo y accesorios de belleza para jugar a arreglarse.',
    highlights: ['42 piezas', 'Espejo y accesorios', 'Para armar'],
  },
  'casa-rodante-travel-holiday': {
    description: 'Casa rodante con remolque, muñecas y todo para un paseo de playa: sillas, sombrilla y más.',
    highlights: ['15 piezas', 'Incluye muñecas', 'Casa rodante y remolque'],
  },
  'cocina-modern-kitchen-53-piezas': {
    description: 'Cocina de juguete con estufa, horno y accesorios para que los pequeños chefs preparen sus recetas.',
    highlights: ['53 piezas', 'Estufa y horno', 'Utensilios y alimentos de juguete'],
  },
  'maleta-tocador-beauty-angel': {
    description: 'Una maleta con ruedas que se abre y se convierte en tocador con espejo y accesorios.',
    highlights: ['Maleta con ruedas', 'Se convierte en tocador', 'Espejo y accesorios'],
  },
  'maleta-doctora-hello-doctor': {
    description: 'Maleta con ruedas que se abre en un consultorio completo para jugar a la doctora.',
    highlights: ['Maleta con ruedas', 'Se convierte en consultorio', 'Instrumentos médicos de juguete'],
  },
  'maleta-doctor-3-en-1': {
    description: 'Consultorio 3 en 1 que se guarda en una maleta con ruedas. Listo para atender pacientes donde sea.',
    highlights: ['3 en 1', 'Maleta con ruedas', 'Instrumentos médicos de juguete'],
  },
  'maletin-de-maquillaje-shining': {
    description: 'Maletín metálico de unicornio que se abre en bandejas llenas de sombras, brillos, labiales y brochas.',
    highlights: ['Maletín con bandejas desplegables', 'Sombras, brillos y labiales', 'Incluye brochas'],
  },
  'cocina-modern-kitchen-63-piezas': {
    description: 'Una cocina grande con estufa, horno, lavaplatos y muchos accesorios para jugar a ser chef.',
    highlights: ['63 piezas', 'Estufa, horno y lavaplatos', 'Utensilios y alimentos de juguete'],
  },
  'cocina-modern-kitchen-104-piezas': {
    description: 'La cocina más completa: grande, con estufa, horno, nevera y más de cien accesorios.',
    highlights: ['104 piezas', 'Estufa, horno y nevera', 'Utensilios y alimentos de juguete'],
    featured: true,
  },

  // ── Didácticos y juegos ──────────────────────────────────────────
  'juego-basta-pequeno': {
    description: 'El clásico ¡Basta!: gira la rueda, piensa rápido y contesta antes de que se acabe el tiempo.',
    highlights: ['Juego de palabras', 'Para jugar en familia', 'Tamaño pequeño'],
  },
  'juego-basta-grande': {
    description: 'El clásico ¡Basta! en tamaño grande. Piensa rápido, contesta y presiona el botón.',
    highlights: ['Juego de palabras', 'Para jugar en familia', 'Tamaño grande'],
  },
  'juego-basta-negro': {
    description: '¡Basta! 3.0 con tablero digital de luces que muestra la letra. Más rápido y más emocionante.',
    highlights: ['Tablero digital con luces', 'Para jugar en familia', 'Juego de palabras'],
  },
  'computador-educativo': {
    description: 'Computador de juguete para aprender letras, números y palabras jugando. Viene con mouse.',
    highlights: ['Actividades de letras y números', 'Incluye mouse', 'Diseños de dinosaurio o unicornio'],
    variants: { label: 'Diseño', options: ['Dinosaurio (azul)', 'Unicornio (rosado)'] },
  },
  'computador-educativo-mini': {
    description: 'Un computador educativo compacto para aprender letras, números y juegos de memoria.',
    highlights: ['Actividades de letras y números', 'Incluye mouse', 'Disponible en rosado o azul'],
    variants: { label: 'Color', options: ['Rosado', 'Azul'] },
  },
  'video-walkie-talkie': {
    description: 'Walkie talkies con pantalla y cámara para hablar y verse entre ellos. Para jugar a los espías.',
    highlights: ['Pantalla y cámara', 'Set de dos', 'Incluyen cordón para colgar'],
    featured: true,
  },

  // ── Armas de hidrogel ────────────────────────────────────────────
  'ak47-mode': {
    description: 'Lanzador de bolitas de hidrogel con diseño grafiti y depósito superior. Para batallas al aire libre.',
    highlights: ['Dispara bolitas de hidrogel', 'Depósito superior', 'Diseño grafiti'],
  },
  'm416-mode': {
    description: 'Lanzador de hidrogel M416 con diseño grafiti rojo y blanco y depósito superior.',
    highlights: ['Dispara bolitas de hidrogel', 'Depósito superior', 'La caja indica 14+'],
  },
  'pistola-de-hidrogel-water-bullet': {
    description: 'Lanzador de hidrogel con mira, linterna táctica y depósito superior.',
    highlights: ['Dispara bolitas de hidrogel', 'Mira y linterna táctica', 'La caja indica 14+'],
  },
  'm416-shooting-elite': {
    description: 'Lanzador de hidrogel de cuerpo largo con mira telescópica y diseño grafiti.',
    highlights: ['Dispara bolitas de hidrogel', 'Mira telescópica', 'La caja indica 8+'],
    featured: true,
  },
  'g36-de-hidrogel': {
    description: 'Lanzador de hidrogel G36 con diseño grafiti azul, cargador naranja y depósito superior.',
    highlights: ['Dispara bolitas de hidrogel', 'Batería de 7.4 V', 'La caja indica 14+'],
  },
  'pistola-m1911': {
    description: 'Lanzador de hidrogel M1911 con linterna, depósito superior y luces de colores.',
    highlights: ['Dispara bolitas de hidrogel', 'Modo automático y manual', 'La caja indica 14+'],
  },
  'ak47-gelxshot': {
    description: 'Lanzador de hidrogel AK47 con mira telescópica y diseño grafiti de colores.',
    highlights: ['Dispara bolitas de hidrogel de 7–8 mm', 'Mira telescópica', 'La caja indica 14+'],
  },
  'm416-gelxshot': {
    description: 'Lanzador de hidrogel M416 con mira telescópica, empuñadura y diseño grafiti amarillo.',
    highlights: ['Dispara bolitas de hidrogel de 7–8 mm', 'Mira telescópica', 'La caja indica 14+'],
  },
  'disparo-de-elite': {
    description: 'Lanzador de hidrogel con diseño camuflado amarillo y depósito superior.',
    highlights: ['Dispara bolitas de hidrogel', 'Diseño camuflado', 'La caja indica 8+'],
  },
  'pistola-de-hidrogel-muffler': {
    description: 'Lanzador de hidrogel táctico con mira, culata ajustable y silenciador decorativo.',
    highlights: ['Dispara bolitas de hidrogel', 'Mira táctica', 'Silenciador decorativo'],
  },
  'rifle-francotirador': {
    description: 'Rifle francotirador de hidrogel con acabado tipo madera, mira telescópica y bípode.',
    highlights: ['Dispara bolitas de hidrogel', 'Mira telescópica y bípode', 'Acabado tipo madera'],
    featured: true,
    badge: 'top',
  },
  'mp5-crystal-bullet': {
    description: 'Lanzador de hidrogel MP5 versión táctica, negro, con mira y silenciador decorativo.',
    highlights: ['Dispara bolitas de hidrogel', 'Mira táctica', 'La caja indica 14+'],
    featured: true,
    badge: 'top',
  },
  'ak47-madera': {
    description: 'Lanzador de hidrogel AK47 eléctrico con acabado tipo madera y mira de punto rojo.',
    highlights: ['Dispara bolitas de hidrogel', 'Eléctrico', 'Acabado tipo madera'],
    featured: true,
    badge: 'top',
  },

  // ── Scooters ─────────────────────────────────────────────────────
  'scooter-de-3-ruedas': {
    description: 'Scooter de tres ruedas, estable y con manubrio ajustable, para aprender a rodar con confianza.',
    highlights: ['Tres ruedas para más estabilidad', 'Manubrio ajustable', 'Varios diseños disponibles'],
  },
  'scooter-con-humo-y-luces': {
    description: 'Scooter de tres ruedas con efecto de humo y luces. ¡El paseo más llamativo del parque!',
    highlights: ['Efecto de humo', 'Luces', 'Varios diseños disponibles'],
    featured: true,
    badge: 'top',
  },
}
