import { getWhatsAppLink } from '@/lib/utils'
import type { PublicCatalogQuery } from './types'

export const PUBLIC_CATALOG_PATH = '/vitrine'

export function buildPublicCatalogHref(query: PublicCatalogQuery, changes: Partial<PublicCatalogQuery> = {}) {
    // Mudar qualquer filtro volta para a primeira pagina.
    const next = { ...query, page: 1, ...changes }
    const params = new URLSearchParams()

    if (next.search) params.set('search', next.search)
    if (next.category) params.set('category', next.category)
    if (next.size) params.set('size', next.size)
    if (next.fabric) params.set('fabric', next.fabric)
    if (next.sort !== 'default') params.set('sort', next.sort)
    if (next.page > 1) params.set('page', String(next.page))

    const search = params.toString()
    return search ? `${PUBLIC_CATALOG_PATH}?${search}` : PUBLIC_CATALOG_PATH
}

export function buildWhatsAppMessageLink(phone: string | null, message: string) {
    const link = getWhatsAppLink(phone)
    return link ? `${link}?text=${encodeURIComponent(message)}` : null
}
