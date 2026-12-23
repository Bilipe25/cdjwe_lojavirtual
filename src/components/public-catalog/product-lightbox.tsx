'use client'

import Lightbox from 'yet-another-react-lightbox'
import Zoom from 'yet-another-react-lightbox/plugins/zoom'
import 'yet-another-react-lightbox/styles.css'

interface ProductLightboxProps {
    slides: { src: string; alt: string }[]
    index: number
    onIndexChange: (index: number) => void
    onClose: () => void
}

export default function ProductLightbox({ slides, index, onIndexChange, onClose }: ProductLightboxProps) {
    return (
        <Lightbox
            open
            close={onClose}
            index={index}
            slides={slides}
            plugins={[Zoom]}
            on={{ view: ({ index: next }) => onIndexChange(next) }}
            carousel={{ finite: true }}
            controller={{ closeOnBackdropClick: true, closeOnPullDown: true }}
            zoom={{ maxZoomPixelRatio: 3, scrollToZoom: true }}
            render={slides.length > 1 ? undefined : { buttonPrev: () => null, buttonNext: () => null }}
            labels={{
                Close: 'Fechar',
                Next: 'Próxima foto',
                Previous: 'Foto anterior',
                'Zoom in': 'Aproximar',
                'Zoom out': 'Afastar',
            }}
        />
    )
}
