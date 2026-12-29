import * as THREE from 'three'
import { BUS_WIDTH, busLength } from '../config/layout.js'
import { BUS_COLORS } from '../config/palette.js'
import { GeometryBuilder } from '../world/GeometryBuilder.js'

/** Geometrias compartilhadas entre ônibus iguais. A frente aponta para +Z. */
const cache = new Map()

export const WHEEL_RADIUS = 0.25

export const busMaterials = {
  paint: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32 }),
  glass: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.06, metalness: 0.25 }),
  wheel: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }),
}

export function getBusModel(color, cells) {
  const key = `${color}:${cells}`
  if (!cache.has(key)) cache.set(key, buildBusModel(color, cells))
  return cache.get(key)
}

function buildBusModel(color, cells) {
  const { main, light, dark } = BUS_COLORS[color]
  const L = busLength(cells)
  const W = BUS_WIDTH
  const front = L / 2
  const paint = new GeometryBuilder()
  const glass = new GeometryBuilder()

  // Carroceria.
  paint
    .box([W - 0.06, 0.2, L - 0.16], '#2b3150', { at: [0, 0.24, 0], radius: 0.06 })
    .box([W, 0.68, L], main, { at: [0, 0.64, 0], radius: 0.17, segments: 3 })
    .box([W, 0.24, L - 0.04], main, { at: [0, 1.42, 0], radius: 0.11, segments: 3 })
    .box([W - 0.24, 0.06, L - 0.3], light, { at: [0, 1.54, 0], radius: 0.028 })
    .box([W + 0.02, 0.09, L - 0.3], '#ffffff', { at: [0, 0.72, 0], radius: 0.03 })
    .box([W + 0.03, 0.17, 0.2], dark, { at: [0, 0.38, front - 0.06], radius: 0.07 })
    .box([W + 0.03, 0.17, 0.2], dark, { at: [0, 0.38, -front + 0.06], radius: 0.07 })
  glass.box([W - 0.05, 0.6, L - 0.06], '#1b2a55', { at: [0, 1.1, 0], radius: 0.13, segments: 2 })

  // Colunas entre as janelas.
  const windows = cells === 2 ? 4 : 6
  for (let i = 0; i <= windows; i++) {
    const z = -front + 0.16 + (i * (L - 0.5)) / windows
    paint.box([W - 0.01, 0.5, i === 0 ? 0.22 : 0.08], main, { at: [0, 1.12, z], radius: 0.03 })
  }

  // Frente e traseira.
  paint
    .box([0.84, 0.17, 0.08], '#2b3150', { at: [0, 1.41, front - 0.02], radius: 0.03 })
    .box([0.66, 0.08, 0.08], '#ffb52e', { at: [0, 1.41, front + 0.005], radius: 0.02 })
    .box([0.5, 0.1, 0.06], '#2b3150', { at: [0, 0.56, front - 0.005], radius: 0.02 })
  for (const side of [-1, 1]) {
    paint
      .sphere(0.115, '#fffbe0', { at: [side * 0.42, 0.56, front - 0.03], scale: [1.15, 1, 0.5] })
      .box([0.2, 0.13, 0.06], '#ff2b3d', { at: [side * 0.43, 0.6, -front + 0.005], radius: 0.025 })
      .box([0.07, 0.26, 0.09], '#2b3150', { at: [side * (W / 2 + 0.09), 1.12, front - 0.1] })
      .box([0.16, 0.05, 0.05], '#2b3150', { at: [side * (W / 2 + 0.03), 1.24, front - 0.1] })
    // Caixas de roda.
    for (const z of wheelPositions(L)) {
      paint.cylinder(0.33, 0.33, 0.03, '#1d2238', {
        at: [side * (W / 2 - 0.005), 0.31, z],
        rotate: [0, 0, Math.PI / 2],
      })
    }
  }

  // Porta, no lado direito do veículo.
  const doorX = -(W / 2 + 0.005)
  paint.box([0.04, 1, 0.56], '#ffffff', { at: [doorX, 0.82, front - 0.52], radius: 0.015 })
  for (const offset of [-0.12, 0.12]) {
    glass.box([0.06, 0.84, 0.19], '#2b4688', { at: [doorX, 0.83, front - 0.52 + offset], radius: 0.02 })
  }

  // Seta no teto: indica o sentido de saída.
  const arrow = new THREE.Shape()
  arrow.moveTo(0, 0.42)
  arrow.lineTo(0.4, -0.02)
  arrow.lineTo(0.16, -0.02)
  arrow.lineTo(0.16, -0.4)
  arrow.lineTo(-0.16, -0.4)
  arrow.lineTo(-0.16, -0.02)
  arrow.lineTo(-0.4, -0.02)
  arrow.closePath()
  const arrowGeometry = new THREE.ExtrudeGeometry(arrow, {
    depth: 0.03,
    bevelEnabled: true,
    bevelSize: 0.03,
    bevelThickness: 0.02,
    bevelSegments: 1,
  })
  paint.add(arrowGeometry, '#ffffff', {
    at: [0, 1.57, front - 0.72],
    rotate: [Math.PI / 2, 0, 0],
  })
  // Símbolo da cor, para reconhecer o ônibus sem depender dela.
  const badgeZ = -front + (cells === 3 ? 0.58 : 0.46)
  paint
    .cylinder(0.37, 0.39, 0.07, '#ffffff', { at: [0, 1.6, badgeZ], segments: 28 })
    .symbol(color, 0.26, dark, { at: [0, 1.66, badgeZ], rotate: [Math.PI / 2, 0, 0] })

  return { paint: paint.build(), glass: glass.build(), wheels: buildAxle() }
}

export const wheelPositions = (length) => [length / 2 - 0.98, -length / 2 + 0.6]

function buildAxle() {
  const builder = new GeometryBuilder()
  for (const side of [-1, 1]) {
    const x = side * (BUS_WIDTH / 2 - 0.09)
    const rotate = [0, 0, Math.PI / 2]
    builder
      .cylinder(WHEEL_RADIUS, WHEEL_RADIUS, 0.22, '#20243a', { at: [x, 0, 0], rotate })
      .cylinder(0.13, 0.13, 0.24, '#dfe5f5', { at: [x, 0, 0], rotate })
      .box([0.25, 0.2, 0.05], '#8c96b5', { at: [x, 0, 0] })
  }
  return builder.build()
}
