const STORAGE_MARKER = '/storage/v1/object/public/'

export const PUBLIC_IMAGE_WIDTHS = [160, 480, 800, 1200, 1800] as const
export type PublicImageWidth = (typeof PUBLIC_IMAGE_WIDTHS)[number]

/** Versao reduzida de uma foto do Storage, servida por /vitrine/imagem. */
export function publicImageUrl(url: string, width: PublicImageWidth, format?: 'jpeg') {
    const markerIndex = url.indexOf(STORAGE_MARKER)
    if (markerIndex < 0) return url

    const path = url.slice(markerIndex + STORAGE_MARKER.length).split('?')[0]
    return `/vitrine/imagem?src=${encodeURIComponent(path)}&w=${width}${format ? `&f=${format}` : ''}`
}
