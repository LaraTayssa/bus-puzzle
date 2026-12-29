import * as THREE from 'three'
import { BUS_COLORS } from '../config/palette.js'

const CONFETTI = Object.values(BUS_COLORS).map((color) => color.main)
const placement = new THREE.Object3D()
const tint = new THREE.Color()

class Pool {
  constructor(scene, geometry, material, size) {
    this.mesh = new THREE.InstancedMesh(geometry, material, size)
    this.mesh.frustumCulled = false
    this.items = Array.from({ length: size }, () => ({ life: 0 }))
    this.next = 0
    placement.scale.setScalar(0)
    placement.updateMatrix()
    this.items.forEach((_, i) => {
      this.mesh.setMatrixAt(i, placement.matrix)
      this.mesh.setColorAt(i, tint.set('#fff'))
    })
    scene.add(this.mesh)
  }

  emit(color, props) {
    const index = this.next
    this.next = (this.next + 1) % this.items.length
    Object.assign(this.items[index], { spin: 0, gravity: 0, drag: 0, grow: 0, ...props, max: props.life })
    this.mesh.setColorAt(index, tint.set(color))
    this.mesh.instanceColor.needsUpdate = true
  }

  update(dt) {
    let changed = false
    this.items.forEach((p, i) => {
      if (p.life <= 0) return
      changed = true
      p.life -= dt
      p.vy -= p.gravity * dt
      const drag = Math.exp(-p.drag * dt)
      p.vx *= drag
      p.vy *= drag
      p.vz *= drag
      p.x += p.vx * dt
      p.y = Math.max(0.05, p.y + p.vy * dt)
      p.z += p.vz * dt
      const age = 1 - Math.max(0, p.life) / p.max
      const fade = Math.min(1, (1 - age) * 3)
      placement.position.set(p.x, p.y, p.z)
      placement.rotation.set(p.spin * age * 5, p.spin * age * 3, p.spin * age * 4)
      placement.scale.setScalar(p.life > 0 ? p.size * fade * (1 + p.grow * age) : 0)
      placement.updateMatrix()
      this.mesh.setMatrixAt(i, placement.matrix)
    })
    if (changed) this.mesh.instanceMatrix.needsUpdate = true
  }

  clear() {
    this.items.forEach((p) => {
      if (p.life > 0) p.life = 1e-6
    })
  }
}

const spread = (amount) => (Math.random() - 0.5) * 2 * amount

/** Fumaça, impacto e confete com reaproveitamento de instâncias. */
export class Particles {
  constructor(scene) {
    this.puffs = new Pool(
      scene,
      new THREE.IcosahedronGeometry(1, 2),
      new THREE.MeshStandardMaterial({ roughness: 1, transparent: true, opacity: 0.85 }),
      90,
    )
    this.paper = new Pool(
      scene,
      new THREE.BoxGeometry(1, 0.08, 0.6),
      new THREE.MeshStandardMaterial({ roughness: 0.6 }),
      320,
    )
  }

  smoke(x, z, count = 7) {
    for (let i = 0; i < count; i++) {
      this.puffs.emit('#f3f5ff', {
        x: x + spread(0.3), y: 0.25, z: z + spread(0.3),
        vx: spread(1), vy: 0.6 + Math.random(), vz: spread(1),
        life: 0.45 + Math.random() * 0.3, size: 0.13, grow: 1.4, drag: 2,
      })
    }
  }

  impact(x, z) {
    for (let i = 0; i < 14; i++) {
      const angle = (i / 14) * Math.PI * 2
      this.puffs.emit(i % 2 ? '#ffd23f' : '#ffffff', {
        x, y: 1, z,
        vx: Math.cos(angle) * 4.5, vy: 2 + Math.random() * 2.5, vz: Math.sin(angle) * 4.5,
        life: 0.5, size: 0.13, drag: 3, gravity: 6,
      })
    }
  }

  confetti(x, z, count = 40, radius = 0.6) {
    for (let i = 0; i < count; i++) {
      this.paper.emit(CONFETTI[i % CONFETTI.length], {
        x: x + spread(radius), y: 1.6, z: z + spread(radius),
        vx: spread(4.5), vy: 6 + Math.random() * 6, vz: spread(4.5),
        life: 1.3 + Math.random() * 0.9, size: 0.2, spin: 2 + Math.random() * 3, gravity: 11, drag: 0.9,
      })
    }
  }

  update(dt) {
    this.puffs.update(dt)
    this.paper.update(dt)
  }

  clear() {
    this.puffs.clear()
    this.paper.clear()
  }
}
