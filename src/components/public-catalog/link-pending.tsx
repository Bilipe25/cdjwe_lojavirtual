'use client'

import { useLinkStatus } from 'next/link'
import { Loader2 } from 'lucide-react'

/** Mostra que o toque foi recebido enquanto a pagina do modelo carrega. */
export function LinkPending() {
    const { pending } = useLinkStatus()
    if (!pending) return null

    return (
        <span className="absolute inset-0 flex items-center justify-center bg-white/50">
            <Loader2 className="h-8 w-8 animate-spin text-primary" aria-label="Carregando" />
        </span>
    )
}
