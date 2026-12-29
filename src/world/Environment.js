import * as THREE from 'three'
import { WORLD_COLORS } from '../config/palette.js'
import { GeometryBuilder } from './GeometryBuilder.js'
import { buildPlanters } from './planters.js'

const paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65 })

/** Terminal, calçadas, ruas e paisagem ao redor do estacionamento. */
export function createEnvironment(layout, obstacles = []) {
  const group = new THREE.Group()
  group.add(createGrass(), solid(groundwork(layout), false), solid(terminal(layout)))
  group.add(createTerminalSign(layout))
  group.add(solid(streetFurniture(layout)))
  if (obstacles.length) group.add(solid(buildPlanters(obstacles, layout)))
  addTrees(group, layout)
  addShops(group)
  return group
}

function solid(builder, castShadow = true) {
  const mesh = new THREE.Mesh(builder.build(), paint)
  mesh.castShadow = castShadow
  mesh.receiveShadow = true
  return mesh
}

function createGrass() {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(260, 200).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: WORLD_COLORS.grass, roughness: 1 }),
  )
  mesh.position.y = -0.02
  mesh.receiveShadow = true
  return mesh
}

function groundwork(layout) {
  const { lotHalfWidth, lotBottom, exitRoadZ, exitRoadWidth } = layout
  const builder = new GeometryBuilder()
  const lotTop = exitRoadZ + exitRoadWidth / 2

  // Rua de saída, atravessando a cidade.
  builder.add(new THREE.BoxGeometry(160, 0.04, exitRoadWidth), WORLD_COLORS.road, {
    at: [0, 0.005, exitRoadZ],
  })
  for (let x = -60; x <= 60; x += 1.5) {
    if (Math.abs(x) < lotHalfWidth - 1.2) continue
    builder.add(new THREE.BoxGeometry(0.7, 0.01, 0.09), '#ffd65c', { at: [x, 0.03, exitRoadZ] })
  }
  // Faixa de pedestres entre as filas e as plataformas.
  for (let x = -5; x <= 5; x += 0.72) {
    builder.add(new THREE.BoxGeometry(0.36, 0.01, exitRoadWidth - 0.5), '#ffffff', {
      at: [x, 0.03, exitRoadZ],
    })
  }

  // Meio-fio em volta do estacionamento.
  const curb = 0.36
  const depth = lotBottom - lotTop
  for (const side of [-1, 1]) {
    builder.box([curb, 0.26, depth + 0.4], WORLD_COLORS.curb, {
      at: [side * (lotHalfWidth + curb / 2), 0.09, lotTop + depth / 2 + 0.2],
      radius: 0.08,
    })
    // Calçadas da rua, fora do terminal.
    builder.box([60, 0.2, 0.9], WORLD_COLORS.curb, {
      at: [side * (lotHalfWidth + 30.36), 0.04, lotTop + 0.45],
      radius: 0.06,
    })
  }
  builder.box([lotHalfWidth * 2 + curb * 2, 0.26, curb], WORLD_COLORS.curb, {
    at: [0, 0.09, lotBottom + curb / 2],
    radius: 0.08,
  })

  // Praça do terminal.
  const plazaFront = exitRoadZ - exitRoadWidth / 2
  builder.box([16.4, 0.2, 10], WORLD_COLORS.curb, { at: [0, 0.02, plazaFront - 5], radius: 0.08 })
  builder.box([15.8, 0.2, 9.6], WORLD_COLORS.platform, {
    at: [0, 0.04, plazaFront - 5.05],
    radius: 0.08,
  })
  builder.box([15.4, 0.04, 0.24], '#ffc83d', { at: [0, 0.14, plazaFront - 0.45], radius: 0.02 })
  return builder
}

function terminal(layout) {
  const { terminalZ, queueXs, queueFrontZ } = layout
  const builder = new GeometryBuilder()
  const width = Math.max(11.4, queueXs.length * 3.1)
  const back = terminalZ - 1.7

  builder.box([width, 2.7, 3.2], '#fff6e6', { at: [0, 1.35, back], radius: 0.25, segments: 4 })
  builder.box([width + 0.06, 0.5, 3.26], '#ff8a3d', { at: [0, 0.35, back], radius: 0.12 })
  builder.box([width + 0.7, 0.4, 3.9], '#3b6cf6', { at: [0, 2.82, back], radius: 0.18, segments: 4 })
  builder.box([width - 0.2, 0.2, 3], '#5a8bff', { at: [0, 3.05, back], radius: 0.09 })

  queueXs.forEach((x) => {
    builder.box([1.5, 2, 0.24], '#ffffff', { at: [x, 1.05, terminalZ - 0.1], radius: 0.1 })
    builder.box([1.16, 1.75, 0.26], '#28345f', { at: [x, 0.95, terminalZ - 0.08], radius: 0.08 })
    // Tapete da fila.
    const length = queueFrontZ + 0.45 - terminalZ
    builder.box([1.15, 0.05, length], '#ff9d5c', {
      at: [x, 0.15, terminalZ + length / 2],
      radius: 0.02,
    })
    // Postes e cordas da fila.
    for (const side of [-0.72, 0.72]) {
      for (let i = 0; i < 4; i++) {
        const z = terminalZ + 0.75 + (i * (length - 1.1)) / 3
        builder.cylinder(0.045, 0.045, 0.62, '#ffd24a', { at: [x + side, 0.42, z], segments: 10 })
        builder.sphere(0.085, '#ffe28a', { at: [x + side, 0.75, z] })
        builder.cylinder(0.13, 0.15, 0.06, '#d99a1c', { at: [x + side, 0.16, z], segments: 14 })
      }
      builder.cylinder(0.03, 0.03, length - 1.1, '#e23b57', {
        at: [x + side, 0.62, terminalZ + 0.75 + (length - 1.1) / 2],
        rotate: [Math.PI / 2, 0, 0],
        segments: 8,
      })
    }
  })
  return builder
}

function createTerminalSign({ terminalZ }) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 200
  const ctx = canvas.getContext('2d')
  ctx.font = '800 150px "Baloo 2", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.letterSpacing = '14px'
  ctx.fillStyle = '#ffffff'
  ctx.fillText('TERMINAL', 512, 112)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(4, 0.78).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true }),
  )
  sign.position.set(0, 3.17, terminalZ - 3)
  return sign
}

function streetFurniture(layout) {
  const { lotHalfWidth, lotBottom, queueFrontZ } = layout
  const builder = new GeometryBuilder()

  // Bancos e floreiras na praça.
  for (const side of [-1, 1]) {
    const x = side * 6.6
    builder.box([0.55, 0.12, 1.7], '#c97b3d', { at: [x, 0.5, queueFrontZ - 1], radius: 0.05 })
    for (const z of [-0.55, 0.55])
      builder.box([0.45, 0.34, 0.12], '#5b6485', { at: [x, 0.3, queueFrontZ - 1 + z] })
    builder.box([0.95, 0.5, 0.95], '#ffffff', { at: [x, 0.38, queueFrontZ - 3], radius: 0.12 })
    builder.sphere(0.48, '#4fb848', { at: [x, 0.82, queueFrontZ - 3] })
    ;['#ff5c8a', '#ffd23f', '#ff5c8a', '#ffffff'].forEach((color, i) => {
      const angle = i * 1.7
      builder.sphere(0.11, color, {
        at: [x + Math.cos(angle) * 0.28, 1.18, queueFrontZ - 2.95 + Math.sin(angle) * 0.28],
      })
    })
  }

  // Postes de luz.
  for (const [x, z] of [
    [-lotHalfWidth - 1, 1],
    [lotHalfWidth + 1, 1],
    [-lotHalfWidth - 1, lotBottom - 2],
    [lotHalfWidth + 1, lotBottom - 2],
  ]) {
    const inward = -Math.sign(x)
    builder.cylinder(0.07, 0.1, 3.4, '#44507c', { at: [x, 1.7, z], segments: 12 })
    builder.box([0.9, 0.1, 0.14], '#44507c', { at: [x + inward * 0.38, 3.4, z] })
    builder.box([0.5, 0.12, 0.28], '#fff3b8', { at: [x + inward * 0.75, 3.32, z] })
  }

  // Cones nos cantos do estacionamento.
  for (const side of [-1, 1]) {
    const x = side * (lotHalfWidth - 0.35)
    const z = lotBottom - 0.35
    builder.box([0.42, 0.06, 0.42], '#e0561b', { at: [x, 0.07, z] })
    builder.cylinder(0.05, 0.16, 0.5, '#ff6f2c', { at: [x, 0.34, z] })
    builder.cylinder(0.092, 0.122, 0.13, '#ffffff', { at: [x, 0.38, z] })
  }
  return builder
}

/** Gerador determinístico: a paisagem é sempre a mesma. */
function seededRandom(seed) {
  let state = seed
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 2 ** 32
  }
}

function addTrees(group, layout) {
  const random = seededRandom(11)
  const spots = []
  const minX = layout.lotHalfWidth + 2.2
  for (let i = 0; i < 260 && spots.length < 90; i++) {
    const x = (random() < 0.5 ? -1 : 1) * (minX + random() * 28)
    const z = -34 + random() * 58
    const onStreet = z > -10.5 && z < -5
    const onShops = z < -10 && z > -17.5 && Math.abs(x) < 30
    const crowded = spots.some((s) => Math.hypot(s.x - x, s.z - z) < 2.3)
    if (!onStreet && !onShops && !crowded) spots.push({ x, z })
  }
  for (let x = -7; x <= 7; x += 2.8) spots.push({ x, z: -20.5 - random() })

  const round = new GeometryBuilder()
    .cylinder(0.14, 0.2, 1, '#9a6238', { at: [0, 0.5, 0], segments: 10 })
    .sphere(0.95, '#46b34a', { at: [0, 1.7, 0] })
    .sphere(0.7, '#5cc956', { at: [0.4, 2.2, 0.2] })
    .sphere(0.62, '#3da544', { at: [-0.5, 1.6, 0.4] })
    .build()
  const pine = new GeometryBuilder()
    .cylinder(0.13, 0.18, 0.7, '#8a5530', { at: [0, 0.35, 0], segments: 10 })
    .cylinder(0.12, 1, 1.3, '#2f9a5b', { at: [0, 1.2, 0] })
    .cylinder(0.08, 0.8, 1.2, '#38ad67', { at: [0, 1.9, 0] })
    .cylinder(0.02, 0.56, 1, '#49c177', { at: [0, 2.6, 0] })
    .build()
  const bush = new GeometryBuilder()
    .sphere(0.5, '#55c052', { at: [0, 0.3, 0] })
    .sphere(0.38, '#6bd162', { at: [0.42, 0.24, 0.1] })
    .sphere(0.36, '#45ae49', { at: [-0.4, 0.22, 0.14] })
    .build()

  const placement = new THREE.Object3D()
  const scatter = (geometry, list, base) => {
    const mesh = new THREE.InstancedMesh(geometry, paint, list.length)
    list.forEach((spot, i) => {
      placement.position.set(spot.x, 0, spot.z)
      placement.rotation.y = random() * Math.PI * 2
      placement.scale.setScalar(base + random() * 0.45)
      placement.updateMatrix()
      mesh.setMatrixAt(i, placement.matrix)
    })
    mesh.castShadow = true
    mesh.receiveShadow = true
    group.add(mesh)
  }
  scatter(round, spots.filter((_, i) => i % 3 !== 0), 0.8)
  scatter(pine, spots.filter((_, i) => i % 3 === 0), 0.75)

  const hedge = []
  for (let z = 0; z < layout.lotBottom; z += 1.9) {
    hedge.push({ x: -layout.lotHalfWidth - 1.1, z }, { x: layout.lotHalfWidth + 1.1, z })
  }
  for (let x = -6; x <= 6; x += 2) hedge.push({ x, z: layout.lotBottom + 1.3 })
  scatter(bush, hedge, 0.7)
}

function addShops(group) {
  const styles = [
    ['#ffb3c7', '#e8476f'],
    ['#b9e6ff', '#2a8fd8'],
    ['#ffe39a', '#f08a24'],
    ['#cdf3c2', '#36a35a'],
    ['#dccbff', '#7a4fe0'],
  ]
  const builder = new GeometryBuilder()
  for (const side of [-1, 1]) {
    styles.forEach((_, i) => {
      const [wall, accent] = styles[(i + (side > 0 ? 2 : 0)) % styles.length]
      const x = side * (11.6 + i * 4.3)
      const height = 2.5 + ((i * 7) % 3) * 0.55
      const z = -13.6
      builder.box([3.7, height, 3.6], wall, { at: [x, height / 2, z], radius: 0.18 })
      builder.box([4, 0.32, 3.9], accent, { at: [x, height + 0.08, z], radius: 0.13 })
      builder.box([1, 0.5, 0.8], '#eef1f8', { at: [x + 0.7, height + 0.45, z - 0.6] })
      builder.box([1.5, 1, 0.1], '#4a5f98', { at: [x - 0.75, 1.05, z + 1.8] })
      builder.box([0.85, 1.6, 0.1], accent, { at: [x + 0.95, 0.85, z + 1.8] })
      // Toldo listrado.
      for (let s = 0; s < 7; s++) {
        builder.box([0.5, 0.1, 1], s % 2 ? '#ffffff' : accent, {
          at: [x - 1.5 + s * 0.5, 1.82, z + 2.15],
          rotate: [0.4, 0, 0],
          radius: 0.03,
        })
      }
    })
  }
  group.add(solid(builder))
}
