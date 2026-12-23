'use client'

import { useState } from 'react'
import { Check, MessageCircle } from 'lucide-react'
import { buildBaseGalleryImages, buildDisplayGalleryImages } from '@/lib/products/gallery-images'
import { buildWhatsAppMessageLink } from '@/lib/public-catalog/links'
import type { PublicProductDetail } from '@/lib/public-catalog/types'
import { cn } from '@/lib/utils'
import { FabricSwatch } from './fabric-swatch'
import { ProductGallery } from './product-gallery'

interface PublicProductDetailViewProps {
    product: PublicProductDetail
    whatsapp: string | null
}

const optionClass = (selected: boolean) =>
    cn(
        'min-h-11 rounded-xl border px-4 py-2 text-sm font-medium transition-colors',
        selected ? 'border-primary bg-primary text-primary-foreground' : 'border-input hover:border-primary'
    )

/** O texto do cadastro costuma vir com uma caracteristica por linha. */
function parseDescription(description: string | null) {
    const lines = (description || '').split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
    if (lines.length < 3) return { paragraphs: lines, features: [] }

    const features = lines.filter((line) => !/^caracter[ií]sticas:?$/i.test(line)).map((line) => line.replace(/^[-•*]\s*/, ''))
    return { paragraphs: [], features }
}

export function PublicProductDetailView({ product, whatsapp }: PublicProductDetailViewProps) {
    const hasSizeChoice = product.sizes.length > 1
    const [sizeId, setSizeId] = useState<string | null>(hasSizeChoice ? null : (product.sizes[0]?.id ?? null))
    const [fabricId, setFabricId] = useState(product.fabrics[0]?.id ?? null)
    const [colorId, setColorId] = useState<string | null>(null)

    const size = product.sizes.find((item) => item.id === sizeId) || null
    const fabric = product.fabrics.find((item) => item.id === fabricId) || null
    const color = fabric?.colors.find((item) => item.id === colorId) || null
    const images = buildDisplayGalleryImages(buildBaseGalleryImages(product.images), {
        id: color?.id,
        imageUrl: color?.productImageUrl,
    })
    const { paragraphs, features } = parseDescription(product.description)

    const choices = [
        size && `tamanho ${size.name}`,
        color && fabric && `tecido ${fabric.name}`,
        color && `cor ${color.name}`,
    ].filter(Boolean)
    const whatsappLink = buildWhatsAppMessageLink(
        whatsapp,
        `Olá! Tenho interesse no modelo ${product.name}${choices.length ? ` (${choices.join(', ')})` : ''}. Vi no catálogo online.`
    )
    const summary = [hasSizeChoice && size?.name, color?.name].filter(Boolean).join(', ')

    return (
        <div>
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-14">
                <div className="min-w-0 lg:sticky lg:top-24">
                    <ProductGallery key={color?.productImageUrl || 'base'} images={images} productName={product.name} />
                </div>

                <div className="min-w-0 space-y-9">
                    <div>
                        <h1 className="vitrine-wide text-3xl font-semibold leading-[1.1] lg:text-[2.6rem]">{product.name}</h1>
                        {!hasSizeChoice && size && <p className="mt-3 text-lg text-muted-foreground">{size.name}</p>}
                    </div>

                    {hasSizeChoice && (
                        <section>
                            <h2 className="mb-3 font-semibold">Tamanho</h2>
                            <div className="flex flex-wrap gap-2">
                                {product.sizes.map((item) => (
                                    <button
                                        key={item.id}
                                        type="button"
                                        aria-pressed={item.id === sizeId}
                                        onClick={() => setSizeId(item.id === sizeId ? null : item.id)}
                                        className={optionClass(item.id === sizeId)}
                                    >
                                        {item.name}
                                    </button>
                                ))}
                            </div>
                        </section>
                    )}

                    <section>
                        <h2 className="font-semibold">
                            {product.fabrics.length > 1 ? 'Tecido e cor' : `Cores em ${fabric?.name}`}
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">Toque em uma cor para ver o tecido de perto.</p>

                        {product.fabrics.length > 1 && (
                            <div className="mt-4 flex flex-wrap gap-2">
                                {product.fabrics.map((item) => (
                                    <button
                                        key={item.id}
                                        type="button"
                                        aria-pressed={item.id === fabricId}
                                        onClick={() => {
                                            setFabricId(item.id)
                                            setColorId(null)
                                        }}
                                        className={optionClass(item.id === fabricId)}
                                    >
                                        {item.name}
                                    </button>
                                ))}
                            </div>
                        )}

                        {fabric && (
                            <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(5.25rem,1fr))] gap-x-3 gap-y-4">
                                {fabric.colors.map((item) => {
                                    const selected = item.id === colorId
                                    return (
                                        <button
                                            key={item.id}
                                            type="button"
                                            aria-pressed={selected}
                                            onClick={() => setColorId(selected ? null : item.id)}
                                            className="group self-start rounded-lg text-left"
                                        >
                                            <span className="relative block">
                                                <FabricSwatch
                                                    swatchUrl={item.swatchUrl}
                                                    hexCode={item.hexCode}
                                                    edge="small"
                                                    sizes="100px"
                                                    maxWidth={480}
                                                    className={cn(
                                                        'aspect-square w-full transition-transform',
                                                        selected ? 'scale-95' : 'group-hover:scale-105'
                                                    )}
                                                />
                                                {selected && (
                                                    <span className="absolute left-1/2 top-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-primary">
                                                        <Check className="h-4 w-4" strokeWidth={3} />
                                                    </span>
                                                )}
                                            </span>
                                            <span className={cn('mt-1.5 block text-xs leading-snug', selected ? 'font-semibold' : 'text-muted-foreground')}>
                                                {item.name}
                                            </span>
                                        </button>
                                    )
                                })}
                            </div>
                        )}

                        <div aria-live="polite">
                            {color && fabric && (
                                <figure key={color.id} className="vitrine-reveal mt-6">
                                    <FabricSwatch
                                        swatchUrl={color.swatchUrl}
                                        hexCode={color.hexCode}
                                        edge="wide"
                                        sizes="(min-width: 1024px) 480px, 100vw"
                                        maxWidth={1200}
                                        className="aspect-2/1 w-full"
                                    />
                                    <figcaption className="mt-3">
                                        <span className="block font-semibold">{color.name}</span>
                                        {fabric.description && (
                                            <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                                                {fabric.description}
                                            </span>
                                        )}
                                    </figcaption>
                                </figure>
                            )}
                        </div>
                    </section>

                    {whatsappLink && (
                        <a
                            href={whatsappLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hidden h-14 w-full items-center justify-center gap-2.5 rounded-xl bg-[#0f7a3f] px-6 font-semibold text-white transition-colors hover:bg-[#0b6232] lg:flex"
                        >
                            <MessageCircle className="h-5 w-5" />
                            Perguntar no WhatsApp
                        </a>
                    )}

                    {(paragraphs.length > 0 || features.length > 0) && (
                        <section>
                            <h2 className="mb-3 font-semibold">Sobre o modelo</h2>
                            {paragraphs.map((paragraph) => (
                                <p key={paragraph} className="mb-2 leading-relaxed text-muted-foreground">
                                    {paragraph}
                                </p>
                            ))}
                            {features.length > 0 && (
                                <ul className="divide-y border-y">
                                    {features.map((feature, index) => (
                                        <li key={index} className="py-3 text-sm leading-relaxed">
                                            {feature}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    )}
                </div>
            </div>

            {whatsappLink && (
                <div className="sticky bottom-0 z-30 -mx-4 mt-8 border-t bg-background px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 sm:-mx-6 sm:px-6 lg:hidden">
                    {summary && <p className="mb-2 truncate text-sm text-muted-foreground">Sua escolha: {summary}</p>}
                    <a
                        href={whatsappLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex h-13 w-full items-center justify-center gap-2.5 rounded-xl bg-[#0f7a3f] font-semibold text-white"
                    >
                        <MessageCircle className="h-5 w-5" />
                        Perguntar no WhatsApp
                    </a>
                </div>
            )}
        </div>
    )
}
