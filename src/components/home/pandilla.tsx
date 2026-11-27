import { useRef } from 'react'
import { ArrowRight } from 'lucide-react'
import { useScrollFx } from '@/hooks/use-scroll-fx'
import { TLink } from '@/components/fx/page-transition'
import type { CategoryId } from '@/data/catalog'

const gang: {
  name: string
  img: string
  text: string
  section: string
  cat: CategoryId
  bg: string
}[] = [
  {
    name: 'Osito Miel',
    img: '/brand/pandilla/osito_miel.webp',
    text: 'Tierno, alegre y abrazador. Siempre listo con su mochila amarilla.',
    section: 'Peluches y bebés',
    cat: 'peluches',
    bg: '#E1760A',
  },
  {
    name: 'Bloqui',
    img: '/brand/pandilla/bloqui.webp',
    text: 'Creativo, pícaro y constructor. Siempre armando algo nuevo.',
    section: 'Construcción y didácticos',
    cat: 'construccion',
    bg: '#D50423',
  },
  {
    name: 'Dino Tito',
    img: '/brand/pandilla/dino_tito.webp',
    text: 'Valiente, sonriente y aventurero. Ruge de pura emoción.',
    section: 'Aventura y figuras de acción',
    cat: 'aventura',
    bg: '#92C918',
  },
]

export function Pandilla() {
  const ref = useRef<HTMLElement>(null)
  useScrollFx(ref)
  return (
    <section ref={ref} id="pandilla" data-boxy-pose="cool" data-boxy-say="¡Esta es mi pandilla!" aria-labelledby="pandilla-title" className="relative px-4 py-24 md:px-8 md:py-32">
      <div className="mx-auto max-w-7xl">
        <div className="mb-16 text-center md:mb-20">
          <p data-reveal className="text-sm font-bold tracking-[0.3em] text-amarillo uppercase">
            Conoce a los amigos de Boxy
          </p>
          <h2 id="pandilla-title" data-reveal="0.05" className="mt-3 font-display text-5xl leading-none text-white md:text-7xl">
            La pandilla de Boxy
          </h2>
          <p data-reveal="0.1" className="mx-auto mt-5 max-w-xl text-lg text-white/85 md:text-xl">
            Cada amigo es una sección de la tienda. Elige tu favorito y descubre sus juguetes.
          </p>
        </div>

        <ul className="grid gap-x-10 gap-y-20 md:grid-cols-3">
          {gang.map((g, i) => (
            <li key={g.name} data-reveal={i * 0.1} className={i === 1 ? 'md:mt-20' : ''}>
              <TLink
                to="/catalogo"
                search={{ cat: g.cat }}
                className="group flex flex-col items-center text-center"
                data-testid="pandilla-card"
              >
                <span className="relative grid aspect-square w-full max-w-[300px] place-items-center">
                  <span
                    aria-hidden
                    className="absolute inset-[8%] scale-[0.82] rounded-full transition-transform duration-500 ease-[var(--ease-bounce)] group-hover:scale-100"
                    style={{ backgroundColor: g.bg }}
                  />
                  <img
                    src={g.img}
                    alt={g.name}
                    loading="lazy"
                    className="relative h-[84%] w-auto animate-bob transition-[scale,rotate] duration-500 ease-[var(--ease-bounce)] group-hover:scale-105 group-hover:-rotate-3"
                    style={{ animationDelay: `${i * -0.7}s` }}
                  />
                </span>
                <h3 className="mt-6 font-display text-3xl text-amarillo">{g.name}</h3>
                <p className="mt-1 text-xs font-bold tracking-[0.2em] text-white/75 uppercase">{g.section}</p>
                <p className="mt-3 max-w-xs text-lg leading-snug text-white/85">{g.text}</p>
                <span className="btn-line mt-5 text-sm">
                  Ver juguetes <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </span>
              </TLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
