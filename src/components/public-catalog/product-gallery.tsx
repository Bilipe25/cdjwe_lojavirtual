'use client'

import { useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { Armchair, ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react'
import { publicImageUrl } from '@/lib/public-catalog/images'
import { cn } from '@/lib/utils'
import { VitrineImage } from './vitrine-image'

const ProductLightbox = dynamic(() => import('./product-lightbox'), { ssr: false })

interface ProductGalleryProps {
    images: { id: string; url: string }[]
    productName: string
}

const arrowClass =
    'absolute top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xl bg-white text-primary shadow-md transition-opacity disabled:opacity-0 md:flex'

export function ProductGallery({ images, productName }: ProductGalleryProps) {
    const trackRef = useRef<HTMLDivElement>(null)
    const [index, setIndex] = useState(0)
    const [lightboxOpen, setLightboxOpen] = useState(false)

    if (images.length === 0) {
        return (
            <div className="flex aspect-4/3 items-center justify-center rounded-2xl bg-muted">
                <Armchair className="h-16 w-16 text-muted-foreground/40" />
            </div>
        )
    }

    const goTo = (next: number) => {
        const track = trackRef.current
        if (track) track.scrollTo({ left: next * track.clientWidth, behavior: 'smooth' })
    }

    const handleScroll = () => {
        const track = trackRef.current
        if (track) setIndex(Math.round(track.scrollLeft / track.clientWidth))
    }

    return (
        <div>
            <div className="relative -mx-4 overflow-hidden bg-muted sm:mx-0 sm:rounded-2xl">
                <div
                    ref={trackRef}
                    onScroll={handleScroll}
                    className="hide-scrollbar flex aspect-4/3 snap-x snap-mandatory overflow-x-auto"
                >
                    {images.map((image, imageIndex) => (
                        <button
                            key={image.id}
                            type="button"
                            tabIndex={imageIndex === index ? 0 : -1}
                            onClick={() => setLightboxOpen(true)}
                            aria-label={`Ampliar foto ${imageIndex + 1} de ${images.length}`}
                            className="relative h-full w-full shrink-0 cursor-zoom-in snap-center overflow-hidden -outline-offset-4!"
                        >
                            {/* A foto aparece inteira; a sobra e preenchida com ela mesma desfocada. */}
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={publicImageUrl(image.url, 160)}
                                alt=""
                                className="absolute inset-0 h-full w-full scale-125 object-cover opacity-70 blur-2xl"
                            />
                            <VitrineImage
                                src={image.url}
                                alt={`${productName}, foto ${imageIndex + 1}`}
                                sizes="(min-width: 1280px) 740px, (min-width: 1024px) 58vw, 100vw"
                                priority={imageIndex === 0}
                                className="relative h-full w-full object-contain"
                            />
                        </button>
                    ))}
                </div>

                {images.length > 1 && (
                    <>
                        <button type="button" aria-label="Foto anterior" disabled={index === 0} onClick={() => goTo(index - 1)} className={cn(arrowClass, 'left-4')}>
                            <ChevronLeft className="h-5 w-5" />
                        </button>
                        <button type="button" aria-label="Próxima foto" disabled={index === images.length - 1} onClick={() => goTo(index + 1)} className={cn(arrowClass, 'right-4')}>
                            <ChevronRight className="h-5 w-5" />
                        </button>
                        <span className="absolute bottom-3 left-3 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold tabular-nums text-primary md:hidden">
                            {index + 1} de {images.length}
                        </span>
                    </>
                )}
                <span aria-hidden className="pointer-events-none absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-primary">
                    <Maximize2 className="h-4 w-4" />
                </span>
            </div>

            {images.length > 1 && (
                <div className="mt-3 hidden gap-3 md:flex">
                    {images.map((image, imageIndex) => (
                        <button
                            key={image.id}
                            type="button"
                            onClick={() => goTo(imageIndex)}
                            aria-label={`Ver foto ${imageIndex + 1}`}
                            aria-current={imageIndex === index}
                            className={cn(
                                'h-20 w-24 overflow-hidden rounded-xl bg-muted transition-opacity',
                                imageIndex === index ? 'ring-2 ring-primary ring-offset-2' : 'opacity-65 hover:opacity-100'
                            )}
                        >
                            <VitrineImage src={image.url} alt="" sizes="96px" maxWidth={480} className="h-full w-full object-cover" />
                        </button>
                    ))}
                </div>
            )}

            {lightboxOpen && (
                <ProductLightbox
                    slides={images.map((image) => ({ src: publicImageUrl(image.url, 1800), alt: productName }))}
                    index={index}
                    onIndexChange={goTo}
                    onClose={() => setLightboxOpen(false)}
                />
            )}
        </div>
    )
}
