'use client'

import { Share2 } from 'lucide-react'
import { toast } from 'sonner'

export function ShareButton({ title }: { title: string }) {
    const handleShare = async () => {
        const url = window.location.href
        try {
            if (navigator.share) {
                await navigator.share({ title, url })
                return
            }
            await navigator.clipboard.writeText(url)
            toast.success('Link do modelo copiado')
        } catch (error) {
            // Fechar o menu de compartilhar tambem cai aqui.
            if (error instanceof DOMException && error.name === 'AbortError') return
            toast.error('Não foi possível compartilhar. Copie o endereço da página.')
        }
    }

    return (
        <button
            type="button"
            onClick={() => void handleShare()}
            className="flex h-11 shrink-0 items-center gap-2 rounded-xl px-3 text-sm font-medium transition-colors hover:bg-muted"
        >
            <Share2 className="h-4 w-4" />
            Compartilhar
        </button>
    )
}
