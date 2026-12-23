import type { GiftBox, Surprise } from '@/liveblocks.config'
import { cn } from '@/lib/utils'

const INK = '#2a1a15'

export type SantaState = { x: number; y: number; ms: number; walking: boolean; saying: string | null }

export function Santa({ state }: { state: SantaState }) {
  return (
    <div
      className="doll-wrap pointer-events-none absolute h-[calc(var(--u)*34)] w-[calc(var(--u)*19)]"
      style={{
        left: `${state.x}%`,
        top: `${state.y}%`,
        transitionDuration: `${state.ms}ms`,
        zIndex: Math.round(state.y * 10),
        scale: state.y < 70 ? '0.8' : '1',
      }}
    >
      {state.saying && (
        <span className="panel-in absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-foreground/60 bg-card px-3 font-heading text-lg text-foreground">
          {state.saying}
        </span>
      )}
      <svg
        viewBox="0 0 220 380"
        className={cn('h-full w-full overflow-visible', state.walking && 'santa-walk')}
        role="img"
        aria-label="Santa Claus carrying a sack of gifts"
      >
        <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
          <path d="M150 150 C230 140 228 290 176 300 C128 306 128 210 150 150 Z" fill="#a7794f" />
          <rect x="74" y="300" width="28" height="68" rx="8" fill="#b3353f" />
          <rect x="118" y="300" width="28" height="68" rx="8" fill="#b3353f" />
          <path d="M68 350 H104 V376 H60 Q56 362 68 350 Z M116 350 H152 Q164 362 160 376 H116 Z" fill={INK} />
          <path d="M60 172 Q110 146 160 172 L174 312 Q110 328 46 312 Z" fill="#c8444d" />
          <rect x="100" y="170" width="20" height="148" fill="#fffaf5" />
          <rect x="54" y="252" width="112" height="20" fill={INK} />
          <rect x="96" y="250" width="28" height="24" rx="3" fill="#e2b84f" />
          <path d="M62 178 Q26 214 36 262 L60 258 Q58 220 80 204 Z" fill="#c8444d" />
          <circle cx="47" cy="272" r="14" fill="#4b7444" />
          <path d="M158 178 Q188 190 178 224 L154 208 Z" fill="#c8444d" />
          <circle cx="176" cy="216" r="12" fill="#4b7444" />
          <circle cx="110" cy="114" r="46" fill="#e8b48e" />
          <path d="M66 120 Q56 200 110 206 Q164 200 154 120 Q136 150 110 140 Q84 150 66 120 Z" fill="#fffaf5" />
          <path d="M84 142 Q100 130 110 142 Q120 130 136 142 Q122 156 110 148 Q98 156 84 142 Z" fill="#fffaf5" />
          <path d="M64 90 Q80 26 134 40 Q178 50 180 100 L156 88 Z" fill="#c8444d" />
          <rect x="60" y="78" width="100" height="22" rx="11" fill="#fffaf5" />
          <circle cx="182" cy="106" r="13" fill="#fffaf5" />
        </g>
        <path d="M88 110 q6 -7 12 0 M120 110 q6 -7 12 0" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="110" cy="128" r="8" fill="#e58a7e" />
      </svg>
    </div>
  )
}

const WRAPS = [
  { box: '#c8444d', ribbon: '#e2b84f' },
  { box: '#6f9a55', ribbon: '#fff7ee' },
  { box: '#f2a6b3', ribbon: '#fff7ee' },
  { box: '#7fa6c4', ribbon: '#c8444d' },
  { box: '#e2b84f', ribbon: '#6f9a55' },
]

/** Positions around the tree base, as a share of the tree box. */
export const GIFT_SLOTS = [
  { left: '-12%', bottom: '-6%' },
  { left: '88%', bottom: '-6%' },
  { left: '10%', bottom: '-10%' },
  { left: '66%', bottom: '-10%' },
  { left: '38%', bottom: '-12%' },
]

export const SURPRISE_NAMES: Record<Surprise, string> = {
  teddy: 'a teddy bear',
  globe: 'a snow globe',
  train: 'a toy train',
}

export function Present({ gift, opening, onOpen }: { gift: GiftBox; opening: boolean; onOpen: () => void }) {
  const { box, ribbon } = WRAPS[gift.wrap % WRAPS.length]
  return (
    <button
      type="button"
      data-anchor={`gift-${gift.slot}`}
      onClick={onOpen}
      disabled={gift.opened}
      aria-label={gift.opened ? `Opened present with ${SURPRISE_NAMES[gift.surprise]}` : "Open Santa's present"}
      className="pointer-events-auto absolute aspect-square w-[26%] rounded-md transition-transform enabled:hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-primary"
      style={GIFT_SLOTS[gift.slot]}
    >
      <svg viewBox="0 0 100 100" className={cn('panel-in h-full w-full overflow-visible', opening && 'gift-shake')} aria-hidden="true">
        <g stroke={INK} strokeWidth="2.5">
          <rect x="14" y="46" width="72" height="50" rx="4" fill={box} />
          <rect x="43" y="46" width="14" height="50" fill={ribbon} />
          <g className={cn('gift-lid', gift.opened && 'gift-lid-off')}>
            <rect x="9" y="34" width="82" height="16" rx="3" fill={box} />
            <rect x="43" y="34" width="14" height="16" fill={ribbon} />
            <path d="M50 34 C36 12 18 24 34 34 Z M50 34 C64 12 82 24 66 34 Z" fill={ribbon} />
          </g>
        </g>
      </svg>
    </button>
  )
}
