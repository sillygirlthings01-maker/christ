'use client'

import { CakeSlice, Disc3, Gift, Moon, Music, Music2, ShoppingBag, Sun, Volume2, VolumeX } from 'lucide-react'
import { cn } from '@/lib/utils'

type DockButton = {
  key: string
  label: string
  icon: React.ReactNode
  active?: boolean
  needsDoll?: boolean
  onClick: () => void
}

export function IconDock({
  party,
  night,
  music,
  sfx,
  disabled,
  santaHere,
  onShop,
  onBake,
  onParty,
  onNight,
  onSanta,
  onMusic,
  onSfx,
}: {
  party: boolean
  night: boolean
  music: boolean
  sfx: boolean
  disabled: boolean
  santaHere: boolean
  onShop: () => void
  onBake: () => void
  onParty: () => void
  onNight: () => void
  onSanta: () => void
  onMusic: () => void
  onSfx: () => void
}) {
  const buttons: DockButton[] = [
    { key: 'shop', label: 'Walk to the shop', icon: <ShoppingBag className="size-5" />, needsDoll: true, onClick: onShop },
    { key: 'santa', label: 'Call Santa', icon: <Gift className="size-5" />, active: santaHere, needsDoll: true, onClick: onSanta },
    { key: 'bake', label: 'Bake a plum cake', icon: <CakeSlice className="size-5" />, needsDoll: true, onClick: onBake },
    { key: 'party', label: party ? 'Turn off Party Mode' : 'Turn on Party Mode', icon: <Disc3 className={cn('size-5', party && 'animate-spin [animation-duration:3s]')} />, active: party, needsDoll: true, onClick: onParty },
    { key: 'night', label: night ? 'Switch to day' : 'Switch to night (dark mode)', icon: night ? <Sun className="size-5" /> : <Moon className="size-5" />, active: night, needsDoll: true, onClick: onNight },
    { key: 'music', label: music ? 'Turn music off' : 'Turn music on', icon: music ? <Music2 className="size-5" /> : <Music className="size-5" />, active: music, onClick: onMusic },
    { key: 'sfx', label: sfx ? 'Mute sound effects' : 'Unmute sound effects', icon: sfx ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />, active: sfx, onClick: onSfx },
  ]

  return (
    <nav aria-label="Room controls" className="pointer-events-auto flex flex-wrap justify-end gap-1.5">
      {buttons.map((b) => (
        <button
          key={b.key}
          type="button"
          onClick={b.onClick}
          disabled={b.needsDoll && disabled}
          aria-label={b.label}
          aria-pressed={b.active}
          title={b.label}
          className={cn(
            'flex size-10 items-center justify-center rounded-full border-2 shadow-sm backdrop-blur transition-all hover:-translate-y-0.5 active:scale-90 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
            b.active
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-foreground/15 bg-card/90 text-foreground hover:bg-secondary',
          )}
        >
          <span aria-hidden="true">{b.icon}</span>
        </button>
      ))}
    </nav>
  )
}
