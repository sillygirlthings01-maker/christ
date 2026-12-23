import { cn } from '@/lib/utils'

/** A swagged string of warm gold fairy lights that fills its box. */
export function LightString({ swags = 4, perSwag = 5, className }: { swags?: number; perSwag?: number; className?: string }) {
  const wire = Array.from({ length: swags }, (_, s) => `M${s * 100} 8 Q${s * 100 + 50} 92 ${s * 100 + 100} 8`).join(' ')
  return (
    <div className={cn('pointer-events-none absolute', className)} aria-hidden="true">
      <svg viewBox={`0 0 ${swags * 100} 100`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
        <path d={wire} fill="none" stroke="#6b5136" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
      {Array.from({ length: swags * perSwag }, (_, i) => {
        const t = ((i % perSwag) + 0.5) / perSwag
        const x = (Math.floor(i / perSwag) + t) / swags
        const y = (1 - t) ** 2 * 8 + 2 * (1 - t) * t * 92 + t ** 2 * 8
        return (
          <span
            key={i}
            className="fairy-bulb absolute h-2 w-1.5 -translate-x-1/2 rounded-full"
            style={{ left: `${x * 100}%`, top: `${y}%`, animationDelay: `${(i % 5) * 0.4}s` }}
          />
        )
      })}
    </div>
  )
}

export function Snow({ count = 24, size = 4 }: { count?: number; size?: number }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className="snowflake absolute rounded-full bg-[#fffdf8]"
          style={{
            left: `${(i * 37 + 3) % 100}%`,
            width: size + (i % 3),
            height: size + (i % 3),
            animationDelay: `${-(i * 0.73) % 7}s`,
            animationDuration: `${5 + (i % 5)}s`,
          }}
        />
      ))}
    </div>
  )
}
