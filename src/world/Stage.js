import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { WORLD_COLORS } from '../config/palette.js'

const PITCH = THREE.MathUtils.degToRad(60)
const VIEW_DIRECTION = new THREE.Vector3(0, Math.sin(PITCH), Math.cos(PITCH))

/** Renderizador, câmera, luzes e enquadramento responsivo. */
export class Stage {
  #framePoints = []
  #insets = { top: 0, bottom: 0 }
  #home = new THREE.Vector3()
  #shake = 0
  #probe = new THREE.Vector3()
  #maxPixelRatio = 2
  #slowTime = 0

  constructor(canvas) {
    this.canvas = canvas
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    })
    this.renderer.toneMapping = THREE.NeutralToneMapping
    this.renderer.toneMappingExposure = 1
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFShadowMap

    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color(WORLD_COLORS.sky)
    this.camera = new THREE.PerspectiveCamera(28, 1, 1, 200)

    const pmrem = new THREE.PMREMGenerator(this.renderer)
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    this.scene.environmentIntensity = 0.35
    pmrem.dispose()

    this.#addLights()
    new ResizeObserver(() => this.resize()).observe(canvas)
  }

  #addLights() {
    this.scene.add(new THREE.HemisphereLight('#e3f3ff', '#b9c77a', 0.85))
    const sun = new THREE.DirectionalLight('#fff0d2', 2.35)
    sun.position.set(-11, 25, 9)
    sun.target.position.set(0, 0, -2)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.radius = 4
    sun.shadow.normalBias = 0.04
    sun.shadow.bias = -0.0004
    Object.assign(sun.shadow.camera, { left: -19, right: 19, top: 20, bottom: -20, near: 1, far: 65 })
    this.scene.add(sun, sun.target)
  }

  /** Define quais pontos do mundo precisam caber na área livre da interface. */
  frame(points) {
    this.#framePoints = points
    this.resize()
  }

  /** Espaço (em pixels) coberto pela interface no topo e na base. */
  setInsets(top, bottom) {
    this.#insets = { top, bottom }
    this.resize()
  }

  resize() {
    const { clientWidth: width, clientHeight: height } = this.canvas
    if (!width || !height) return
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.#maxPixelRatio))
    this.renderer.setSize(width, height, false)
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
    this.#fit(height)
  }

  #fit(height) {
    if (!this.#framePoints.length) return
    const top = 1 - (2 * this.#insets.top) / height
    const bottom = -1 + (2 * this.#insets.bottom) / height
    const target = new THREE.Vector3()

    const bounds = (distance) => {
      this.camera.position.copy(target).addScaledVector(VIEW_DIRECTION, distance)
      this.camera.lookAt(target)
      this.camera.updateMatrixWorld()
      const box = new THREE.Box2()
      for (const point of this.#framePoints) {
        this.#probe.copy(point).project(this.camera)
        box.expandByPoint(this.#probe)
      }
      return box
    }
    // Para cada distância, desloca o alvo até centralizar a cena na área livre.
    const fits = (distance) => {
      const unitsPerNdc = (distance * Math.tan((this.camera.fov * Math.PI) / 360)) / Math.sin(PITCH)
      for (let i = 0; i < 8; i++) {
        const box = bounds(distance)
        const offset = (box.min.y + box.max.y) / 2 - (top + bottom) / 2
        target.z -= offset * unitsPerNdc
      }
      const box = bounds(distance)
      return box.max.x <= 0.985 && box.max.y - box.min.y <= top - bottom
    }

    let near = 15
    let far = 150
    for (let i = 0; i < 22; i++) {
      const middle = (near + far) / 2
      if (fits(middle)) far = middle
      else near = middle
    }
    fits(far)
    this.#home.copy(this.camera.position)
  }

  shake(amount) {
    this.#shake = Math.max(this.#shake, amount)
  }

  /** Compila os shaders sem travar a página, antes do primeiro quadro. */
  async prepare() {
    await this.renderer.compileAsync(this.scene, this.camera)
  }

  /** Reduz a resolução aos poucos se o aparelho não mantiver a fluidez. */
  #adaptQuality(dt) {
    this.#slowTime = Math.max(0, this.#slowTime + (dt > 0.024 ? dt : -dt * 2))
    if (this.#slowTime < 1.5 || this.#maxPixelRatio <= 1) return
    this.#slowTime = 0
    this.#maxPixelRatio = Math.max(1, this.renderer.getPixelRatio() - 0.35)
    this.resize()
  }

  render(dt) {
    this.#adaptQuality(dt)
    this.#shake = Math.max(0, this.#shake - dt * 1.4)
    this.camera.position.copy(this.#home)
    if (this.#shake > 0) {
      this.camera.position.x += (Math.random() - 0.5) * this.#shake
      this.camera.position.y += (Math.random() - 0.5) * this.#shake
    }
    this.renderer.render(this.scene, this.camera)
  }
}
