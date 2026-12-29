import * as THREE from 'three'
import { BUS_WIDTH, busLength, DIRECTIONS } from '../config/layout.js'
import { WORLD_COLORS } from '../config/palette.js'

const PIXELS_PER_UNIT = 72

/** Pinta o asfalto, as vagas e a sinalização da fase em uma única textura. */
export function createGround(level, layout) {
  const margin = 0.2
  const left = -layout.lotHalfWidth - margin
  const top = layout.exitRoadZ + layout.exitRoadWidth / 2 - 0.05
  const width = -left * 2
  const height = layout.lotBottom + margin - top

  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width * PIXELS_PER_UNIT)
  canvas.height = Math.round(height * PIXELS_PER_UNIT)
  const ctx = canvas.getContext('2d')
  ctx.scale(PIXELS_PER_UNIT, PIXELS_PER_UNIT)
  ctx.translate(-left, -top)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  paintAsphalt(ctx, left, top, width, height)
  paintLot(ctx, layout)
  paintRing(ctx, layout)
  level.buses.forEach((bus) => paintStall(ctx, bus, layout.busCenter(bus)))
  layout.dockXs.forEach((x, i) => paintDock(ctx, x, i, layout))

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ map: texture, roughness: 0.92 }),
  )
  mesh.position.set(0, 0.03, top + height / 2)
  mesh.receiveShadow = true
  return mesh
}

function paintAsphalt(ctx, left, top, width, height) {
  ctx.fillStyle = WORLD_COLORS.road
  ctx.fillRect(left, top, width, height)
}

function paintLot(ctx, { halfWidth, depth }) {
  ctx.fillStyle = WORLD_COLORS.asphalt
  roundRect(ctx, -halfWidth - 0.1, -0.1, halfWidth * 2 + 0.2, depth + 0.2, 0.45)
  ctx.fill()
  // Granulado leve para o piso não parecer plástico.
  for (let i = 0; i < 1500; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(20,25,50,.07)'
    const x = (Math.random() * 2 - 1) * halfWidth
    const z = Math.random() * depth
    ctx.beginPath()
    ctx.arc(x, z, 0.015 + Math.random() * 0.035, 0, Math.PI * 2)
    ctx.fill()
  }
}

function paintRing(ctx, { ringLeft, ringRight, ringTop, ringBottom }) {
  ctx.strokeStyle = 'rgba(255, 214, 92, .9)'
  ctx.lineWidth = 0.09
  ctx.setLineDash([0.55, 0.6])
  roundRect(ctx, ringLeft, ringTop, ringRight - ringLeft, ringBottom - ringTop, 1)
  ctx.stroke()
  ctx.setLineDash([])
}

/** Vaga com o formato do ônibus: fechada atrás e aberta no sentido de saída. */
function paintStall(ctx, bus, center) {
  const length = busLength(bus.length) + 0.18
  const half = BUS_WIDTH / 2 + 0.1
  const { dx, dz } = DIRECTIONS[bus.dir]
  ctx.save()
  ctx.translate(center.x, center.z)
  ctx.rotate(Math.atan2(dz, dx))
  ctx.fillStyle = 'rgba(255,255,255,.07)'
  roundRect(ctx, -length / 2, -half, length, half * 2, 0.16)
  ctx.fill()
  ctx.strokeStyle = WORLD_COLORS.line
  ctx.lineWidth = 0.08
  ctx.beginPath()
  ctx.moveTo(length / 2, -half)
  ctx.lineTo(-length / 2, -half)
  ctx.lineTo(-length / 2, half)
  ctx.lineTo(length / 2, half)
  ctx.stroke()
  ctx.restore()
}

function paintDock(ctx, x, index, { dockFrontZ, dockSpacing }) {
  const w = dockSpacing - 0.3
  const z = dockFrontZ + 0.08
  const h = 4.5
  ctx.fillStyle = '#6f7aa0'
  roundRect(ctx, x - w / 2, z, w, h, 0.28)
  ctx.fill()
  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 0.09
  ctx.setLineDash([0.34, 0.24])
  ctx.stroke()
  ctx.setLineDash([])
  ctx.fillStyle = 'rgba(255,255,255,.9)'
  ctx.font = '800 1.25px "Baloo 2", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(String(index + 1), x, z + h / 2 + 0.1)
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}
