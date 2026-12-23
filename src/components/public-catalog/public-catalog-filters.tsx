'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronDown, Loader2, Search, X } from 'lucide-react'
import { buildPublicCatalogHref } from '@/lib/public-catalog/links'
import type { PublicCatalogFilters, PublicCatalogOption, PublicCatalogQuery } from '@/lib/public-catalog/types'
import { cn } from '@/lib/utils'

interface PublicCatalogFiltersBarProps {
    filters: PublicCatalogFilters
    query: PublicCatalogQuery
}

export function PublicCatalogFiltersBar({ filters, query }: PublicCatalogFiltersBarProps) {
    const router = useRouter()
    const [isPending, startTransition] = useTransition()
    const [search, setSearch] = useState(query.search)
    const [appliedSearch, setAppliedSearch] = useState(query.search)
    const searchTimer = useRef<number | undefined>(undefined)
    const topRef = useRef<HTMLDivElement>(null)
    const filterKey = [query.search, query.category, query.size, query.fabric, query.sort].join('|')
    const lastFilterKey = useRef(filterKey)

    // Acompanha mudancas vindas de fora (voltar do navegador, "Ver todos os modelos").
    if (query.search !== appliedSearch) {
        setAppliedSearch(query.search)
        if (query.search !== search.trim()) setSearch(query.search)
    }

    useEffect(() => () => window.clearTimeout(searchTimer.current), [])

    // Com a pagina rolada, um filtro novo volta ao comeco do resultado.
    useEffect(() => {
        if (lastFilterKey.current === filterKey) return
        lastFilterKey.current = filterKey
        const top = topRef.current
        if (top && top.getBoundingClientRect().top < 0) top.scrollIntoView({ block: 'start', behavior: 'instant' })
    }, [filterKey])

    const apply = (changes: Partial<PublicCatalogQuery>) => {
        window.clearTimeout(searchTimer.current)
        startTransition(() => {
            router.replace(buildPublicCatalogHref(query, { search: search.trim(), ...changes }), { scroll: false })
        })
    }

    const handleSearch = (value: string) => {
        setSearch(value)
        window.clearTimeout(searchTimer.current)
        searchTimer.current = window.setTimeout(() => apply({ search: value.trim() }), 350)
    }

    // So oferece tamanhos que existem na categoria aberta.
    const sizes = query.category
        ? filters.sizes.filter((size) => size.categoryIds.includes(query.category))
        : query.size
          ? filters.sizes
          : []

    return (
        <>
        <div ref={topRef} className="scroll-mt-14 md:scroll-mt-16" />
        {/* No celular a busca rola para fora e so as categorias ficam presas no topo. */}
        <div className="sticky -top-1 z-30 -mx-4 bg-background px-4 sm:-mx-6 sm:px-6 md:top-16 lg:-mx-8 lg:px-8" aria-busy={isPending}>
            <div className="flex flex-col md:flex-row-reverse md:items-center md:justify-between md:gap-6">
                <div className="flex h-15 items-center gap-2 pb-2 pt-1 md:h-auto md:py-3">
                    <div className="relative min-w-0 flex-1 md:w-60 md:flex-none">
                        {isPending ? (
                            <Loader2 className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-primary" />
                        ) : (
                            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        )}
                        <input
                            type="search"
                            value={search}
                            onChange={(event) => handleSearch(event.target.value)}
                            maxLength={80}
                            placeholder="Buscar modelo"
                            aria-label="Buscar modelo"
                            className="h-11 w-full rounded-xl bg-muted pl-10 pr-10 text-base placeholder:text-muted-foreground md:text-sm [&::-webkit-search-cancel-button]:hidden"
                        />
                        {search && (
                            <button
                                type="button"
                                aria-label="Limpar busca"
                                onClick={() => {
                                    setSearch('')
                                    apply({ search: '' })
                                }}
                                className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center rounded-xl text-muted-foreground hover:text-foreground"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        )}
                    </div>
                    {filters.fabrics.length > 1 && (
                        <FilterSelect
                            label="Tecido"
                            allLabel="Tecido"
                            value={query.fabric}
                            options={filters.fabrics}
                            onChange={(fabric) => apply({ fabric })}
                        />
                    )}
                    <FilterSelect
                        label="Ordenar modelos"
                        allLabel="Ordenar"
                        value={query.sort === 'default' ? '' : query.sort}
                        options={[
                            { value: 'newest', label: 'Mais recentes' },
                            { value: 'name', label: 'Nome (A-Z)' },
                        ]}
                        onChange={(sort) => apply({ sort: sort === 'newest' || sort === 'name' ? sort : 'default' })}
                    />
                </div>

                <div className="hide-scrollbar -mx-4 flex gap-6 overflow-x-auto px-4 sm:-mx-6 sm:px-6 md:mx-0 md:px-1" role="group" aria-label="Categorias">
                    <CategoryTab label="Todos" selected={!query.category} onClick={() => apply({ category: '', size: '' })} />
                    {filters.categories.map((category) => (
                        <CategoryTab
                            key={category.value}
                            label={category.label}
                            selected={query.category === category.value}
                            onClick={() => apply({ category: category.value, size: '' })}
                        />
                    ))}
                </div>
            </div>
            <div className="-mx-4 border-b sm:-mx-6 md:mx-0" />

            {sizes.length > 1 && (
                <div className="hide-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-3 sm:-mx-6 sm:px-6 md:mx-0 md:px-1" role="group" aria-label="Tamanhos">
                    {sizes.map((size) => {
                        const selected = query.size === size.value
                        return (
                            <button
                                key={size.value}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => apply({ size: selected ? '' : size.value })}
                                className={cn(
                                    'flex h-10 shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-sm transition-colors',
                                    selected
                                        ? 'border-primary bg-primary text-primary-foreground'
                                        : 'border-input hover:border-primary'
                                )}
                            >
                                {size.label}
                                {selected && <X className="h-3.5 w-3.5" />}
                            </button>
                        )
                    })}
                </div>
            )}
        </div>
        </>
    )
}

function CategoryTab({ label, selected, onClick }: { label: string; selected: boolean; onClick: () => void }) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={selected}
            className={cn(
                'relative h-12 shrink-0 text-base transition-colors md:h-16',
                selected ? 'font-semibold text-foreground' : 'text-muted-foreground hover:text-foreground'
            )}
        >
            {label}
            {selected && <span className="absolute inset-x-0 bottom-0 h-[3px] rounded-full bg-[var(--vitrine-orange)]" />}
        </button>
    )
}

function FilterSelect({
    label,
    allLabel,
    value,
    options,
    onChange,
}: {
    label: string
    allLabel: string
    value: string
    options: PublicCatalogOption[]
    onChange: (value: string) => void
}) {
    return (
        <div className="relative shrink-0">
            <select
                aria-label={label}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className="h-11 max-w-36 cursor-pointer appearance-none truncate rounded-xl bg-muted pl-3.5 pr-9 text-base md:max-w-44 md:text-sm"
            >
                <option value="">{allLabel}</option>
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        </div>
    )
}
