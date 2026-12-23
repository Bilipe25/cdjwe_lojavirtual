import Link from 'next/link'
import { Armchair } from 'lucide-react'
import { PUBLIC_CATALOG_PATH } from '@/lib/public-catalog/links'
import type { PublicProductSummary } from '@/lib/public-catalog/types'
import { cn } from '@/lib/utils'
import { LinkPending } from './link-pending'
import { VitrineImage } from './vitrine-image'

interface ProductTileProps {
    product: PublicProductSummary
    /** `lead` ocupa a altura toda da celula; `wide` para sofas; `standard` para as demais pecas. */
    shape: 'lead' | 'wide' | 'standard'
    sizes: string
    priority?: boolean
    showCategory?: boolean
    className?: string
}

export function ProductTile({ product, shape, sizes, priority, showCategory, className }: ProductTileProps) {
    const sizeText =
        product.sizeLabels.length > 1 ? `${product.sizeLabels.length} tamanhos` : product.sizeLabels[0] || null
    const details = [showCategory && product.categoryName, sizeText].filter(Boolean).join(', ')

    return (
        <Link
            href={`${PUBLIC_CATALOG_PATH}/${product.id}`}
            className={cn('group flex min-w-0 flex-col rounded-2xl', className)}
        >
            <span
                className={cn(
                    'relative block w-full overflow-hidden rounded-2xl bg-muted',
                    shape === 'standard' ? 'aspect-square' : 'aspect-3/2',
                    shape === 'lead' && 'md:aspect-auto md:min-h-0 md:flex-1'
                )}
            >
                {product.imageUrl ? (
                    <VitrineImage
                        src={product.imageUrl}
                        alt={product.name}
                        sizes={sizes}
                        priority={priority}
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                ) : (
                    <span className="flex h-full w-full items-center justify-center">
                        <Armchair className="h-12 w-12 text-muted-foreground/40" />
                    </span>
                )}
                {product.isFeatured && (
                    <span className="absolute left-3 top-3 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-primary">
                        Destaque
                    </span>
                )}
                <LinkPending />
            </span>
            <span className="block pt-3">
                <span
                    className={cn(
                        'block font-semibold leading-snug underline-offset-4 group-hover:underline',
                        shape === 'lead' ? 'text-lg md:text-2xl' : shape === 'wide' ? 'text-lg' : 'text-base'
                    )}
                >
                    {product.name}
                </span>
                {details && <span className="mt-0.5 block text-sm text-muted-foreground">{details}</span>}
            </span>
        </Link>
    )
}
