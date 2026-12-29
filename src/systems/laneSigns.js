import * as THREE from 'three'
import { BUS_COLORS } from '../config/palette.js'
import { drawSymbol } from '../config/symbols.js'

/** Placa com o total de pessoas que restam na fila. */
export function createCounter() {
  const canvas = document.createElement('canvas')
  canvas.width = 192
  canvas.height = 112
  const ctx = canvas.getContext('2d')
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  const material = new THREE.SpriteMaterial({ map: texture, depthTest: false })
  const sprite = new THREE.Sprite(material)
  sprite.scale.set(1.5, 0.875, 1)
  let shown = null
  return {
    object: sprite,
    set(value) {
      if (value === shown) return
      shown = value
      ctx.clearRect(0, 0, 192, 112)
      fillRound(ctx, '#ffffff', 4, 4, 184, 104, 52)
      fillRound(ctx, value ? '#2b3a8c' : '#22b45a', 13, 13, 166, 86, 43)
      ctx.fillStyle = '#ffffff'
      ctx.font = '800 72px "Baloo 2", sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(value || '✓', 96, 62)
      texture.needsUpdate = true
    },
    dispose() {
      texture.dispose()
      material.dispose()
    },
  }
}

const PIXELS = 120

/**
 * Painel no telhado com os grupos que ainda estão dentro do terminal,
 * em ordem de chegada. Assim nenhuma fase depende de adivinhação.
 */
export function createForecast(width, depth, maxGroups) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width * PIXELS)
  canvas.height = Math.round(depth * PIXELS)
  const ctx = canvas.getContext('2d')
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, toneMapped: false })
  const geometry = new THREE.PlaneGeometry(width, depth).rotateX(-Math.PI / 2)
  const grid = bestGrid(canvas.width - 24, canvas.height - 24, Math.max(maxGroups, 4))
  const object = new THREE.Mesh(geometry, material)
  return {
    object,
    /** groups: lista de { color, count }, começando por quem sai primeiro. */
    set(groups) {
      object.visible = groups.length > 0
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      fillRound(ctx, '#1c2764', 0, 0, canvas.width, canvas.height, 34)
      groups.forEach((group, i) => {
        const x = 12 + (i % grid.columns) * grid.w
        const y = 12 + Math.floor(i / grid.columns) * grid.h
        drawChip(ctx, group, x + 4, y + 4, grid.w - 8, grid.h - 8)
      })
      texture.needsUpdate = true
    },
    dispose() {
      texture.dispose()
      material.dispose()
      geometry.dispose()
    },
  }
}

/** Escolhe quantas colunas deixam as fichas maiores. */
function bestGrid(width, height, count) {
  let best = null
  for (let columns = 1; columns <= count; columns++) {
    const w = Math.min(width / columns, 190)
    const h = Math.min(height / Math.ceil(count / columns), 110)
    const size = Math.min(w / 1.6, h)
    if (!best || size > best.size) best = { columns, w, h, size }
  }
  return best
}

function drawChip(ctx, { color, count }, x, y, w, h) {
  const { main, mark } = BUS_COLORS[color]
  fillRound(ctx, main, x, y, w, h, h * 0.3)
  const size = Math.min(h * 0.72, w * 0.46)
  ctx.fillStyle = mark
  drawSymbol(ctx, color, x + w * 0.31, y + h / 2, size * 0.44)
  ctx.font = `800 ${size}px "Baloo 2", sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(count, x + w * 0.71, y + h * 0.55)
}

function fillRound(ctx, color, x, y, w, h, r) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  ctx.fill()
}
