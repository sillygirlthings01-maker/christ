const INK = '#2a1a15'

export type ToyId = 'teddy' | 'globe' | 'train' | 'bunny' | 'penguin' | 'reindeer' | 'snowman'

const Face = ({ y }: { y: number }) => (
  <g>
    <path d={`M42 ${y} v1 M58 ${y} v1`} stroke={INK} strokeWidth="5" strokeLinecap="round" />
    <path d={`M44 ${y + 8} q6 6 12 0`} fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="35" cy={y + 6} r="4" fill="#f08a95" stroke="none" opacity="0.7" />
    <circle cx="65" cy={y + 6} r="4" fill="#f08a95" stroke="none" opacity="0.7" />
  </g>
)

/** Drawn in a 100x100 box. */
export function ToyShapes({ toy }: { toy: ToyId }) {
  if (toy === 'globe')
    return (
      <g stroke={INK} strokeWidth="2.5">
        <circle cx="50" cy="44" r="36" fill="#d8e6ef" />
        <path d="M50 18 L70 62 H30 Z" fill="#4b7444" />
        <path d="M32 32 v1 M70 34 v1 M62 20 v1 M28 52 v1" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
        <rect x="24" y="74" width="52" height="20" rx="5" fill="#c8444d" />
      </g>
    )
  if (toy === 'train')
    return (
      <g stroke={INK} strokeWidth="2.5">
        <rect x="8" y="44" width="54" height="34" rx="6" fill="#c8444d" />
        <rect x="56" y="18" width="36" height="60" rx="6" fill="#6f9a55" />
        <rect x="64" y="28" width="20" height="18" rx="3" fill="#d8e6ef" />
        <rect x="18" y="22" width="14" height="22" fill="#e2b84f" />
        <circle cx="24" cy="82" r="12" fill="#3d2a24" />
        <circle cx="74" cy="82" r="12" fill="#3d2a24" />
      </g>
    )
  if (toy === 'bunny')
    return (
      <g stroke={INK} strokeWidth="2.5" fill="#f7d2d8">
        <ellipse cx="36" cy="20" rx="9" ry="20" transform="rotate(-10 36 20)" />
        <ellipse cx="64" cy="20" rx="9" ry="20" transform="rotate(10 64 20)" />
        <ellipse cx="50" cy="78" rx="28" ry="20" />
        <circle cx="50" cy="46" r="25" />
        <Face y={42} />
      </g>
    )
  if (toy === 'penguin')
    return (
      <g stroke={INK} strokeWidth="2.5">
        <ellipse cx="50" cy="56" rx="32" ry="40" fill="#4a5578" />
        <ellipse cx="50" cy="62" rx="22" ry="30" fill="#fffaf5" />
        <path d="M22 34 Q50 -6 78 34 Z" fill="#c8444d" />
        <circle cx="50" cy="12" r="7" fill="#fffaf5" />
        <Face y={46} />
        <ellipse cx="38" cy="95" rx="11" ry="5" fill="#e8963a" />
        <ellipse cx="62" cy="95" rx="11" ry="5" fill="#e8963a" />
      </g>
    )
  if (toy === 'snowman')
    return (
      <g stroke={INK} strokeWidth="2.5" fill="#fffaf5">
        <circle cx="50" cy="72" r="26" />
        <circle cx="50" cy="38" r="21" />
        <path d="M30 22 H70 M37 22 V4 H63 V22" fill="#6f9a55" />
        <path d="M31 55 Q50 66 69 55 L66 66 Q50 74 34 66 Z" fill="#c8444d" />
        <Face y={34} />
      </g>
    )
  const fur = toy === 'reindeer' ? '#a7794f' : '#c98a52'
  return (
    <g stroke={INK} strokeWidth="2.5" fill={fur}>
      {toy === 'reindeer' ? (
        <path d="M34 26 L20 4 M25 12 L12 14 M66 26 L80 4 M75 12 L88 14" stroke="#6b4436" strokeWidth="6" strokeLinecap="round" />
      ) : (
        <>
          <circle cx="29" cy="20" r="11" />
          <circle cx="71" cy="20" r="11" />
        </>
      )}
      <ellipse cx="50" cy="76" rx="27" ry="21" />
      <ellipse cx="24" cy="72" rx="9" ry="14" />
      <ellipse cx="76" cy="72" rx="9" ry="14" />
      <circle cx="50" cy="40" r="26" />
      <ellipse cx="50" cy="50" rx="13" ry="10" fill="#f1d7b3" />
      <Face y={37} />
      <circle cx="50" cy="45" r="4.5" fill={toy === 'reindeer' ? '#c8444d' : INK} stroke="none" />
    </g>
  )
}
