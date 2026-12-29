import * as THREE from 'three'
import { BUS_COLORS, HAIR_TONES, SKIN_TONES } from '../config/palette.js'
import { GeometryBuilder } from '../world/GeometryBuilder.js'

const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 })
const cache = new Map()

function getGeometry(colorName, look) {
  const key = `${colorName}:${look}`
  if (!cache.has(key)) cache.set(key, buildPassenger(colorName, look))
  return cache.get(key)
}

/** Pessoa estilizada olhando para +Z, com roupa, boné e símbolo do seu ônibus. */
function buildPassenger(colorName, look) {
  const { main, light, dark, mark } = BUS_COLORS[colorName]
  const skin = SKIN_TONES[look % SKIN_TONES.length]
  const hair = HAIR_TONES[look % HAIR_TONES.length]
  const builder = new GeometryBuilder()
  for (const side of [-1, 1]) {
    builder
      .add(new THREE.CapsuleGeometry(0.075, 0.14, 2, 8), dark, { at: [side * 0.1, 0.17, 0] })
      .box([0.14, 0.09, 0.22], '#ffffff', { at: [side * 0.1, 0.05, 0.04], radius: 0.04 })
      .add(new THREE.CapsuleGeometry(0.06, 0.17, 2, 8), main, {
        at: [side * 0.25, 0.46, 0.02],
        rotate: [0, 0, side * 0.35],
      })
      .sphere(0.065, skin, { at: [side * 0.3, 0.32, 0.03], detail: [8, 6] })
      .sphere(0.036, '#1c2038', { at: [side * 0.095, 0.99, 0.215], detail: [6, 5] })
  }
  return builder
    .add(new THREE.CapsuleGeometry(0.2, 0.18, 4, 12), main, { at: [0, 0.46, 0] })
    // Cabeça levemente inclinada para trás: o rosto aparece na câmera do alto.
    .sphere(0.255, skin, { at: [0, 0.91, 0], detail: [16, 11] })
    .sphere(0.255, hair, { at: [0, 0.915, -0.05], scale: [1.04, 0.98, 0.95], detail: [14, 9] })
    .add(new THREE.SphereGeometry(0.275, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2), main, {
      at: [0, 0.98, -0.07],
      rotate: [-0.5, 0, 0],
    })
    .cylinder(0.17, 0.17, 0.04, light, { at: [0, 1.1, 0.14], rotate: [-0.35, 0, 0] })
    .symbol(colorName, 0.18, mark, { at: [0, 1.235, -0.03], rotate: [-Math.PI / 2 + 0.2, 0, 0] })
    .build()
}

/** Quantidade de aparências diferentes por cor. */
export const LOOKS = SKIN_TONES.length

export class Passenger {
  constructor(colorName, look) {
    this.color = colorName
    this.mesh = new THREE.Mesh(getGeometry(colorName, look), material)
    this.mesh.castShadow = true
    this.mesh.scale.setScalar(0)
    this.phase = Math.random() * Math.PI * 2
    this.route = null
    this.target = new THREE.Vector3()
    this.speed = 0
    this.size = 0
    this.targetSize = 1
  }

  /** Caminha até uma posição da fila. */
  queueAt(position, speed, instant = false) {
    this.target.copy(position)
    this.speed = speed
    if (instant) this.mesh.position.copy(position)
  }

  /** Percorre os pontos e chama onArrive ao entrar no ônibus. */
  board(points, speed, onArrive) {
    this.route = { points, onArrive }
    this.speed = speed
    this.target.copy(points.shift())
  }

  update(dt) {
    const { position, rotation, scale } = this.mesh
    const dx = this.target.x - position.x
    const dz = this.target.z - position.z
    const distance = Math.hypot(dx, dz)
    const moving = distance > 0.02
    this.phase += dt * (moving ? 17 : 2.6)

    if (moving) {
      const step = Math.min(distance, this.speed * dt)
      position.x += (dx / distance) * step
      position.z += (dz / distance) * step
      const heading = Math.atan2(dx, dz)
      const turn = Math.atan2(Math.sin(heading - rotation.y), Math.cos(heading - rotation.y))
      rotation.y += turn * Math.min(1, dt * 14)
    }
    position.y = 0.14 + (moving ? Math.abs(Math.sin(this.phase)) * 0.16 : 0)
    rotation.z = moving ? Math.sin(this.phase) * 0.13 : 0

    const nearDoor = this.route?.points.length === 0 && distance < 0.5
    this.size += ((nearDoor ? 0.45 : this.targetSize) - this.size) * Math.min(1, dt * 11)
    const breath = moving ? 0 : Math.sin(this.phase) * 0.018
    scale.set(this.size * (1 - breath), this.size * (1 + breath), this.size * (1 - breath))

    if (this.route && distance < 0.06) {
      if (this.route.points.length) this.target.copy(this.route.points.shift())
      else {
        const { onArrive } = this.route
        this.route = null
        onArrive()
      }
    }
  }

  dispose() {
    this.mesh.removeFromParent()
  }
}
