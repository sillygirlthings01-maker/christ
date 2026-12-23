'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { BakeState, DollAction, DollId, GiftBox, Ornament, Surprise } from '@/liveblocks.config'
import { holidayAudio, type SfxName } from '@/lib/hangout/audio'
import { getItem, type ItemKind } from '@/lib/hangout/items'
import type { Presence, RoomApi, RoomEvent, Root } from '@/lib/hangout/room'
import { cn } from '@/lib/utils'
import { BakeTopView, type Pick } from './bake-topview'
import { ChristmasTree, clampTreeSpot, treeHalfWidthAt } from './christmas-tree'
import { ConnectionPill } from './connection-pill'
import { Doll } from './doll'
import { Bonfire, CocoaMaker, MainDoor } from './furniture'
import { IconDock } from './icon-dock'
import { ItemArt } from './item-art'
import { Kitchen } from './kitchen'
import { RoomBackdrop } from './room-backdrop'
import { GIFT_SLOTS, Present, Santa, SURPRISE_NAMES, type SantaState } from './santa'
import { ShopScene } from './shop-scene'

type Point = { x: number; y: number }
type Steps = {
  walk: (x: number, y: number, action?: DollAction) => Promise<void>
  act: (action: DollAction, ms: number, patch?: Partial<Presence>) => Promise<void>
  set: (patch: Partial<Presence>) => void
  wait: (ms: number) => Promise<void>
}
type Reaction = { id: number; emoji: string; doll: DollId; dx: number; big: boolean }

const CANCELLED = Symbol('cancelled')
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
/** Size of the `--u` CSS unit the scene is drawn with, in pixels. */
const unit = () => Math.min(window.innerHeight, window.innerWidth * 1.25) / 100

const SPAWN: Record<DollId, Point> = { 1: { x: 34, y: 88 }, 2: { x: 72, y: 88 } }
const DANCE: Record<DollId, number> = { 1: 36, 2: 56 }
const BAKE_MS = 9000
const FLOOR_MIN = 64
const FLOOR_MAX = 96
const HAND_X = 150
const HANG_ORDER: Record<ItemKind, number> = { garland: 0, ornament: 1, topper: 2, gift: 3, mystery: 4 }

let reactionSeq = 0
let pickSeq = 0

function freeSpot(kind: ItemKind, ornaments: readonly Ornament[]): Point {
  if (kind === 'topper') return { x: 0.5, y: 0.06 }
  if (kind === 'gift') return { x: 0.2 + Math.random() * 0.6, y: 0.97 }
  if (kind === 'garland') {
    const rows = [0.62, 0.44, 0.78, 0.3]
    const used = ornaments.filter((o) => getItem(o.itemId)?.kind === 'garland').length
    return { x: 0.5, y: rows[used % rows.length] }
  }
  let best: Point = { x: 0.5, y: 0.5 }
  let score = -1
  for (let i = 0; i < 30; i++) {
    const y = 0.22 + Math.random() * 0.62
    const spot = clampTreeSpot(0.5 + (Math.random() * 2 - 1) * treeHalfWidthAt(y) * 0.8, y)
    const gap = Math.min(1, ...ornaments.map((o) => Math.hypot(o.x - spot.x, o.y - spot.y)))
    if (gap > score) {
      score = gap
      best = spot
    }
  }
  return best
}

export function HangoutGame({ room }: { room: RoomApi }) {
  const { me, updateMe, others, mutate, broadcast, ornaments, gifts, party, bake, myConnection } = room

  const [bakeOpen, setBakeOpen] = useState(false)
  const [music, setMusic] = useState(false)
  const [sfx, setSfx] = useState(true)
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [reactions, setReactions] = useState<Reaction[]>([])
  const [now, setNow] = useState(() => Date.now())
  const [bag, setBag] = useState<string[]>([])
  const [pick, setPick] = useState<Pick>(null)
  const [stirring, setStirring] = useState(false)
  const [eating, setEating] = useState(false)
  const [doorOpen, setDoorOpen] = useState(false)
  const [brewing, setBrewing] = useState(false)
  const [santa, setSanta] = useState<SantaState | null>(null)
  const [openingGift, setOpeningGift] = useState<string | null>(null)

  const sceneRef = useRef<HTMLElement>(null)
  const runRef = useRef(0)
  const posRef = useRef<Point>({ x: me.x, y: me.y })
  const meRef = useRef(me)
  const bagRef = useRef(bag)
  const ornamentsRef = useRef(ornaments)
  const dancingRef = useRef(false)
  const santaBusy = useRef(false)
  const picking = useRef(false)
  const stirTimer = useRef<ReturnType<typeof setInterval> | null>(null)
  const lastWhisk = useRef(0)
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    meRef.current = me
    bagRef.current = bag
    ornamentsRef.current = ornaments
  })

  const myDoll = me.doll
  const atHome = me.place === 'home'
  const friend = others.find((o) => o.doll !== null && o.doll !== myDoll) ?? null
  const spectating = myDoll === null && others.filter((o) => o.doll !== null).length >= 2

  const play = useCallback((name: SfxName) => holidayAudio.play(name), [])

  const showToast = useCallback((message: string) => {
    setToast(message)
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 3000)
  }, [])

  // Assign Player 1 / Player 2 dolls; the earlier connection wins a clash.
  const takenKey = others.map((o) => `${o.id}:${o.doll}`).join(',')
  useEffect(() => {
    const taken = others.filter((o) => o.doll !== null)
    if (me.doll !== null) {
      const clash = taken.some((o) => o.doll === me.doll && o.id < myConnection)
      if (!clash) return
    }
    const used = new Set(taken.map((o) => o.doll))
    const free = ([1, 2] as const).find((d) => !used.has(d)) ?? null
    if (free === me.doll) return
    if (free === null) {
      updateMe({ doll: null })
      return
    }
    const spawn = SPAWN[free]
    posRef.current = spawn
    updateMe({ doll: free, place: 'home', x: spawn.x, y: spawn.y, action: 'idle', walkMs: 0, holding: null, basket: false })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [takenKey, me.doll, myConnection, updateMe])

  // ---------- scene geometry ----------
  const anchor = useCallback((name: string) => {
    const scene = sceneRef.current
    const el = scene?.querySelector<HTMLElement>(`[data-anchor="${name}"]`)
    if (!scene || !el) return null
    const s = scene.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    const left = ((r.left - s.left) / s.width) * 100
    const top = ((r.top - s.top) / s.height) * 100
    const width = (r.width / s.width) * 100
    const height = (r.height / s.height) * 100
    return { left, top, width, height, cx: left + width / 2, bottom: top + height }
  }, [])

  const across = useCallback((units: number) => ((units * unit()) / (sceneRef.current?.clientWidth || 1000)) * 100, [])

  const bakeStand = useCallback(
    (doll: DollId) => {
      const top = anchor('counter-top')
      const counter = anchor('counter')
      if (!top || !counter) return { x: doll === 1 ? 14 : 30, y: 76 }
      return { x: top.left + top.width * (doll === 1 ? 0.25 : 0.78), y: clamp(counter.bottom + 8, 70, FLOOR_MAX) }
    },
    [anchor],
  )

  const ovenStand = useCallback(() => {
    const oven = anchor('oven')
    const counter = anchor('counter')
    if (!oven || !counter) return { x: 10, y: 76 }
    return { x: oven.cx, y: clamp(counter.bottom + 8, 70, FLOOR_MAX) }
  }, [anchor])

  /** Where to stand, how high to climb and where to put the right hand to touch a spot on the tree. */
  const reachPose = useCallback(
    (spot: Point) => {
      const tree = anchor('tree')
      const scene = sceneRef.current
      if (!tree || !scene) return { x: 46, y: 90, lift: 0, hand: { x: HAND_X, y: 160 } }
      const k = (unit() * 15) / 200
      const targetX = ((tree.left + spot.x * tree.width) / 100) * scene.clientWidth
      const targetY = ((tree.top + spot.y * tree.height) / 100) * scene.clientHeight
      const y = clamp(tree.bottom + 4, 70, FLOOR_MAX)
      const x = clamp(((targetX - (HAND_X - 100) * k) / scene.clientWidth) * 100, 3, 97)
      const handY = 400 - ((y / 100) * scene.clientHeight - targetY) / k
      const lift = handY < 150 ? 150 - handY : handY > 250 ? -Math.min(60, handY - 250) : 0
      return { x, y, lift, hand: { x: HAND_X, y: handY + lift } }
    },
    [anchor],
  )

  // ---------- action runner for my doll ----------
  const cancelRun = useCallback(() => {
    runRef.current++
  }, [])

  const perform = useCallback(
    async (script: (s: Steps) => Promise<void>) => {
      const run = ++runRef.current
      const check = () => {
        if (runRef.current !== run) throw CANCELLED
      }
      dancingRef.current = false
      setDoorOpen(false)
      setBrewing(false)
      setOpeningGift(null)
      updateMe({ hand: null, lift: 0, holding: meRef.current.holding === 'cocoa' ? 'cocoa' : null })

      const steps: Steps = {
        set: (patch) => {
          check()
          updateMe(patch)
        },
        wait: async (ms) => {
          await sleep(ms)
          check()
        },
        act: async (action, ms, patch) => {
          check()
          updateMe({ action, ...patch })
          await sleep(ms)
          check()
        },
        walk: async (x, y, action = 'walk') => {
          check()
          const scene = sceneRef.current
          const w = scene?.clientWidth ?? 1000
          const h = scene?.clientHeight ?? 800
          const tx = clamp(x, 3, 97)
          const ty = clamp(y, FLOOR_MIN, FLOOR_MAX)
          const dxPx = ((tx - posRef.current.x) / 100) * w
          const dyPx = ((ty - posRef.current.y) / 100) * h
          const dist = Math.hypot(dxPx, dyPx)
          if (dist < 4) return
          const ms = clamp((dist / (unit() * 30 * 1.1)) * 1000, 350, 4200)
          const facing: 1 | -1 = Math.abs(dxPx) > 3 ? (dxPx < 0 ? -1 : 1) : meRef.current.facing
          posRef.current = { x: tx, y: ty }
          updateMe({ x: tx, y: ty, walkMs: Math.round(ms), action, facing, hand: null, lift: 0 })
          const count = Math.max(1, Math.floor(ms / 320))
          for (let i = 0; i < count; i++) {
            await sleep(ms / count)
            check()
            play('step')
          }
        },
      }
      try {
        await script(steps)
      } catch (err) {
        if (err !== CANCELLED) console.error(err)
      }
    },
    [updateMe, play],
  )

  // ---------- reactions ----------
  const spawnReaction = useCallback((emoji: string, doll: DollId, count = 3) => {
    const items: Reaction[] = Array.from({ length: count }, (_, i) => ({
      id: ++reactionSeq,
      emoji,
      doll,
      dx: i === 0 ? 0 : (Math.random() - 0.5) * 70,
      big: i === 0,
    }))
    setReactions((r) => [...r, ...items])
    setTimeout(() => setReactions((r) => r.filter((x) => !items.includes(x))), 1900)
  }, [])

  const react = (emoji: string) => {
    if (myDoll === null) return
    holidayAudio.unlock()
    spawnReaction(emoji, myDoll)
    play(emoji === '😂' ? 'giggle' : 'pop')
    broadcast({ type: 'reaction', emoji, doll: myDoll })
  }

  // ---------- shared state ----------
  const addOrnament = useCallback(
    (ornament: Ornament) =>
      mutate((root: Root) => {
        const list = root.get('ornaments')
        if (getItem(ornament.itemId)?.kind === 'topper') {
          for (let i = list.length - 1; i >= 0; i--) {
            if (getItem(list.get(i)!.itemId)?.kind === 'topper') list.delete(i)
          }
        }
        if (list.length >= 80) list.delete(0)
        list.push(ornament)
      }),
    [mutate],
  )

  const removeOrnament = (id: string) =>
    mutate((root) => {
      const list = root.get('ornaments')
      const index = list.findIndex((o) => o.id === id)
      if (index >= 0) list.delete(index)
    })

  const setParty = (value: boolean) => mutate((root) => root.set('party', value))
  const patchBake = useCallback((patch: Partial<BakeState>) => mutate((root) => root.get('bake').update(patch)), [mutate])

  // ---------- shopping ----------
  const goShopping = () => {
    if (myDoll === null || !atHome) return
    holidayAudio.unlock()
    setBakeOpen(false)
    void perform(async (s) => {
      const door = anchor('door')
      await s.walk(door ? door.cx : 88, FLOOR_MIN)
      s.set({ action: 'stand' })
      setDoorOpen(true)
      play('pop')
      await s.wait(700)
      s.set({ place: 'shop', action: 'idle', basket: true })
      setDoorOpen(false)
    })
  }

  const comeHome = (bought: string[]) => {
    const door = anchor('door')
    const start = { x: door ? door.cx : 88, y: FLOOR_MIN }
    posRef.current = start
    updateMe({ place: 'home', ...start, walkMs: 0, action: 'idle', basket: bought.length > 0 || bag.length > 0 })
    if (bought.length === 0) return
    setBag((current) => [...current, ...bought])
    void perform(async (s) => {
      await s.wait(150)
      const tree = anchor('tree')
      await s.walk(tree ? tree.left - across(5) : 36, tree ? tree.bottom + 4 : 90)
      s.set({ action: 'idle' })
      showToast('Tap the tree to hang one, or press "Hang them all".')
    })
  }

  // ---------- decorating ----------
  const hang = async (s: Steps, itemId: string, spot: Point) => {
    const item = getItem(itemId)
    if (!item || myDoll === null) return
    const half = treeHalfWidthAt(spot.y) * 0.7
    // a garland is draped: one end first, then walk round to the other
    const points = item.kind === 'garland' ? [{ x: 0.5 - half, y: spot.y }, { x: 0.5 + half, y: spot.y }] : [spot]

    for (const [i, point] of points.entries()) {
      const pose = reachPose(point)
      await s.walk(pose.x, pose.y)
      s.set({ facing: 1, basket: true })
      if (i === 0) {
        await s.act('take', 550, { holding: null })
        s.set({ holding: itemId })
      } else {
        s.set({ holding: itemId })
      }
      await s.act('stand', pose.lift ? 700 : 250, { lift: pose.lift })
      await s.act('hang', 800, { hand: pose.hand })
      if (i === points.length - 1) {
        addOrnament({ id: uid(), itemId, x: item.kind === 'garland' ? 0.5 : spot.x, y: spot.y, by: myDoll })
        setBag((current) => {
          const index = current.indexOf(itemId)
          return index < 0 ? current : current.toSpliced(index, 1)
        })
        play('chime')
        broadcast({ type: 'sfx', sound: 'chime' })
        s.set({ holding: null })
        await s.act('hang', 500)
      }
      await s.act('stand', 300, { hand: null })
      await s.act('stand', pose.lift ? 650 : 100, { lift: 0 })
    }
  }

  const admire = async (s: Steps) => {
    await s.walk(posRef.current.x - across(8), posRef.current.y + 2)
    await s.act('happy', 1100, { facing: 1 })
    s.set({ action: 'idle', basket: bagRef.current.length > 0 })
  }

  const hangAll = () => {
    holidayAudio.unlock()
    void perform(async (s) => {
      const queue = [...bagRef.current].sort((a, b) => HANG_ORDER[getItem(a)!.kind] - HANG_ORDER[getItem(b)!.kind])
      for (const id of queue) {
        await hang(s, id, freeSpot(getItem(id)!.kind, ornamentsRef.current))
        await s.wait(150)
      }
      await admire(s)
    })
  }

  const tapTree = (spot: Point) => {
    if (myDoll === null || !atHome) return
    holidayAudio.unlock()
    const next = bag[0]
    if (next) {
      const kind = getItem(next)!.kind
      const target = kind === 'topper' || kind === 'gift' ? freeSpot(kind, ornaments) : spot
      void perform(async (s) => {
        await hang(s, next, target)
        await admire(s)
      })
      return
    }
    let nearest: Ornament | null = null
    let best = 0.1
    for (const o of ornaments) {
      const kind = getItem(o.itemId)?.kind
      if (kind === 'gift') continue
      const d = kind === 'garland' ? Math.abs(o.y - spot.y) * 1.5 : Math.hypot(o.x - spot.x, o.y - spot.y)
      if (d < best) {
        best = d
        nearest = o
      }
    }
    if (!nearest) {
      showToast('Go through the door to the shop to pick decorations.')
      return
    }
    const target = nearest
    void perform(async (s) => {
      const pose = reachPose(getItem(target.itemId)?.kind === 'garland' ? { x: 0.5, y: target.y } : target)
      await s.walk(pose.x, pose.y)
      await s.act('stand', pose.lift ? 700 : 200, { facing: 1, lift: pose.lift })
      await s.act('hang', 800, { hand: pose.hand })
      removeOrnament(target.id)
      play('pop')
      s.set({ holding: target.itemId, basket: true })
      await s.act('hang', 350)
      await s.act('stand', 350, { hand: null })
      await s.act('stand', pose.lift ? 650 : 100, { lift: 0 })
      await s.act('take', 500)
      s.set({ holding: null, action: 'idle' })
      setBag((current) => [target.itemId, ...current])
      showToast('Tap a new spot on the tree to hang it again.')
    })
  }

  const tapFloor = (event: React.PointerEvent<HTMLDivElement>) => {
    if (myDoll === null || !atHome) return
    const scene = sceneRef.current!.getBoundingClientRect()
    const x = ((event.clientX - scene.left) / scene.width) * 100
    const y = ((event.clientY - scene.top) / scene.height) * 100
    holidayAudio.unlock()
    void perform(async (s) => {
      await s.walk(x, y)
      s.set({ action: 'idle' })
    })
  }

  // ---------- cocoa & bonfire ----------
  const makeCocoa = () => {
    if (myDoll === null || !atHome) return
    holidayAudio.unlock()
    void perform(async (s) => {
      const maker = anchor('cocoa')
      await s.walk(maker ? maker.cx + across(9) : 46, 72)
      await s.act('pickup', 700, { facing: -1, holding: null })
      setBrewing(true)
      play('whisk')
      await s.wait(1800)
      setBrewing(false)
      play('ding')
      s.set({ holding: 'cocoa' })
      await s.act('sip', 1800)
      s.set({ action: 'idle' })
      showToast('Hot chocolate! Tap the bonfire to sit and enjoy it.')
    })
  }

  const sitByFire = () => {
    if (myDoll === null || !atHome) return
    holidayAudio.unlock()
    void perform(async (s) => {
      const fire = anchor('bonfire')
      const off = (fire ? fire.width / 2 : 8) + across(6)
      const cx = fire ? fire.cx : 20
      await s.walk(myDoll === 1 ? cx - off : cx + off, FLOOR_MAX)
      s.set({ facing: myDoll === 1 ? 1 : -1, action: 'sit', basket: false })
      play('giggle')
      for (;;) {
        await s.wait(2600)
        if (meRef.current.holding === 'cocoa') {
          await s.act('drink', 1600)
          s.set({ action: 'sit' })
        }
      }
    })
  }

  // ---------- Santa & presents ----------
  const runSanta = async (owner: boolean) => {
    if (santaBusy.current) return
    santaBusy.current = true
    const door = anchor('door')
    let at: Point = { x: door ? door.cx : 88, y: FLOOR_MIN }
    setSanta({ ...at, ms: 0, walking: false, saying: 'Ho ho ho!' })
    play('chime')

    const move = async (to: Point, saying: string | null = null) => {
      const scene = sceneRef.current
      const dist = Math.hypot(
        ((to.x - at.x) / 100) * (scene?.clientWidth ?? 1000),
        ((to.y - at.y) / 100) * (scene?.clientHeight ?? 800),
      )
      const ms = clamp((dist / (unit() * 34)) * 1000, 400, 3000)
      at = to
      setSanta({ ...to, ms, walking: true, saying })
      await sleep(ms)
      setSanta({ ...to, ms, walking: false, saying })
    }

    await sleep(800)
    if (owner) mutate((root) => root.get('gifts').clear())
    const surprises: Surprise[] = ['teddy', 'globe', 'train']
    for (const [i, slot] of [0, 2, 3, 1].entries()) {
      const tree = anchor('tree')
      const share = parseFloat(GIFT_SLOTS[slot].left) / 100 + 0.13
      const x = tree ? tree.left + share * tree.width : 50
      await move({ x: clamp(x + across(7), 8, 90), y: clamp((tree?.bottom ?? 86) + 2, 70, FLOOR_MAX) })
      await sleep(350)
      if (owner) {
        const gift: GiftBox = { id: uid(), slot, wrap: slot, surprise: surprises[i % surprises.length], opened: false }
        mutate((root) => root.get('gifts').push(gift))
      }
      play('pop')
    }
    setSanta({ ...at, ms: 0, walking: false, saying: 'Merry Christmas!' })
    await sleep(1300)
    await move({ x: door ? door.cx : 88, y: FLOOR_MIN })
    setSanta(null)
    santaBusy.current = false
    showToast('Santa left presents under the tree. Tap one to open it!')
  }

  const callSanta = () => {
    if (santaBusy.current) return
    holidayAudio.unlock()
    broadcast({ type: 'santa' })
    void runSanta(true)
  }

  const openGift = (gift: GiftBox) => {
    if (myDoll === null || !atHome || gift.opened) return
    holidayAudio.unlock()
    void perform(async (s) => {
      const box = anchor(`gift-${gift.slot}`)
      await s.walk(box ? box.cx - across(7) : 44, (box?.bottom ?? 88) + 3)
      await s.act('open', 600, { facing: 1, holding: null, basket: false })
      setOpeningGift(gift.id)
      play('whisk')
      await s.wait(900)
      mutate((root) => {
        const list = root.get('gifts')
        const index = list.findIndex((g) => g.id === gift.id)
        if (index >= 0) list.set(index, { ...list.get(index)!, opened: true })
      })
      setOpeningGift(null)
      play('ding')
      await s.wait(700)
      showToast(`Yay! You got ${SURPRISE_NAMES[gift.surprise]}.`)
      spawnReaction('❤️', myDoll, 4)
      broadcast({ type: 'reaction', emoji: '❤️', doll: myDoll })
      play('giggle')
      await s.act('jump', 2100)
      s.set({ action: 'idle' })
    })
  }

  // ---------- party ----------
  useEffect(() => {
    holidayAudio.setSong(party ? 'party' : 'cozy')
    if (myDoll === null || !atHome) return
    if (party) {
      void perform(async (s) => {
        dancingRef.current = true
        s.set({ basket: false, holding: null })
        await s.wait(650)
        await s.walk(DANCE[myDoll], 84)
        s.set({ facing: myDoll === 1 ? 1 : -1 })
        for (;;) {
          await s.act('dance', 3800 + Math.random() * 3800)
          await s.act('twirl', 2000)
          if (Math.random() < 0.35) {
            play('giggle')
            await s.act('happy', 900)
          }
        }
      })
    } else if (dancingRef.current) {
      void perform(async (s) => s.set({ action: 'idle' }))
    }
  }, [party, myDoll, atHome, perform, play])

  const toggleParty = () => {
    holidayAudio.unlock()
    setBakeOpen(false)
    setParty(!party)
    play('chime')
    // give the tree time to reach its corner before Santa walks up to it
    if (!party && !gifts.some((g) => !g.opened)) setTimeout(callSanta, 1500)
  }

  // ---------- baking ----------
  const gatherAtCounter = () => {
    if (myDoll === null || !atHome) return
    void perform(async (s) => {
      const stand = bakeStand(myDoll)
      await s.walk(stand.x, stand.y)
      s.set({ action: 'idle', basket: false, facing: myDoll === 1 ? 1 : -1 })
    })
  }

  const openBake = () => {
    if (myDoll === null || !atHome) return
    holidayAudio.unlock()
    setBakeOpen(true)
    if (party) setParty(false)
    if (bake.phase === 'idle') patchBake({ phase: 'ingredients' })
    broadcast({ type: 'gather-bake' })
    gatherAtCounter()
  }

  const withBusy = (script: (s: Steps) => Promise<void>) => {
    setBusy(true)
    void perform(script).finally(() => setBusy(false))
  }

  const animatePick = (id: string, owner: boolean) => {
    picking.current = true
    setPick({ id, key: ++pickSeq })
    play('pop')
    // matches the reach, carry and pour timing in the top view
    setTimeout(() => {
      if (owner) {
        mutate((root) => {
          const b = root.get('bake')
          const list = b.get('ingredients')
          if (b.get('phase') !== 'ingredients' || list.includes(id)) return
          const next = [...list, id]
          b.update({ ingredients: next, phase: next.length >= 4 ? 'mix' : 'ingredients' })
        })
        play('chime')
      }
    }, 1450)
    setTimeout(() => {
      picking.current = false
      setPick(null)
    }, 1950)
  }

  const addIngredient = (id: string) => {
    if (myDoll === null || picking.current) return
    holidayAudio.unlock()
    broadcast({ type: 'pick', id })
    animatePick(id, true)
  }

  const stirBatter = useCallback(
    (amount: number) => {
      mutate((root) => {
        const b = root.get('bake')
        if (b.get('phase') !== 'mix') return
        const mix = Math.min(100, b.get('mix') + amount)
        b.update({ mix, phase: mix >= 100 ? 'oven' : 'mix' })
      })
      const t = performance.now()
      if (t - lastWhisk.current > 380) {
        lastWhisk.current = t
        play('whisk')
      }
    },
    [mutate, play],
  )

  const stopStir = useCallback(() => {
    if (stirTimer.current) clearInterval(stirTimer.current)
    stirTimer.current = null
    setStirring(false)
    updateMe({ action: 'idle' })
  }, [updateMe])

  const startStir = () => {
    if (myDoll === null) return
    holidayAudio.unlock()
    cancelRun()
    const stand = bakeStand(myDoll)
    if (Math.abs(stand.x - posRef.current.x) > 2) {
      posRef.current = stand
      updateMe({ x: stand.x, y: stand.y, walkMs: 500 })
    }
    setStirring(true)
    updateMe({ action: 'stir', basket: false, holding: null, hand: null, lift: 0 })
    if (stirTimer.current) clearInterval(stirTimer.current)
    stirTimer.current = setInterval(() => stirBatter(2.4), 140)
  }

  useEffect(() => {
    if (bake.phase !== 'mix' && stirTimer.current) stopStir()
  }, [bake.phase, stopStir])

  const toOven = () => {
    if (myDoll === null) return
    withBusy(async (s) => {
      const stand = bakeStand(myDoll)
      await s.walk(stand.x, stand.y)
      await s.act('pickup', 650)
      s.set({ holding: 'cake-tin', action: 'carry' })
      await s.wait(400)
      const oven = ovenStand()
      await s.walk(oven.x, oven.y, 'carry')
      patchBake({ ovenOpen: true })
      play('pop')
      await s.act('carry', 700)
      await s.act('pickup', 700, { holding: null })
      patchBake({ ovenOpen: false, phase: 'baking', bakeEndsAt: Date.now() + BAKE_MS })
      await s.act('happy', 800)
      await s.walk(stand.x, stand.y)
      s.set({ action: 'idle' })
    })
  }

  const takeOut = () => {
    if (myDoll === null || bake.phase !== 'done') return
    setBakeOpen(true)
    withBusy(async (s) => {
      const oven = ovenStand()
      await s.walk(oven.x, oven.y)
      patchBake({ ovenOpen: true })
      await s.act('pickup', 800)
      s.set({ holding: 'cake', action: 'carry' })
      patchBake({ ovenOpen: false })
      await s.wait(350)
      const stand = bakeStand(myDoll)
      await s.walk(stand.x, stand.y, 'carry')
      await s.act('pickup', 650, { holding: null })
      patchBake({ phase: 'served', bites: 0 })
      play('chime')
      broadcast({ type: 'sfx', sound: 'chime' })
      await s.act('happy', 700)
      s.set({ action: 'idle' })
    })
  }

  const eatTogether = () => {
    setEating(true)
    setTimeout(() => setEating(false), 1800)
    if (myDoll === null || !atHome) return
    void perform(async (s) => {
      const stand = bakeStand(myDoll)
      await s.walk(stand.x, stand.y)
      await s.act('eat', 1500)
      spawnReaction('❤️', myDoll, 3)
      spawnReaction('🍰', myDoll, 1)
      play('giggle')
      await s.act('happy', 1300)
      s.set({ action: 'idle' })
    })
  }

  const eatCake = () => {
    holidayAudio.unlock()
    mutate((root) => {
      const b = root.get('bake')
      if (b.get('phase') === 'served') b.set('bites', Math.min(3, b.get('bites') + 1))
    })
    broadcast({ type: 'eat-cake' })
    eatTogether()
  }

  const resetBake = () => patchBake({ phase: 'ingredients', ingredients: [], mix: 0, ovenOpen: false, bakeEndsAt: 0, bites: 0 })

  // oven timer
  useEffect(() => {
    if (bake.phase !== 'baking') return
    const id = setInterval(() => {
      setNow(Date.now())
      if (Date.now() >= bake.bakeEndsAt) {
        mutate((root) => {
          const b = root.get('bake')
          if (b.get('phase') === 'baking') b.set('phase', 'done')
        })
      }
    }, 250)
    return () => clearInterval(id)
  }, [bake.phase, bake.bakeEndsAt, mutate])

  const prevPhase = useRef(bake.phase)
  useEffect(() => {
    if (prevPhase.current === 'baking' && bake.phase === 'done') {
      play('ding')
      showToast('Ding! The plum cake is ready. Tap the oven.')
    }
    prevPhase.current = bake.phase
  }, [bake.phase, play, showToast])

  const secondsLeft = clamp(Math.ceil((bake.bakeEndsAt - now) / 1000), 0, BAKE_MS / 1000)

  // ---------- events from friend ----------
  useEffect(() => {
    room.eventRef.current = (event: RoomEvent) => {
      if (event.type === 'reaction') {
        spawnReaction(event.emoji, event.doll)
        play(event.emoji === '😂' ? 'giggle' : 'pop')
      } else if (event.type === 'gather-bake') gatherAtCounter()
      else if (event.type === 'eat-cake') eatTogether()
      else if (event.type === 'pick') animatePick(event.id, false)
      else if (event.type === 'santa') void runSanta(false)
      else if (event.type === 'sfx') play(event.sound)
    }
  })

  // ---------- audio toggles ----------
  const toggleMusic = () => {
    const next = !music
    setMusic(next)
    holidayAudio.setSong(party ? 'party' : 'cozy')
    holidayAudio.setMusic(next)
  }
  const toggleSfx = () => {
    const next = !sfx
    setSfx(next)
    holidayAudio.sfxOn = next
    if (next) holidayAudio.play('chime')
  }
  useEffect(() => () => holidayAudio.setMusic(false), [])

  // ---------- render ----------
  const everyone: (Presence & { mine: boolean })[] = []
  if (me.doll !== null) everyone.push({ ...me, mine: true })
  for (const o of others) {
    if (o.doll !== null && o.doll !== me.doll) everyone.push({ ...o, mine: false })
  }
  const homeDolls = everyone.filter((d) => d.place === 'home')
  const shoppers = everyone.filter((d) => d.place === 'shop').map((d) => ({ doll: d.doll!, mine: d.mine }))

  const nameOf = (doll: DollId) => (me.doll === doll ? 'You' : friend?.doll === doll ? 'Friend' : 'Helper')
  const treePlace = party
    ? { left: '86%', top: '95%', scale: 0.6 }
    : { left: '50%', top: '86%', scale: 1 }

  return (
    <main
      ref={sceneRef}
      className={cn('scene relative h-dvh w-full touch-manipulation select-none overflow-hidden', party && 'is-party')}
    >
      <h1 className="sr-only">Cozy Christmas hangout room</h1>
      <RoomBackdrop party={party} />

      <div className="absolute inset-x-0 bottom-0 top-[60%]" onPointerDown={tapFloor} aria-hidden="true" />

      <MainDoor open={doorOpen || santa !== null} onTap={goShopping} />

      <div
        className="absolute left-[2%] top-[64%] h-[calc(var(--u)*24)] w-[min(calc(var(--u)*42),46%)] -translate-y-full"
        style={{ zIndex: 640 }}
      >
        <Kitchen
          bake={bake}
          tinInTransit={everyone.some((d) => d.holding === 'cake-tin')}
          cakeInTransit={everyone.some((d) => d.holding === 'cake')}
          secondsLeft={secondsLeft}
          onOvenTap={() => (bake.phase === 'done' ? takeOut() : openBake())}
          onBowlTap={openBake}
        />
      </div>
      <CocoaMaker brewing={brewing} onTap={makeCocoa} />

      <div
        className="tree-wrap rug pointer-events-none absolute h-[calc(var(--u)*15)] w-[min(calc(var(--u)*54),72%)] rounded-[50%]"
        style={{ left: treePlace.left, top: treePlace.top, transform: `translate(-50%, -55%) scale(${treePlace.scale})`, zIndex: 1 }}
        aria-hidden="true"
      />
      <div
        className="tree-wrap pointer-events-none absolute h-[calc(var(--u)*48)] w-[calc(var(--u)*35)]"
        style={{
          left: treePlace.left,
          top: treePlace.top,
          transform: `translate(-50%, -100%) scale(${treePlace.scale})`,
          transformOrigin: '50% 100%',
          zIndex: 860,
        }}
      >
        <div className="pointer-events-auto h-full w-full">
          <ChristmasTree ornaments={ornaments} party={party} onTapSpot={tapTree} />
        </div>
        {gifts.map((g) => (
          <Present key={g.id} gift={g} opening={openingGift === g.id} onOpen={() => openGift(g)} />
        ))}
      </div>

      <Bonfire onTap={sitByFire} />

      {homeDolls.map((d) => (
        <div
          key={d.doll}
          className="doll-wrap pointer-events-none absolute h-[calc(var(--u)*30)] w-[calc(var(--u)*15)]"
          style={{
            left: `${d.x}%`,
            top: `${d.y}%`,
            transitionDuration: `${d.walkMs}ms`,
            zIndex: Math.round(d.y * 10) + (d.mine ? 1 : 0),
          }}
        >
          <div className="h-full w-full" style={{ transform: `scaleX(${d.facing})` }}>
            <Doll
              variant={d.doll!}
              action={d.action}
              holding={d.holding}
              basket={d.basket}
              hand={d.hand}
              lift={d.lift}
              label={`${d.mine ? 'Your girl' : 'Your friend'}, Player ${d.doll}`}
            />
          </div>
          <span
            className={cn(
              'absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold shadow-sm',
              d.mine ? 'bg-primary text-primary-foreground' : 'bg-card text-foreground',
            )}
            style={{ translate: `0 calc(var(--u) * ${-Math.max(0, d.lift) * 0.075})` }}
          >
            {d.mine ? 'You' : 'Friend'}
          </span>
          {reactions
            .filter((r) => r.doll === d.doll)
            .map((r) => (
              <span
                key={r.id}
                className={cn('reaction-float absolute left-1/2 top-0', r.big ? 'text-3xl' : 'text-xl')}
                style={{ '--dx': `${r.dx}px` } as React.CSSProperties}
                aria-hidden="true"
              >
                {r.emoji}
              </span>
            ))}
        </div>
      ))}

      {santa && <Santa state={santa} />}

      <div className="pointer-events-none absolute inset-0 z-[1500] flex items-start justify-between p-3 sm:p-4">
        <ConnectionPill
          solo={room.solo}
          friendOnline={friend !== null}
          connected={room.connected}
          spectating={spectating}
          onReact={react}
        />
        <IconDock
          party={party}
          music={music}
          sfx={sfx}
          disabled={myDoll === null}
          santaHere={santa !== null}
          onShop={goShopping}
          onBake={openBake}
          onParty={toggleParty}
          onSanta={callSanta}
          onMusic={toggleMusic}
          onSfx={toggleSfx}
        />
      </div>

      {bag.length > 0 && !bakeOpen && (
        <section
          aria-label="Your basket"
          className="panel-in absolute left-1/2 top-32 z-[1550] flex w-max max-w-[72%] -translate-x-1/2 items-center gap-2 rounded-full border-2 border-foreground/20 bg-card py-1 pl-3 pr-1 shadow-md sm:top-4"
        >
          <span className="flex min-w-0 items-center gap-1 overflow-hidden" aria-hidden="true">
            {bag.slice(0, 5).map((id, i) => (
              <ItemArt key={`${id}-${i}`} itemId={id} className="size-7 shrink-0" />
            ))}
          </span>
          <span className="whitespace-nowrap text-sm font-bold text-foreground">
            {bag.length} to hang
          </span>
          <button
            type="button"
            onClick={hangAll}
            className="whitespace-nowrap rounded-full bg-accent px-3 py-1.5 text-sm font-bold text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Hang them all
          </button>
        </section>
      )}

      <div
        className="pointer-events-none absolute inset-x-0 top-[26%] z-[2600] flex justify-center px-6"
        role="status"
        aria-live="polite"
      >
        {toast && (
          <p className="panel-in rounded-full bg-foreground px-4 py-2 text-center text-sm font-semibold leading-relaxed text-background shadow-lg">
            {toast}
          </p>
        )}
      </div>

      {bakeOpen && atHome && bake.phase !== 'idle' && (
        <BakeTopView
          bake={bake}
          secondsLeft={secondsLeft}
          busy={busy}
          pick={pick}
          stirring={stirring}
          eating={eating}
          names={[nameOf(1), nameOf(2)]}
          onClose={() => setBakeOpen(false)}
          onIngredient={addIngredient}
          onStirStart={startStir}
          onStirEnd={stopStir}
          onStirNudge={() => stirBatter(5)}
          onToOven={toOven}
          onTakeOut={takeOut}
          onEat={eatCake}
          onReset={resetBake}
        />
      )}

      {!atHome && (
        <ShopScene shoppers={shoppers} onPay={comeHome} onLeave={() => comeHome([])} onSound={play} />
      )}
    </main>
  )
}
