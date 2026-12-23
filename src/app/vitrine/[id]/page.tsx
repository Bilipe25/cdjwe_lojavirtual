import type { Metadata } from 'next'
import { headers } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ProductResults } from '@/components/public-catalog/product-sections'
import { PublicProductDetailView } from '@/components/public-catalog/public-product-detail'
import { ShareButton } from '@/components/public-catalog/share-button'
import { publicImageUrl } from '@/lib/public-catalog/images'
import { PUBLIC_CATALOG_PATH } from '@/lib/public-catalog/links'
import { getPublicCatalogSettings, getPublicProduct, listRelatedPublicProducts } from '@/lib/public-catalog/queries'

interface PublicProductPageProps {
    params: Promise<{ id: string }>
}

async function loadProduct(params: PublicProductPageProps['params']) {
    const { id } = await params
    const settings = await getPublicCatalogSettings()
    if (!settings) return null

    const product = await getPublicProduct(id)
    return product ? { settings, product } : null
}

export async function generateMetadata({ params }: PublicProductPageProps): Promise<Metadata> {
    const data = await loadProduct(params)
    if (!data) return {}

    const { settings, product } = data
    const title = `${product.name} | ${settings.name}`
    const description =
        product.description?.slice(0, 160) || 'Veja fotos, tamanhos, tecidos e cores disponíveis.'
    const image = product.images[0]?.url || settings.logoUrl

    // Mensageiros ignoram fotos pesadas na previa do link, por isso a versao reduzida.
    const requestHeaders = await headers()
    const host = requestHeaders.get('x-forwarded-host') || requestHeaders.get('host')
    const protocol = requestHeaders.get('x-forwarded-proto') || 'https'

    return {
        metadataBase: host ? new URL(`${protocol.split(',')[0]}://${host}`) : undefined,
        title: { absolute: title },
        description,
        openGraph: {
            title,
            description,
            type: 'website',
            locale: 'pt_BR',
            siteName: settings.name,
            images: image ? [{ url: host ? publicImageUrl(image, 1200, 'jpeg') : image, alt: product.name }] : undefined,
        },
    }
}

export default async function PublicProductPage({ params }: PublicProductPageProps) {
    const data = await loadProduct(params)
    if (!data) notFound()

    const { product, settings } = data
    const related = await listRelatedPublicProducts(product)

    return (
        <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 md:pb-24 lg:px-8">
            <div className="flex items-center justify-between gap-4 py-2 md:py-4">
                <nav aria-label="Você está em" className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
                    <Link href={PUBLIC_CATALOG_PATH} className="flex h-11 items-center hover:text-foreground hover:underline">
                        Todos os modelos
                    </Link>
                    {product.categoryId && product.categoryName && (
                        <>
                            <span aria-hidden>/</span>
                            <Link
                                href={`${PUBLIC_CATALOG_PATH}?category=${product.categoryId}`}
                                className="flex h-11 items-center truncate hover:text-foreground hover:underline"
                            >
                                {product.categoryName}
                            </Link>
                        </>
                    )}
                </nav>
                <ShareButton title={product.name} />
            </div>

            <PublicProductDetailView product={product} whatsapp={settings.whatsapp} />

            {related.length > 0 && (
                <section className="mt-16 md:mt-24">
                    <h2 className="vitrine-wide mb-5 text-2xl font-semibold md:text-3xl">Veja também</h2>
                    <ProductResults products={related} />
                </section>
            )}
        </div>
    )
}
