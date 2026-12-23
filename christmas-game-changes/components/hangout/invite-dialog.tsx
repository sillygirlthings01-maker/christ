'use client'

import { useEffect, useState } from 'react'
import { Check, Link2, Share2, X } from 'lucide-react'

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

export function InviteDialog({ solo, onClose }: { solo: boolean; onClose: () => void }) {
  const [copied, setCopied] = useState(false)
  const [link, setLink] = useState('')
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  useEffect(() => {
    setLink(window.location.href)
  }, [])

  const copy = async () => {
    if (!link) return

    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      const input = document.querySelector<HTMLInputElement>('#invite-link')
      input?.select()
      input?.setSelectionRange(0, input.value.length)
    }
  }

  const share = async () => {
    if (!link || !canShare) return

    try {
      await navigator.share({
        title: 'Cocoa & Tinsel',
        text: 'Come decorate the tree with me!',
        url: link,
      })
    } catch {
      // Closing the share sheet rejects the promise; nothing else is needed.
    }
  }

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-[2800] flex items-center justify-center bg-[#2a1a15]/50 p-3"
      onPointerDown={(event) => event.target === event.currentTarget && onClose()}
      onKeyDown={(event) => event.key === 'Escape' && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="invite-title"
        className="panel-in flex max-h-full w-full max-w-md flex-col gap-3 overflow-y-auto rounded-3xl border-2 border-foreground/20 bg-card p-4 text-foreground shadow-xl"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 id="invite-title" className="text-xl font-bold">
            Invite a friend
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close invite dialog"
            className={`rounded-full p-2 hover:bg-foreground/10 ${FOCUS}`}
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>

        <p className="text-sm text-foreground/75">
          {solo
            ? 'Share the link and decorate the tree together.'
            : 'Send this link to invite someone to decorate the tree with you.'}
        </p>

        <label htmlFor="invite-link" className="text-sm font-semibold">
          Your invite link
        </label>
        <div className="flex min-w-0 gap-2">
          <input
            id="invite-link"
            type="text"
            readOnly
            value={link}
            placeholder="Preparing your link…"
            className={`min-w-0 flex-1 rounded-xl border border-foreground/20 bg-background px-3 py-2 text-sm ${FOCUS}`}
          />
          <button
            type="button"
            onClick={copy}
            disabled={!link}
            className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50 ${FOCUS}`}
          >
            {copied ? <Check aria-hidden="true" className="size-4" /> : <Link2 aria-hidden="true" className="size-4" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        {canShare && (
          <button
            type="button"
            onClick={share}
            disabled={!link}
            className={`inline-flex w-full items-center justify-center gap-2 rounded-xl border border-foreground/20 px-4 py-2.5 font-semibold hover:bg-foreground/5 disabled:opacity-50 ${FOCUS}`}
          >
            <Share2 aria-hidden="true" className="size-4" />
            Share invite
          </button>
        )}
      </div>
    </div>
  )
}
