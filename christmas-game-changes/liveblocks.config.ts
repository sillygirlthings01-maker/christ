import type { LiveList, LiveObject } from '@liveblocks/client'

export type DollId = 1 | 2

export type DollAction =
  | 'idle'
  | 'walk'
  | 'stand'
  | 'take'
  | 'hang'
  | 'pickup'
  | 'pour'
  | 'stir'
  | 'carry'
  | 'eat'
  | 'drink'
  | 'sit'
  | 'sip'
  | 'open'
  | 'jump'
  | 'dance'
  | 'twirl'
  | 'happy'

export type Ornament = {
  id: string
  itemId: string
  /** 0..1 horizontal position across the tree */
  x: number
  /** 0..1 vertical position from tree top */
  y: number
  by: DollId
}

export type Surprise = 'teddy' | 'globe' | 'train'

export type GiftBox = {
  id: string
  slot: number
  wrap: number
  surprise: Surprise
  opened: boolean
}

export type BakePhase =
  | 'idle'
  | 'ingredients'
  | 'mix'
  | 'oven'
  | 'baking'
  | 'done'
  | 'served'

export type BakeState = {
  phase: BakePhase
  ingredients: string[]
  mix: number
  ovenOpen: boolean
  bakeEndsAt: number
  bites: number
}

export type BakeView = Readonly<Omit<BakeState, 'ingredients'>> & { readonly ingredients: readonly string[] }

declare global {
  interface Liveblocks {
    Presence: {
      doll: DollId | null
      place: 'home' | 'shop'
      x: number
      y: number
      action: DollAction
      facing: 1 | -1
      walkMs: number
      holding: string | null
      basket: boolean
      /** Where the right hand reaches, in the doll's 200x400 drawing space */
      hand: { x: number; y: number } | null
      /** Positive climbs a stepladder, negative crouches */
      lift: number
    }
    Storage: {
      ornaments: LiveList<Ornament>
      gifts: LiveList<GiftBox>
      party: boolean
      bake: LiveObject<BakeState>
    }
    UserMeta: {
      id: string
      info: { name: string }
    }
    RoomEvent:
      | { type: 'reaction'; emoji: string; doll: DollId }
      | { type: 'gather-bake' }
      | { type: 'pick'; id: string }
      | { type: 'santa' }
      | { type: 'eat-cake' }
      | { type: 'sfx'; sound: 'chime' | 'ding' | 'giggle' | 'whisk' | 'pop' }
    ThreadMetadata: Record<string, never>
    RoomInfo: Record<string, never>
  }
}

export {}
