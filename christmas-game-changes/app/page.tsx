import { redirect } from 'next/navigation'
import { HangoutRoom } from '@/components/hangout/hangout-room'

const ROOM_PATTERN = /^xmas-[a-z0-9]{6,24}$/

function newRoomId() {
  const chars = 'abcdefghijkmnpqrstuvwxyz23456789'
  let id = ''
  for (let i = 0; i < 8; i++) id += chars[Math.floor(Math.random() * chars.length)]
  return `xmas-${id}`
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ room?: string | string[] }>
}) {
  const { room } = await searchParams
  const roomId = Array.isArray(room) ? room[0] : room

  if (!roomId || !ROOM_PATTERN.test(roomId)) {
    redirect(`/?room=${newRoomId()}`)
  }

  const key = process.env.LIVEBLOCKS_SECRET_KEY ?? ''
  const publicApiKey = key.startsWith('pk_') ? key : undefined

  const solo = !publicApiKey && !key.startsWith('sk_')

  return <HangoutRoom roomId={roomId} publicApiKey={publicApiKey} solo={solo} />
}
