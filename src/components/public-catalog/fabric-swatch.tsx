import { VitrineImage } from './vitrine-image'
import type { PublicImageWidth } from '@/lib/public-catalog/images'
import { cn } from '@/lib/utils'

/** Borda picotada, como a de uma amostra cortada com tesoura de tecido. */
function pinkedEdge(columns: number, rows: number) {
    const depthX = 0.42 / columns
    const depthY = 0.42 / rows
    const stepX = (1 - 2 * depthX) / columns
    const stepY = (1 - 2 * depthY) / rows
    const points: [number, number][] = []

    for (let i = 0; i < columns; i++) points.push([depthX + i * stepX, depthY], [depthX + (i + 0.5) * stepX, 0])
    for (let i = 0; i < rows; i++) points.push([1 - depthX, depthY + i * stepY], [1, depthY + (i + 0.5) * stepY])
    for (let i = 0; i < columns; i++) points.push([1 - depthX - i * stepX, 1 - depthY], [1 - depthX - (i + 0.5) * stepX, 1])
    for (let i = 0; i < rows; i++) points.push([depthX, 1 - depthY - i * stepY], [0, 1 - depthY - (i + 0.5) * stepY])

    return `polygon(${points.map(([x, y]) => `${(x * 100).toFixed(2)}% ${(y * 100).toFixed(2)}%`).join(',')})`
}

const EDGES = {
    small: pinkedEdge(11, 11),
    large: pinkedEdge(22, 22),
    wide: pinkedEdge(40, 20),
}

interface FabricSwatchProps {
    swatchUrl: string | null
    hexCode: string | null
    edge: keyof typeof EDGES
    sizes: string
    maxWidth: PublicImageWidth
    className?: string
}

export function FabricSwatch({ swatchUrl, hexCode, edge, sizes, maxWidth, className }: FabricSwatchProps) {
    return (
        <span
            aria-hidden
            className={cn('block overflow-hidden', className)}
            style={{ clipPath: EDGES[edge], backgroundColor: hexCode || '#c5d0d8' }}
        >
            {swatchUrl && (
                <VitrineImage src={swatchUrl} alt="" sizes={sizes} maxWidth={maxWidth} className="h-full w-full object-cover" />
            )}
        </span>
    )
}
