import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { symbolPoints } from '../config/symbols.js'
import { createRoundedBox } from './roundedBox.js'

/**
 * Junta várias formas coloridas em uma única geometria com cores por vértice.
 * Um ônibus inteiro vira poucas chamadas de desenho, essencial em celulares.
 */
export class GeometryBuilder {
  #parts = []

  add(geometry, color, { at = [0, 0, 0], rotate = [0, 0, 0], scale = [1, 1, 1] } = {}) {
    const part = geometry.index ? geometry.toNonIndexed() : geometry
    part.deleteAttribute('uv')
    part.applyMatrix4(
      new THREE.Matrix4().compose(
        new THREE.Vector3(...at),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotate)),
        new THREE.Vector3(...scale),
      ),
    )
    const { r, g, b } = new THREE.Color(color)
    const count = part.attributes.position.count
    const colors = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) colors.set([r, g, b], i * 3)
    part.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    this.#parts.push(part)
    return this
  }

  box(size, color, options = {}) {
    const radius = options.radius ?? Math.min(...size) * 0.25
    return this.add(createRoundedBox(size, options.segments ?? 1, radius), color, options)
  }

  cylinder(top, bottom, height, color, options = {}) {
    return this.add(
      new THREE.CylinderGeometry(top, bottom, height, options.segments ?? 14),
      color,
      options,
    )
  }

  sphere(radius, color, options = {}) {
    return this.add(new THREE.SphereGeometry(radius, ...(options.detail ?? [10, 7])), color, options)
  }

  /** Símbolo da cor em relevo, deitado e com o topo apontando para -Z. */
  symbol(name, radius, color, { at, rotate = [-Math.PI / 2, 0, 0] }) {
    const shape = new THREE.Shape(symbolPoints(name).map(([x, y]) => new THREE.Vector2(x * radius, y * radius)))
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: false })
    return this.add(geometry, color, { at, rotate })
  }

  build() {
    const merged = mergeGeometries(this.#parts)
    this.#parts.forEach((part) => part.dispose())
    this.#parts = []
    return merged
  }
}
