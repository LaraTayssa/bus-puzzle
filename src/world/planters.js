import { CELL } from '../config/layout.js'
import { GeometryBuilder } from './GeometryBuilder.js'

const FLOWERS = ['#ff5c8a', '#ffd23f', '#ffffff', '#ff8a3d']

/** Canteiros fixos que mudam o formato do estacionamento. Baixos, para não esconder ônibus. */
export function buildPlanters(obstacles, { halfWidth }) {
  const builder = new GeometryBuilder()
  const has = (row, col) => obstacles.some(([r, c]) => r === row && c === col)
  const slab = (w, d, x, z) => {
    builder.box([w, 0.34, d], '#eef1f8', { at: [x, 0.17, z], radius: 0.1 })
    builder.box([w - 0.24, 0.12, d - 0.24], '#6cc24a', { at: [x, 0.34, z], radius: 0.05 })
  }

  obstacles.forEach(([row, col], i) => {
    const x = (col + 0.5) * CELL - halfWidth
    const z = (row + 0.5) * CELL
    const size = CELL - 0.24
    slab(size, size, x, z)
    // Emenda canteiros vizinhos em um só.
    if (has(row, col + 1)) slab(CELL, size, x + CELL / 2, z)
    if (has(row + 1, col)) slab(size, CELL, x, z + CELL / 2)
    if (has(row, col + 1) && has(row + 1, col) && has(row + 1, col + 1))
      slab(CELL, CELL, x + CELL / 2, z + CELL / 2)

    const turn = i * 2.1
    builder
      .sphere(0.36, '#3da544', { at: [x + Math.cos(turn) * 0.16, 0.56, z + Math.sin(turn) * 0.16] })
      .sphere(0.27, '#5cc956', { at: [x - Math.cos(turn) * 0.24, 0.52, z - Math.sin(turn) * 0.2] })
    for (let f = 0; f < 4; f++) {
      const angle = turn + f * 1.57 + 0.6
      builder.sphere(0.085, FLOWERS[(i + f) % FLOWERS.length], {
        at: [x + Math.cos(angle) * 0.46, 0.47, z + Math.sin(angle) * 0.46],
        detail: [7, 5],
      })
    }
  })
  return builder
}
