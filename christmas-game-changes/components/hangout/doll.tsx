import type { DollAction, DollId } from '@/liveblocks.config'
import { ItemShapes } from './item-art'
import { ToyShapes, type ToyId } from './toys'

const INK = '#2a1a15'
export const HAIR = '#141010'
export const HAIR_SHINE = '#453a37'

export const PALETTES = {
  1: {
    skin: '#e8b48e',
    sweater: '#d6707d',
    sweaterShade: '#b9566a',
    scarf: '#f7d2d8',
    skirt: '#f1e3c6',
    skirtShade: '#d8c39c',
    tights: '#7a4f45',
    boots: '#6b4436',
    lips: '#d46a78',
  },
  2: {
    skin: '#e1ac84',
    sweater: '#6f9a55',
    sweaterShade: '#557d40',
    scarf: '#c9a27a',
    skirt: '#8a5a44',
    skirtShade: '#6c4232',
    tights: '#3d2b26',
    boots: '#3b2a24',
    lips: '#c9606c',
  },
} as const

type Palette = (typeof PALETTES)[DollId]
type Point = { x: number; y: number }
type Angles = [shoulder: number, elbow: number]
type Curl = [cx: number, cy: number, r: number]

const BACK_VIEW: DollAction[] = ['walk', 'carry', 'stand', 'take', 'hang']
const HAPPY: DollAction[] = ['happy', 'jump', 'eat', 'dance', 'twirl', 'pickup', 'sit']

const UPPER = 42
const FORE = 42
const SHOULDER = { l: { x: 72, y: 194 }, r: { x: 128, y: 194 } }

/* Medium, shoulder-length curls. */
const OUTER_CURLS: Curl[] = [
  [100, 58, 30], [70, 64, 25], [130, 64, 25], [49, 85, 23], [151, 85, 23], [39, 112, 22], [161, 112, 22],
  [37, 139, 22], [163, 139, 22], [44, 166, 22], [156, 166, 22], [58, 187, 17], [142, 187, 17],
]
const FRINGE_CURLS: Curl[] = [[66, 76, 15], [86, 67, 16], [109, 65, 16], [131, 74, 15], [51, 92, 13], [149, 92, 13]]
const BACK_CURLS: Curl[] = [
  [100, 92, 34], [72, 108, 30], [128, 108, 30], [100, 128, 34], [68, 146, 29], [132, 146, 29],
  [100, 162, 30], [76, 178, 22], [124, 178, 22], [100, 186, 18],
]

function Curls({ curls }: { curls: Curl[] }) {
  return (
    <g>
      {curls.map(([cx, cy, r]) => (
        <g key={`${cx}-${cy}`}>
          <circle cx={cx} cy={cy} r={r} fill={HAIR} />
          <path
            d={`M${cx - r * 0.5} ${cy - r * 0.1} a${r * 0.5} ${r * 0.5} 0 1 1 ${r * 0.6} ${r * 0.45} q${-r * 0.25} ${r * 0.1} ${-r * 0.3} ${-r * 0.2}`}
            fill="none"
            stroke={HAIR_SHINE}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
      ))}
    </g>
  )
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
const deg = (rad: number) => (rad * 180) / Math.PI

/** Two-bone reach: angles that put the hand on `target` with the elbow pointing outward. 0deg hangs straight down. */
function solveArm(side: 'l' | 'r', target: Point): Angles {
  const s = SHOULDER[side]
  const dx = target.x - s.x
  const dy = target.y - s.y
  const length = Math.hypot(dx, dy) || 1
  const reach = clamp(length, 10, UPPER + FORE - 0.5)
  const aim = Math.atan2(-dx, dy)
  const bend = Math.acos(clamp((UPPER ** 2 + reach ** 2 - FORE ** 2) / (2 * UPPER * reach), -1, 1))
  const elbowX = (a: number) => s.x - UPPER * Math.sin(a)
  const [a, b] = [aim + bend, aim - bend]
  const outward = side === 'r' ? elbowX(a) > elbowX(b) : elbowX(a) < elbowX(b)
  const upper = outward ? a : b
  const elbow = { x: elbowX(upper), y: s.y + UPPER * Math.cos(upper) }
  const hand = { x: s.x + (dx / length) * reach, y: s.y + (dy / length) * reach }
  let shoulder = deg(upper)
  // keep CSS rotation transitions sweeping outward rather than through the body
  if (side === 'r' && shoulder > 60) shoulder -= 360
  if (side === 'l' && shoulder < -60) shoulder += 360
  let forearm = deg(Math.atan2(-(hand.x - elbow.x), hand.y - elbow.y)) - deg(upper)
  forearm = ((((forearm + 180) % 360) + 360) % 360) - 180
  return [shoulder, forearm]
}

const CUDDLE_ACTIONS: DollAction[] = ['idle', 'happy', 'jump', 'hug', 'sit', 'chair']
const HUG_HANDS = { l: { x: 76, y: 234 }, r: { x: 124, y: 234 } }

const toyIn = (holding: string | null) => (holding?.startsWith('toy-') ? (holding.slice(4) as ToyId) : null)

function pose(
  action: DollAction,
  hand: Point | null,
  leftHand: Point | null,
  holding: string | null,
): { l: Angles; r: Angles } {
  const rest: { l: Angles; r: Angles } = { l: [10, -6], r: [-10, 6] }
  if (toyIn(holding) && CUDDLE_ACTIONS.includes(action))
    return { l: solveArm('l', HUG_HANDS.l), r: solveArm('r', HUG_HANDS.r) }
  switch (action) {
    case 'reach':
      return { l: leftHand ? solveArm('l', leftHand) : rest.l, r: hand ? solveArm('r', hand) : rest.r }
    case 'chair':
      if (holding === 'cocoa')
        return { l: solveArm('l', { x: 90, y: 232 }), r: solveArm('r', hand ?? { x: 112, y: 228 }) }
      return { l: solveArm('l', { x: 84, y: 250 }), r: solveArm('r', { x: 116, y: 250 }) }
    case 'carry':
      return { l: rest.l, r: [-50, -45] }
    case 'take':
      return { l: [22, -30], r: solveArm('r', { x: 82, y: 258 }) }
    case 'hang':
      return { l: [22, -30], r: hand ? solveArm('r', hand) : rest.r }
    case 'pickup':
      return { l: [20, -10], r: [-38, -18] }
    case 'pour':
      return { l: [16, -40], r: [-75, -35] }
    case 'stir':
      return { l: [-10, -55], r: [-22, 55] }
    case 'eat':
      return { l: rest.l, r: solveArm('r', { x: 112, y: 160 }) }
    case 'drink':
    case 'sip':
      return { l: solveArm('l', { x: 88, y: 190 }), r: solveArm('r', { x: 112, y: 162 }) }
    case 'sit':
      return holding === 'cocoa'
        ? { l: solveArm('l', { x: 92, y: 232 }), r: solveArm('r', { x: 110, y: 228 }) }
        : { l: [-30, -45], r: [-55, -20] }
    case 'open':
      return { l: solveArm('l', { x: 84, y: 268 }), r: solveArm('r', { x: 116, y: 268 }) }
    case 'jump':
      return { l: [135, 25], r: [-135, -25] }
    case 'happy':
      return { l: [55, 45], r: [-55, -45] }
    case 'twirl':
      return { l: [80, 10], r: [-80, -10] }
    default:
      return holding === 'cocoa' ? { l: rest.l, r: [-18, 80] } : rest
  }
}

function HeldThing({ holding }: { holding: string }) {
  if (holding === 'cocoa')
    return (
      <g>
        <rect x="-12" y="-13" width="22" height="24" rx="4" fill="#c8444d" stroke={INK} strokeWidth="2" />
        <path d="M10 -7 q12 6 0 13" fill="none" stroke={INK} strokeWidth="3" />
        <ellipse cx="-1" cy="-13" rx="11" ry="3.5" fill="#6b3f2e" />
        <path className="steam" d="M-5 -18 q-6 -8 0 -15 M5 -18 q6 -8 0 -15" fill="none" stroke="#fff7ee" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    )
  if (holding === 'cake-tin')
    return (
      <g>
        <rect x="-26" y="-8" width="52" height="20" rx="4" fill="#b7b0a6" stroke={INK} strokeWidth="1.6" />
        <ellipse cx="0" cy="-7" rx="24" ry="5" fill="#7a3f33" />
      </g>
    )
  if (holding === 'cake')
    return (
      <g>
        <ellipse cx="0" cy="8" rx="30" ry="6" fill="#fffaf5" stroke={INK} strokeWidth="1.4" />
        <path d="M-22 -12 Q0 -20 22 -12 L22 4 Q0 10 -22 4 Z" fill="#7a3f33" stroke={INK} strokeWidth="1.4" />
        <path d="M-22 -12 Q0 -20 22 -12 Q18 -4 10 -8 Q0 -2 -8 -8 Q-16 -4 -22 -12 Z" fill="#fff1dc" />
      </g>
    )
  if (holding === 'brew') return null
  const toy = toyIn(holding)
  if (toy)
    return (
      <svg x="-26" y="-26" width="52" height="52" viewBox="0 0 100 100" overflow="visible">
        <ToyShapes toy={toy} />
      </svg>
    )
  return (
    <svg x="-22" y="-22" width="44" height="44" viewBox="0 0 100 100">
      <ItemShapes itemId={holding} />
    </svg>
  )
}

function Segment({ length, color }: { length: number; color: string }) {
  return (
    <>
      <path d={`M0 0 V${length}`} stroke={INK} strokeWidth="18" strokeLinecap="round" />
      <path d={`M0 0 V${length}`} stroke={color} strokeWidth="15" strokeLinecap="round" />
    </>
  )
}

function Arm({
  side,
  angles: [shoulder, elbow],
  p,
  children,
}: {
  side: 'l' | 'r'
  angles: Angles
  p: Palette
  children?: React.ReactNode
}) {
  const s = SHOULDER[side]
  return (
    <g className={`arm-${side}`}>
      <g transform={`translate(${s.x} ${s.y})`}>
        <g className="joint" style={{ transform: `rotate(${shoulder}deg)` }}>
          <Segment length={UPPER} color={p.sweater} />
          <g transform={`translate(0 ${UPPER})`}>
            <g className="forearm">
              <g className="joint" style={{ transform: `rotate(${elbow}deg)` }}>
                <Segment length={FORE - 8} color={p.sweater} />
                <path d={`M-7 ${FORE - 9} H7`} stroke={p.sweaterShade} strokeWidth="6" strokeLinecap="round" />
                <circle cx="0" cy={FORE} r="8" fill={p.skin} stroke={INK} strokeWidth="1.4" />
                {children && (
                  <g className="joint" style={{ transform: `translate(0px, ${FORE + 6}px) rotate(${-(shoulder + elbow)}deg)` }}>
                    {children}
                  </g>
                )}
              </g>
            </g>
          </g>
        </g>
      </g>
    </g>
  )
}

function Ladder({ height }: { height: number }) {
  const top = 394 - height
  const rungs = Array.from({ length: Math.max(1, Math.floor(height / 36)) }, (_, i) => 394 - (i + 1) * 36)
  return (
    <g stroke="#a7794f" strokeWidth="7" strokeLinecap="round" className="ladder">
      <path d={`M48 396 L66 ${top} M152 396 L134 ${top}`} />
      {rungs.map((y) => (
        <path key={y} d={`M58 ${y} H142`} strokeWidth="5" />
      ))}
      <path d={`M62 ${top} H138`} stroke="#dcae7d" strokeWidth="9" />
    </g>
  )
}

export function Doll({
  variant,
  action,
  holding,
  basket,
  label,
  hand = null,
  leftHand = null,
  lift = 0,
}: {
  variant: DollId
  action: DollAction
  holding: string | null
  basket: boolean
  label: string
  hand?: Point | null
  leftHand?: Point | null
  lift?: number
}) {
  const p = PALETTES[variant]
  const back = BACK_VIEW.includes(action)
  const seated = action === 'sit' || action === 'drink' || action === 'open'
  const crouch = seated ? 62 : action === 'chair' ? 24 : lift < 0 ? -lift : 0
  const raise = lift > 0 ? lift : 0
  const angles = pose(action, hand, leftHand, holding)
  const happy = HAPPY.includes(action)
  const glance = variant === 1 ? 4 : -4
  const toy = toyIn(holding)
  const cuddling = toy !== null && !back && CUDDLE_ACTIONS.includes(action)

  const basketArt = basket && (
    <g transform="translate(-6 12)">
      <path d="M52 284 Q67 250 82 284" fill="none" stroke="#a7794f" strokeWidth="3.5" />
      <path d="M48 284 L86 284 L80 310 Q67 314 54 310 Z" fill="#c89b62" stroke={INK} strokeWidth="1.5" />
      <path d="M51 293 L83 293 M53 302 L81 302 M60 285 L61 311 M67 285 L67 312 M74 285 L73 311" stroke="#a7794f" strokeWidth="1.4" />
    </g>
  )

  const leftArm = <Arm side="l" angles={angles.l} p={p} />
  const rightArm = (
    <Arm side="r" angles={angles.r} p={p}>
      {action === 'stir' ? (
        <path d="M0 -6 L-14 54" stroke="#a7794f" strokeWidth="5" strokeLinecap="round" />
      ) : holding && holding !== 'brew' && !cuddling ? (
        <HeldThing holding={holding} />
      ) : action === 'eat' ? (
        <path d="M-8 -4 l16 -8 l2 12 z" fill="#8a4b3a" stroke={INK} strokeWidth="1.2" />
      ) : null}
    </Arm>
  )

  return (
    <div className="doll" data-action={action} role="img" aria-label={label}>
      <svg viewBox="0 0 200 400" className="doll-svg h-full w-full overflow-visible">
        <ellipse cx="100" cy="394" rx="44" ry="7" fill="#5a3a2a" opacity="0.18" />
        {raise > 14 && <Ladder height={raise} />}

        <g className="joint" style={{ transform: `translateY(${-raise}px)` }}>
          {seated ? (
            <g stroke={INK} strokeWidth="1.4">
              <ellipse cx="100" cy="382" rx="70" ry="13" fill="#d6707d" opacity="0.85" />
              <path d="M80 340 Q40 366 58 380 L118 386 L122 372 L78 366 L100 346 Z" fill={p.tights} />
              <path d="M120 340 Q160 366 142 380 L96 388 L92 374 L122 364 L100 346 Z" fill={p.tights} />
              <ellipse cx="124" cy="380" rx="13" ry="8" fill={p.boots} />
              <ellipse cx="82" cy="382" rx="13" ry="8" fill={p.boots} />
            </g>
          ) : (
            <g
              className="joint"
              style={{ transformOrigin: '100px 394px', transform: `scaleY(${(88 - crouch) / 88})` }}
            >
              <g className="leg-l">
                <rect x="82" y="306" width="12" height="62" rx="5" fill={p.tights} />
                <path d="M79 360 L95 360 L96 386 Q96 394 88 394 L72 394 Q68 390 74 384 L79 380 Z" fill={p.boots} stroke={INK} strokeWidth="1.4" />
              </g>
              <g className="leg-r">
                <rect x="106" y="306" width="12" height="62" rx="5" fill={p.tights} />
                <path d="M121 360 L105 360 L104 386 Q104 394 112 394 L128 394 Q132 390 126 384 L121 380 Z" fill={p.boots} stroke={INK} strokeWidth="1.4" />
              </g>
            </g>
          )}

          <g className="joint" style={{ transform: `translateY(${crouch}px)` }}>
            {!back && <Curls curls={OUTER_CURLS} />}

            <path d="M76 256 L124 256 L142 314 Q100 322 58 314 Z" fill={p.skirt} stroke={INK} strokeWidth="1.6" />
            {[70, 82, 94, 106, 118, 130].map((x, i) => (
              <path key={x} d={`M${84 + i * 6.4} 258 L${x} 316`} stroke={p.skirtShade} strokeWidth="1.6" />
            ))}

            <rect x="92" y="166" width="16" height="22" fill={p.skin} />
            <path d="M70 186 Q100 176 130 186 L136 202 L124 266 L76 266 L64 202 Z" fill={p.sweater} stroke={INK} strokeWidth="1.6" />
            {[84, 92, 100, 108, 116].map((x) => (
              <path key={x} d={`M${x} 200 L${x} 260`} stroke={p.sweaterShade} strokeWidth="1.3" opacity="0.8" />
            ))}
            <rect x="74" y="256" width="52" height="10" rx="3" fill={p.sweaterShade} stroke={INK} strokeWidth="1.3" />
            <path d="M78 178 Q100 196 122 178 L124 194 Q100 210 76 194 Z" fill={p.scarf} stroke={INK} strokeWidth="1.5" />

            {back ? (
              <>
                {leftArm}
                {basketArt}
                <circle cx="100" cy="126" r="56" fill={HAIR} />
                <Curls curls={OUTER_CURLS} />
                <Curls curls={BACK_CURLS} />
                {rightArm}
              </>
            ) : (
              <>
                <path d="M106 196 L120 196 L124 252 L108 254 Z" fill={p.scarf} stroke={INK} strokeWidth="1.5" />
                {leftArm}
                {basketArt}
                <path d="M40 112 C40 58 160 58 160 112 C160 150 132 178 100 178 C68 178 40 150 40 112 Z" fill={p.skin} stroke={INK} strokeWidth="1.6" />
                <ellipse cx="64" cy="142" rx="12" ry="7.5" fill="#f08a95" opacity="0.5" />
                <ellipse cx="136" cy="142" rx="12" ry="7.5" fill="#f08a95" opacity="0.5" />
                <path d="M66 96 Q78 90 90 95 M110 95 Q122 90 134 96" stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round" />
                <Eye cx={78} glance={glance} />
                <Eye cx={122} glance={glance} />
                <path d="M99 136 q3 3 -1 5" stroke={INK} strokeWidth="1.5" fill="none" strokeLinecap="round" />
                {action === 'jump' || action === 'hug' || cuddling ? (
                  <path d="M84 147 Q100 175 116 147 Z" fill={p.lips} stroke={INK} strokeWidth="1.6" />
                ) : happy ? (
                  <path d="M86 148 Q100 169 114 148 Q100 156 86 148 Z" fill={p.lips} stroke={INK} strokeWidth="1.4" />
                ) : (
                  <path d="M88 149 Q100 163 112 149 Q100 156 88 149 Z" fill={p.lips} stroke={INK} strokeWidth="1.3" />
                )}
                <Curls curls={FRINGE_CURLS} />
                {rightArm}
                {cuddling && toy && (
                  <g>
                    <svg x="70" y="200" width="60" height="60" viewBox="0 0 100 100" overflow="visible">
                      <ToyShapes toy={toy} />
                    </svg>
                    {[HUG_HANDS.l, HUG_HANDS.r].map((h) => (
                      <circle key={h.x} cx={h.x} cy={h.y} r="8" fill={p.skin} stroke={INK} strokeWidth="1.4" />
                    ))}
                  </g>
                )}
              </>
            )}
          </g>
        </g>
      </svg>
    </div>
  )
}

function Eye({ cx, glance }: { cx: number; glance: number }) {
  return (
    <g>
      <g className="doll-blink" style={{ transformOrigin: `${cx}px 121px` }}>
        <ellipse cx={cx} cy="121" rx="15" ry="16.5" fill="#fffaf5" stroke={INK} strokeWidth="1.2" />
        <circle cx={cx + glance} cy="123" r="11.5" fill="#4a2a1f" />
        <circle cx={cx + glance} cy="123" r="5.5" fill="#120a08" />
        <circle cx={cx + glance - 4} cy="117" r="3.4" fill="#fff" />
        <circle cx={cx + glance + 3} cy="128" r="1.6" fill="#fff" opacity="0.8" />
      </g>
      <path d={`M${cx - 17} 117 Q${cx} 99 ${cx + 17} 115`} fill="none" stroke={INK} strokeWidth="3.6" strokeLinecap="round" />
      <path d={`M${cx + 14} 110 l6 -5 M${cx + 9} 106 l4 -6 M${cx - 15} 112 l-5 -4`} stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
    </g>
  )
}
