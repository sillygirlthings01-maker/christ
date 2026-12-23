'use client'

import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import type { BakeView, DollId } from '@/liveblocks.config'
import { INGREDIENTS } from '@/lib/hangout/items'
import { cn } from '@/lib/utils'
import { HAIR, HAIR_SHINE, PALETTES } from './doll'

const INK = '#2a1a15'
const BOWL = { x: 300, y: 190 }
const SPOTS = [
  { x: 180, y: 95 },
  { x: 420, y: 95 },
  { x: 180, y: 285 },
  { x: 420, y: 285 },
]
const STEPS = ['Add ingredients', 'Mix batter', 'Into the oven', 'Serve & giggle']

type Point = { x: number; y: number }
export type Pick = { id: string; key: number } | null

const stepIndex = (phase: BakeView['phase']) => {
  if (phase === 'ingredients' || phase === 'idle') return 0
  if (phase === 'mix') return 1
  if (phase === 'oven' || phase === 'baking') return 2
  return 3
}

function useGlide(target: Point, ms = 420) {
  const [point, setPoint] = useState(target)
  const current = useRef(target)
  useEffect(() => {
    const from = current.current
    const start = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      const t = Math.min(1, (now - start) / ms)
      const k = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2
      current.current = { x: from.x + (target.x - from.x) * k, y: from.y + (target.y - from.y) * k }
      setPoint(current.current)
      if (t < 1) frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [target.x, target.y, ms])
  return point
}

function ArmFromAbove({ shoulder, target, bend, doll, children }: { shoulder: Point; target: Point; bend: number; doll: DollId; children?: (hand: Point) => React.ReactNode }) {
  const hand = useGlide(target)
  const p = PALETTES[doll]
  const elbow = { x: (shoulder.x + hand.x) / 2, y: (shoulder.y + hand.y) / 2 + bend }
  const d = `M${shoulder.x} ${shoulder.y} Q${elbow.x} ${elbow.y} ${hand.x} ${hand.y}`
  return (
    <g fill="none" strokeLinecap="round">
      {children?.(hand)}
      <path d={d} stroke={INK} strokeWidth="27" />
      <path d={d} stroke={p.sweater} strokeWidth="23" />
      <circle cx={hand.x} cy={hand.y} r="13" fill={p.skin} stroke={INK} strokeWidth="2" />
    </g>
  )
}

function HeadFromAbove({ x, doll, name }: { x: number; doll: DollId; name: string }) {
  const p = PALETTES[doll]
  const facing = x < 300 ? 1 : -1
  return (
    <g>
      <ellipse cx={x} cy={BOWL.y} rx="34" ry="66" fill={p.sweater} stroke={INK} strokeWidth="2.5" />
      <ellipse cx={x + facing * 34} cy={BOWL.y} rx="12" ry="9" fill={p.skin} stroke={INK} strokeWidth="2" />
      <circle cx={x} cy={BOWL.y} r="37" fill={HAIR} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2
        const cx = x + Math.cos(a) * 33
        const cy = BOWL.y + Math.sin(a) * 33
        return (
          <g key={i}>
            <circle cx={cx} cy={cy} r="13" fill={HAIR} />
            <path d={`M${cx - 5} ${cy} a5 5 0 1 1 6 5`} fill="none" stroke={HAIR_SHINE} strokeWidth="1.8" />
          </g>
        )
      })}
      <path d={`M${x - 14} ${BOWL.y} a14 14 0 1 1 16 14 a8 8 0 1 1 -4 -14`} fill="none" stroke={HAIR_SHINE} strokeWidth="2.5" />
      <text x={x} y={BOWL.y + 96} textAnchor="middle" fontSize="17" fontWeight="700" fill={INK} stroke="#fffaf5" strokeWidth="5" paintOrder="stroke">
        {name}
      </text>
    </g>
  )
}

function IngredientBowl({ color, id }: { color: string; id: string }) {
  return (
    <g stroke={INK} strokeWidth="2.5">
      <circle r="36" fill="#fffaf5" />
      <circle r="27" fill={color} />
      {id === 'fruit' && [[-10, -6], [8, -9], [0, 8], [13, 7], [-13, 9]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="6" fill={i % 2 ? '#c8444d' : '#e2b84f'} strokeWidth="1.5" />
      ))}
      {id === 'butter' && <rect x="-14" y="-10" width="28" height="20" rx="3" fill="#fbe08a" />}
      {id === 'flour' && <path d="M-14 4 Q0 -18 14 4" fill="#fff7ee" />}
      {id === 'glaze' && <path d="M-14 -4 q14 -12 28 0 q-6 14 -14 8 q-10 8 -14 -8z" fill="#fff1dc" strokeWidth="1.5" />}
    </g>
  )
}

function Table({ bake, pick, stirring, eating, secondsLeft, names, busy, onIngredient }: {
  bake: BakeView
  pick: Pick
  stirring: boolean
  eating: boolean
  secondsLeft: number
  names: [string, string]
  busy: boolean
  onIngredient: (id: string) => void
}) {
  const [stage, setStage] = useState<'reach' | 'carry' | 'pour' | 'return' | null>(null)
  useEffect(() => {
    if (!pick) {
      setStage(null)
      return
    }
    setStage('reach')
    const timers = [
      setTimeout(() => setStage('carry'), 480),
      setTimeout(() => setStage('pour'), 960),
      setTimeout(() => setStage('return'), 1450),
    ]
    return () => timers.forEach(clearTimeout)
  }, [pick])

  const index = pick ? INGREDIENTS.findIndex((i) => i.id === pick.id) : -1
  const spot = index >= 0 ? SPOTS[index] : null
  const actor: DollId | null = spot ? (spot.x < 300 ? 1 : 2) : null
  const lifted = stage === 'carry' || stage === 'pour'
  const adding = bake.phase === 'ingredients' || bake.phase === 'idle'
  const angle = bake.mix * 0.25
  const spoon = { x: BOWL.x + Math.cos(angle) * 30, y: BOWL.y + Math.sin(angle) * 30 }

  const rest = (side: 1 | 2, top: boolean) => ({ x: side === 1 ? 150 : 450, y: top ? 155 : 225 })
  const target = (side: 1 | 2, top: boolean): Point => {
    if (actor === side && spot && top === spot.y < BOWL.y) {
      if (stage === 'reach' || stage === 'return') return { x: spot.x + (side === 1 ? -28 : 28), y: spot.y }
      if (lifted) return { x: BOWL.x + (side === 1 ? -55 : 55), y: BOWL.y + (top ? -20 : 20) }
    }
    if (bake.phase === 'mix') {
      if (side === 1 && top) return stirring ? spoon : { x: 265, y: 180 }
      if (side === 2 && !top) return { x: 368, y: 205 }
    }
    if (eating && bake.phase === 'served' && !top) return { x: side === 1 ? 262 : 338, y: 200 }
    return rest(side, top)
  }

  return (
    <svg viewBox="0 0 600 380" className="w-full" aria-label="Baking table seen from above with two girls">
      <rect x="55" y="20" width="490" height="340" rx="28" fill="#dcae7d" stroke={INK} strokeWidth="3" />
      {[105, 190, 275].map((y) => (
        <path key={y} d={`M58 ${y} H542`} stroke="#c08a5b" strokeWidth="2.5" />
      ))}

      {bake.phase === 'served' ? (
        <g stroke={INK} strokeWidth="2.5" transform={`translate(${BOWL.x} ${BOWL.y})`}>
          <circle r="82" fill="#fffaf5" />
          {bake.bites < 3 && <circle r="60" fill="#7a3f33" />}
          {bake.bites < 3 && <circle r="44" fill="#fff1dc" />}
          {bake.bites < 3 && <circle r="9" fill="#c8444d" />}
          {Array.from({ length: Math.min(bake.bites, 2) }, (_, i) => (
            <circle key={i} cx={i === 0 ? -55 : 55} cy="-22" r="24" fill="#fffaf5" stroke="none" />
          ))}
        </g>
      ) : bake.phase === 'baking' || bake.phase === 'done' ? (
        <text x={BOWL.x} y={BOWL.y + 8} textAnchor="middle" fontSize="26" fontWeight="700" fill={INK}>
          {bake.phase === 'done' ? 'Ding! Cake is ready' : `In the oven… ${secondsLeft}s`}
        </text>
      ) : (
        <g stroke={INK} strokeWidth="3">
          <circle cx={BOWL.x} cy={BOWL.y} r="72" fill="#f1e3c6" />
          <circle cx={BOWL.x} cy={BOWL.y} r="58" fill="#fffaf5" />
          {bake.ingredients.length > 0 && (
            <circle cx={BOWL.x} cy={BOWL.y} r={20 + bake.ingredients.length * 9} fill={bake.mix > 0 ? '#8a4b3a' : '#d9b98c'} strokeWidth="1.5" />
          )}
          {bake.mix === 0 && bake.ingredients.map((id, i) => {
            const ing = INGREDIENTS.find((x) => x.id === id)
            return <circle key={id} cx={BOWL.x + (i % 2 ? 14 : -14)} cy={BOWL.y + (i < 2 ? -13 : 13)} r="15" fill={ing?.color} stroke="none" />
          })}
          {bake.mix > 0 && (
            <path d="M270 190 q30 -34 60 0 q-18 26 -36 4" fill="none" stroke="#f1d7b3" strokeWidth="4" opacity={1 - bake.mix / 130} transform={`rotate(${bake.mix * 9} 300 190)`} />
          )}
        </g>
      )}

      {INGREDIENTS.map((ing, i) => {
        const added = bake.ingredients.includes(ing.id)
        const inHand = pick?.id === ing.id && (lifted || stage === 'return')
        const disabled = !adding || added || busy || pick !== null
        return (
          <g key={ing.id} transform={`translate(${SPOTS[i].x} ${SPOTS[i].y})`}>
            {!inHand && (
              <g
                role="button"
                tabIndex={disabled ? -1 : 0}
                aria-disabled={disabled}
                aria-label={added ? `${ing.name}, already added` : `Pick up ${ing.name}`}
                onClick={() => !disabled && onIngredient(ing.id)}
                onKeyDown={(e) => {
                  if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault()
                    onIngredient(ing.id)
                  }
                }}
                className={cn('ingredient', !disabled && 'cursor-pointer')}
                opacity={added ? 0.4 : 1}
              >
                <IngredientBowl color={ing.color} id={ing.id} />
              </g>
            )}
            <text y={SPOTS[i].y < BOWL.y ? -46 : 58} textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>
              {added ? `${ing.name} ✓` : ing.name}
            </text>
          </g>
        )
      })}

      <HeadFromAbove x={45} doll={1} name={names[0]} />
      <HeadFromAbove x={555} doll={2} name={names[1]} />

      {([1, 2] as const).flatMap((side) =>
        [true, false].map((top) => (
          <ArmFromAbove
            key={`${side}-${top}`}
            doll={side}
            shoulder={{ x: side === 1 ? 62 : 538, y: top ? 142 : 238 }}
            bend={top ? -24 : 24}
            target={target(side, top)}
          >
            {(hand) => (
              <>
                {pick && spot && actor === side && top === spot.y < BOWL.y && (lifted || stage === 'return') && (
                  <g transform={`translate(${hand.x + (side === 1 ? 28 : -28)} ${hand.y}) rotate(${stage === 'pour' ? (side === 1 ? 75 : -75) : 0})`}>
                    <IngredientBowl color={INGREDIENTS[index].color} id={pick.id} />
                  </g>
                )}
                {bake.phase === 'mix' && side === 1 && top && (
                  <path d={`M${hand.x} ${hand.y} l34 34`} stroke="#a7794f" strokeWidth="11" />
                )}
              </>
            )}
          </ArmFromAbove>
        )),
      )}
      {stage === 'pour' && spot && (
        <circle className="pour-drop" cx={BOWL.x + (actor === 1 ? -14 : 14)} cy={BOWL.y} r="15" fill={INGREDIENTS[index].color} />
      )}
    </svg>
  )
}

export function BakeTopView({
  bake,
  secondsLeft,
  busy,
  pick,
  stirring,
  eating,
  names,
  onClose,
  onIngredient,
  onStirStart,
  onStirEnd,
  onStirNudge,
  onToOven,
  onTakeOut,
  onEat,
  onReset,
}: {
  bake: BakeView
  secondsLeft: number
  busy: boolean
  pick: Pick
  stirring: boolean
  eating: boolean
  names: [string, string]
  onClose: () => void
  onIngredient: (id: string) => void
  onStirStart: () => void
  onStirEnd: () => void
  onStirNudge: () => void
  onToOven: () => void
  onTakeOut: () => void
  onEat: () => void
  onReset: () => void
}) {
  const current = stepIndex(bake.phase)
  const lastMove = useRef(0)

  return (
    <section
      aria-label="Plum cake baking"
      className="panel-in pointer-events-auto absolute inset-x-2 bottom-2 z-[2000] flex max-h-[94dvh] flex-col gap-2 overflow-y-auto rounded-3xl border-2 border-foreground/15 bg-card p-3 shadow-xl md:left-auto md:right-20 md:w-[min(38rem,60%)]"
    >
      <header className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-heading text-2xl leading-none text-foreground">Plum Cake Counter</h2>
          <ol className="mt-2 flex flex-wrap gap-1.5" aria-label="Baking steps">
            {STEPS.map((s, i) => (
              <li
                key={s}
                aria-current={i === current ? 'step' : undefined}
                className={cn(
                  'rounded-full px-2 py-0.5 text-[11px] font-bold',
                  i < current && 'bg-primary/15 text-primary',
                  i === current && 'bg-foreground text-background',
                  i > current && 'bg-secondary text-muted-foreground',
                )}
              >
                {s}
              </li>
            ))}
          </ol>
        </div>
        <button type="button" onClick={onClose} aria-label="Close the baking panel" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground focus-visible:outline-2 focus-visible:outline-primary">
          <X className="size-4" aria-hidden="true" />
        </button>
      </header>

      <Table bake={bake} pick={pick} stirring={stirring} eating={eating} secondsLeft={secondsLeft} names={names} busy={busy} onIngredient={onIngredient} />

      {(bake.phase === 'ingredients' || bake.phase === 'idle') && (
        <p className="text-center text-sm leading-relaxed text-muted-foreground">Tap an ingredient bowl and the nearest girl will pick it up and pour it in.</p>
      )}
      {bake.phase === 'mix' && (
        <button
          type="button"
          className="relative flex h-16 shrink-0 touch-none select-none items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-accent bg-background font-heading text-2xl text-foreground focus-visible:outline-2 focus-visible:outline-primary"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            onStirStart()
          }}
          onPointerUp={onStirEnd}
          onPointerCancel={onStirEnd}
          onPointerLeave={onStirEnd}
          onPointerMove={(e) => {
            if (e.buttons === 0) return
            const now = performance.now()
            if (now - lastMove.current > 90) {
              lastMove.current = now
              onStirNudge()
            }
          }}
          onKeyDown={(e) => {
            if (e.key === ' ' || e.key === 'Enter') {
              e.preventDefault()
              onStirNudge()
            }
          }}
        >
          <span className="absolute inset-y-0 left-0 bg-[#8a4b3a]/20" style={{ width: `${bake.mix}%` }} aria-hidden="true" />
          <span className="relative">Hold to stir · {Math.round(bake.mix)}%</span>
        </button>
      )}
      {bake.phase === 'oven' && <ActionButton disabled={busy} onClick={onToOven}>Put it in the oven</ActionButton>}
      {bake.phase === 'done' && <ActionButton disabled={busy} onClick={onTakeOut}>Take the cake out</ActionButton>}
      {bake.phase === 'served' &&
        (bake.bites < 3 ? (
          <ActionButton disabled={busy} onClick={onEat}>
            Eat cake ({3 - bake.bites} {3 - bake.bites === 1 ? 'bite' : 'bites'} left)
          </ActionButton>
        ) : (
          <ActionButton onClick={onReset}>Bake another</ActionButton>
        ))}
    </section>
  )
}

function ActionButton({ children, onClick, disabled }: { children: React.ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className="shrink-0 rounded-2xl bg-accent px-4 py-3 font-heading text-xl text-accent-foreground shadow-sm active:scale-95 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
      {children}
    </button>
  )
}
