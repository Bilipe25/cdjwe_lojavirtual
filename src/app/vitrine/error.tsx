'use client'

import { Button } from '@/components/ui/button'

export default function PublicCatalogError() {
    return (
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
            <h1 className="vitrine-wide text-3xl font-semibold">Não foi possível carregar o catálogo</h1>
            <p className="mb-6 mt-2 text-muted-foreground">Verifique sua conexão e tente de novo.</p>
            <Button onClick={() => window.location.reload()}>Tentar novamente</Button>
        </div>
    )
}
