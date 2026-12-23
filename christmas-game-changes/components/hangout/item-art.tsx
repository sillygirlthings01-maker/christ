const INK = '#4a2f27'

function Bauble({ fill, shine = '#fff' }: { fill: string; shine?: string }) {
  return (
    <>
      <path d="M50 6 V16" stroke={INK} strokeWidth="2" />
      <rect x="42" y="14" width="16" height="10" rx="2" fill="#d8b04c" stroke={INK} strokeWidth="2" />
      <circle cx="50" cy="56" r="32" fill={fill} stroke={INK} strokeWidth="2.5" />
      <path d="M22 52 Q50 64 78 52" fill="none" stroke={shine} strokeOpacity="0.55" strokeWidth="3" strokeDasharray="1 6" strokeLinecap="round" />
      <ellipse cx="38" cy="42" rx="8" ry="5" fill={shine} opacity="0.6" transform="rotate(-30 38 42)" />
    </>
  )
}

function Gift({ fill, ribbon }: { fill: string; ribbon: string }) {
  return (
    <>
      <rect x="14" y="40" width="72" height="52" rx="4" fill={fill} stroke={INK} strokeWidth="2.5" />
      <rect x="10" y="30" width="80" height="16" rx="3" fill={fill} stroke={INK} strokeWidth="2.5" />
      <rect x="44" y="30" width="12" height="62" fill={ribbon} stroke={INK} strokeWidth="2" />
      <path d="M50 30 C38 10 22 18 34 30 Z M50 30 C62 10 78 18 66 30 Z" fill={ribbon} stroke={INK} strokeWidth="2" />
    </>
  )
}

export function ItemArt({ itemId, className }: { itemId: string; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <ItemShapes itemId={itemId} />
    </svg>
  )
}

export function ItemShapes({ itemId }: { itemId: string }) {
  return (
    <>
      {itemId === 'bauble-red' && <Bauble fill="#c8444d" />}
      {itemId === 'bauble-gold' && <Bauble fill="#e2b84f" />}
      {itemId === 'bauble-pink' && <Bauble fill="#f2a6b3" />}
      {itemId === 'candy-cane' && (
        <g strokeLinecap="round" fill="none">
          <path d="M60 92 V36 A16 16 0 0 0 28 36" stroke={INK} strokeWidth="17" />
          <path d="M60 92 V36 A16 16 0 0 0 28 36" stroke="#fff7ee" strokeWidth="12" />
          <path d="M60 92 V36 A16 16 0 0 0 28 36" stroke="#c8444d" strokeWidth="12" strokeDasharray="6 7" />
        </g>
      )}
      {itemId === 'gingerbread' && (
        <g stroke={INK} strokeWidth="2.5">
          <path d="M50 10 a14 14 0 0 1 10 24 l22 6 a7 7 0 0 1 -3 13 l-16 -3 l8 30 a7 7 0 0 1 -12 6 l-9 -20 l-9 20 a7 7 0 0 1 -12 -6 l8 -30 l-16 3 a7 7 0 0 1 -3 -13 l22 -6 a14 14 0 0 1 10 -24 z" fill="#b8733f" />
          <circle cx="45" cy="24" r="2" fill={INK} stroke="none" />
          <circle cx="55" cy="24" r="2" fill={INK} stroke="none" />
          <path d="M45 30 q5 4 10 0" fill="none" stroke="#fff7ee" strokeWidth="2" />
          <circle cx="50" cy="46" r="3" fill="#c8444d" stroke="none" />
          <circle cx="50" cy="56" r="3" fill="#6f9a55" stroke="none" />
        </g>
      )}
      {itemId === 'snowflake' && (
        <g stroke="#7fa6c4" strokeWidth="5" strokeLinecap="round">
          {[0, 60, 120].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 50 50)`}>
              <path d="M50 12 V88" />
              <path d="M50 26 l-9 -8 M50 26 l9 -8 M50 74 l-9 8 M50 74 l9 8" />
            </g>
          ))}
          <circle cx="50" cy="50" r="5" fill="#eef6fb" />
        </g>
      )}
      {itemId === 'fairy-lights' && (
        <g>
          <path d="M6 30 Q50 70 94 30" fill="none" stroke={INK} strokeWidth="2.5" />
          {[
            [16, 40, '#f5c95b'],
            [33, 49, '#f2a6b3'],
            [50, 51, '#f5c95b'],
            [67, 49, '#9cc47e'],
            [84, 40, '#f5c95b'],
          ].map(([cx, cy, c]) => (
            <g key={String(cx)}>
              <circle cx={Number(cx)} cy={Number(cy) + 8} r="9" fill={String(c)} opacity="0.35" />
              <ellipse cx={Number(cx)} cy={Number(cy) + 7} rx="5" ry="7" fill={String(c)} stroke={INK} strokeWidth="1.5" />
            </g>
          ))}
        </g>
      )}
      {itemId === 'gold-tinsel' && (
        <path d="M6 36 Q50 76 94 36" fill="none" stroke="#e2b84f" strokeWidth="12" strokeDasharray="3 2" strokeLinecap="round" />
      )}
      {itemId === 'berry-garland' && (
        <g>
          <path d="M6 34 Q50 74 94 34" fill="none" stroke="#5b7f43" strokeWidth="5" />
          {[14, 26, 38, 50, 62, 74, 86].map((cx, i) => (
            <circle key={cx} cx={cx} cy={38 + 16 * Math.sin((i / 6) * Math.PI)} r="6" fill="#c8444d" stroke={INK} strokeWidth="1.5" />
          ))}
        </g>
      )}
      {itemId === 'star' && (
        <path
          d="M50 6 L61 37 L94 38 L68 58 L77 90 L50 71 L23 90 L32 58 L6 38 L39 37 Z"
          fill="#f2c94c"
          stroke={INK}
          strokeWidth="3"
          strokeLinejoin="round"
        />
      )}
      {itemId === 'bow' && (
        <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
          <path d="M50 46 L40 90 L50 82 L58 92 Z" fill="#a8323c" />
          <path d="M50 46 C30 14 6 22 12 46 C16 62 36 56 50 46 Z" fill="#c8444d" />
          <path d="M50 46 C70 14 94 22 88 46 C84 62 64 56 50 46 Z" fill="#c8444d" />
          <circle cx="50" cy="46" r="8" fill="#a8323c" />
        </g>
      )}
      {itemId === 'snow-topper' && (
        <g stroke="#7fa6c4" strokeWidth="4" strokeLinecap="round" fill="#eef6fb">
          <path d="M50 4 L66 50 L50 96 L34 50 Z" />
          <path d="M4 50 L50 38 L96 50 L50 62 Z" />
        </g>
      )}
      {itemId === 'mystery' && (
        <g>
          <Gift fill="#e8c76a" ribbon="#c8444d" />
          <text x="50" y="78" textAnchor="middle" fontSize="26" fontWeight="700" fill={INK}>
            ?
          </text>
        </g>
      )}
      {itemId === 'gift-pink' && <Gift fill="#f2a6b3" ribbon="#fff7ee" />}
      {itemId === 'gift-green' && <Gift fill="#6f9a55" ribbon="#e2b84f" />}
    </>
  )
}
