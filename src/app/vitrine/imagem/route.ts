import { getCloudflareContext } from '@opennextjs/cloudflare'
import { PUBLIC_IMAGE_WIDTHS } from '@/lib/public-catalog/images'

export const dynamic = 'force-dynamic'

interface ImagesBinding {
    input(stream: ReadableStream): {
        transform(options: { width: number; fit: 'scale-down' }): {
            output(options: { format: 'image/webp' | 'image/jpeg'; quality: number }): Promise<{
                image(): ReadableStream
            }>
        }
    }
}

const PATH_PATTERN = /^[\w-]+(\/[^/\\?#]+)+$/

/**
 * Reduz as fotos do Storage publico para a vitrine.
 * Sem o binding IMAGES (ou em caso de falha), redireciona para a foto original.
 */
export async function GET(request: Request) {
    const params = new URL(request.url).searchParams
    const path = params.get('src') || ''
    const width = Number(params.get('w'))
    const format = params.get('f') === 'jpeg' ? 'image/jpeg' : 'image/webp'

    if (
        !PATH_PATTERN.test(path) ||
        path.split('/').some((part) => part === '.' || part === '..') ||
        !PUBLIC_IMAGE_WIDTHS.some((allowed) => allowed === width)
    ) {
        return new Response('Imagem invalida', { status: 400 })
    }

    const originalUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${path
        .split('/')
        .map(encodeURIComponent)
        .join('/')}`

    try {
        const { env } = await getCloudflareContext({ async: true })
        const images = (env as unknown as { IMAGES?: ImagesBinding }).IMAGES
        if (!images) return Response.redirect(originalUrl, 302)

        // `default` so existe no runtime da Cloudflare.
        const edgeCache = (globalThis.caches as unknown as { default?: Cache } | undefined)?.default
        const cached = await edgeCache?.match(request.url)
        if (cached) return cached

        const original = await fetch(originalUrl)
        const type = original.headers.get('content-type') || ''
        if (original.status === 404 || original.status === 400) {
            return new Response('Imagem nao encontrada', { status: 404 })
        }
        if (!original.ok || !original.body || !/^image\/(jpeg|png|webp|avif)/.test(type)) {
            return Response.redirect(originalUrl, 302)
        }

        const result = await images
            .input(original.body)
            .transform({ width, fit: 'scale-down' })
            .output({ format, quality: 78 })

        const response = new Response(result.image(), {
            headers: {
                'Content-Type': format,
                'Cache-Control': 'public, max-age=31536000, immutable',
                'X-Content-Type-Options': 'nosniff',
            },
        })
        if (edgeCache) await edgeCache.put(request.url, response.clone())
        return response
    } catch (error) {
        console.error('[PUBLIC_CATALOG] Image error:', error instanceof Error ? error.message : error)
        return Response.redirect(originalUrl, 302)
    }
}
