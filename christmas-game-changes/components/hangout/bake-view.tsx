'use client'

import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import type { BakeView, DollAction, DollId } from '@/liveblocks.config'
import { INGREDIENTS } from '@/lib/hangout/items'
import { cn } from '@/lib/utils'
import { Doll } from './doll'
import { LightString } from './festive'
import { Sky } from './room-backdrop'

/*
 * The scene is 720x420 units. A girl is 200x400 of them, so hand targets convert with:
 * doll x = scene x - girl centre + 100, doll y = scene y - DOLL_TOP.
 */
const W = 720
const H = 420
const DOLL_TOP = 10
const HOME: Record<DollId, number> = { 1: 250, 2: 470 }
const JARS = [
  { x: 168, y: 264, by: 1 as DollId, label: 'Flour', labelY: 316 },
  { x: 226, y: 264, by: 1 as DollId, label: 'Fruits & Nuts', labelY: 336 },
  { x: 494, y: 264, by: 2 as DollId, label: 'Butter', labelY: 316 },
  { x: 552, y: 264, by: 2 as DollId, label: 'Glaze', labelY: 336 },
]
const BOWL_X = 360
const OVEN_SLOT = { x: 658, y: 318 }
const INK = '#2a1a15'
const STEPS = ['Ingredients', 'Mix', 'Oven', 'Serve']

export type Pick = { id: string; key: number } | null

const stepIndex = (phase: BakeView['phase']) => {
  if (phase === 'ingredients' || phase === 'idle') return 0
  if (phase === 'mix') return 1
  if (phase === 'oven' || phase === 'baking') return 2
  return 3
}

type Point = { x: number; y: number }
type Girl = { x: number; action: DollAction; left: Point | null; right: Point | null }

const move = (x: number, y: number, rotate = 0): React.CSSProperties => ({
  transform: `translate(${x}px, ${y}px) rotate(${rotate}deg)`,
  transition: 'transform .45s ease',
})

function Jar({ color, id }: { color: string; id: string }) {
  return (
    <g stroke={INK} strokeWidth="2.5">
      <rect x="-22" y="-18" width="44" height="40" rx="11" fill="#fffaf5" />
      <rect x="-16" y="-8" width="32" height="24" rx="7" fill={color} strokeWidth="1.5" />
      <rect x="-18" y="-25" width="36" height="10" rx="4" fill="#c8444d" />
      {id === 'fruit' &&
        [[-8, -1], [6, -3], [0, 8], [10, 9]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" fill="#e2b84f" strokeWidth="1" />)}
    </g>
  )
}

function CakeArt({ bites }: { bites: number }) {
  return (
    <g stroke={INK} strokeWidth="2.5">
      <ellipse cx="0" cy="22" rx="66" ry="9" fill="#fffaf5" />
      {bites < 3 && (
        <g>
          <path d="M-44 -12 Q0 -28 44 -12 V18 Q0 30 -44 18 Z" fill="#7a3f33" />
          <path d="M-44 -12 Q0 -28 44 -12 Q36 2 24 -6 Q10 8 -4 -4 Q-22 8 -44 -12 Z" fill="#fff1dc" />
          <circle cx="0" cy="-22" r="7" fill="#c8444d" />
          {bites >= 1 && <circle cx="44" cy="-4" r="15" fill="#c08a5b" stroke="none" />}
          {bites >= 2 && <circle cx="-44" cy="-4" r="15" fill="#c08a5b" stroke="none" />}
        </g>
      )}
    </g>
  )
}

export function BakeScene({
  bake,
  secondsLeft,
  pick,
  stirring,
  eating,
  night,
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
  pick: Pick
  stirring: boolean
  eating: boolean
  night: boolean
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
  const [stage, setStage] = useState<'reach' | 'carry' | 'pour' | 'return' | null>(null)
  const lastMove = useRef(0)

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

  const current = stepIndex(bake.phase)
  const adding = bake.phase === 'ingredients' || bake.phase === 'idle'
  const picked = pick ? INGREDIENTS.findIndex((i) => i.id === pick.id) : -1
  const jar = picked >= 0 ? JARS[picked] : null
  const lifted = stage === 'carry' || stage === 'pour'
  const hover = { x: jar?.by === 2 ? 388 : 332, y: 222 }
  const spoon = { x: 338 + Math.cos(bake.mix * 0.35) * 13, y: 236 + Math.sin(bake.mix * 0.35) * 6 }
  const towardsOven = bake.phase === 'oven' && bake.ovenOpen
  const fromOven = bake.phase === 'done' && bake.ovenOpen

  const girl = (id: DollId): Girl => {
    let x = HOME[id]
    let left: Point | null = null
    let right: Point | null = null
    if (jar && stage && jar.by === id) {
      const hand = lifted ? hover : jar
      if (lifted) x += id === 1 ? 50 : -50
      if (id === 1) left = hand
      else right = hand
    } else if (bake.phase === 'mix') {
      if (id === 1) right = spoon
      else left = { x: 400, y: 256 }
    } else if ((towardsOven || fromOven) && id === 2) {
      x = 540
      right = { x: 612, y: 262 }
    }
    const action: DollAction =
      eating && bake.phase === 'served' ? 'eat' : left || right ? 'reach' : bake.phase === 'baking' ? 'happy' : 'idle'
    const local = (p: Point | null) => p && { x: p.x - x + 100, y: p.y - DOLL_TOP }
    return { x, action, left: local(left), right: local(right) }
  }

  return (
    <section
      aria-label="Plum cake baking"
      className="hud panel-in pointer-events-auto absolute inset-0 z-[2000] flex bg-background"
    >
      <div className="flex min-h-0 min-w-0 flex-1 items-end justify-center [container-type:size]">
        <div className="relative shrink-0" style={{ width: `min(100cqw, calc(100cqh * ${W / H}))`, aspectRatio: `${W} / ${H}` }}>
          <div className="wall absolute inset-x-0 top-0 h-[78%] rounded-t-3xl" aria-hidden="true" />
          <div className="floor absolute inset-x-0 bottom-0 h-[22%]" aria-hidden="true" />
          <div className="absolute left-[4%] top-[14%] h-[32%] w-[14%] overflow-hidden rounded-t-full border-4 border-wood" aria-hidden="true">
            <Sky night={night} />
          </div>
          <LightString swags={4} perSwag={5} className="inset-x-0 top-0 h-[9%]" />

          {([1, 2] as const).map((id) => {
            const g = girl(id)
            return (
              <div
                key={id}
                className="absolute h-[95.24%] w-[27.78%] transition-[left] duration-500"
                style={{ left: `${((g.x - 100) / W) * 100}%`, top: `${(DOLL_TOP / H) * 100}%` }}
              >
                <Doll variant={id} action={g.action} holding={null} basket={false} hand={g.right} leftHand={g.left} label={`${names[id - 1]}, baking`} />
                <span className="absolute left-1/2 top-0 -translate-x-1/2 whitespace-nowrap rounded-full bg-card px-2 text-xs font-bold text-foreground shadow-sm">
                  {names[id - 1]}
                </span>
              </div>
            )
          })}

          <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full overflow-visible">
            <g stroke={INK} strokeWidth="2.5" aria-hidden="true">
              <rect x="116" y="294" width="14" height="110" rx="4" fill="#a7794f" />
              <rect x="578" y="294" width="14" height="110" rx="4" fill="#a7794f" />
              <rect x="100" y="284" width="508" height="16" rx="7" fill="#dcae7d" />

              <rect x="612" y="212" width="96" height="192" rx="22" fill="#f2c6c4" />
              <circle cx="636" cy="234" r="8" fill="#fffaf5" />
              <circle cx="684" cy="234" r="8" fill="#fffaf5" />
              <rect x="624" y="256" width="72" height="24" rx="6" fill="#3d2a24" />
              <rect x="624" y="290" width="72" height="62" rx="9" fill={bake.phase === 'baking' ? '#f5a34c' : '#3d2a24'} />
              <rect x="634" y="362" width="52" height="8" rx="4" fill="#3d2a24" />
            </g>
            <text x="660" y="273" textAnchor="middle" fontSize="14" fontWeight="700" fill="#ffd36b">
              {bake.phase === 'baking' ? `0:${String(secondsLeft).padStart(2, '0')}` : bake.phase === 'done' ? 'DING' : '0:00'}
            </text>

            {bake.phase !== 'served' && bake.phase !== 'baking' && bake.phase !== 'done' && !towardsOven && (
              <g stroke={INK} strokeWidth="2.5" aria-hidden="true">
                {bake.ingredients.length > 0 && (
                  <ellipse cx={BOWL_X} cy={254 - bake.ingredients.length * 2} rx="42" ry="11" fill={bake.mix > 0 ? '#8a4b3a' : '#d9b98c'} />
                )}
                <path d="M312 254 Q360 268 408 254 Q404 286 360 286 Q316 286 312 254 Z" fill="#f1e3c6" />
                <path d="M322 268 Q360 280 398 268" fill="none" stroke="#d6707d" strokeWidth="4" strokeDasharray="7 6" />
              </g>
            )}
            {bake.phase === 'mix' && (
              <path d={`M${spoon.x} ${spoon.y} l18 26`} stroke="#a7794f" strokeWidth="9" strokeLinecap="round" aria-hidden="true" />
            )}

            {(bake.phase === 'oven' || bake.phase === 'baking') && (bake.ovenOpen || bake.phase === 'baking') && (
              <g style={move(OVEN_SLOT.x, OVEN_SLOT.y)} stroke={INK} strokeWidth="2.5" aria-hidden="true">
                <rect x="-28" y="-6" width="56" height="22" rx="5" fill="#b7b0a6" />
                <ellipse cx="0" cy="-6" rx="26" ry="7" fill="#a8674f" />
              </g>
            )}
            {(bake.phase === 'done' || bake.phase === 'served') && (
              <g
                style={
                  bake.phase === 'served' || fromOven
                    ? move(BOWL_X, 260)
                    : { transform: `translate(${OVEN_SLOT.x}px, ${OVEN_SLOT.y}px) scale(.5)` }
                }
                aria-hidden="true"
              >
                <CakeArt bites={bake.phase === 'served' ? bake.bites : 0} />
              </g>
            )}

            {INGREDIENTS.map((ing, i) => {
              const spot = JARS[i]
              const added = bake.ingredients.includes(ing.id)
              const moving = picked === i && lifted
              const tilt = picked === i && stage === 'pour' ? (spot.by === 1 ? 105 : -105) : 0
              const disabled = !adding || added || pick !== null
              return (
                <g key={ing.id}>
                  <g style={move(moving ? hover.x : spot.x, moving ? hover.y : spot.y, tilt)}>
                    <g
                      role="button"
                      tabIndex={disabled ? -1 : 0}
                      aria-disabled={disabled}
                      aria-label={added ? `${ing.name}, already added` : `Add ${ing.name}`}
                      onClick={() => !disabled && onIngredient(ing.id)}
                      onKeyDown={(e) => {
                        if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
                          e.preventDefault()
                          onIngredient(ing.id)
                        }
                      }}
                      className={cn('ingredient', !disabled && 'cursor-pointer')}
                      opacity={added && picked !== i ? 0.45 : 1}
                    >
                      <rect x="-28" y="-36" width="56" height="68" fill="transparent" />
                      <Jar color={ing.color} id={ing.id} />
                    </g>
                  </g>
                  <g transform={`translate(${spot.x} ${spot.labelY})`} aria-hidden="true">
                    <rect x={-(spot.label.length * 4 + 10)} y="-13" width={spot.label.length * 8 + 20} height="19" rx="9" fill="#fffaf5" stroke={INK} strokeWidth="1.5" />
                    <text textAnchor="middle" fontSize="13" fontWeight="700" fill={INK} y="1">
                      {added ? `${spot.label} ✓` : spot.label}
                    </text>
                  </g>
                </g>
              )
            })}
            {stage === 'pour' && jar && (
              <g className="pour-drop" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <circle key={i} cx={BOWL_X + (i - 1) * 9} cy={240 + i * 4} r="6" fill={INGREDIENTS[picked].color} />
                ))}
              </g>
            )}
          </svg>
        </div>
      </div>

      <div className="flex w-[clamp(11rem,28cqw,18rem)] shrink-0 flex-col gap-2 overflow-y-auto border-l-2 border-foreground/15 bg-card p-3">
        <header className="flex items-start justify-between gap-2">
          <h2 className="font-heading text-xl leading-tight text-foreground">Plum Cake Counter</h2>
          <button type="button" onClick={onClose} aria-label="Close the baking view" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground focus-visible:outline-2 focus-visible:outline-primary">
            <X className="size-4" aria-hidden="true" />
          </button>
        </header>
        <ol className="flex flex-wrap gap-1" aria-label="Baking steps">
          {STEPS.map((s, i) => (
            <li
              key={s}
              aria-current={i === current ? 'step' : undefined}
              className={cn(
                'rounded-full px-2 py-0.5 text-[11px] font-bold',
                i < current && 'bg-primary/20 text-foreground',
                i === current && 'bg-foreground text-background',
                i > current && 'bg-secondary text-muted-foreground',
              )}
            >
              {s}
            </li>
          ))}
        </ol>

        <div className="mt-auto flex flex-col gap-2">
          {adding && <p className="text-sm leading-relaxed text-muted-foreground">Tap a jar and she will pick it up and pour it in.</p>}
          {bake.phase === 'mix' && (
            <button
              type="button"
              className="relative flex min-h-16 shrink-0 touch-none select-none items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-accent bg-background px-2 text-center font-heading text-xl text-foreground focus-visible:outline-2 focus-visible:outline-primary"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId)
                onStirStart()
              }}
              onPointerUp={onStirEnd}
              onPointerCancel={onStirEnd}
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
              <span className="absolute inset-y-0 left-0 bg-accent/30" style={{ width: `${bake.mix}%` }} aria-hidden="true" />
              <span className="relative">
                {stirring ? 'Stirring' : 'Hold to stir'} · {Math.round(bake.mix)}%
              </span>
            </button>
          )}
          {bake.phase === 'oven' && <ActionButton onClick={onToOven}>Put it in the oven</ActionButton>}
          {bake.phase === 'baking' && <p className="text-sm leading-relaxed text-muted-foreground" role="status">Baking… {secondsLeft}s</p>}
          {bake.phase === 'done' && <ActionButton onClick={onTakeOut}>Take the cake out</ActionButton>}
          {bake.phase === 'served' &&
            (bake.bites < 3 ? (
              <ActionButton onClick={onEat}>
                Eat together ({3 - bake.bites} left)
              </ActionButton>
            ) : (
              <ActionButton onClick={onReset}>Bake another</ActionButton>
            ))}
        </div>
      </div>
    </section>
  )
}

function ActionButton({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="shrink-0 rounded-2xl bg-accent px-3 py-3 font-heading text-lg leading-tight text-accent-foreground shadow-sm active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
      {children}
    </button>
  )
}
