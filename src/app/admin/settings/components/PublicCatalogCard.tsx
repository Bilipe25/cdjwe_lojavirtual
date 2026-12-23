'use client'

import { useState } from 'react'
import { Copy, ExternalLink, Loader2, MessageCircle, Share2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { PUBLIC_CATALOG_PATH } from '@/lib/public-catalog/links'
import { setPublicCatalogEnabledAction } from '../actions'

interface PublicCatalogCardProps {
    /** undefined = coluna ainda nao existe no banco (migration 126 pendente). */
    enabled: boolean | undefined
    onEnabledChange: (enabled: boolean) => void
}

export function PublicCatalogCard({ enabled: savedEnabled, onEnabledChange }: PublicCatalogCardProps) {
    const [saving, setSaving] = useState(false)
    const enabled = Boolean(savedEnabled)
    const migrationPending = savedEnabled === undefined
    const url = typeof window === 'undefined' ? '' : `${window.location.origin}${PUBLIC_CATALOG_PATH}`
    const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/)/.test(url)

    const handleToggle = async (next: boolean) => {
        setSaving(true)
        try {
            const result = await setPublicCatalogEnabledAction(next)
            if (result.error) {
                toast.error(result.error)
                return
            }
            onEnabledChange(next)
            toast.success(next ? 'Catálogo público ligado.' : 'Catálogo público desligado.')
        } catch {
            toast.error('Não foi possível salvar. Verifique sua conexão.')
        } finally {
            setSaving(false)
        }
    }

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(url)
            toast.success('Link copiado!')
        } catch {
            toast.error('Não foi possível copiar. Selecione o link e copie manualmente.')
        }
    }

    const openLink = (href: string) => window.open(href, '_blank', 'noopener,noreferrer')

    return (
        <Card className="glass-card border-0">
            <CardHeader>
                <CardTitle className="text-lg font-heading flex items-center gap-2">
                    <Share2 className="h-5 w-5 text-bronze" />
                    Catálogo público
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-muted/30">
                    <div className="space-y-1">
                        <Label htmlFor="public-catalog-enabled" className="text-sm font-medium">
                            Permitir acesso sem login
                        </Label>
                        <p className="text-xs text-muted-foreground">
                            Qualquer pessoa com o link vê os modelos, tamanhos, tecidos e cores. Preços e compras não
                            aparecem. A mudança vale na hora.
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        {saving && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
                        <Switch
                            id="public-catalog-enabled"
                            checked={enabled}
                            disabled={saving || migrationPending}
                            onCheckedChange={(checked: boolean) => void handleToggle(checked)}
                        />
                    </div>
                </div>

                {migrationPending && (
                    <p className="text-sm text-amber-700">
                        Aplique a migration 126_public_catalog_toggle.sql no banco para liberar esta opção.
                    </p>
                )}

                <div className="space-y-2">
                    <Label htmlFor="public-catalog-url">Link para compartilhar</Label>
                    <Input
                        id="public-catalog-url"
                        value={url}
                        readOnly
                        onFocus={(event) => event.target.select()}
                        className="bg-white/60"
                    />
                    <div className="flex flex-wrap gap-2 pt-1">
                        <Button type="button" variant="outline" className="gap-2" disabled={!enabled} onClick={() => void handleCopy()}>
                            <Copy className="h-4 w-4" />
                            Copiar
                        </Button>
                        <Button type="button" variant="outline" className="gap-2" disabled={!enabled} onClick={() => openLink(url)}>
                            <ExternalLink className="h-4 w-4" />
                            Abrir
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            className="gap-2"
                            disabled={!enabled}
                            onClick={() =>
                                openLink(`https://wa.me/?text=${encodeURIComponent(`Conheça nossos modelos: ${url}`)}`)
                            }
                        >
                            <MessageCircle className="h-4 w-4" />
                            Enviar por WhatsApp
                        </Button>
                    </div>
                    {!enabled && !migrationPending && (
                        <p className="text-xs text-muted-foreground">Ligue o acesso para compartilhar o link.</p>
                    )}
                    {isLocal && (
                        <p className="text-xs text-amber-700">
                            Você está no computador de desenvolvimento. Abra o painel no site publicado para obter o link
                            que funciona para outras pessoas.
                        </p>
                    )}
                </div>
            </CardContent>
        </Card>
    )
}
