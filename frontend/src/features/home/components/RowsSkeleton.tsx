export default function RowsSkeleton({ label }: { label: string }) {
    return (
        <div aria-busy="true" className="flex flex-col rounded-[16px] border border-border-default bg-surface-default px-4 py-1 lg:px-6">
            <p aria-live="polite" className="sr-only">{label}</p>
            {[0, 1, 2, 3].map(item => (
                <div key={item} className="flex items-center gap-3 border-b border-border-default py-3.5 last:border-b-0 lg:gap-4 lg:py-4">
                    <div className="size-14 shrink-0 rounded-md bg-surface-muted lg:size-16" />
                    <div className="flex flex-1 flex-col gap-2">
                        <div className="h-4 w-3/5 rounded-sm bg-surface-muted" />
                        <div className="h-2.5 w-2/5 rounded-sm bg-surface-muted" />
                    </div>
                </div>
            ))}
        </div>
    )
}
