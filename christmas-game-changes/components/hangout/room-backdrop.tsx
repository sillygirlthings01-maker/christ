import { placed, SPOT } from '@/lib/hangout/geometry'
import { LightString, Snow } from './festive'
import { ToyShapes } from './toys'

/** Wall and floor, stretched to fill the whole screen around the stage. */
export function RoomBackdrop({ party }: { party: boolean }) {
  return (
    <div className="absolute inset-0" aria-hidden="true">
      <div className="wall absolute inset-x-0 top-0 bottom-[calc(var(--u)*40)]" />
      <div className="floor absolute inset-x-0 bottom-0 h-[calc(var(--u)*40)]" />
      <div className="absolute inset-x-0 bottom-[calc(var(--u)*39.4)] h-[calc(var(--u)*1.6)] border-y-2 border-foreground/25 bg-wood-light" />
      {party && <div className="party-glow pointer-events-none absolute inset-0" />}
    </div>
  )
}

export function Sky({ night }: { night: boolean }) {
  return (
    <div className={night ? 'sky-night absolute inset-0' : 'window-glass absolute inset-0'}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full">
        {night ? (
          <g fill="#fff4c9">
            <path d="M70 16 a13 13 0 1 0 12 19 a11 11 0 0 1 -12 -19 Z" />
            {[[16, 18], [32, 34], [46, 14], [22, 52], [86, 54], [58, 44], [12, 36]].map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r="1.3" />
            ))}
          </g>
        ) : (
          <circle cx="74" cy="26" r="11" fill="#ffd97a" />
        )}
        <path d="M0 80 Q28 62 52 80 Q76 66 100 76 V100 H0 Z" fill={night ? '#aeb6dd' : '#fffdf8'} />
        {[[16, 80], [28, 83], [84, 76]].map(([x, y]) => (
          <path key={x} d={`M${x} ${y - 24} L${x + 9} ${y} H${x - 9} Z`} fill={night ? '#2f4a45' : '#4b7444'} />
        ))}
      </svg>
      <Snow count={20} size={3} />
    </div>
  )
}

/** Window, shelf and ceiling lights, positioned on the stage. */
export function RoomDecor({ night }: { night: boolean }) {
  return (
    <div aria-hidden="true">
      <div
        className="absolute top-[9%] h-[34%] rounded-t-[999px] border-[3px] border-foreground/70 bg-wood-light p-[0.5%]"
        style={placed(SPOT.window)}
      >
        <div className="relative h-full w-full overflow-hidden rounded-t-[999px] border-2 border-foreground/50">
          <Sky night={night} />
          <div className="absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 bg-foreground/50" />
          <div className="absolute inset-x-0 top-[55%] h-[3px] bg-foreground/50" />
        </div>
        <div className="absolute -bottom-[5%] -left-[4%] h-[7%] w-[108%] rounded-md border-2 border-foreground/60 bg-wood" />
        <LightString swags={2} perSwag={4} className="-left-[4%] top-[34%] h-[18%] w-[108%]" />
      </div>

      <div className="absolute top-[25%] h-[13%]" style={placed({ left: 7, width: 36 })}>
        <svg viewBox="0 0 360 130" className="size-full overflow-visible">
          <g stroke="#3d2a24" strokeWidth="2.5" strokeLinejoin="round">
            <rect x="0" y="112" width="360" height="14" rx="4" fill="#c08a5b" />
            <path d="M24 112 V62 L60 34 L96 62 V112 Z" fill="#c98a52" />
            <path d="M16 66 L60 28 L104 66" fill="none" stroke="#fffaf0" strokeWidth="9" />
            <rect x="50" y="82" width="20" height="30" rx="10" fill="#c8444d" />
            <path d="M150 112 L178 36 L206 112 Z" fill="#578452" />
            <circle cx="178" cy="34" r="7" fill="#e2b84f" />
            <rect x="242" y="68" width="18" height="44" rx="4" fill="#c8444d" />
            <rect x="272" y="82" width="18" height="30" rx="4" fill="#fffaf0" />
          </g>
          <path d="M251 68 q-9 -14 0 -24 q9 10 0 24 M281 82 q-9 -14 0 -24 q9 10 0 24" fill="#ffd36b" />
          <svg x="304" y="62" width="52" height="52" viewBox="0 0 100 100">
            <ToyShapes toy="globe" />
          </svg>
        </svg>
      </div>

      <LightString swags={2} perSwag={6} className="top-[22%] h-[5%]" />
    </div>
  )
}

export function CeilingLights() {
  return <LightString swags={5} perSwag={6} className="inset-x-0 top-0 z-[1402] h-[calc(var(--u)*7)]" />
}
