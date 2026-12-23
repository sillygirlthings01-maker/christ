import { Liveblocks } from '@liveblocks/node'

const ROOM_PATTERN = /^xmas-[a-z0-9]{6,24}$/

export async function POST(request: Request) {
  const secret = process.env.LIVEBLOCKS_SECRET_KEY
  if (!secret || !secret.startsWith('sk_')) {
    return new Response('Liveblocks is not configured', { status: 503 })
  }

  let room: unknown
  try {
    room = (await request.json())?.room
  } catch {
    return new Response('Invalid request', { status: 400 })
  }

  if (typeof room !== 'string' || !ROOM_PATTERN.test(room)) {
    return new Response('Invalid room', { status: 400 })
  }

  const liveblocks = new Liveblocks({ secret })
  const userId = `guest-${crypto.randomUUID()}`
  const session = liveblocks.prepareSession(userId, {
    userInfo: { name: 'Friend' },
  })
  session.allow(room, session.FULL_ACCESS)

  const { status, body } = await session.authorize()
  return new Response(body, { status })
}
