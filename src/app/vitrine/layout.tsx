import type { Metadata } from 'next'
import { Archivo } from 'next/font/google'
import Link from 'next/link'
import { MessageCircle } from 'lucide-react'
import { VitrineImage } from '@/components/public-catalog/vitrine-image'
import { PUBLIC_CATALOG_PATH, buildWhatsAppMessageLink } from '@/lib/public-catalog/links'
import { getPublicCatalogSettings } from '@/lib/public-catalog/queries'
import './vitrine.css'

const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-vitrine', display: 'swap' })

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
    const settings = await getPublicCatalogSettings()
    if (!settings) {
        return { title: { absolute: 'Catálogo indisponível' }, description: null, robots: { index: false } }
    }

    const title = `Catálogo | ${settings.name}`
    const description = 'Conheça nossos modelos, tamanhos, tecidos e cores.'

    return {
        title: { absolute: title },
        description,
        keywords: null,
        openGraph: {
            title,
            description,
            type: 'website',
            locale: 'pt_BR',
            siteName: settings.name,
            images: settings.logoUrl ? [settings.logoUrl] : undefined,
        },
    }
}

export default async function PublicCatalogLayout({ children }: { children: React.ReactNode }) {
    const settings = await getPublicCatalogSettings()
    const whatsappLink = buildWhatsAppMessageLink(
        settings?.whatsapp ?? null,
        'Olá! Vi o catálogo online e gostaria de mais informações.'
    )
    const instagramLink = !settings?.instagram
        ? null
        : /^https?:\/\//i.test(settings.instagram)
          ? settings.instagram
          : `https://instagram.com/${settings.instagram.replace('@', '')}`
    const location = [settings?.city, settings?.state].filter(Boolean).join(' - ')

    return (
        <div className={`vitrine ${archivo.variable} flex min-h-[100dvh] flex-col bg-background text-foreground`}>
            <header className="sticky top-0 z-40 bg-background">
                <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 md:h-16 lg:px-8">
                    <Link href={PUBLIC_CATALOG_PATH} className="flex min-w-0 items-center" aria-label="Início do catálogo">
                        {settings?.logoUrl ? (
                            <VitrineImage
                                src={settings.logoUrl}
                                alt={settings.name}
                                sizes="110px"
                                maxWidth={480}
                                priority
                                className="h-9 w-auto max-w-36 object-contain object-left md:h-10"
                            />
                        ) : (
                            <span className="vitrine-wide truncate text-lg font-semibold">{settings?.name || 'Catálogo'}</span>
                        )}
                    </Link>
                    <Link
                        href="/login"
                        prefetch={false}
                        className="flex h-11 shrink-0 items-center rounded-xl px-3 text-sm font-medium transition-colors hover:bg-muted"
                    >
                        Sou lojista
                    </Link>
                </div>
            </header>

            <main id="main-content" className="flex-1">
                {children}
            </main>

            {settings && (
                <footer className="bg-secondary">
                    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
                        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                            <div>
                                <h2 className="vitrine-wide text-2xl font-semibold md:text-3xl">Quer saber mais?</h2>
                                <p className="mt-2 max-w-md text-muted-foreground">
                                    Conte qual modelo você gostou e tire suas dúvidas com a nossa equipe.
                                </p>
                            </div>
                            {whatsappLink && (
                                <a
                                    href={whatsappLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex h-13 items-center justify-center gap-2.5 rounded-xl bg-primary px-6 font-semibold text-primary-foreground transition-colors hover:bg-[#162a3c]"
                                >
                                    <MessageCircle className="h-5 w-5" />
                                    Conversar no WhatsApp
                                </a>
                            )}
                        </div>
                        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-input pt-6 text-sm text-muted-foreground">
                            <span className="font-medium text-foreground">{settings.name}</span>
                            {location && <span>{location}</span>}
                            {settings.phone && (
                                <a href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`} className="py-1 hover:text-foreground">
                                    {settings.phone}
                                </a>
                            )}
                            {instagramLink && (
                                <a href={instagramLink} target="_blank" rel="noopener noreferrer" className="py-1 hover:text-foreground">
                                    Instagram
                                </a>
                            )}
                        </div>
                    </div>
                </footer>
            )}
        </div>
    )
}
