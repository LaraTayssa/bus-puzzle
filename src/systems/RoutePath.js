/** Linha com cantos arredondados, percorrida por distância. */
export class RoutePath {
  constructor(waypoints, radius = 1.15) {
    this.points = roundCorners(waypoints, radius)
    this.lengths = [0]
    for (let i = 1; i < this.points.length; i++) {
      this.lengths.push(this.lengths[i - 1] + gap(this.points[i - 1], this.points[i]))
    }
    this.length = this.lengths[this.lengths.length - 1]
  }

  pointAt(distance) {
    const d = Math.max(0, Math.min(this.length, distance))
    let i = 1
    while (i < this.lengths.length - 1 && this.lengths[i] < d) i++
    const t = (d - this.lengths[i - 1]) / (this.lengths[i] - this.lengths[i - 1])
    const a = this.points[i - 1]
    const b = this.points[i]
    return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t }
  }
}

const gap = (a, b) => Math.hypot(b.x - a.x, b.z - a.z)
const toward = (a, b, d) => {
  const t = d / gap(a, b)
  return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t }
}

function roundCorners(input, radius) {
  const points = input.filter((p, i) => i === 0 || gap(p, input[i - 1]) > 0.01)
  const output = [points[0]]
  for (let i = 1; i < points.length - 1; i++) {
    const corner = points[i]
    const r = Math.min(radius, gap(points[i - 1], corner) / 2, gap(corner, points[i + 1]) / 2)
    const start = toward(corner, points[i - 1], r)
    const end = toward(corner, points[i + 1], r)
    for (let s = 0; s <= 10; s++) {
      const t = s / 10
      const u = 1 - t
      const point = {
        x: u * u * start.x + 2 * u * t * corner.x + t * t * end.x,
        z: u * u * start.z + 2 * u * t * corner.z + t * t * end.z,
      }
      if (gap(point, output[output.length - 1]) > 1e-4) output.push(point)
    }
  }
  output.push(points[points.length - 1])
  return output
}

/** Da vaga até a plataforma, contornando o estacionamento pela via externa. */
export function routeToDock(bus, dockX, layout) {
  const { dx, dz } = bus.direction
  const { x, z } = bus.root.position
  const { ringLeft, ringRight, ringTop, ringBottom, dockFrontZ } = layout
  const points = [{ x: x - (dx * bus.length) / 2, z: z - (dz * bus.length) / 2 }]

  if (dz < 0) points.push({ x, z: ringTop })
  else {
    let side = dx < 0 ? ringLeft : ringRight
    if (dz > 0) {
      side = x + dockX < 0 ? ringLeft : ringRight
      points.push({ x, z: ringBottom }, { x: side, z: ringBottom })
    } else points.push({ x: side, z })
    points.push({ x: side, z: ringTop })
  }
  // Trecho da via superior que este ônibus vai ocupar, para o trânsito evitar encontros de frente.
  const entry = points[points.length - 1].x
  const beforeTop = points.reduce((sum, p, i) => (i ? sum + gap(points[i - 1], p) : 0), 0)
  const top = {
    holdAt: Math.max(bus.length + 0.1, beforeTop - 2.6),
    direction: Math.sign(dockX - entry),
    from: Math.min(entry, dockX) - 1,
    to: Math.max(entry, dockX) + 1,
  }
  points.push({ x: dockX, z: ringTop }, { x: dockX, z: dockFrontZ + 0.1 })
  return { path: new RoutePath(points), top }
}

/** Da plataforma para a rua de saída, até sumir pela direita. */
export function routeToCity(bus, layout) {
  const { x, z } = bus.root.position
  return new RoutePath(
    [
      { x, z: z + bus.length / 2 },
      { x, z: layout.exitRoadZ },
      { x: 34, z: layout.exitRoadZ },
    ],
    1.1,
  )
}
