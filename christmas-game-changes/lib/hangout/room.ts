import { LiveList, LiveObject } from '@liveblocks/client'
import type { BakeView, GiftBox, Ornament } from '@/liveblocks.config'

export type Presence = Liveblocks['Presence']
export type RoomEvent = Liveblocks['RoomEvent']
export type Root = LiveObject<Liveblocks['Storage']>

export type RoomApi = {
  solo: boolean
  connected: boolean
  me: Presence
  updateMe: (patch: Partial<Presence>) => void
  myConnection: number
  others: readonly (Presence & { id: number })[]
  ornaments: readonly Ornament[]
  gifts: readonly GiftBox[]
  party: boolean
  bake: BakeView
  mutate: (change: (root: Root) => void) => void
  broadcast: (event: RoomEvent) => void
  eventRef: { current: (event: RoomEvent) => void }
}

export const initialPresence: Presence = {
  doll: null,
  place: 'home',
  x: 30,
  y: 88,
  action: 'idle',
  facing: 1,
  walkMs: 0,
  holding: null,
  basket: false,
  hand: null,
  lift: 0,
}

export const createStorage = (): Liveblocks['Storage'] => ({
  ornaments: new LiveList([]),
  gifts: new LiveList([]),
  party: false,
  bake: new LiveObject({
    phase: 'idle',
    ingredients: [],
    mix: 0,
    ovenOpen: false,
    bakeEndsAt: 0,
    bites: 0,
  }),
})
