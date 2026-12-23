'use client'

import { useState } from 'react'
import { Check, Link2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export const REACTIONS = [
  { emoji: '❤️', label: 'Send love' },
  { emoji: '🎄', label: 'Send a Christmas tree' },
  { emoji: '✨', label: 'Send sparkles' },
  { emoji: '😂', label: 'Send a laugh' },
]

export function ConnectionPill({
  solo,
  friendOnline,
  connected,
  spectating,
  onReact,
}: {
  solo: boolean
  friendOnline: boolean
  connected: boolean
  spectating: boolean
  onReact: (emoji: string) => void
}) {
  const [copied, setCopied] = useState(false)

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      window.prompt('Copy this invite link:', window.location.href)
    }
  }

  const status = solo
    ? 'Just you · invites need a Liveblocks key'
    : !connected
    ? 'Connecting…'
    : spectating
      ? 'Room is full · watching'
      : friendOnline
        ? 'You + Friend Connected'
        : 'Waiting for your friend…'

  return (
    <div className="pointer-events-auto flex max-w-[calc(100vw-5.5rem)] flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2 rounded-full border-2 border-foreground/15 bg-card/90 py-1.5 pr-1.5 pl-3 shadow-sm backdrop-blur">
        <span className="flex items-center gap-1" aria-hidden="true">
          <span className={cn('size-2.5 rounded-full', connected ? 'bg-online' : 'bg-muted-foreground/40')} />
          <span
            className={cn('size-2.5 rounded-full', friendOnline ? 'bg-online' : 'animate-pulse bg-muted-foreground/40')}
          />
        </span>
        <span className="text-sm font-semibold text-foreground" aria-live="polite">
          {status}
        </span>
        {!solo && (
          <button
            type="button"
            onClick={copyInvite}
            className="flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {copied ? <Check className="size-3.5" aria-hidden="true" /> : <Link2 className="size-3.5" aria-hidden="true" />}
            {copied ? 'Copied!' : 'Copy Invite Link'}
          </button>
        )}
      </div>
      <div className="flex items-center gap-1.5 self-start rounded-full border-2 border-foreground/15 bg-card/90 p-1 shadow-sm backdrop-blur">
        {REACTIONS.map((r) => (
          <button
            key={r.emoji}
            type="button"
            disabled={spectating}
            onClick={() => onReact(r.emoji)}
            aria-label={r.label}
            className="flex size-9 items-center justify-center rounded-full text-lg transition-transform hover:scale-110 hover:bg-secondary active:scale-90 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span aria-hidden="true">{r.emoji}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
