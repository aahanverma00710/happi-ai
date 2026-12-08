/** SVG geometry for a progress ring: radius, circumference and dash offset for a 0..1 value. */
export function ringGeometry(size: number, strokeWidth: number, value: number) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const clamped = Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0))
  return { radius, circumference, offset: circumference * (1 - clamped), clamped }
}
