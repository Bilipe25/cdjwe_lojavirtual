import type { PublicProductSummary } from '@/lib/public-catalog/types'
import { ProductTile } from './product-tile'

// Sofas sao largos e pedem fotos largas; as demais pecas cabem em quadrados.
const isWideCategory = (name: string | null) => /sof[aá]/i.test(name || '')

const WIDE_SIZES = '(min-width: 1280px) 400px, (min-width: 768px) 33vw, 100vw'
const HALF_SIZES = '(min-width: 1280px) 600px, (min-width: 768px) 50vw, 100vw'
const LEAD_SIZES = '(min-width: 1280px) 820px, (min-width: 768px) 66vw, 100vw'
const STANDARD_SIZES = '(min-width: 1280px) 300px, (min-width: 768px) 25vw, 50vw'

function WideGrid({ products, priority }: { products: PublicProductSummary[]; priority: boolean }) {
    const pairs = products.length % 2 === 0 && products.length % 3 !== 0
    const hasLead = !pairs && products.length >= 3

    return (
        <div className={`grid grid-cols-1 gap-x-5 gap-y-8 ${pairs ? 'md:grid-cols-2' : 'md:grid-cols-3'}`}>
            {products.map((product, index) => {
                const isLead = hasLead && index === 0
                return (
                    <ProductTile
                        key={product.id}
                        product={product}
                        shape={isLead ? 'lead' : 'wide'}
                        sizes={isLead ? LEAD_SIZES : pairs ? HALF_SIZES : WIDE_SIZES}
                        priority={priority && index < 2}
                        className={isLead ? 'md:col-span-2 md:row-span-2' : undefined}
                    />
                )
            })}
        </div>
    )
}

/** Vitrine completa, separada por categoria. */
export function ProductSections({ products }: { products: PublicProductSummary[] }) {
    const groups = new Map<string, PublicProductSummary[]>()
    for (const product of products) {
        const name = product.categoryName || 'Outros modelos'
        groups.set(name, [...(groups.get(name) || []), product])
    }

    return (
        <div className="space-y-14 md:space-y-20">
            {Array.from(groups, ([name, items], index) =>
                isWideCategory(name) ? (
                    <section key={name} aria-label={name}>
                        <h2 className="vitrine-wide mb-5 text-2xl font-semibold md:text-3xl">{name}</h2>
                        <WideGrid products={items} priority={index === 0} />
                    </section>
                ) : (
                    <section key={name} aria-label={name} className="grid gap-5 md:grid-cols-4">
                        <h2 className="vitrine-wide text-2xl font-semibold md:text-3xl">{name}</h2>
                        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:col-span-3 md:grid-cols-3 md:gap-x-5">
                            {items.map((product, itemIndex) => (
                                <ProductTile
                                    key={product.id}
                                    product={product}
                                    shape="standard"
                                    sizes={STANDARD_SIZES}
                                    priority={index === 0 && itemIndex < 3}
                                />
                            ))}
                        </div>
                    </section>
                )
            )}
        </div>
    )
}

/** Resultado de busca ou filtro. */
export function ProductResults({ products }: { products: PublicProductSummary[] }) {
    if (products.every((product) => isWideCategory(product.categoryName))) {
        return <WideGrid products={products} priority />
    }

    return (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-5 lg:grid-cols-4">
            {products.map((product, index) => (
                <ProductTile
                    key={product.id}
                    product={product}
                    shape="standard"
                    sizes={STANDARD_SIZES}
                    priority={index < 4}
                    showCategory
                />
            ))}
        </div>
    )
}
