import 'server-only'

import { cache } from 'react'
import { createServiceRoleClient } from '@/lib/supabase/service-role'
import type {
    PublicCatalogFilters,
    PublicCatalogQuery,
    PublicCatalogSettings,
    PublicCatalogSize,
    PublicFabricSample,
    PublicProductDetail,
    PublicProductFabric,
    PublicProductSummary,
} from './types'

/**
 * Consultas do catalogo publico (/vitrine).
 *
 * Usam a service role porque visitantes anonimos nao tem leitura via RLS.
 * Por isso toda consulta lista as colunas uma a uma (nunca `*`) e monta o
 * retorno campo a campo: precos nao podem chegar ao navegador.
 */

export const PUBLIC_CATALOG_PAGE_SIZE = 24

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const SLUG_PATTERN = /^[a-z0-9_-]{1,120}$/i
const MAX_SEARCH_LENGTH = 80
const MAX_PAGE = 1000

type SearchParams = Record<string, string | string[] | undefined>

interface SortableRow {
    sort_order: number | null
}

interface ImageRow extends SortableRow {
    id: string
    url: string
    is_primary: boolean | null
}

interface SizeRow extends SortableRow {
    id: string
    name: string
    is_active: boolean | null
}

interface SummaryRow {
    id: string
    name: string
    size: string | null
    has_size_variants: boolean | null
    is_featured: boolean | null
    category_id: string | null
    category: { name: string } | null
    images: ImageRow[] | null
    size_options: SizeRow[] | null
}

interface DetailRow extends SummaryRow {
    description: string | null
}

interface VariantRow {
    image_url: string | null
    fabric: { id: string; name: string; description: string | null; sort_order: number | null }
    fabric_color: {
        id: string
        name: string
        hex_code: string | null
        image_url: string | null
        sort_order: number | null
    }
}

const SUMMARY_COLUMNS = `
    id,
    name,
    size,
    has_size_variants,
    is_featured,
    category_id,
    category:categories(name, sort_order),
    images:product_images(id, url, is_primary, sort_order),
    size_options:product_size_options(id, name, is_active, sort_order)
`

// Garante ao menos uma combinacao de tecido e cor ativa, sem devolver as linhas.
const AVAILABLE_VARIANT_JOIN = `
    available:product_variants!inner(
        fabric:fabrics!inner(),
        fabric_color:fabric_colors!product_variants_fabric_color_fk!inner()
    )
`

const bySortOrder = (a: SortableRow, b: SortableRow) => (a.sort_order || 0) - (b.sort_order || 0)

function sortImages(images: ImageRow[] | null) {
    return [...(images || [])].sort(
        (a, b) => Number(Boolean(b.is_primary)) - Number(Boolean(a.is_primary)) || bySortOrder(a, b)
    )
}

function activeSizes(row: SummaryRow) {
    const options = [...(row.size_options || [])].filter((size) => size.is_active).sort(bySortOrder)
    if (row.has_size_variants && options.length > 0) {
        return options.map((size) => ({ id: size.id, name: size.name }))
    }
    return row.size ? [{ id: 'single', name: row.size }] : []
}

function firstParam(value: string | string[] | undefined) {
    return (Array.isArray(value) ? value[0] : value) || ''
}

export function parsePublicCatalogQuery(params: SearchParams): PublicCatalogQuery {
    const category = firstParam(params.category)
    const fabric = firstParam(params.fabric)
    const size = firstParam(params.size)
    const sort = firstParam(params.sort)
    const page = Number.parseInt(firstParam(params.page), 10)

    return {
        search: firstParam(params.search).trim().slice(0, MAX_SEARCH_LENGTH),
        category: UUID_PATTERN.test(category) ? category : '',
        fabric: UUID_PATTERN.test(fabric) ? fabric : '',
        size: SLUG_PATTERN.test(size) ? size : '',
        sort: sort === 'newest' || sort === 'name' ? sort : 'default',
        page: Number.isFinite(page) ? Math.min(Math.max(page, 1), MAX_PAGE) : 1,
    }
}

/** Retorna null quando o catalogo publico esta desligado ou indisponivel. */
export const getPublicCatalogSettings = cache(async (): Promise<PublicCatalogSettings | null> => {
    const supabase = createServiceRoleClient()
    const { data, error } = await supabase
        .from('system_settings')
        .select('public_catalog_enabled, system_name, logo_url, whatsapp, phone, instagram, city, state')
        .limit(1)
        .maybeSingle()

    if (error) {
        console.error('[PUBLIC_CATALOG] Settings error:', error.message)
        return null
    }

    if (!data?.public_catalog_enabled) return null

    return {
        name: data.system_name || 'CDJWE Estofados',
        logoUrl: data.logo_url || null,
        whatsapp: data.whatsapp || null,
        phone: data.phone || null,
        instagram: data.instagram || null,
        city: data.city || null,
        state: data.state || null,
    }
})

export async function getPublicCatalogFilters(): Promise<PublicCatalogFilters> {
    const supabase = createServiceRoleClient()
    const [categories, fabrics, sizes] = await Promise.all([
        supabase
            .from('categories')
            .select('id, name, products!inner()')
            .eq('is_active', true)
            .eq('products.is_active', true)
            .order('sort_order', { ascending: true }),
        supabase
            .from('fabrics')
            .select('id, name, product_variants!inner()')
            .eq('is_active', true)
            .eq('product_variants.is_active', true)
            .order('sort_order', { ascending: true }),
        supabase
            .from('product_size_options')
            .select('slug, name, products!inner(category_id)')
            .eq('is_active', true)
            .eq('products.is_active', true)
            .order('sort_order', { ascending: true })
            .order('name', { ascending: true }),
    ])

    const error = categories.error || fabrics.error || sizes.error
    if (error) throw new Error(`[PUBLIC_CATALOG] Filters error: ${error.message}`)

    const sizesBySlug = new Map<string, PublicCatalogSize>()
    const sizeRows = (sizes.data || []) as unknown as Array<{
        slug: string | null
        name: string
        products: { category_id: string | null }
    }>
    for (const { slug, name, products } of sizeRows) {
        if (!slug) continue
        const size = sizesBySlug.get(slug) || { value: slug, label: name, categoryIds: [] }
        if (products.category_id && !size.categoryIds.includes(products.category_id)) {
            size.categoryIds.push(products.category_id)
        }
        sizesBySlug.set(slug, size)
    }

    return {
        categories: (categories.data || []).map((item) => ({ value: item.id, label: item.name })),
        fabrics: (fabrics.data || []).map((item) => ({ value: item.id, label: item.name })),
        sizes: Array.from(sizesBySlug.values()),
    }
}

function toSummary(row: SummaryRow): PublicProductSummary {
    return {
        id: row.id,
        name: row.name,
        categoryId: row.category_id,
        categoryName: row.category?.name || null,
        imageUrl: sortImages(row.images)[0]?.url || null,
        isFeatured: Boolean(row.is_featured),
        sizeLabels: activeSizes(row).map((size) => size.name),
    }
}

export async function listPublicProducts(query: PublicCatalogQuery) {
    const supabase = createServiceRoleClient()
    const columns = [
        SUMMARY_COLUMNS,
        AVAILABLE_VARIANT_JOIN,
        query.size ? 'size_filter:product_size_options!inner()' : null,
    ]
        .filter(Boolean)
        .join(',')

    let request = supabase
        .from('products')
        .select(columns, { count: 'exact' })
        .eq('is_active', true)
        .eq('available.is_active', true)
        .eq('available.fabric.is_active', true)
        .eq('available.fabric_color.is_active', true)

    if (query.search) {
        request = request.ilike('name', `%${query.search.replace(/[\\%_]/g, '\\$&')}%`)
    }
    if (query.category) request = request.eq('category_id', query.category)
    if (query.fabric) request = request.eq('available.fabric_id', query.fabric)
    if (query.size) {
        request = request.eq('size_filter.slug', query.size).eq('size_filter.is_active', true)
    }

    if (query.sort === 'newest') {
        request = request.order('created_at', { ascending: false })
    } else if (query.sort === 'default') {
        // Agrupa por categoria, com os destaques primeiro.
        request = request
            .order('category(sort_order)', { ascending: true })
            .order('category_id', { ascending: true })
            .order('is_featured', { ascending: false })
    }
    request = request.order('name', { ascending: true })

    const from = (query.page - 1) * PUBLIC_CATALOG_PAGE_SIZE
    const { data, count, error } = await request
        .order('id', { ascending: true })
        .range(from, from + PUBLIC_CATALOG_PAGE_SIZE - 1)

    // PGRST103: pagina alem do fim da lista.
    if (error && error.code !== 'PGRST103') {
        throw new Error(`[PUBLIC_CATALOG] List error: ${error.message}`)
    }

    const products: PublicProductSummary[] = ((data || []) as unknown as SummaryRow[]).map(toSummary)

    const total = count || 0
    return { products, total, totalPages: Math.max(1, Math.ceil(total / PUBLIC_CATALOG_PAGE_SIZE)) }
}

/** Outros modelos da mesma categoria. */
export async function listRelatedPublicProducts(product: PublicProductDetail, limit = 3) {
    if (!product.categoryId) return []

    const supabase = createServiceRoleClient()
    const { data, error } = await supabase
        .from('products')
        .select(`${SUMMARY_COLUMNS}, ${AVAILABLE_VARIANT_JOIN}`)
        .eq('is_active', true)
        .eq('category_id', product.categoryId)
        .neq('id', product.id)
        .eq('available.is_active', true)
        .eq('available.fabric.is_active', true)
        .eq('available.fabric_color.is_active', true)
        .order('is_featured', { ascending: false })
        .order('name', { ascending: true })
        .limit(limit)

    if (error) {
        console.error('[PUBLIC_CATALOG] Related error:', error.message)
        return []
    }

    return ((data || []) as unknown as SummaryRow[]).map(toSummary)
}

/** Cores de tecido em uso nos modelos ativos. */
export async function listPublicFabricSamples(): Promise<PublicFabricSample[]> {
    const supabase = createServiceRoleClient()
    const { data, error } = await supabase
        .from('fabric_colors')
        .select(`
            id,
            name,
            hex_code,
            image_url,
            fabric:fabrics!inner(name),
            product_variants!product_variants_fabric_color_fk!inner(products!inner())
        `)
        .eq('is_active', true)
        .eq('fabric.is_active', true)
        .eq('product_variants.is_active', true)
        .eq('product_variants.products.is_active', true)
        .order('sort_order', { ascending: true })
        .order('name', { ascending: true })
        .limit(12)

    if (error) {
        console.error('[PUBLIC_CATALOG] Fabric samples error:', error.message)
        return []
    }

    const rows = (data || []) as unknown as Array<{
        id: string
        name: string
        hex_code: string | null
        image_url: string | null
        fabric: { name: string }
    }>

    return rows.map((row) => ({
        id: row.id,
        name: row.name,
        fabricName: row.fabric.name,
        hexCode: row.hex_code,
        swatchUrl: row.image_url,
    }))
}

export const getPublicProduct = cache(async (id: string): Promise<PublicProductDetail | null> => {
    if (!UUID_PATTERN.test(id)) return null

    const supabase = createServiceRoleClient()
    const [productRes, variantsRes] = await Promise.all([
        supabase
            .from('products')
            .select(`${SUMMARY_COLUMNS}, description`)
            .eq('id', id)
            .eq('is_active', true)
            .maybeSingle(),
        supabase
            .from('product_variants')
            .select(`
                image_url,
                fabric:fabrics!inner(id, name, description, sort_order),
                fabric_color:fabric_colors!product_variants_fabric_color_fk!inner(id, name, hex_code, image_url, sort_order)
            `)
            .eq('product_id', id)
            .eq('is_active', true)
            .eq('fabric.is_active', true)
            .eq('fabric_color.is_active', true),
    ])

    const error = productRes.error || variantsRes.error
    if (error) throw new Error(`[PUBLIC_CATALOG] Product error: ${error.message}`)

    const product = productRes.data as unknown as DetailRow | null
    const variants = (variantsRes.data || []) as unknown as VariantRow[]
    if (!product || variants.length === 0) return null

    const fabrics = new Map<string, PublicProductFabric>()
    const sortedVariants = [...variants].sort(
        (a, b) => bySortOrder(a.fabric, b.fabric) || bySortOrder(a.fabric_color, b.fabric_color)
    )

    for (const { fabric, fabric_color: color, image_url: productImageUrl } of sortedVariants) {
        let group = fabrics.get(fabric.id)
        if (!group) {
            group = { id: fabric.id, name: fabric.name, description: fabric.description, colors: [] }
            fabrics.set(fabric.id, group)
        }
        if (group.colors.some((item) => item.id === color.id)) continue
        group.colors.push({
            id: color.id,
            name: color.name,
            hexCode: color.hex_code,
            swatchUrl: color.image_url,
            productImageUrl,
        })
    }

    return {
        id: product.id,
        name: product.name,
        description: product.description?.trim() || null,
        categoryId: product.category_id,
        categoryName: product.category?.name || null,
        isFeatured: Boolean(product.is_featured),
        images: sortImages(product.images).map((image) => ({ id: image.id, url: image.url })),
        sizes: activeSizes(product),
        fabrics: Array.from(fabrics.values()),
    }
})
