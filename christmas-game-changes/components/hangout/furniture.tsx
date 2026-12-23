import { placed, SPOT } from '@/lib/hangout/geometry'
import { cn } from '@/lib/utils'
import { ToyShapes, type ToyId } from './toys'

const INK = '#3d2a24'
const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

const Sign = ({ children }: { children: React.ReactNode }) => (
  <span className="whitespace-nowrap rounded-full border-2 border-foreground/60 bg-card px-2 font-heading text-[clamp(11px,calc(var(--u)*2.4),18px)] leading-snug text-foreground">
    {children}
  </span>
)

export function MainDoor({ open, onTap }: { open: boolean; onTap: () => void }) {
  return (
    <button
      type="button"
      onClick={onTap}
      aria-label="Main door. Walk to the shop"
      className={cn('absolute top-[64%] h-[calc(var(--u)*39)] -translate-y-full', FOCUS)}
      style={{ ...placed(SPOT.door), zIndex: 600 }}
    >
      <span className="absolute bottom-[102%] left-1/2 -translate-x-1/2">
        <Sign>To the shop</Sign>
      </span>
      <span className="relative block h-full w-full rounded-t-[2.5rem] border-[5px] border-b-0 border-wood bg-[#8fadc4] [perspective:700px]">
        <span className="absolute inset-x-0 bottom-0 h-[22%] rounded-t-[50%] bg-[#fffdf8]" aria-hidden="true" />
        <span className={cn('door-leaf absolute inset-0 rounded-t-[2.2rem] border-2 border-foreground/80 bg-[#9e3f48]', open && 'door-leaf-open')} aria-hidden="true">
          <span className="absolute inset-x-[14%] top-[8%] h-[34%] rounded-t-full border-2 border-foreground/50 bg-[#d8e6ef]" />
          <span className="absolute inset-x-[14%] bottom-[8%] h-[34%] rounded-md border-2 border-foreground/40" />
          <span className="absolute right-[10%] top-[52%] size-[12%] rounded-full border-2 border-foreground/70 bg-gold" />
          <span className="absolute left-1/2 top-[18%] aspect-square w-[48%] -translate-x-1/2 rounded-full border-[6px] border-[#4b7444]">
            <span className="absolute -bottom-2 left-1/2 h-2 w-4 -translate-x-1/2 rounded-sm bg-[#c8444d]" />
          </span>
        </span>
      </span>
    </button>
  )
}

export function CocoaMaker({ brewing, onTap }: { brewing: boolean; onTap: () => void }) {
  return (
    <button
      type="button"
      onClick={onTap}
      aria-label="Hot chocolate maker. Make a mug of cocoa"
      className={cn('absolute top-[64%] flex h-[calc(var(--u)*23)] -translate-y-full flex-col items-center justify-end', FOCUS)}
      style={{ ...placed(SPOT.cocoa), zIndex: 641 }}
    >
      <Sign>Cocoa</Sign>
      <svg viewBox="0 0 100 180" className="h-[82%] w-full overflow-visible" aria-hidden="true">
        <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
          <path d="M10 112 H90 M18 112 V176 M82 112 V176" stroke="#a7794f" strokeWidth="9" />
          <rect x="4" y="104" width="92" height="12" rx="3" fill="#dcae7d" />
          <rect x="16" y="26" width="68" height="78" rx="12" fill="#c8444d" />
          <rect x="26" y="14" width="48" height="16" rx="6" fill="#fffaf0" />
          <rect x="26" y="38" width="48" height="20" rx="4" fill="#fffaf0" />
          <rect x="40" y="62" width="20" height="10" fill="#b7b0a6" />
          <rect x="36" y="82" width="28" height="22" rx="4" fill="#fffaf0" />
          <path d="M64 88 q11 5 0 11" fill="none" />
        </g>
        <text x="50" y="53" textAnchor="middle" fontSize="14" fontWeight="700" fill={INK}>
          COCOA
        </text>
        {brewing && (
          <g>
            <path className="pour-stream" d="M50 72 V88" stroke="#6b3f2e" strokeWidth="6" />
            <path className="steam" d="M40 12 q-10 -12 0 -24 M60 12 q10 -12 0 -24" fill="none" stroke="#b7b0a6" strokeWidth="4" strokeLinecap="round" />
          </g>
        )}
      </svg>
    </button>
  )
}

/** A little cement cabin beside the door with the bonfire burning inside. */
export function FireCabin({ onTap }: { onTap: () => void }) {
  return (
    <button
      type="button"
      onClick={onTap}
      aria-label="Cement cabin bonfire. Sit by the fire together"
      className={cn('absolute top-[64%] h-[calc(var(--u)*44)] -translate-y-full', FOCUS)}
      style={{ ...placed(SPOT.cabin), zIndex: 610 }}
    >
      <svg viewBox="0 0 350 440" className="size-full overflow-visible" aria-hidden="true">
        <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
          <rect x="240" y="30" width="46" height="100" fill="#98938c" />
          <rect x="232" y="20" width="62" height="18" rx="9" fill="#fffdf8" />
          <rect x="24" y="130" width="302" height="310" fill="#bdb8b0" />
          <path d="M4 148 L175 36 L346 148 Z" fill="#8d8881" />
          <path d="M4 148 L175 36 L346 148 L326 154 L175 58 L24 154 Z" fill="#fffdf8" />
        </g>
        <path
          d="M24 178 H326 M24 266 H92 M258 266 H326 M24 318 H92 M258 318 H326 M24 370 H92 M258 370 H326 M24 418 H92 M258 418 H326 M90 132 V178 M250 132 V178 M58 266 V318 M292 318 V370 M58 370 V418"
          stroke="#98938c"
          strokeWidth="4"
          fill="none"
        />
        <circle cx="175" cy="118" r="24" fill="none" stroke="#4b7444" strokeWidth="13" />
        <path d="M160 142 l15 -8 l15 8 l-4 12 l-11 -10 l-11 10 Z" fill="#c8444d" stroke={INK} strokeWidth="2" />

        <path d="M80 440 V320 Q80 240 175 240 Q270 240 270 320 V440 Z" fill="#2e201c" stroke="#7d786f" strokeWidth="14" />
        <circle className="fire-glow" cx="175" cy="370" r="92" fill="#f5a34c" opacity="0.35" />
        <svg x="95" y="285" width="160" height="160" viewBox="0 0 100 100" overflow="visible">
          <g stroke={INK} strokeWidth="2">
            <path className="flame" d="M50 6 C62 26 80 40 74 60 C70 76 30 76 26 60 C20 40 40 34 50 6 Z" fill="#e8663a" />
            <path className="flame flame-b" d="M50 28 C58 42 68 50 63 64 C58 74 40 74 37 64 C32 50 46 44 50 28 Z" fill="#f5a34c" />
            <path className="flame flame-c" d="M50 46 C56 54 60 60 56 67 C52 73 46 73 43 67 C40 60 48 54 50 46 Z" fill="#fbe08a" />
            <rect x="14" y="68" width="72" height="12" rx="6" fill="#7a4f38" transform="rotate(12 50 74)" />
            <rect x="14" y="68" width="72" height="12" rx="6" fill="#8a5a44" transform="rotate(-12 50 74)" />
          </g>
        </svg>

        <rect x="6" y="202" width="338" height="24" rx="6" fill="#c08a5b" stroke={INK} strokeWidth="3" />
        <path d="M10 204 q24 30 55 2 q24 30 55 0 q24 30 55 0 q24 30 55 0 q24 30 55 0 q24 28 55 -2" fill="none" stroke="#4b7444" strokeWidth="11" strokeLinecap="round" />
        {[38, 94, 148, 203, 258, 312].map((x, i) => (
          <circle key={x} className="gold-dot" cx={x} cy="220" r="6" fill="#ffd36b" style={{ animationDelay: `${i * 0.3}s` }} />
        ))}
        {[
          [40, '#c8444d'],
          [284, '#6f9a55'],
        ].map(([x, fill]) => (
          <g key={x} transform={`translate(${x} 228)`} stroke={INK} strokeWidth="2.5">
            <path d="M4 4 H30 V42 Q42 46 42 58 Q42 72 24 70 Q4 68 4 48 Z" fill={fill as string} />
            <rect x="0" y="0" width="34" height="14" rx="5" fill="#fffaf5" />
          </g>
        ))}
        <rect x="52" y="430" width="246" height="14" rx="4" fill="#98938c" stroke={INK} strokeWidth="3" />
      </svg>
    </button>
  )
}

/** Small round table with two chairs on the floor below the oven. */
export function TableSet({ onTap }: { onTap: () => void }) {
  return (
    <>
      <svg
        viewBox="0 0 380 190"
        className="pointer-events-none absolute top-[94%] h-[calc(var(--u)*19)] -translate-y-full overflow-visible"
        style={{ ...placed(SPOT.table), zIndex: 905 }}
        aria-hidden="true"
      >
        {[50, 330].map((x) => (
          <g key={x} transform={`translate(${x} 0)`} stroke={INK} strokeWidth="3" strokeLinejoin="round">
            <path d="M-30 186 V66 M30 186 V66" stroke="#a7794f" strokeWidth="10" strokeLinecap="round" />
            <path d="M-36 76 Q0 40 36 76 Q0 96 -36 76 Z" fill="#dcae7d" />
            <path d="M0 70 q-8 -10 -13 -3 q-2 7 13 15 q15 -8 13 -15 q-5 -7 -13 3 Z" fill="#c8444d" strokeWidth="2" />
            <rect x="-40" y="140" width="80" height="16" rx="8" fill="#d6707d" />
          </g>
        ))}
      </svg>
      <button
        type="button"
        onClick={onTap}
        aria-label="Little round table. Sit down together"
        className={cn('absolute top-[94%] h-[calc(var(--u)*11)] -translate-y-full rounded-full', FOCUS)}
        style={{ ...placed({ left: SPOT.table.left + 9, width: 20 }), zIndex: 935 }}
      >
        <svg viewBox="0 0 200 110" className="size-full overflow-visible" aria-hidden="true">
          <g stroke={INK} strokeWidth="3" strokeLinejoin="round">
            <path d="M88 40 H112 L108 96 H92 Z" fill="#a7794f" />
            <ellipse cx="100" cy="100" rx="42" ry="9" fill="#a7794f" />
            <path d="M6 28 Q6 58 26 62 Q42 48 58 66 Q78 50 100 68 Q122 50 142 66 Q158 48 174 62 Q194 58 194 28 Z" fill="#c8444d" />
            <ellipse cx="100" cy="28" rx="94" ry="20" fill="#fff3e0" />
            <ellipse cx="72" cy="26" rx="28" ry="8" fill="#fffaf5" />
            <circle cx="62" cy="21" r="9" fill="#c98a52" />
            <circle cx="80" cy="22" r="9" fill="#c98a52" />
            <rect x="124" y="0" width="14" height="28" rx="3" fill="#6f9a55" />
          </g>
          <path d="M131 0 q-9 -13 0 -23 q9 10 0 23" fill="#ffd36b" />
        </svg>
      </button>
    </>
  )
}

const PILE: { toy: ToyId; x: number; y: number; size: number }[] = [
  { toy: 'bunny', x: 6, y: 34, size: 90 },
  { toy: 'teddy', x: 76, y: 0, size: 112 },
  { toy: 'penguin', x: 170, y: 32, size: 90 },
  { toy: 'reindeer', x: 48, y: 62, size: 82 },
  { toy: 'snowman', x: 132, y: 64, size: 80 },
]

export function PlushiePile({ onTap }: { onTap: () => void }) {
  return (
    <button
      type="button"
      onClick={onTap}
      aria-label="Pile of five plushie toys. Cuddle one"
      className={cn('absolute top-[67%] h-[calc(var(--u)*15)] -translate-y-full rounded-3xl', FOCUS)}
      style={{ ...placed(SPOT.plushies), zIndex: 645 }}
    >
      <svg viewBox="0 0 270 148" className="size-full overflow-visible" aria-hidden="true">
        <ellipse cx="135" cy="138" rx="132" ry="13" fill="#d6707d" opacity="0.55" />
        {PILE.map((p) => (
          <svg key={p.toy} x={p.x} y={p.y} width={p.size} height={p.size} viewBox="0 0 100 100" overflow="visible">
            <ToyShapes toy={p.toy} />
          </svg>
        ))}
      </svg>
    </button>
  )
}
