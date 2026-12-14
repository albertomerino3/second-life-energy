interface FallbackImageProps {
    src: string
    fallback?: string
    alt?: string
    className?: string
}

export default function FallbackImage({ src, fallback, alt = '', className = '' }: FallbackImageProps) {
    return (
        <img
            src={src}
            alt={alt}
            loading="lazy"
            onError={event => {
                const image = event.currentTarget
                if (!fallback || image.dataset.fallback) return
                image.dataset.fallback = 'true'
                image.src = fallback
            }}
            className={className}
        />
    )
}
