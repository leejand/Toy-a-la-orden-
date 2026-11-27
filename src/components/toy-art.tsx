import { useId, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * Ilustraciones de juguetes en estilo "sticker" del manual de marca:
 * contorno grueso Azul Tinta, borde crema y sombra sólida desplazada.
 */

const T = '#151837' // Azul Tinta
const C = '#FCF3E6' // Crema
const Y = '#FDD501'
const R = '#D50423'
const B = '#0070D6'
const G = '#92C918'
const O = '#E1760A'
const P = '#7023B8'
const W = '#FFFFFF'

function star(cx: number, cy: number, outer: number, inner: number, points = 5) {
  const step = Math.PI / points
  let d = ''
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner
    const a = i * step - Math.PI / 2
    d += `${i === 0 ? 'M' : 'L'}${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)} `
  }
  return d + 'Z'
}

const Eyes = ({ x, y, gap = 22, r = 5 }: { x: number; y: number; gap?: number; r?: number }) => (
  <g stroke="none">
    <circle cx={x - gap / 2} cy={y} r={r} fill={T} />
    <circle cx={x + gap / 2} cy={y} r={r} fill={T} />
    <circle cx={x - gap / 2 + r * 0.35} cy={y - r * 0.35} r={r * 0.35} fill={W} />
    <circle cx={x + gap / 2 + r * 0.35} cy={y - r * 0.35} r={r * 0.35} fill={W} />
  </g>
)

const Smile = ({ x, y, w = 16 }: { x: number; y: number; w?: number }) => (
  <path d={`M${x - w / 2} ${y} Q${x} ${y + w * 0.6} ${x + w / 2} ${y}`} fill="none" strokeWidth={5} />
)

const arts = {
  teddy: (
    <>
      <circle cx="58" cy="50" r="22" fill={O} />
      <circle cx="142" cy="50" r="22" fill={O} />
      <circle cx="58" cy="50" r="10" fill="#F6C48D" stroke="none" />
      <circle cx="142" cy="50" r="10" fill="#F6C48D" stroke="none" />
      <ellipse cx="100" cy="152" rx="48" ry="38" fill={O} />
      <ellipse cx="55" cy="146" rx="15" ry="22" fill={O} transform="rotate(20 55 146)" />
      <ellipse cx="145" cy="146" rx="15" ry="22" fill={O} transform="rotate(-20 145 146)" />
      <ellipse cx="100" cy="160" rx="24" ry="20" fill="#F6C48D" />
      <circle cx="100" cy="88" r="50" fill={O} />
      <ellipse cx="100" cy="106" rx="22" ry="16" fill="#F6C48D" />
      <ellipse cx="100" cy="99" rx="8" ry="6" fill={T} />
      <Eyes x={100} y={80} gap={38} r={6} />
      <Smile x={100} y={108} w={14} />
      <path d="M100 132 L80 122 L80 146 Z M100 132 L120 122 L120 146 Z" fill={R} />
      <circle cx="100" cy="134" r="6" fill={R} />
    </>
  ),
  bunny: (
    <>
      <ellipse cx="76" cy="50" rx="15" ry="40" fill={W} transform="rotate(-12 76 50)" />
      <ellipse cx="124" cy="50" rx="15" ry="40" fill={W} transform="rotate(12 124 50)" />
      <ellipse cx="76" cy="54" rx="6" ry="26" fill="#FFB3CB" stroke="none" transform="rotate(-12 76 54)" />
      <ellipse cx="124" cy="54" rx="6" ry="26" fill="#FFB3CB" stroke="none" transform="rotate(12 124 54)" />
      <ellipse cx="100" cy="160" rx="40" ry="30" fill={W} />
      <circle cx="100" cy="108" r="44" fill={W} />
      <circle cx="74" cy="120" r="8" fill="#FFB3CB" stroke="none" />
      <circle cx="126" cy="120" r="8" fill="#FFB3CB" stroke="none" />
      <Eyes x={100} y={104} gap={32} r={6} />
      <path d="M94 116 L106 116 L100 123 Z" fill="#FF7AA2" strokeWidth={4} />
      <path d="M92 128 Q100 134 108 128" fill="none" strokeWidth={4} />
      <circle cx="140" cy="168" r="12" fill={W} />
    </>
  ),
  unicorn: (
    <>
      <path d="M100 14 L86 64 L114 64 Z" fill={Y} />
      <path d="M90 50 L110 44 M92 36 L106 32" fill="none" strokeWidth={4} />
      <path d="M66 62 L60 30 L84 52 Z M134 62 L140 30 L116 52 Z" fill={W} />
      <circle cx="56" cy="80" r="16" fill={R} />
      <circle cx="46" cy="106" r="16" fill={Y} />
      <circle cx="48" cy="134" r="16" fill={G} />
      <circle cx="60" cy="158" r="16" fill={B} />
      <circle cx="100" cy="108" r="54" fill={W} />
      <ellipse cx="104" cy="136" rx="34" ry="22" fill="#FFD3E4" />
      <circle cx="92" cy="136" r="4" fill={T} stroke="none" />
      <circle cx="116" cy="136" r="4" fill={T} stroke="none" />
      <path d="M78 98 Q86 90 94 98 M114 98 Q122 90 130 98" fill="none" strokeWidth={5} />
      <circle cx="140" cy="112" r="7" fill="#FFB3CB" stroke="none" />
      <circle cx="68" cy="112" r="7" fill="#FFB3CB" stroke="none" />
    </>
  ),
  rattle: (
    <>
      <rect x="90" y="108" width="20" height="62" rx="10" fill={B} />
      <circle cx="100" cy="178" r="12" fill="none" strokeWidth={6} />
      <circle cx="100" cy="72" r="48" fill={Y} />
      <path d={star(100, 72, 26, 11)} fill={R} />
      <circle cx="66" cy="54" r="5" fill={G} stroke="none" />
      <circle cx="134" cy="92" r="5" fill={P} stroke="none" />
      <circle cx="132" cy="50" r="4" fill={B} stroke="none" />
      <path d="M62 96 Q58 84 64 72" fill="none" stroke={W} strokeWidth={5} />
    </>
  ),
  duck: (
    <>
      <path d="M10 172 Q30 160 50 172 T90 172 T130 172 T170 172 T210 172 V200 H10 Z" fill="#7CC3FF" />
      <path d="M30 120 Q26 96 44 104 Q60 170 120 166 Q160 166 165 126 Q150 112 120 116 Z" fill={Y} />
      <circle cx="124" cy="78" r="34" fill={Y} />
      <path d="M152 80 Q184 84 156 100 Q146 96 152 80 Z" fill={O} />
      <circle cx="130" cy="70" r="6" fill={T} stroke="none" />
      <circle cx="132" cy="68" r="2" fill={W} stroke="none" />
      <path d="M70 130 Q90 150 112 132" fill="none" strokeWidth={5} />
      <circle cx="112" cy="90" r="6" fill="#FFB3CB" stroke="none" />
    </>
  ),
  blocks: (
    <>
      <rect x="84" y="20" width="18" height="12" rx="3" fill={G} />
      <rect x="110" y="20" width="18" height="12" rx="3" fill={G} />
      <rect x="76" y="30" width="60" height="38" rx="6" fill={G} />
      <rect x="60" y="64" width="18" height="12" rx="3" fill={Y} />
      <rect x="92" y="64" width="18" height="12" rx="3" fill={Y} />
      <rect x="124" y="64" width="18" height="12" rx="3" fill={Y} />
      <rect x="50" y="74" width="100" height="44" rx="6" fill={Y} />
      <rect x="36" y="114" width="20" height="12" rx="3" fill={R} />
      <rect x="72" y="114" width="20" height="12" rx="3" fill={R} />
      <rect x="108" y="114" width="20" height="12" rx="3" fill={R} />
      <rect x="144" y="114" width="20" height="12" rx="3" fill={R} />
      <rect x="26" y="124" width="148" height="54" rx="8" fill={R} />
      <Eyes x={100} y={146} gap={30} r={6} />
      <Smile x={100} y={158} w={18} />
      <path d="M40 136 V150" stroke={W} strokeWidth={5} fill="none" />
    </>
  ),
  puzzle: (
    <>
      <g transform="rotate(-14 110 100)">
        <path d="M70 44 H100 A13 13 0 1 1 126 44 H156 V74 A13 13 0 1 1 156 100 V130 H70 Z" fill={B} />
      </g>
      <path d="M36 80 H66 A14 14 0 1 1 94 80 H124 V110 A14 14 0 1 1 124 138 V168 H36 Z" fill={G} />
      <Eyes x={80} y={118} gap={26} r={6} />
      <Smile x={80} y={132} w={18} />
    </>
  ),
  xylophone: (
    <>
      <path d="M26 66 L174 92 M26 150 L174 124" fill="none" strokeWidth={8} stroke="#9B5A1E" />
      <rect x="32" y="52" width="20" height="112" rx="6" fill={R} />
      <rect x="56" y="58" width="20" height="100" rx="6" fill={O} />
      <rect x="80" y="64" width="20" height="88" rx="6" fill={Y} />
      <rect x="104" y="70" width="20" height="76" rx="6" fill={G} />
      <rect x="128" y="76" width="20" height="64" rx="6" fill={B} />
      <rect x="152" y="82" width="20" height="52" rx="6" fill={P} />
      <path d="M60 20 L120 52" fill="none" strokeWidth={6} />
      <circle cx="56" cy="18" r="10" fill={R} />
      <path d="M150 22 L104 56" fill="none" strokeWidth={6} />
      <circle cx="154" cy="20" r="10" fill={Y} />
    </>
  ),
  train: (
    <>
      <circle cx="58" cy="30" r="10" fill={C} />
      <circle cx="74" cy="18" r="8" fill={C} />
      <rect x="50" y="48" width="22" height="38" rx="4" fill={T} />
      <rect x="104" y="44" width="58" height="62" rx="8" fill={B} />
      <rect x="116" y="56" width="34" height="26" rx="6" fill="#BFE3FF" />
      <rect x="28" y="84" width="140" height="62" rx="10" fill={R} />
      <rect x="20" y="132" width="20" height="16" rx="4" fill={Y} />
      <Eyes x={64} y={108} gap={22} r={5} />
      <Smile x={64} y={120} w={14} />
      <circle cx="62" cy="156" r="20" fill={Y} />
      <circle cx="134" cy="156" r="20" fill={Y} />
      <circle cx="62" cy="156" r="6" fill={T} stroke="none" />
      <circle cx="134" cy="156" r="6" fill={T} stroke="none" />
      <path d="M62 156 H134" strokeWidth={6} fill="none" />
    </>
  ),
  dino: (
    <>
      <path d="M62 128 Q26 150 14 180 Q50 170 80 154 Z" fill={G} />
      <path d="M78 92 L66 80 L64 98 Z M66 108 L50 102 L54 120 Z M60 126 L42 126 L52 140 Z" fill={Y} />
      <ellipse cx="96" cy="128" rx="44" ry="40" fill={G} />
      <rect x="66" y="150" width="24" height="34" rx="10" fill={G} />
      <rect x="104" y="150" width="24" height="34" rx="10" fill={G} />
      <ellipse cx="106" cy="134" rx="22" ry="26" fill="#EAF7B8" />
      <rect x="88" y="30" width="86" height="58" rx="26" fill={G} />
      <circle cx="132" cy="54" r="10" fill={W} />
      <circle cx="135" cy="54" r="5" fill={T} stroke="none" />
      <path d="M116 72 Q144 90 170 70" fill="none" strokeWidth={5} />
      <path d="M128 78 L132 86 L136 79 M146 79 L150 86 L153 77" fill={W} strokeWidth={3} />
      <ellipse cx="140" cy="114" rx="12" ry="7" fill={G} transform="rotate(-30 140 114)" />
      <circle cx="160" cy="44" r="3" fill={T} stroke="none" />
    </>
  ),
  rocket: (
    <>
      <path d="M80 140 Q100 196 120 140 Z" fill={Y} />
      <path d="M90 140 Q100 172 110 140 Z" fill={O} stroke="none" />
      <path d="M66 104 L38 150 L70 140 Z M134 104 L162 150 L130 140 Z" fill={R} />
      <path d="M100 16 Q142 56 134 142 H66 Q58 56 100 16 Z" fill={W} />
      <path d="M100 16 Q122 34 130 56 H70 Q78 34 100 16 Z" fill={R} />
      <circle cx="100" cy="88" r="18" fill="#BFE3FF" />
      <path d="M92 82 Q96 76 104 78" stroke={W} strokeWidth={4} fill="none" />
      <path d="M68 120 H132" strokeWidth={5} fill="none" />
      <path d={star(36, 40, 10, 4)} fill={Y} strokeWidth={3} />
      <path d={star(166, 70, 8, 3.5)} fill={Y} strokeWidth={3} />
    </>
  ),
  car: (
    <>
      <path d="M8 96 H30 M4 116 H24 M12 136 H28" strokeWidth={5} fill="none" />
      <path d="M34 140 Q36 112 66 106 L86 78 H134 L156 104 Q190 108 188 140 Z" fill={R} />
      <path d="M94 88 H118 V104 H80 Z" fill="#BFE3FF" strokeWidth={4} />
      <path d="M126 88 H132 L146 104 H126 Z" fill="#BFE3FF" strokeWidth={4} />
      <rect x="150" y="70" width="34" height="10" rx="3" fill={T} />
      <path d="M166 80 V104" strokeWidth={6} fill="none" />
      <circle cx="112" cy="124" r="11" fill={W} strokeWidth={4} />
      <path d="M108 119 H116 L110 130" fill="none" strokeWidth={3} />
      <circle cx="68" cy="144" r="21" fill={T} />
      <circle cx="158" cy="144" r="21" fill={T} />
      <circle cx="68" cy="144" r="8" fill="#D9DCE8" stroke="none" />
      <circle cx="158" cy="144" r="8" fill="#D9DCE8" stroke="none" />
      <path d="M44 120 H90" stroke={Y} strokeWidth={6} fill="none" />
    </>
  ),
  robot: (
    <>
      <path d="M100 38 V18" strokeWidth={6} fill="none" />
      <circle cx="100" cy="16" r="9" fill={R} />
      <rect x="40" y="118" width="20" height="40" rx="8" fill="#9CC9F5" />
      <rect x="140" y="118" width="20" height="40" rx="8" fill="#9CC9F5" />
      <rect x="74" y="160" width="20" height="26" rx="6" fill={T} />
      <rect x="106" y="160" width="20" height="26" rx="6" fill={T} />
      <rect x="58" y="108" width="84" height="60" rx="14" fill={B} />
      <circle cx="80" cy="130" r="7" fill={R} />
      <circle cx="100" cy="130" r="7" fill={Y} />
      <circle cx="120" cy="130" r="7" fill={G} />
      <rect x="78" y="146" width="44" height="10" rx="5" fill={W} strokeWidth={4} />
      <rect x="44" y="36" width="112" height="74" rx="20" fill="#9CC9F5" />
      <rect x="58" y="48" width="84" height="48" rx="12" fill={T} />
      <circle cx="82" cy="68" r="8" fill={Y} stroke="none" />
      <circle cx="118" cy="68" r="8" fill={Y} stroke="none" />
      <path d="M88 84 Q100 92 112 84" stroke={Y} strokeWidth={5} fill="none" />
      <rect x="34" y="60" width="10" height="24" rx="4" fill={R} />
      <rect x="156" y="60" width="10" height="24" rx="4" fill={R} />
    </>
  ),
  gamepad: (
    <>
      <path d="M50 70 H150 Q186 70 188 116 Q190 162 160 164 Q142 166 132 142 H68 Q58 166 40 164 Q10 162 12 116 Q14 70 50 70 Z" fill={P} />
      <path d="M44 108 H58 V94 H72 V108 H86 V122 H72 V136 H58 V122 H44 Z" fill={T} strokeWidth={3} />
      <circle cx="146" cy="96" r="9" fill={Y} />
      <circle cx="164" cy="114" r="9" fill={R} />
      <circle cx="146" cy="132" r="9" fill={G} />
      <circle cx="128" cy="114" r="9" fill={B} />
      <rect x="88" y="90" width="10" height="6" rx="3" fill={W} strokeWidth={3} />
      <rect x="104" y="90" width="10" height="6" rx="3" fill={W} strokeWidth={3} />
      <path d="M40 84 Q30 92 30 104" stroke={W} strokeWidth={4} fill="none" />
    </>
  ),
  ball: (
    <>
      <circle cx="100" cy="100" r="72" fill={B} />
      <path d={star(100, 100, 40, 17)} fill={W} />
      <path d="M50 66 Q60 44 84 36" stroke={W} strokeWidth={7} fill="none" />
      <path d="M154 130 Q146 152 126 164" stroke="#004E99" strokeWidth={6} fill="none" />
    </>
  ),
  kite: (
    <>
      <path d="M100 150 Q86 168 104 176 Q122 184 108 198" fill="none" strokeWidth={5} />
      <path d="M96 170 L84 162 L86 178 Z M108 186 L120 178 L122 194 Z" fill={R} strokeWidth={3} />
      <path d="M100 14 L40 82 L100 82 Z" fill={R} />
      <path d="M100 14 L160 82 L100 82 Z" fill={Y} />
      <path d="M40 82 L100 150 L100 82 Z" fill={B} />
      <path d="M160 82 L100 150 L100 82 Z" fill={G} />
      <Eyes x={100} y={70} gap={30} r={6} />
      <Smile x={100} y={92} w={22} />
    </>
  ),
  bucket: (
    <>
      <path d="M150 40 L120 150" strokeWidth={8} stroke="#9B5A1E" fill="none" />
      <path d="M112 140 L132 146 L124 178 Q112 186 104 172 Z" fill={B} />
      <path d="M48 82 Q100 14 152 82" fill="none" strokeWidth={6} />
      <path d="M52 88 H148 L136 178 H64 Z" fill={O} />
      <rect x="44" y="76" width="112" height="18" rx="8" fill={Y} />
      <path d={star(100, 134, 22, 9)} fill={Y} strokeWidth={4} />
      <path d="M64 104 L70 160" stroke={W} strokeWidth={5} fill="none" />
    </>
  ),
  dice: (
    <>
      <g transform="rotate(-12 76 120)">
        <rect x="32" y="76" width="88" height="88" rx="18" fill={W} />
        <circle cx="56" cy="100" r="7" fill={T} stroke="none" />
        <circle cx="96" cy="100" r="7" fill={T} stroke="none" />
        <circle cx="76" cy="120" r="7" fill={R} stroke="none" />
        <circle cx="56" cy="140" r="7" fill={T} stroke="none" />
        <circle cx="96" cy="140" r="7" fill={T} stroke="none" />
      </g>
      <g transform="rotate(16 136 74)">
        <rect x="100" y="38" width="72" height="72" rx="16" fill={R} />
        <circle cx="118" cy="56" r="6" fill={W} stroke="none" />
        <circle cx="136" cy="74" r="6" fill={W} stroke="none" />
        <circle cx="154" cy="92" r="6" fill={W} stroke="none" />
      </g>
      <path d={star(166, 150, 12, 5)} fill={Y} strokeWidth={3} />
    </>
  ),
  drum: (
    <>
      <path d="M60 18 L104 70" strokeWidth={6} fill="none" />
      <circle cx="56" cy="14" r="9" fill={Y} />
      <path d="M150 20 L104 72" strokeWidth={6} fill="none" />
      <circle cx="154" cy="16" r="9" fill={Y} />
      <path d="M36 92 V150 Q100 186 164 150 V92 Z" fill={R} />
      <path d="M36 104 L68 150 L100 108 L132 152 L164 104" fill="none" stroke={Y} strokeWidth={6} />
      <path d="M36 150 Q100 186 164 150" fill="none" strokeWidth={6} />
      <ellipse cx="100" cy="92" rx="64" ry="20" fill={C} />
    </>
  ),
} satisfies Record<string, ReactNode>

export type ToyArtKey = keyof typeof arts
export const toyArtKeys = Object.keys(arts) as ToyArtKey[]

type ToyArtProps = {
  art: ToyArtKey
  className?: string
  title?: string
  /** Añade borde crema + sombra sólida (efecto sticker) */
  sticker?: boolean
}

export function ToyArt({ art, className, title, sticker = true }: ToyArtProps) {
  const id = useId().replace(/:/g, '')
  const filterId = `sticker-${id}`
  return (
    <svg
      viewBox="-10 -10 220 220"
      className={cn('block h-full w-full overflow-visible', className)}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {sticker && (
        <defs>
          <filter id={filterId} x="-20%" y="-20%" width="140%" height="150%">
            <feMorphology in="SourceAlpha" operator="dilate" radius="7" result="grow" />
            <feFlood floodColor={C} result="cream" />
            <feComposite in="cream" in2="grow" operator="in" result="border" />
            <feOffset in="grow" dy="7" result="shadowShape" />
            <feFlood floodColor={T} result="ink" />
            <feComposite in="ink" in2="shadowShape" operator="in" result="shadow" />
            <feMerge>
              <feMergeNode in="shadow" />
              <feMergeNode in="border" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      )}
      <g
        filter={sticker ? `url(#${filterId})` : undefined}
        stroke={T}
        strokeWidth={6}
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {arts[art]}
      </g>
    </svg>
  )
}
