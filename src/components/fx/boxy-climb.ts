/**
 * Boxy sale del logo del hero empujándose con los brazos.
 *
 * `createHeroClimb(hero)` devuelve `set(r)` con r de 0 (asomado) a 1 (de pie sobre el logo):
 *  A · 0–0.2    asomado: se agacha un poco, aprieta las manos contra las letras y asoma más la cabeza
 *  B · 0.2–0.27 relevo: la cabeza del asomado se cambia por el Boxy articulado (BoxyRig)
 *  C · 0.2–0.62 se empuja: el cuerpo sube mientras los guantes siguen agarrados a la T y a la Y;
 *               los brazos son tubos de goma (SVG) que salen de detrás del cuerpo hasta cada guante
 *  D · 0.62–0.86 encoge las piernas, suelta las manos (vuelven sus brazos de siempre) y salta
 *  E · 0.86–1   aterriza aplastándose un poco y se acomoda
 *
 * Todo se mide en el lienzo del hero (1400 × 1591, el logo abajo). El Boxy de pie mide 38 %
 * del ancho y tiene los pies en la línea de arriba del logo (bottom 53.1 %).
 */

const RIG_W = 600
const RIG_H = 753
/** Ancho del Boxy de pie en el lienzo y su escala (lienzo / px del rig) */
const STAND_W = 532
const STAND_H = (STAND_W * RIG_H) / RIG_W
const K = STAND_W / RIG_W
const CX = 700
const FEET_Y = 1591 * (1 - 0.531)
const STAGE_W = 1400
const STAGE_H = 1591

/** De dónde salen los brazos de goma (px del rig): el derecho desde detrás del cuerpo, el izquierdo (delante) desde su hombro */
const SHOULDER = { l: [204, 392], r: [468, 372] } as const
/** Pivote y vector hombro → guante de los brazos normales (al soltarse parten apuntando al guante) */
const RIG_ARM = {
  l: { pivot: [200, 390], glove: [-36, 97] },
  r: { pivot: [480, 372], glove: [73, -22] },
} as const
/** Guantes agarrados al logo: punto de apoyo en el borde (lienzo) y muñeca relativa a ese punto */
const GLOVE = {
  l: { ax: 424, ay: 722, wx: 8, wy: -48, bend: 1 },
  r: { ax: 1051, ay: 736, wx: -8, wy: -54, bend: -1 },
} as const
/** Los guantes del asomado son más grandes que los del Boxy de pie: se encogen mientras sube */
const GLOVE_END = 0.6
/** Grosor del brazo (px del rig) */
const ARM_W = 26

/** Escala y desplazamiento vertical (lienzo) del Boxy al empezar y terminar de empujarse */
const S0 = 1.6
const S1 = 1.15
const DY0 = 505
const DY1 = 190

const clamp01 = (t: number) => Math.min(1, Math.max(0, t))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const smooth = (t: number) => t * t * (3 - 2 * t)
const span = (r: number, a: number, b: number) => clamp01((r - a) / (b - a))
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2)
const easeOut = (t: number) => 1 - (1 - t) ** 3
const backOut = (t: number, s = 2.2) => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2
const pct = (v: number, total: number) => `${((v / total) * 100).toFixed(3)}%`

type Side = 'l' | 'r'
const SIDES: Side[] = ['l', 'r']

export function createHeroClimb(hero: HTMLElement) {
  const q = <T extends Element = HTMLElement>(sel: string) => hero.querySelector<T>(sel)
  const rig = q('[data-hero-boxy]')
  const head = q('[data-hero-peek-head-wrap]')
  const hands = q('[data-hero-peek-hands-wrap]')
  const arms = { l: q<SVGSVGElement>('[data-hero-arm=l]'), r: q<SVGSVGElement>('[data-hero-arm=r]') }
  if (!rig || !head || !hands || !arms.l || !arms.r) return null
  const rigArm = { l: q('[data-hero-boxy] [data-limb=larm]'), r: q('[data-hero-boxy] [data-limb=rarm]') }
  const legs = { l: q('[data-hero-boxy] [data-limb=lleg]'), r: q('[data-hero-boxy] [data-limb=rleg]') }
  const glove = { l: q('[data-hero-glove=l]'), r: q('[data-hero-glove=r]') }
  const line = { l: q<SVGPathElement>('[data-arm-line=l]'), r: q<SVGPathElement>('[data-arm-line=r]') }
  const core = { l: q<SVGPathElement>('[data-arm-core=l]'), r: q<SVGPathElement>('[data-arm-core=r]') }

  rig.style.transformOrigin = '50% 100%'
  head.style.transformOrigin = '50% 47%'
  hands.style.transformOrigin = '50% 46%'
  for (const k of SIDES) {
    const g = glove[k]
    if (g) g.style.transformOrigin = `${pct(GLOVE[k].ax, STAGE_W)} ${pct(GLOVE[k].ay, STAGE_H)}`
  }

  const rotate = (n: HTMLElement | null, deg: number, opacity?: number) => {
    if (!n) return
    n.style.transform = `rotate(${deg.toFixed(2)}deg)`
    if (opacity !== undefined) n.style.opacity = opacity.toFixed(3)
  }

  /** Punto del rig (px) en el lienzo, con el Boxy desplazado (dx, dy) y escalado (sx, sy) desde los pies */
  const toStage = (px: number, py: number, dx: number, dy: number, sx: number, sy: number) =>
    [CX + dx + (px - RIG_W / 2) * K * sx, FEET_Y + dy - (RIG_H - py) * K * sy] as const

  /** Muñeca de cada guante (lienzo) con el guante a escala gs */
  const wrist = (k: Side, gs: number) => [GLOVE[k].ax + GLOVE[k].wx * gs, GLOVE[k].ay + GLOVE[k].wy * gs] as const

  /** Giro (grados) del brazo normal para que apunte, con el Boxy al final del empujón, a la muñeca del guante */
  const releaseAngle = (k: Side) => {
    const { pivot, glove: g } = RIG_ARM[k]
    const [px, py] = toStage(pivot[0], pivot[1], 0, DY1, S1, S1)
    const [tx, ty] = wrist(k, GLOVE_END)
    const deg = ((Math.atan2(ty - py, tx - px) - Math.atan2(g[1], g[0])) * 180) / Math.PI
    return ((deg + 540) % 360) - 180
  }
  const fromAngle = { l: releaseAngle('l'), r: releaseAngle('r') }

  let last = -1
  /** Capas propias (will-change) solo mientras se empuja: en reposo no ocupan memoria de GPU */
  let layered = false
  const layers = [rig, head, hands, glove.l, glove.r]
  return function set(r: number) {
    r = clamp01(r)
    if (r === last) return
    last = r
    const active = r > 0 && r < 1
    if (active !== layered) {
      layered = active
      for (const n of layers) if (n) n.style.willChange = active ? 'transform, opacity' : ''
    }

    // A · asomado: se agacha y luego asoma más la cabeza apretando las manos
    const a = span(r, 0, 0.2)
    const dip = a < 0.35 ? smooth(a / 0.35) : 1 - smooth((a - 0.35) / 0.65)
    const up = a < 0.35 ? 0 : smooth((a - 0.35) / 0.65)
    const headY = dip * 14 - up * 40
    // Más articulaciones: aprieta primero con una mano y luego con la otra, y la cabeza se inclina hacia la que empuja
    const pressL = Math.sin(Math.PI * span(a, 0.05, 0.6))
    const pressR = Math.sin(Math.PI * span(a, 0.35, 0.95))
    const tilt = (pressR - pressL) * 3.5
    head.style.transform = `translateY(${pct(headY, STAGE_H)}) rotate(${tilt.toFixed(2)}deg) scale(${(1 + dip * 0.02).toFixed(3)}, ${(1 - dip * 0.04).toFixed(3)})`
    head.style.opacity = (1 - smooth(span(r, 0.2, 0.27))).toFixed(3)

    // C · se empuja con las manos agarradas a las letras
    const c = span(r, 0.2, 0.62)
    const u = easeInOut(c)
    let s = lerp(S0, S1, u)
    let dy = lerp(DY0, DY1, u)
    // Esfuerzo: tiembla un poco mientras sube
    let dx = Math.sin(c * Math.PI * 7) * 5 * Math.sin(c * Math.PI)
    let sx = s
    let sy = s

    // D · salta encogiendo las piernas · E · aterriza
    const d = span(r, 0.62, 0.86)
    const e = span(r, 0.86, 1)
    if (d > 0) {
      const crouch = d < 0.25 ? Math.sin((d / 0.25) * Math.PI) : 0
      const air = d < 0.25 ? 0 : (d - 0.25) / 0.75
      s = lerp(S1, 1, easeOut(d))
      dy = lerp(DY1, 0, easeOut(air)) - Math.sin(air * Math.PI) * 110 + crouch * 18
      dx = 0
      const stretch = Math.sin(air * Math.PI) * 0.07
      sx = s * (1 + crouch * 0.08 - stretch)
      sy = s * (1 - crouch * 0.1 + stretch)
    }
    if (e > 0) {
      const squash = Math.sin(e * Math.PI) * (1 - e * 0.4)
      s = 1
      dy = 0
      sx = 1 + squash * 0.09
      sy = 1 - squash * 0.11
    }

    const rigOpacity = smooth(span(r, 0.19, 0.25))
    rig.style.opacity = rigOpacity.toFixed(3)
    rig.style.transform = `translate(${pct(dx, STAND_W)}, ${pct(dy, STAND_H)}) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`

    // Suelta las manos al despegar: guantes y brazos de goma se van, vuelven sus brazos normales
    const release = smooth(span(d, 0.2, 0.34))
    const press = Math.max(dip + up * 0.6, Math.sin(c * Math.PI) * 0.8)
    hands.style.transform = `translateY(${pct(press * 6, STAGE_H)}) scale(${(1 + press * 0.03).toFixed(3)}, ${(1 - press * 0.06).toFixed(3)})`
    hands.style.opacity = (1 - release).toFixed(3)
    for (const k of SIDES) arms[k]?.style.setProperty('opacity', (rigOpacity * (1 - release)).toFixed(3))

    const gs = lerp(1, GLOVE_END, u)
    const width = ARM_W * K * sx
    const t = backOut(clamp01((d - 0.2) / 0.6))
    for (const k of SIDES) {
      const g = glove[k]
      // Cada guante aprieta por su lado (A) y, mientras sube, alterna el agarre con el esfuerzo (C)
      const grip = (k === 'l' ? pressL : pressR) + Math.max(0, Math.sin(c * Math.PI * 6 + (k === 'l' ? 0 : Math.PI))) * 0.5 * Math.sin(c * Math.PI)
      const gRot = grip * (k === 'l' ? -5 : 5)
      if (g) g.style.transform = `translateY(${pct(grip * 7, STAGE_H)}) rotate(${gRot.toFixed(2)}deg) scale(${(gs * (1 + grip * 0.04)).toFixed(4)}, ${(gs * (1 - grip * 0.07)).toFixed(4)})`

      // Brazo de goma: del hombro a la muñeca, con el codo hacia afuera
      const [x0, y0] = toStage(SHOULDER[k][0], SHOULDER[k][1], dx, dy, sx, sy)
      const [x1, wy] = wrist(k, gs)
      const y1 = wy + grip * 7 // el brazo sigue al guante cuando aprieta
      const vx = x1 - x0
      const vy = y1 - y0
      const len = Math.hypot(vx, vy) || 1
      const bend = GLOVE[k].bend * (0.1 * len + 12)
      const cx = (x0 + x1) / 2 + (-vy / len) * bend
      const cy = (y0 + y1) / 2 + (vx / len) * bend
      const path = `M${x0.toFixed(1)} ${y0.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`
      line[k]?.setAttribute('d', path)
      line[k]?.setAttribute('stroke-width', (width + 10).toFixed(1))
      core[k]?.setAttribute('d', path)
      core[k]?.setAttribute('stroke-width', width.toFixed(1))

      // Brazos normales: ocultos mientras se empuja; al soltarse parten apuntando al guante y rebotan al reposo
      const wave = e > 0 ? Math.sin(e * Math.PI) * (k === 'l' ? -10 : 8) : 0
      rotate(rigArm[k], (d > 0.2 ? lerp(fromAngle[k], 0, t) : fromAngle[k]) + wave, release)
    }

    // Piernas: patalean colgando mientras se empuja y se encogen al saltar
    const kick = Math.sin(c * Math.PI * 5) * 12 * Math.sin(c * Math.PI)
    const tuck = d > 0 ? Math.sin(d * Math.PI) : 0
    rotate(legs.l, kick + tuck * 30)
    rotate(legs.r, -kick - tuck * 26)
  }
}
