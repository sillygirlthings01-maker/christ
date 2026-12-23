'use client'

import { useEffect, useRef, useState } from 'react'
import { Home, Minus, Plus, Receipt } from 'lucide-react'
import type { DollId } from '@/liveblocks.config'
import { CATEGORIES, getItem, ITEMS, PRICE, randomSurprise, type CategoryId, type DecorItem } from '@/lib/hangout/items'
import { cn } from '@/lib/utils'
import { Doll } from './doll'
import { LightString, Snow } from './festive'
import { ItemArt } from './item-art'
import { ToyShapes, type ToyId } from './toys'

export const CART_LIMIT = 20
const WALK_MS = 4200
const INK = '#3d2a24'
const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

export type Shopper = { doll: DollId; mine: boolean }

function ShopGirl({ doll, mine }: Shopper) {
  const [walking, setWalking] = useState(true)
  useEffect(() => {
    const id = setTimeout(() => setWalking(false), 1400)
    return () => clearTimeout(id)
  }, [])

  return (
    <div className="shop-enter flex h-full flex-col items-center">
      <span className={cn('rounded-full px-2 text-[11px] font-bold', mine ? 'bg-primary text-primary-foreground' : 'bg-card text-foreground')}>
        {mine ? 'You' : 'Friend'}
      </span>
      <div className="aspect-[1/2] min-h-0 flex-1">
        <Doll variant={doll} action={walking ? 'walk' : 'idle'} holding={null} basket label={`${mine ? 'Your girl' : 'Your friend'} in the shop`} />
      </div>
    </div>
  )
}

function House({ wall, roof, night }: { wall: string; roof: string; night: boolean }) {
  const glow = night ? '#ffd36b' : '#fbe7a8'
  return (
    <svg viewBox="0 0 120 130" className="size-full overflow-visible" preserveAspectRatio="xMidYMax meet">
      <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
        <rect x="82" y="16" width="14" height="30" fill={roof} />
        <rect x="14" y="54" width="92" height="76" fill={wall} />
        <path d="M4 60 L60 12 L116 60 Z" fill={roof} />
        <path d="M4 60 L60 12 L116 60 L104 62 L94 54 L84 60 L60 28 L36 60 L26 54 L16 62 Z" fill="#fffdf8" />
        <rect x="24" y="72" width="24" height="24" rx="4" fill={glow} />
        <rect x="72" y="72" width="24" height="24" rx="4" fill={glow} />
        <path d="M36 72 v24 M24 84 h24 M84 72 v24 M72 84 h24" />
        <path d="M48 130 V106 Q60 92 72 106 V130 Z" fill="#9e3f48" />
        <circle cx="60" cy="110" r="6" fill="none" stroke="#4b7444" strokeWidth="4" />
      </g>
      {[18, 32, 46, 60, 74, 88, 102].map((x, i) => (
        <circle key={x} className="gold-dot" cx={x} cy={i % 2 ? 67 : 63} r="2.6" fill="#ffd36b" style={{ animationDelay: `${i * 0.2}s` }} />
      ))}
    </svg>
  )
}

function Pine() {
  return (
    <svg viewBox="0 0 80 130" className="size-full overflow-visible" preserveAspectRatio="xMidYMax meet">
      <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
        <rect x="34" y="106" width="12" height="24" fill="#7a4f38" />
        <path d="M40 6 L64 46 H52 L72 80 H58 L78 112 H2 L22 80 H8 L28 46 H16 Z" fill="#4b7444" />
      </g>
      <path d="M40 8 L52 28 Q46 24 40 30 Q34 24 28 28 Z M28 48 q12 8 24 0 M20 82 q20 10 40 0" fill="#fffdf8" stroke="#fffdf8" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

/* Positions are percentages; `b` is the distance of the base from the bottom, smaller houses sit further away. */
const STREET = [
  { kind: 'house', x: 27, b: 44, h: 22, wall: '#f2c6c4', roof: '#8a5a44' },
  { kind: 'pine', x: 36, b: 45, h: 18 },
  { kind: 'house', x: 73, b: 44, h: 22, wall: '#bcd3e0', roof: '#9e3f48' },
  { kind: 'pine', x: 64, b: 45, h: 18 },
  { kind: 'house', x: 13, b: 28, h: 38, wall: '#f4dfae', roof: '#9e3f48' },
  { kind: 'pine', x: 24, b: 30, h: 30 },
  { kind: 'house', x: 87, b: 28, h: 38, wall: '#cfe0c0', roof: '#8a5a44' },
  { kind: 'pine', x: 76, b: 30, h: 30 },
  { kind: 'pine', x: 2, b: 8, h: 50 },
  { kind: 'pine', x: 98, b: 8, h: 50 },
] as const

function StreetWalk({ shoppers, night }: { shoppers: Shopper[]; night: boolean }) {
  return (
    <section
      aria-label="Walking to the shop"
      className={cn('pointer-events-auto absolute inset-0 z-[2500] overflow-hidden', night ? 'sky-night' : 'window-glass')}
    >
      <div className="walk-zoom absolute inset-0" aria-hidden="true">
        <div className={cn('absolute inset-x-0 bottom-0 h-[48%]', night ? 'bg-[#aeb6dd]' : 'bg-[#fffdf8]')} />
        <div className="street-path absolute inset-x-0 bottom-0 h-[48%] bg-wood-light" />
        {STREET.map((s, i) => (
          <div
            key={i}
            className="absolute aspect-square -translate-x-1/2"
            style={{ left: `${s.x}%`, bottom: `${s.b}%`, height: `${s.h}%` }}
          >
            {s.kind === 'house' ? <House wall={s.wall} roof={s.roof} night={night} /> : <Pine />}
          </div>
        ))}
        <div className="absolute bottom-[48%] left-1/2 flex h-[24%] w-[20%] -translate-x-1/2 flex-col items-center justify-end">
          <span className="whitespace-nowrap rounded-t-xl border-2 border-[#3d2a24] bg-[#fffaf0] px-2 font-heading text-[clamp(10px,2cqw,20px)] text-[#3d2a24]">
            Holiday Boutique
          </span>
          <div className="h-[18%] w-full border-2 border-[#3d2a24] bg-[repeating-linear-gradient(90deg,#d6707d_0_12px,#fffaf0_12px_24px)]" />
          <div className="flex h-[52%] w-[92%] items-end justify-around border-x-2 border-[#3d2a24] bg-wood">
            <span className="mb-1 h-1/2 w-1/4 bg-[#ffd36b]" />
            <span className="h-[85%] w-1/4 rounded-t-full bg-[#9e3f48]" />
            <span className="mb-1 h-1/2 w-1/4 bg-[#ffd36b]" />
          </div>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-[3%] flex h-[46%] justify-center gap-[3%]">
        {shoppers.map((s) => (
          <div key={s.doll} className="aspect-[1/2] h-full">
            <Doll variant={s.doll} action="walk" holding={null} basket label={`${s.mine ? 'Your girl' : 'Your friend'} walking to the shop, seen from behind`} />
          </div>
        ))}
      </div>
      <Snow count={45} size={4} />
      <LightString swags={5} perSwag={6} className="inset-x-0 top-0 h-[7%]" />
      <p className="absolute left-1/2 top-[10%] -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-foreground/60 bg-card px-4 font-heading text-xl text-foreground">
        {shoppers.length > 1 ? 'Walking to the shop together…' : 'Walking to the shop…'}
      </p>
    </section>
  )
}

function Shopkeeper({ paid }: { paid: boolean }) {
  return (
    <svg viewBox="0 0 200 220" className="h-full overflow-visible" role="img" aria-label="Smiling shopkeeper in a Santa hat">
      <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
        <path d="M44 220 Q46 128 100 124 Q154 128 156 220 Z" fill="#d6707d" />
        <path d="M72 150 H128 L136 220 H64 Z" fill="#fff3e0" />
        <path d="M100 196 q-12 -16 -20 -5 q-2 11 20 23 q22 -12 20 -23 q-8 -11 -20 5 Z" fill="#c8444d" />
        <circle cx="56" cy="92" r="22" fill="#7a4f38" />
        <circle cx="144" cy="92" r="22" fill="#7a4f38" />
        <circle cx="100" cy="88" r="44" fill="#f0c3a0" />
        <path d="M57 80 Q62 46 100 46 Q138 46 143 80 Q122 62 108 60 Q92 80 57 80 Z" fill="#7a4f38" />
        <path d="M58 56 Q92 -6 164 46 L140 58 Z" fill="#c8444d" />
        <rect x="52" y="48" width="96" height="17" rx="8.5" fill="#fffaf5" />
        <circle cx="166" cy="50" r="11" fill="#fffaf5" />
      </g>
      <path d={paid ? 'M74 88 q8 -9 16 0 M110 88 q8 -9 16 0' : 'M82 84 v7 M118 84 v7'} fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <path d="M84 106 Q100 128 116 106 Z" fill="#b3505c" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="73" cy="106" r="8" fill="#f08a95" opacity="0.65" />
      <circle cx="127" cy="106" r="8" fill="#f08a95" opacity="0.65" />
    </svg>
  )
}

const SHELF_TOYS: ToyId[] = ['teddy', 'bunny', 'snowman', 'train', 'penguin', 'reindeer']

function Boutique({ shoppers, speech, paid }: { shoppers: Shopper[]; speech: string; paid: boolean }) {
  return (
    <div className="shop-wall relative flex min-h-0 min-w-0 flex-1 flex-col justify-end overflow-hidden">
      <div className="awning absolute inset-x-0 top-0 h-[9%]" aria-hidden="true" />
      <LightString swags={3} perSwag={5} className="inset-x-0 top-[9%] h-[6%]" />
      <h2 className="absolute left-1/2 top-[11%] -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-foreground/60 bg-card px-4 font-heading text-xl text-foreground">
        Holiday Boutique
      </h2>
      <div className="absolute inset-x-[5%] top-[23%] flex h-[15%] flex-col justify-end" aria-hidden="true">
        <div className="flex min-h-0 flex-1 items-end justify-around">
          {SHELF_TOYS.map((t) => (
            <svg key={t} viewBox="0 0 100 100" className="h-full min-w-0">
              <ToyShapes toy={t} />
            </svg>
          ))}
        </div>
        <div className="h-2 rounded-full bg-wood" />
      </div>

      <div className="relative flex h-[60%] items-end justify-center gap-[4%] px-2">
        <div className="flex h-full items-end justify-center">
          {shoppers.map((s) => (
            <ShopGirl key={s.doll} {...s} />
          ))}
        </div>
        <div className="flex h-full w-[46%] max-w-72 flex-col items-center justify-end">
          <p className="mb-1 rounded-2xl border-2 border-accent bg-card px-3 py-1 text-center text-xs font-bold leading-relaxed text-foreground" aria-live="polite">
            {speech}
          </p>
          <div className="flex min-h-0 flex-1 items-end justify-center">
            <Shopkeeper paid={paid} />
          </div>
          <div className="awning-counter flex h-[26%] w-full items-center justify-center gap-2 rounded-t-2xl border-2 border-foreground/70" aria-hidden="true">
            <ItemArt itemId="gingerbread" className="size-8" />
            <ItemArt itemId="candy-cane" className="size-8" />
            <ItemArt itemId="gift-pink" className="size-8" />
          </div>
        </div>
      </div>
      <div className="floor h-[7%]" />
    </div>
  )
}

export function ShopScene({
  shoppers,
  cart,
  night,
  onChange,
  onPay,
  onLeave,
  onSound,
}: {
  shoppers: Shopper[]
  cart: ReadonlyMap<string, number>
  night: boolean
  onChange: (item: DecorItem, delta: number) => void
  onPay: (itemIds: string[]) => void
  onLeave: () => void
  onSound: (sound: 'pop' | 'chime' | 'ding' | 'step') => void
}) {
  const [arrived, setArrived] = useState(false)
  const [category, setCategory] = useState<CategoryId>('ornaments')
  const [stage, setStage] = useState<'browse' | 'bill' | 'paid'>('browse')
  const payTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(
    () => () => {
      if (payTimer.current) clearTimeout(payTimer.current)
    },
    [],
  )

  useEffect(() => {
    if (arrived) return
    const steps = setInterval(() => onSound('step'), 320)
    const done = setTimeout(() => setArrived(true), WALK_MS)
    return () => {
      clearInterval(steps)
      clearTimeout(done)
    }
  }, [arrived, onSound])

  const lines = [...cart]
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => ({ item: getItem(id)!, qty }))
    .filter((l) => l.item)
  const count = lines.reduce((n, l) => n + l.qty, 0)
  const total = count * PRICE

  const change = (item: DecorItem, delta: number) => {
    onSound('pop')
    setStage('browse')
    onChange(item, delta)
  }

  const pay = () => {
    setStage('paid')
    onSound('chime')
    const bought = lines.flatMap(({ item, qty }) =>
      Array.from({ length: qty }, () => (item.kind === 'mystery' ? randomSurprise().id : item.id)),
    )
    payTimer.current = setTimeout(() => onPay(bought), 1500)
  }

  const speech =
    stage === 'paid'
      ? `Yay, $${total} paid! Merry Christmas!`
      : stage === 'bill'
        ? `That's ${count} × $${PRICE} = $${total}, sweetie.`
        : count === 0
          ? `Hi cuties! Everything is $${PRICE}.`
          : `${count} so far. Anything else?`

  if (!arrived) return <StreetWalk shoppers={shoppers} night={night} />

  return (
    <section role="dialog" aria-label="Holiday decor shop" className="hud panel-in pointer-events-auto absolute inset-0 z-[2500] flex bg-background">
      <Boutique shoppers={shoppers} speech={speech} paid={stage === 'paid'} />

      <aside className="flex min-h-0 w-[44%] max-w-[28rem] shrink-0 flex-col gap-2 border-l-4 border-accent bg-card p-2">
        <div className="flex items-center justify-between gap-2">
          <p className="font-heading text-lg leading-tight text-foreground">
            {shoppers.length > 1 ? 'Our basket' : 'My basket'} · ${PRICE} each
          </p>
          <button type="button" onClick={onLeave} disabled={stage === 'paid'} className={cn('flex shrink-0 items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs font-bold text-secondary-foreground disabled:opacity-40', FOCUS)}>
            <Home className="size-4" aria-hidden="true" /> Head home
          </button>
        </div>

        {stage === 'browse' ? (
          <>
            <div role="group" aria-label="Categories" className="flex shrink-0 gap-1.5 overflow-x-auto p-1">
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={category === c.id}
                  onClick={() => setCategory(c.id)}
                  className={cn('shrink-0 rounded-full px-3 py-1 text-xs font-bold', FOCUS, category === c.id ? 'bg-accent text-accent-foreground' : 'bg-secondary text-secondary-foreground')}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <ul className="grid min-h-0 flex-1 auto-rows-max grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-2 overflow-y-auto p-1">
              {ITEMS.filter((i) => i.category === category).map((item) => {
                const qty = cart.get(item.id) ?? 0
                return (
                  <li key={item.id} className={cn('flex flex-col items-center gap-1 rounded-3xl border-2 bg-background p-2 text-center', qty > 0 ? 'border-accent' : 'border-dashed border-foreground/20')}>
                    <ItemArt itemId={item.id} className="size-10" />
                    <span className="text-xs font-bold leading-tight text-foreground">{item.name}</span>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => change(item, -1)} disabled={qty === 0} aria-label={`Remove one ${item.name}`} className={cn('flex size-8 items-center justify-center rounded-full bg-secondary text-foreground disabled:opacity-40', FOCUS)}>
                        <Minus className="size-4" aria-hidden="true" />
                      </button>
                      <span className="w-6 text-center text-sm font-bold tabular-nums text-foreground" aria-live="polite">{qty}</span>
                      <button type="button" onClick={() => change(item, 1)} disabled={count >= CART_LIMIT || (item.kind === 'topper' && qty >= 1)} aria-label={`Add one ${item.name}`} className={cn('flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-40', FOCUS)}>
                        <Plus className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
            <button
              type="button"
              disabled={count === 0}
              onClick={() => {
                setStage('bill')
                onSound('ding')
              }}
              className={cn('flex shrink-0 items-center justify-center gap-2 rounded-full bg-accent px-3 py-2 font-heading text-lg text-accent-foreground disabled:opacity-50', FOCUS)}
            >
              <Receipt className="size-5" aria-hidden="true" />
              {count === 0 ? 'Choose some treats' : `Ask for the bill (${count})`}
            </button>
          </>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col gap-2">
            <div className="min-h-0 flex-1 overflow-y-auto rounded-2xl border-2 border-dashed border-accent bg-background p-3 text-sm text-foreground">
              <h3 className="text-center font-heading text-lg">Your sweet receipt</h3>
              <table className="mt-1 w-full">
                <thead className="sr-only">
                  <tr><th>Item</th><th>Quantity and price</th><th>Amount</th></tr>
                </thead>
                <tbody>
                  {lines.map(({ item, qty }) => (
                    <tr key={item.id}>
                      <td className="py-0.5">{item.name}</td>
                      <td className="whitespace-nowrap text-right">{qty} × ${PRICE}</td>
                      <td className="text-right tabular-nums">${qty * PRICE}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-dashed border-foreground/40 text-base font-bold">
                    <td className="pt-1">Total</td>
                    <td className="pt-1 text-right">{count} items</td>
                    <td className="pt-1 text-right tabular-nums">${total}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
            <button type="button" onClick={pay} disabled={stage === 'paid' || count === 0} className={cn('shrink-0 rounded-full bg-accent px-4 py-2 font-heading text-lg text-accent-foreground disabled:opacity-50', FOCUS)}>
              {stage === 'paid' ? 'Paid!' : `Pay $${total}`}
            </button>
            <button type="button" onClick={() => setStage('browse')} disabled={stage === 'paid'} className={cn('shrink-0 rounded-full bg-secondary px-4 py-1.5 text-xs font-bold text-secondary-foreground disabled:opacity-40', FOCUS)}>
              Change the order
            </button>
          </div>
        )}
      </aside>
    </section>
  )
}
