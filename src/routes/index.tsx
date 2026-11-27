import { createFileRoute } from '@tanstack/react-router'
import { Hero } from '@/components/home/hero'
import { RailBand } from '@/components/home/rail-band'
import { IntroLines } from '@/components/home/intro-lines'
import { Showcase } from '@/components/home/showcase'
import { About } from '@/components/home/about'
import { Pandilla } from '@/components/home/pandilla'
import { HowToOrder } from '@/components/home/how-to-order'
import { BoxyWalker } from '@/components/fx/boxy-walker'

export const Route = createFileRoute('/')({
  component: Home,
})

/** Línea fina entre secciones (como el separador de la referencia) */
function Rule() {
  return (
    <div className="mx-auto max-w-7xl px-4 md:px-8" aria-hidden>
      <div className="rule" />
    </div>
  )
}

function Home() {
  return (
    <>
      <Hero />
      <RailBand tone="amarillo" />
      <IntroLines />
      <Rule />
      <Showcase />
      <Rule />
      <About />
      <RailBand tone="rojo" reverse words={['Osito Miel', 'Bloqui', 'Dino Tito', 'Boxy', '¡A la orden!']} />
      <Pandilla />
      <Rule />
      <HowToOrder />
      <BoxyWalker />
    </>
  )
}
