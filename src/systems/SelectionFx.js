import * as THREE from 'three'
import { BUS_WIDTH, CELL } from '../config/layout.js'

const FREE = '#4dff8f'
const BLOCKED = '#ff4d5e'

/** Contorno luminoso do ônibus e setas mostrando se a pista está livre. */
export class SelectionFx {
  constructor(scene) {
    this.group = new THREE.Group()
    this.group.visible = false
    scene.add(this.group)
    this.time = 0

    this.ringMaterial = new THREE.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    })
    this.rings = new Map([2, 3].map((cells) => [cells, this.#createRing(cells * CELL - 0.3)]))

    this.arrows = createChevronTexture()
    this.laneMaterial = new THREE.MeshBasicMaterial({
      map: this.arrows,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    })
    this.lane = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1).rotateX(Math.PI / 2).translate(0, 0, 0.5),
      this.laneMaterial,
    )
    this.lane.position.y = 0.06
    this.group.add(this.lane)
  }

  #createRing(length) {
    const shape = roundedRect(BUS_WIDTH + 0.44, length + 0.44, 0.32)
    shape.holes.push(roundedRect(BUS_WIDTH + 0.12, length + 0.12, 0.2))
    const ring = new THREE.Mesh(
      new THREE.ShapeGeometry(shape, 8).rotateX(-Math.PI / 2),
      this.ringMaterial,
    )
    ring.position.y = 0.07
    this.group.add(ring)
    return ring
  }

  show(bus, path) {
    const color = path.free ? FREE : BLOCKED
    this.group.visible = true
    this.group.position.copy(bus.home)
    this.group.rotation.y = bus.root.rotation.y
    this.rings.forEach((ring, cells) => (ring.visible = cells === bus.cells))
    this.ringMaterial.color.set(color)
    this.laneMaterial.color.set(color)
    const length = path.gap * CELL + (path.free ? 2.4 : 0.1)
    this.lane.visible = length > 0.4
    this.lane.position.z = bus.length / 2 + 0.25
    this.lane.scale.set(1, 1, length)
    this.arrows.repeat.y = length / 0.85
  }

  hide() {
    this.group.visible = false
  }

  update(dt) {
    if (!this.group.visible) return
    this.time += dt
    this.arrows.offset.y = -(this.time * 2.2) % 1
    this.ringMaterial.opacity = 0.85 + Math.sin(this.time * 9) * 0.15
  }
}

function roundedRect(w, h, r) {
  const shape = new THREE.Shape()
  const x = w / 2
  const y = h / 2
  shape.moveTo(-x + r, -y)
  shape.lineTo(x - r, -y)
  shape.quadraticCurveTo(x, -y, x, -y + r)
  shape.lineTo(x, y - r)
  shape.quadraticCurveTo(x, y, x - r, y)
  shape.lineTo(-x + r, y)
  shape.quadraticCurveTo(-x, y, -x, y - r)
  shape.lineTo(-x, -y + r)
  shape.quadraticCurveTo(-x, -y, -x + r, -y)
  return shape
}

function createChevronTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')
  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 24
  ctx.lineCap = ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(26, 86)
  ctx.lineTo(64, 46)
  ctx.lineTo(102, 86)
  ctx.stroke()
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapT = THREE.RepeatWrapping
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}
