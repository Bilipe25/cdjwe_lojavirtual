// Dados enviados ao navegador de visitantes anonimos.
// Nunca adicione aqui precos, modificadores, SKU ou estoque.

export interface PublicCatalogSettings {
    name: string
    logoUrl: string | null
    whatsapp: string | null
    phone: string | null
    instagram: string | null
    city: string | null
    state: string | null
}

export interface PublicCatalogOption {
    value: string
    label: string
}

export interface PublicCatalogSize extends PublicCatalogOption {
    /** Categorias que tem modelos neste tamanho. */
    categoryIds: string[]
}

export interface PublicCatalogFilters {
    categories: PublicCatalogOption[]
    sizes: PublicCatalogSize[]
    fabrics: PublicCatalogOption[]
}

export interface PublicCatalogQuery {
    search: string
    category: string
    size: string
    fabric: string
    sort: 'default' | 'name' | 'newest'
    page: number
}

export interface PublicProductSummary {
    id: string
    name: string
    categoryId: string | null
    categoryName: string | null
    imageUrl: string | null
    isFeatured: boolean
    sizeLabels: string[]
}

export interface PublicProductColor {
    id: string
    name: string
    hexCode: string | null
    swatchUrl: string | null
    productImageUrl: string | null
}

export interface PublicFabricSample {
    id: string
    name: string
    fabricName: string
    hexCode: string | null
    swatchUrl: string | null
}

export interface PublicProductFabric {
    id: string
    name: string
    description: string | null
    colors: PublicProductColor[]
}

export interface PublicProductDetail {
    id: string
    name: string
    description: string | null
    categoryId: string | null
    categoryName: string | null
    isFeatured: boolean
    images: { id: string; url: string }[]
    sizes: { id: string; name: string }[]
    fabrics: PublicProductFabric[]
}
