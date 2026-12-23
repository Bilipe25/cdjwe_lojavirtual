import type { PublicFabricSample } from '@/lib/public-catalog/types'
import { FabricSwatch } from './fabric-swatch'

export function FabricBand({ samples }: { samples: PublicFabricSample[] }) {
    if (samples.length === 0) return null

    return (
        <section className="on-navy bg-primary text-white">
            <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-12 md:py-20 lg:px-8">
                <div>
                    <h2 className="vitrine-wide text-3xl font-semibold leading-tight md:text-4xl">Tecidos e cores</h2>
                    <p className="mt-4 max-w-sm leading-relaxed text-white/80">
                        Abra um modelo e toque em uma cor para ver a textura do tecido de perto.
                    </p>
                </div>
                <ul
                    className="hide-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 sm:-mx-6 sm:px-6 md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0"
                    tabIndex={0}
                    aria-label="Amostras de tecido"
                >
                    {samples.map((sample) => (
                        <li key={sample.id} className="w-40 shrink-0 snap-start md:w-auto">
                            <FabricSwatch
                                swatchUrl={sample.swatchUrl}
                                hexCode={sample.hexCode}
                                edge="large"
                                sizes="(min-width: 768px) 260px, 160px"
                                maxWidth={800}
                                className="aspect-square w-full"
                            />
                            <span className="mt-3 block font-medium">{sample.name}</span>
                            <span className="block text-sm text-white/70">{sample.fabricName}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    )
}
