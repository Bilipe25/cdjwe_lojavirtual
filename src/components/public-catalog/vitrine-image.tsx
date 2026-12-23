import { PUBLIC_IMAGE_WIDTHS, publicImageUrl, type PublicImageWidth } from '@/lib/public-catalog/images'

interface VitrineImageProps {
    src: string
    alt: string
    sizes: string
    className?: string
    priority?: boolean
    maxWidth?: PublicImageWidth
}

/** `next/image` esta sem otimizacao neste projeto; aqui o srcset vem de /vitrine/imagem. */
export function VitrineImage({ src, alt, sizes, className, priority, maxWidth = 1800 }: VitrineImageProps) {
    const widths = PUBLIC_IMAGE_WIDTHS.filter((width) => width <= maxWidth)

    return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
            src={publicImageUrl(src, widths[Math.min(2, widths.length - 1)])}
            srcSet={widths.map((width) => `${publicImageUrl(src, width)} ${width}w`).join(', ')}
            sizes={sizes}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : undefined}
            decoding="async"
            className={className}
        />
    )
}
