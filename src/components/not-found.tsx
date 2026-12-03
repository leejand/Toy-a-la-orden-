import { TLink } from '@/components/fx/page-transition'

export function NotFound() {
  return (
    <section className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 pt-28 pb-16 text-center">
      <title>Página no encontrada · Toy a la Orden</title>
      <meta name="robots" content="noindex" />
      <img src="/brand/boxy/sorprendido.webp" alt="Boxy sorprendido" className="h-48 w-auto animate-float" />
      <h1 className="title-logo text-6xl md:text-8xl">¡Uy! 404</h1>
      <p className="max-w-md text-xl text-white">Esta página se escondió en la caja de juguetes. ¡Volvamos a jugar!</p>
      <div className="flex flex-wrap justify-center gap-3">
        <TLink to="/" className="btn-toy h-14 px-7 text-lg">
          Ir al inicio
        </TLink>
        <TLink to="/catalogo" className="btn-toy h-14 px-7 text-lg" data-variant="blanco">
          Ver catálogo
        </TLink>
      </div>
    </section>
  )
}
