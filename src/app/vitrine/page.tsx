import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { FabricBand } from '@/components/public-catalog/fabric-band'
import { ProductResults, ProductSections } from '@/components/public-catalog/product-sections'
import { PublicCatalogFiltersBar } from '@/components/public-catalog/public-catalog-filters'
import { PUBLIC_CATALOG_PATH, buildPublicCatalogHref } from '@/lib/public-catalog/links'
import {
    getPublicCatalogFilters,
    getPublicCatalogSettings,
    listPublicFabricSamples,
    listPublicProducts,
    parsePublicCatalogQuery,
} from '@/lib/public-catalog/queries'

const pageLinkClass =
    'flex h-11 items-center gap-1 rounded-xl border border-input px-4 text-sm font-medium transition-colors hover:bg-muted'

export default async function PublicCatalogPage({
    searchParams,
}: {
    searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
    const [settings, params] = await Promise.all([getPublicCatalogSettings(), searchParams])
    if (!settings) notFound()

    const query = parsePublicCatalogQuery(params)
    const isBrowsing = !query.search && !query.category && !query.size && !query.fabric && query.sort === 'default'
    const [filters, { products, total, totalPages }, fabricSamples] = await Promise.all([
        getPublicCatalogFilters(),
        listPublicProducts(query),
        isBrowsing ? listPublicFabricSamples() : [],
    ])

    return (
        <>
            <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 md:pb-24 lg:px-8">
                <div className="grid gap-3 pb-5 pt-6 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] md:items-end md:gap-12 md:pb-6 md:pt-10">
                    <h1 className="vitrine-wide text-[2rem] font-semibold leading-[1.08] md:text-4xl lg:text-5xl">
                        Conheça nossos estofados de perto
                    </h1>
                    <p className="max-w-md leading-relaxed text-muted-foreground md:pb-1.5 md:text-lg">
                        Veja as fotos, os tamanhos e a textura de cada tecido antes de escolher.
                    </p>
                </div>

                <PublicCatalogFiltersBar filters={filters} query={query} />

                <div className="pt-6 md:pt-8">
                    {products.length === 0 ? (
                        <div className="py-20">
                            <h2 className="vitrine-wide text-2xl font-semibold">Nenhum modelo encontrado</h2>
                            <p className="mt-2 text-muted-foreground">Tente outro nome ou volte para a lista completa.</p>
                            <Link
                                href={PUBLIC_CATALOG_PATH}
                                className="mt-6 inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground"
                            >
                                Ver todos os modelos
                            </Link>
                        </div>
                    ) : isBrowsing ? (
                        <ProductSections products={products} />
                    ) : (
                        <>
                            <p className="mb-5 text-sm text-muted-foreground" aria-live="polite">
                                {total} {total === 1 ? 'modelo' : 'modelos'}
                            </p>
                            <ProductResults products={products} />
                        </>
                    )}

                    {totalPages > 1 && products.length > 0 && (
                        <nav className="mt-12 flex items-center justify-center gap-4" aria-label="Páginas">
                            {query.page > 1 && (
                                <Link href={buildPublicCatalogHref(query, { page: query.page - 1 })} className={pageLinkClass}>
                                    <ChevronLeft className="h-4 w-4" />
                                    Anterior
                                </Link>
                            )}
                            <span className="text-sm text-muted-foreground">
                                {query.page} de {totalPages}
                            </span>
                            {query.page < totalPages && (
                                <Link href={buildPublicCatalogHref(query, { page: query.page + 1 })} className={pageLinkClass}>
                                    Próxima
                                    <ChevronRight className="h-4 w-4" />
                                </Link>
                            )}
                        </nav>
                    )}
                </div>
            </div>

            <FabricBand samples={fabricSamples} />
        </>
    )
}
