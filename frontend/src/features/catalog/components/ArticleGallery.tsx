import { useState } from 'react'
import Badge from '../../../components/ui/Badge'
import FallbackImage from './FallbackImage'

export interface GalleryImage {
    src: string
    alt: string
    label: string
}

interface ArticleGalleryProps {
    images: GalleryImage[]
    fallback: string
    available: boolean
}

export default function ArticleGallery({ images, fallback, available }: ArticleGalleryProps) {
    const [index, setIndex] = useState(0)
    const current = images[index] ?? images[0]

    return (
        <div className="flex flex-col gap-6 lg:w-[596px] lg:shrink-0 lg:gap-3">
            <div className="relative h-60 overflow-hidden rounded-lg bg-surface-muted lg:h-[400px]">
                <FallbackImage key={current.src} src={current.src} fallback={fallback} alt={current.alt}
                    className={`size-full object-cover ${available ? '' : 'opacity-55'}`} />
                {!available && <span className="absolute top-2 left-2"><Badge variant="agotado" /></span>}
            </div>
            {images.length > 1 && (
                <ul aria-label="Vistas del artículo" className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 lg:mx-0 lg:grid lg:grid-cols-6 lg:overflow-visible lg:px-0 lg:pb-0">
                    {images.map((image, position) => {
                        const selected = position === index
                        return (
                            <li key={`${image.src}-${position}`} className="shrink-0">
                                <button type="button" aria-pressed={selected} onClick={() => setIndex(position)}
                                    className="flex w-24 flex-col gap-1.5 text-left lg:w-full lg:gap-2 lg:text-center">
                                    <span className={`block h-[72px] w-full overflow-hidden rounded-md p-0.5 lg:h-[60px] ${selected ? 'border-2 border-action-secondary' : 'border border-border-default'}`}>
                                        <FallbackImage src={image.src} fallback={fallback} className="size-full rounded-sm object-cover" />
                                    </span>
                                    <span className={`text-caption lg:text-body-sm lg:font-semibold ${selected ? 'font-semibold text-text-link' : 'text-text-secondary'}`}>{image.label}</span>
                                </button>
                            </li>
                        )
                    })}
                </ul>
            )}
        </div>
    )
}
