/** The room is drawn on a fixed stage, 178 units wide by 100 tall, so every screen (and both players) sees the same layout. */
export const STAGE_WIDTH = 178

/** Converts stage units to a horizontal percentage of the stage. */
export const across = (units: number) => (units / STAGE_WIDTH) * 100

export const SPOT = {
  kitchen: { left: 2, width: 44 },
  cocoa: { left: 46, width: 9 },
  window: { left: 53, width: 27 },
  plushies: { left: 54, width: 26 },
  cabin: { left: 114, width: 35 },
  door: { left: 153, width: 19 },
  table: { left: 5, width: 38 },
}

type Spot = { left: number; width: number }

export const centerOf = (s: Spot) => across(s.left + s.width / 2)

export const placed = (s: Spot) => ({ left: `calc(var(--u) * ${s.left})`, width: `calc(var(--u) * ${s.width})` })

/** `--rotated` is set by the CSS that turns an upright phone sideways, so there is one source of truth. */
const isRotated = (el: Element) => getComputedStyle(el).getPropertyValue('--rotated').trim() === '1'

/** Where a pointer is inside an element, as 0..1 in the element's own orientation. */
export function localPoint(event: { clientX: number; clientY: number }, el: Element) {
  const r = el.getBoundingClientRect()
  return isRotated(el)
    ? { x: (event.clientY - r.top) / r.height, y: (r.right - event.clientX) / r.width }
    : { x: (event.clientX - r.left) / r.width, y: (event.clientY - r.top) / r.height }
}

/** An element's box as percentages of `frame`, in the frame's own orientation. */
export function localRect(el: Element, frame: Element) {
  const f = frame.getBoundingClientRect()
  const r = el.getBoundingClientRect()
  const rotated = isRotated(frame)
  const left = (rotated ? (r.top - f.top) / f.height : (r.left - f.left) / f.width) * 100
  const top = (rotated ? (f.right - r.right) / f.width : (r.top - f.top) / f.height) * 100
  const width = (rotated ? r.height / f.height : r.width / f.width) * 100
  const height = (rotated ? r.width / f.width : r.height / f.height) * 100
  return { left, top, width, height, cx: left + width / 2, bottom: top + height }
}
