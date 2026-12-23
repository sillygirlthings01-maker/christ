'use client'

import { useCallback, useRef, useState } from 'react'
import { LiveObject, shallow } from '@liveblocks/client'
import {
  ClientSideSuspense,
  LiveblocksProvider,
  RoomProvider,
  useBroadcastEvent,
  useEventListener,
  useMutation,
  useMyPresence,
  useOthers,
  useSelf,
  useStatus,
  useStorage,
} from '@liveblocks/react/suspense'
import { createStorage, initialPresence, type Presence, type RoomApi, type RoomEvent, type Root } from '@/lib/hangout/room'
import { HangoutGame } from './hangout-game'

function Loading() {
  return (
    <main className="flex h-dvh w-full flex-col items-center justify-center gap-3 bg-background">
      <span className="size-10 animate-spin rounded-full border-4 border-primary/20 border-t-accent" aria-hidden="true" />
      <p className="font-heading text-2xl text-foreground">Warming up the cocoa…</p>
    </main>
  )
}

function LiveGame() {
  const [me, updateMe] = useMyPresence()
  const myConnection = useSelf((s) => s.connectionId)
  const others = useOthers((list) => list.map((o) => ({ id: o.connectionId, ...o.presence })), shallow)
  const status = useStatus()
  const ornaments = useStorage((root) => root.ornaments)
  const gifts = useStorage((root) => root.gifts)
  const party = useStorage((root) => root.party)
  const bake = useStorage((root) => root.bake)
  const broadcast = useBroadcastEvent()
  const mutate = useMutation(({ storage }, change: (root: Root) => void) => change(storage), [])
  const eventRef = useRef<(event: RoomEvent) => void>(() => {})
  useEventListener(({ event }) => eventRef.current(event))

  const room: RoomApi = {
    solo: false,
    connected: status === 'connected',
    me,
    updateMe,
    myConnection,
    others,
    ornaments,
    gifts,
    party,
    bake,
    mutate,
    broadcast,
    eventRef,
  }
  return <HangoutGame room={room} />
}

const NO_FRIENDS: RoomApi['others'] = []
const noop = () => {}

/** Used when no Liveblocks key is configured: one girl, state kept in memory. */
function SoloGame() {
  const [me, setMe] = useState<Presence>(initialPresence)
  const [root] = useState<Root>(() => new LiveObject(createStorage()))
  const [, setVersion] = useState(0)
  const eventRef = useRef<(event: RoomEvent) => void>(noop)
  const updateMe = useCallback((patch: Partial<Presence>) => setMe((m) => ({ ...m, ...patch })), [])
  const mutate = useCallback(
    (change: (root: Root) => void) => {
      change(root)
      setVersion((v) => v + 1)
    },
    [root],
  )

  const room: RoomApi = {
    solo: true,
    connected: true,
    me,
    updateMe,
    myConnection: 1,
    others: NO_FRIENDS,
    ornaments: [...root.get('ornaments')],
    gifts: [...root.get('gifts')],
    party: root.get('party'),
    bake: root.get('bake').toJSON() as RoomApi['bake'],
    mutate,
    broadcast: noop,
    eventRef,
  }
  return <HangoutGame room={room} />
}

export function HangoutRoom({
  roomId,
  publicApiKey,
  solo,
}: {
  roomId: string
  publicApiKey?: string
  solo: boolean
}) {
  if (solo) return <SoloGame />

  return (
    <LiveblocksProvider {...(publicApiKey ? { publicApiKey } : { authEndpoint: '/api/liveblocks-auth' })}>
      <RoomProvider id={roomId} initialPresence={initialPresence} initialStorage={createStorage}>
        <ClientSideSuspense fallback={<Loading />}>
          <LiveGame />
        </ClientSideSuspense>
      </RoomProvider>
    </LiveblocksProvider>
  )
}
