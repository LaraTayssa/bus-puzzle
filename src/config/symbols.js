/**
 * Um símbolo por cor, para o jogo não depender só da cor.
 * Os mesmos contornos servem para o 3D (Shape) e para as placas (canvas).
 * Pontos em um círculo de raio 1, com Y para cima.
 */
const polygon = (sides, start = Math.PI / 2, radii = [1]) =>
  Array.from({ length: sides }, (_, i) => {
    const angle = start + (i * Math.PI * 2) / sides
    const radius = radii[i % radii.length]
    return [Math.cos(angle) * radius, Math.sin(angle) * radius]
  })

const arc = (cx, cy, radius, from, to, steps = 14) =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const angle = from + ((to - from) * i) / steps
    return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius]
  })

const P = 0.34
const SYMBOLS = {
  red: polygon(28, 0, [0.86]),
  blue: [[0, 1], [0.78, 0], [0, -1], [-0.78, 0]],
  yellow: polygon(10, Math.PI / 2, [1.08, 0.5]),
  green: [[0, 0.95], [0.98, -0.75], [-0.98, -0.75]],
  purple: [[0.78, 0.78], [0.78, -0.78], [-0.78, -0.78], [-0.78, 0.78]],
  orange: [
    [-P, 1], [P, 1], [P, P], [1, P], [1, -P], [P, -P],
    [P, -1], [-P, -1], [-P, -P], [-1, -P], [-1, P], [-P, P],
  ],
  teal: [...arc(0, 0, 1, 0.75, Math.PI * 2 - 0.75), ...arc(0.62, 0, 0.69, -1.4, -Math.PI * 2 + 1.4)],
}

export const symbolPoints = (color) => SYMBOLS[color]

/** Desenha o símbolo em um canvas 2D, centralizado em x, y. */
export function drawSymbol(ctx, color, x, y, radius) {
  ctx.beginPath()
  SYMBOLS[color].forEach(([px, py], i) => {
    ctx[i ? 'lineTo' : 'moveTo'](x + px * radius, y - py * radius)
  })
  ctx.closePath()
  ctx.fill()
}
