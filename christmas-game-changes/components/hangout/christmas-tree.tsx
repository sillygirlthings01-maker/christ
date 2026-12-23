'use client'

import type { Ornament } from '@/liveblocks.config'
import { localPoint } from '@/lib/hangout/geometry'
import { getItem } from '@/lib/hangout/items'
import { ItemArt, ItemShapes } from './item-art'

const TOP = 20 / 280
const BOTTOM = 252 / 280

/** Half-width of the tree silhouette (0..0.5) at a vertical position (0..1). */
export const treeHalfWidthAt = (y: number) => {
  const t = Math.min(1, Math.max(0, (y - TOP) / (BOTTOM - TOP)))
  return 0.05 + 0.4 * t
}

export const clampTreeSpot = (x: number, y: number) => {
  const cy = Math.min(0.86, Math.max(0.16, y))
  const half = treeHalfWidthAt(cy) * 0.85
  const cx = Math.min(0.5 + half, Math.max(0.5 - half, x))
  return { x: cx, y: cy }
}

function tier(apexY: number, bottomY: number, halfW: number) {
  const bumps = 5
  const left = 100 - halfW
  const step = (halfW * 2) / bumps
  let d = `M100 ${apexY} L${100 + halfW} ${bottomY}`
  for (let i = 0; i < bumps; i++) {
    const x2 = 100 + halfW - step * (i + 1)
    const cx = x2 + step / 2
    d += ` Q${cx} ${bottomY + 12} ${x2} ${bottomY}`
  }
  d += ` L${left} ${bottomY} Z`
  return d
}

const TIERS = [
  { d: tier(110, 250, 82), fill: '#4b7444' },
  { d: tier(62, 190, 64), fill: '#578452' },
  { d: tier(18, 128, 44), fill: '#64925a' },
]

export function ChristmasTree({
  ornaments,
  party,
  onTapSpot,
}: {
  ornaments: readonly Ornament[]
  party: boolean
  onTapSpot: (spot: { x: number; y: number }) => void
}) {
  const handleTap = (event: React.PointerEvent<HTMLButtonElement>) => {
    // measured against the whole tree, not the slightly smaller hit area
    const { x, y } = localPoint(event, event.currentTarget.parentElement!)
    onTapSpot(clampTreeSpot(x, y))
  }

  return (
    <div className="relative h-full w-full" data-anchor="tree">
      <svg viewBox="0 0 200 280" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
        <rect x="90" y="244" width="20" height="30" rx="3" fill="#7a4f38" stroke="#3d2a24" strokeWidth="2" />
        {TIERS.map((t) => (
          <g key={t.d}>
            <path d={t.d} fill={t.fill} stroke="#36572f" strokeWidth="2.5" strokeLinejoin="round" />
          </g>
        ))}
        <g stroke="#36572f" strokeWidth="1.6" strokeLinecap="round" opacity="0.55">
          <path d="M84 70 l-6 8 M116 70 l6 8 M70 112 l-8 8 M130 112 l8 8 M100 96 v8" />
          <path d="M60 160 l-8 8 M140 160 l8 8 M90 150 l-4 8 M110 150 l4 8" />
          <path d="M46 214 l-8 8 M154 214 l8 8 M78 206 l-5 9 M122 206 l5 9 M100 226 v9" />
        </g>
        <g fill="#9cc47e" opacity="0.6">
          <circle cx="86" cy="52" r="2" />
          <circle cx="128" cy="140" r="2" />
          <circle cx="62" cy="196" r="2" />
          <circle cx="150" cy="232" r="2" />
        </g>
        <path d="M74 98 Q100 118 128 92 M60 160 Q104 190 142 154 M46 224 Q102 256 156 216" fill="none" stroke="#e2b84f" strokeWidth="1" opacity="0.8" />
        <g className={party ? 'tree-twinkle tree-twinkle-fast' : 'tree-twinkle'}>
          {[
            [76, 100], [92, 108], [110, 105], [124, 95], [64, 163], [82, 173], [103, 175], [123, 168], [139, 157],
            [50, 228], [72, 238], [96, 241], [120, 237], [142, 226],
          ].map(([cx, cy], i) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="3" fill="#ffd36b" style={{ animationDelay: `${(i % 6) * 0.27}s` }} />
          ))}
        </g>
        <g stroke="#3d2a24" strokeWidth="1.2">
          {[
            [106, 66, '#c8444d'],
            [86, 140, '#e2b84f'],
            [122, 138, '#f2a6b3'],
            [70, 204, '#c8444d'],
            [132, 204, '#e2b84f'],
          ].map(([cx, cy, fill]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="6" fill={fill as string} />
          ))}
        </g>
      </svg>

      {ornaments.map((o) => {
        const item = getItem(o.itemId)
        if (!item) return null
        if (item.kind === 'garland') {
          const half = treeHalfWidthAt(o.y)
          return (
            <div
              key={o.id}
              className="ornament-hang pointer-events-none absolute"
              style={{
                left: `${(0.5 - half * 0.98) * 100}%`,
                width: `${half * 196}%`,
                top: `${o.y * 100}%`,
                height: '12%',
                transform: 'translateY(-50%)',
              }}
            >
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full" aria-hidden="true">
                <ItemShapes itemId={o.itemId} />
              </svg>
            </div>
          )
        }
        const size = item.kind === 'topper' ? 20 : item.kind === 'gift' ? 20 : 12
        return (
          <div
            key={o.id}
            className="ornament-hang pointer-events-none absolute"
            style={{
              left: `${o.x * 100}%`,
              top: `${o.y * 100}%`,
              width: `${size}%`,
              aspectRatio: '1',
              transform: item.kind === 'gift' ? 'translate(-50%, -78%)' : 'translate(-50%, -50%)',
            }}
          >
            <ItemArt itemId={o.itemId} className="h-full w-full drop-shadow-sm" />
          </div>
        )
      })}

      <button
        type="button"
        onPointerDown={handleTap}
        className="absolute inset-x-[8%] top-[4%] bottom-[6%] cursor-pointer rounded-[45%_45%_20%_20%] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        aria-label="Christmas tree. Tap a spot to hang or adjust a decoration"
      />
    </div>
  )
}
