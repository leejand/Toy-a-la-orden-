import { TLink } from '@/components/fx/page-transition'
import { ProductVisual } from './product-visual'
import { ProductBadge } from './product-badge'
import { addToCart } from './add-to-cart'
import { ageLabel, formatPrice, getCategory, type Product } from '@/data/catalog'
import { cn } from '@/lib/utils'

export function ProductCard({ product, index = 0, className }: { product: Product; index?: number; className?: string }) {
  const category = getCategory(product.category)
  return (
    <article
      className={cn(
        'group sticker-card relative flex flex-col overflow-hidden transition-[translate,box-shadow] duration-500 ease-[var(--ease-bounce)] hover:-translate-y-2 hover:shadow-[0_12px_0_0_#151837]',
        'animate-in fade-in slide-in-from-bottom-6 fill-mode-both duration-700',
        className,
      )}
      style={{ animationDelay: `${Math.min(index, 12) * 45}ms` }}
      data-testid="product-card"
    >
      <TLink
        to="/catalogo/$slug"
        params={{ slug: product.slug }}
        className="relative block aspect-[5/4] border-b-[3px] border-tinta"
        style={{ backgroundColor: product.bg }}
        tabIndex={-1}
        aria-hidden
      >
        <span className="bg-confeti-claro absolute inset-0 opacity-20 mix-blend-multiply" />
        <span className="absolute inset-[10%] block transition-transform duration-700 ease-[var(--ease-bounce)] group-hover:-translate-y-2 group-hover:-rotate-6 group-hover:scale-110">
          <ProductVisual product={product} />
        </span>
      </TLink>
      {product.badge && <ProductBadge product={product} className="absolute top-3 left-3" />}

      <div className="flex flex-1 flex-col p-4 md:p-5">
        <p className="text-[13px] font-semibold tracking-[0.12em] text-tinta/75 uppercase">
          {category?.short} · {ageLabel(product)}
        </p>
        <h3 className="mt-1 font-display text-xl leading-tight text-morado">
          <TLink to="/catalogo/$slug" params={{ slug: product.slug }} className="after:absolute after:inset-0 focus-visible:outline-none">
            {product.name}
          </TLink>
        </h3>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-4">
          <div className="leading-none">
            {product.oldPrice && (
              <p className="text-sm text-tinta/70 line-through">{formatPrice(product.oldPrice)}</p>
            )}
            <p className="font-display text-xl whitespace-nowrap text-tinta md:text-2xl">{formatPrice(product.price)}</p>
          </div>
          <button
            type="button"
            onClick={() => addToCart(product)}
            className="btn-toy relative z-10 h-11 shrink-0 px-3.5 text-[15px] whitespace-nowrap"
            aria-label={`Agregar ${product.name} al pedido`}
            data-testid="add-to-cart"
          >
            <span>¡Lo quiero!</span>
          </button>
        </div>
      </div>
    </article>
  )
}
