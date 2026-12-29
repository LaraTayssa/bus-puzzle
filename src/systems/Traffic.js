import { BUS_WIDTH } from '../config/layout.js'

const PROBES = [0.35, 1, 1.7, 2.5]
const MAX_WAIT = 1.6

function covers(bus, point) {
  const { position, rotation } = bus.root
  const dx = point.x - position.x
  const dz = point.z - position.z
  const sin = Math.sin(rotation.y)
  const cos = Math.cos(rotation.y)
  return (
    Math.abs(dx * sin + dz * cos) < bus.length / 2 + 0.25 &&
    Math.abs(dx * cos - dz * sin) < BUS_WIDTH / 2 + 0.55
  )
}

const sees = (bus, other) =>
  PROBES.some((ahead) => covers(other, bus.driver.path.pointAt(bus.driver.distance + ahead)))

/** Antes de entrar na via externa, espera passar quem já está circulando nela. */
function mustWaitToMerge(bus, other) {
  const { path, distance, mergeAt, order } = bus.driver
  if (distance > mergeAt || distance < mergeAt - 1.6 || other.driver.order > order) return false
  const entry = path.pointAt(mergeAt + 1.15)
  for (let ahead = -other.length; ahead <= 8; ahead += 0.7) {
    const point = other.driver.path.pointAt(other.driver.distance + ahead)
    if (Math.hypot(point.x - entry.x, point.z - entry.z) < 1.7) return true
  }
  return false
}

/** Espera na esquina enquanto alguém que saiu antes vem de frente pela via superior. */
function mustHoldAtCorner(bus, other) {
  const { top, distance, order } = bus.driver
  const oncoming = other.driver.top
  if (!top || !oncoming || other.driver.order > order) return false
  if (distance > top.holdAt || distance < top.holdAt - 1.8) return false
  return (
    top.direction * oncoming.direction < 0 && top.from < oncoming.to && oncoming.from < top.to
  )
}

/** Devolve os ônibus que devem frear agora para não atravessar outro em movimento. */
export function findYielding(buses, dt) {
  const moving = buses.filter((bus) => bus.driver)
  const yielding = new Set()
  const held = (bus) => moving.some((other) => other !== bus && mustHoldAtCorner(bus, other))
  for (const bus of moving) {
    if (held(bus)) {
      yielding.add(bus)
      continue
    }
    const mustStop = moving.some((other) => {
      if (other === bus) return false
      if (mustWaitToMerge(bus, other)) return true
      if (!sees(bus, other)) return false
      // Se um está no caminho do outro, quem saiu primeiro tem a preferência.
      return !(sees(other, bus) && bus.driver.order < other.driver.order)
    })
    bus.driver.waiting = mustStop ? bus.driver.waiting + dt : 0
    if (mustStop && bus.driver.waiting < MAX_WAIT) yielding.add(bus)
  }
  return yielding
}
