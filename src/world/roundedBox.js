import * as THREE from 'three'

const templates = new Map()

/** Cubo subdividido reutilizável: para cada vértice, o canto a que pertence e a normal. */
function getTemplate(segments) {
  if (templates.has(segments)) return templates.get(segments)
  const divisions = segments * 2 + 1
  const cube = new THREE.BoxGeometry(1, 1, 1, divisions, divisions, divisions).toNonIndexed()
  const source = cube.attributes.position.array
  const corners = Float32Array.from(source, Math.sign)
  const normals = new Float32Array(source.length)
  const half = 0.5 / divisions
  const normal = new THREE.Vector3()
  for (let i = 0; i < source.length; i += 3) {
    normal.fromArray(source, i)
    normal.set(
      normal.x - Math.sign(normal.x) * half,
      normal.y - Math.sign(normal.y) * half,
      normal.z - Math.sign(normal.z) * half,
    )
    normal.normalize().toArray(normals, i)
  }
  cube.dispose()
  const template = { corners, normals }
  templates.set(segments, template)
  return template
}

/** Caixa de cantos arredondados sem UVs, bem mais rápida que a do pacote de exemplos. */
export function createRoundedBox([width, height, depth], segments, radius) {
  const { corners, normals } = getTemplate(segments)
  const r = Math.min(radius, width / 2, height / 2, depth / 2)
  const core = [width / 2 - r, height / 2 - r, depth / 2 - r]
  const positions = new Float32Array(corners.length)
  for (let i = 0; i < positions.length; i++) {
    positions[i] = corners[i] * core[i % 3] + normals[i] * r
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new THREE.BufferAttribute(normals.slice(), 3))
  return geometry
}
