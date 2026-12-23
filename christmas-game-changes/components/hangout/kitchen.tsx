'use client'

import type { BakeView } from '@/liveblocks.config'
import { INGREDIENTS } from '@/lib/hangout/items'
import { cn } from '@/lib/utils'

const INK = '#3d2a24'

export function Kitchen({
  bake,
  tinInTransit,
  cakeInTransit,
  secondsLeft,
  onOvenTap,
  onBowlTap,
}: {
  bake: BakeView
  tinInTransit: boolean
  cakeInTransit: boolean
  secondsLeft: number
  onOvenTap: () => void
  onBowlTap: () => void
}) {
  const fill = bake.ingredients.length / 4
  const batterInBowl =
    !tinInTransit && (bake.phase === 'ingredients' || bake.phase === 'mix' || bake.phase === 'oven')
  const cakeInOven = (bake.phase === 'baking' || bake.phase === 'done') && !cakeInTransit
  const cakeOnPlate = bake.phase === 'served' && bake.bites < 3
  const baking = bake.phase === 'baking'

  return (
    <div className="relative flex h-full w-full items-end" data-anchor="counter">
      <button
        type="button"
        onClick={onOvenTap}
        data-anchor="oven"
        aria-label={bake.phase === 'done' ? 'Oven: plum cake is ready, tap to take it out' : 'Retro oven'}
        className="relative z-10 flex h-full w-[40%] flex-col rounded-t-[1.4rem] rounded-b-md border-2 border-foreground/80 bg-oven p-[4%] shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <span className="flex items-center justify-between gap-1 px-[6%]">
          <span className="size-[18%] rounded-full border-2 border-foreground/70 bg-card" aria-hidden="true" />
          <span
            className={cn(
              'rounded-md border-2 border-foreground/70 bg-foreground px-1.5 font-mono text-[clamp(9px,1.4vw,13px)] leading-relaxed text-gold tabular-nums',
              bake.phase === 'done' && 'animate-pulse',
            )}
            aria-live="polite"
          >
            {baking ? `0:${String(secondsLeft).padStart(2, '0')}` : bake.phase === 'done' ? 'DING' : '0:00'}
          </span>
          <span className="size-[18%] rounded-full border-2 border-foreground/70 bg-card" aria-hidden="true" />
        </span>
        <span className="oven-door-frame relative mt-[8%] flex-1 [perspective:400px]">
          <span
            className={cn(
              'absolute inset-0 overflow-hidden rounded-lg border-2 border-foreground/70',
              baking ? 'oven-glow bg-[#f5a34c]' : 'bg-[#3d2a24]',
            )}
            aria-hidden="true"
          >
            {cakeInOven && (
              <span className="absolute inset-x-[18%] bottom-[18%] h-[28%] rounded-md border-2 border-foreground/70 bg-[#b7b0a6]">
                <span className={cn('absolute inset-x-[6%] -top-[18%] h-[50%] rounded-full', bake.phase === 'done' ? 'bg-[#7a3f33]' : 'bg-[#a8674f]')} />
              </span>
            )}
          </span>
          <span
            className={cn(
              'oven-door absolute inset-0 rounded-lg border-2 border-foreground/80 bg-oven p-[10%] transition-transform duration-500',
              bake.ovenOpen && 'oven-door-open',
            )}
            aria-hidden="true"
          >
            <span className={cn('block h-[70%] w-full rounded-md border-2 border-foreground/60', baking ? 'bg-[#f5a34c]/70' : 'bg-foreground/40')} />
            <span className="mx-auto mt-[6%] block h-[8%] w-[60%] rounded-full bg-foreground/70" />
          </span>
        </span>
      </button>

      <div className="relative flex h-[62%] flex-1 flex-col" data-anchor="counter-top">
        <div className="relative z-10 h-[16%] rounded-r-md border-2 border-foreground/80 bg-wood-light" />
        <div className="grid flex-1 grid-cols-2 gap-[4%] rounded-br-md border-2 border-t-0 border-foreground/80 bg-wood p-[5%]">
          <span className="rounded-sm border-2 border-foreground/40" aria-hidden="true">
            <span className="mx-auto mt-[20%] block h-1 w-1/3 rounded-full bg-foreground/50" />
          </span>
          <span className="rounded-sm border-2 border-foreground/40" aria-hidden="true">
            <span className="mx-auto mt-[20%] block h-1 w-1/3 rounded-full bg-foreground/50" />
          </span>
        </div>

        <div className="absolute inset-x-[4%] bottom-[84%] flex items-end justify-between">
          <div className="flex items-end gap-[6%] w-[34%]" aria-hidden="true">
            {INGREDIENTS.map((ing) => (
              <span
                key={ing.id}
                className={cn(
                  'relative block aspect-[3/4] flex-1 rounded-t-md rounded-b-sm border-2 border-foreground/70 transition-opacity',
                  bake.ingredients.includes(ing.id) && 'opacity-40',
                )}
                style={{ background: ing.color }}
              >
                <span className="absolute inset-x-[10%] -top-[22%] h-[22%] rounded-sm border-2 border-foreground/70 bg-wood-light" />
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={onBowlTap}
            aria-label="Mixing bowl"
            className="relative w-[30%] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <svg
              key={bake.ingredients.length}
              viewBox="0 0 100 60"
              className="bowl-bounce w-full overflow-visible"
              aria-hidden="true"
            >
              {batterInBowl && fill > 0 && (
                <g>
                  <ellipse cx="50" cy={20 - fill * 8} rx={40 - (1 - fill) * 8} ry="8" fill={bake.mix > 0 ? '#8a4b3a' : '#c99b6c'} />
                  {bake.mix > 0 && (
                    <path
                      d="M30 14 Q50 4 70 14 Q50 22 36 14"
                      fill="none"
                      stroke="#f1d7b3"
                      strokeWidth="2"
                      opacity={1 - bake.mix / 140}
                      style={{ transformOrigin: '50px 14px', transform: `rotate(${bake.mix * 7}deg)` }}
                    />
                  )}
                </g>
              )}
              <path d="M6 18 Q50 26 94 18 Q90 56 50 56 Q10 56 6 18 Z" fill="#f1e3c6" stroke={INK} strokeWidth="2.5" />
              <path d="M16 32 Q50 40 84 32" fill="none" stroke="#d6707d" strokeWidth="3" strokeDasharray="5 5" />
            </svg>
          </button>

          <div className="relative w-[26%]" aria-hidden="true">
            <svg viewBox="0 0 100 60" className="w-full overflow-visible">
              {cakeOnPlate && (
                <g>
                  <path d="M18 30 Q50 20 82 30 L82 48 Q50 56 18 48 Z" fill="#7a3f33" stroke={INK} strokeWidth="2" />
                  <path d="M18 30 Q50 20 82 30 Q76 40 66 35 Q56 42 46 35 Q34 42 18 30 Z" fill="#fff1dc" stroke={INK} strokeWidth="1.5" />
                  <circle cx="50" cy="24" r="4" fill="#c8444d" stroke={INK} strokeWidth="1.2" />
                  <path d="M50 20 l4 -6 M50 20 l-4 -6" stroke="#5b7f43" strokeWidth="2" />
                  {bake.bites >= 1 && <circle cx="84" cy="32" r="9" fill="var(--wood-light)" />}
                  {bake.bites >= 2 && <circle cx="16" cy="32" r="9" fill="var(--wood-light)" />}
                </g>
              )}
              <ellipse cx="50" cy="52" rx="46" ry="7" fill="#fffaf5" stroke={INK} strokeWidth="2" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}
