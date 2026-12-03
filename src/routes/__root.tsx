/// <reference types="vite/client" />
import type { ReactNode } from 'react'
import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router'
import appCss from '@/styles.css?url'
// Fuentes latinas (las únicas que usa el español): se precargan para que lleguen junto al CSS y el texto no salte al cambiar de fuente
import titanLatin from '@fontsource/titan-one/files/titan-one-latin-400-normal.woff2?url'
import fredokaLatin from '@fontsource-variable/fredoka/files/fredoka-latin-wght-normal.woff2?url'
import { SmoothScroll } from '@/components/fx/smooth-scroll'
import { introSeenScript, PageTransitionProvider } from '@/components/fx/page-transition'
import { OffscreenAnimations } from '@/components/fx/offscreen-animations'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { CartSheet } from '@/components/shop/cart-sheet'
import { FloatingCart } from '@/components/shop/floating-cart'
import { Toaster } from '@/components/ui/sonner'
import { absoluteUrl, site } from '@/config/site'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      { title: `${site.name} · Juguetería en ${site.city}` },
      { name: 'description', content: site.description },
      { name: 'theme-color', content: '#0070D6' },
      { property: 'og:type', content: 'website' },
      { property: 'og:title', content: `${site.name} · ${site.slogan}` },
      { property: 'og:description', content: site.description },
      { property: 'og:image', content: absoluteUrl('/og.jpg') },
      { property: 'og:locale', content: 'es_CO' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    links: [
      { rel: 'preload', as: 'font', type: 'font/woff2', href: titanLatin, crossOrigin: 'anonymous' },
      { rel: 'preload', as: 'font', type: 'font/woff2', href: fredokaLatin, crossOrigin: 'anonymous' },
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
      { rel: 'icon', type: 'image/png', href: '/favicon-32.png', sizes: '32x32' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      { rel: 'preload', as: 'image', href: '/brand/boxy/principal.webp' },
    ],
    scripts: [{ children: introSeenScript }],
  }),
  shellComponent: RootDocument,
  component: RootLayout,
})

function RootLayout() {
  return (
    <SmoothScroll>
      <PageTransitionProvider>
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[200] focus:rounded-full focus:bg-amarillo focus:px-5 focus:py-3 focus:font-semibold"
        >
          Saltar al contenido
        </a>
        <Header />
        <main id="contenido" tabIndex={-1} className="outline-none">
          <Outlet />
        </main>
        <Footer />
        <CartSheet />
        <FloatingCart />
        <OffscreenAnimations />
        {/* Los toasts quedan por encima del botón flotante y de la barra de compra móvil (más el área segura) */}
        <Toaster
          position="bottom-center"
          offset={{ bottom: 'calc(96px + env(safe-area-inset-bottom))' }}
          mobileOffset={{ bottom: 'calc(92px + env(safe-area-inset-bottom))', left: 12, right: 12 }}
        />
      </PageTransitionProvider>
    </SmoothScroll>
  )
}

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="es-CO" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
