import * as THREE from 'three'
import { BUS_WIDTH, busLength, DIRECTIONS } from '../config/layout.js'
import { MOTION } from '../config/gameConfig.js'
import { BUS_COLORS } from '../config/palette.js'
import { busMaterials, getBusModel, WHEEL_RADIUS, wheelPositions } from './busModel.js'

const seatGeometry = new THREE.CylinderGeometry(0.155, 0.17, 0.09, 20)
const seatMaterial = new THREE.MeshStandardMaterial({ roughness: 0.45 })
const hitMaterial = new THREE.MeshBasicMaterial()
const matrix = new THREE.Matrix4()
const paintColor = new THREE.Color()

/** Representação 3D de um ônibus: modelo, assentos, direção e movimento. */
export class Bus {
  constructor(data, center) {
    this.id = data.id
    this.colorName = data.color
    this.capacity = data.capacity
    this.length = busLength(data.length)
    this.cells = data.length
    this.direction = DIRECTIONS[data.dir]
    this.seated = 0
    this.driver = null

    this.root = new THREE.Group()
    this.root.position.set(center.x, 0, center.z)
    this.root.rotation.y = Math.atan2(this.direction.dx, this.direction.dz)
    this.home = this.root.position.clone()
    this.homeHeading = this.root.rotation.y

    this.#buildBody(data)
    this.#buildSeats()

    // Área de toque um pouco maior que o veículo.
    this.hitBox = new THREE.Mesh(
      new THREE.BoxGeometry(BUS_WIDTH + 0.24, 1.6, this.length + 0.2),
      hitMaterial,
    )
    this.hitBox.position.y = 0.8
    this.hitBox.visible = false
    this.hitBox.userData.busId = this.id
    this.root.add(this.hitBox)

    this.selected = false
    this.bounce = 0
    this.lift = 0
    this.pitch = 0
    this.speed = 0
  }

  #buildBody(data) {
    const model = getBusModel(data.color, data.length)
    this.body = new THREE.Group()
    const paint = new THREE.Mesh(model.paint, busMaterials.paint)
    const glass = new THREE.Mesh(model.glass, busMaterials.glass)
    paint.castShadow = paint.receiveShadow = true
    this.body.add(paint, glass)
    this.root.add(this.body)

    this.axles = wheelPositions(this.length).map((z) => {
      const axle = new THREE.Mesh(model.wheels, busMaterials.wheel)
      axle.position.set(0, WHEEL_RADIUS, z)
      this.root.add(axle)
      return axle
    })
  }

  /** Um marcador por lugar no teto: escuro = vazio, branco = ocupado. */
  #buildSeats() {
    this.seats = new THREE.InstancedMesh(seatGeometry, seatMaterial, this.capacity)
    for (let i = 0; i < this.capacity; i++) this.#paintSeat(i, 1, false)
    this.body.add(this.seats)
  }

  #paintSeat(index, scale, taken) {
    const row = Math.floor(index / 2)
    matrix.makeScale(scale, scale, scale)
    matrix.setPosition(index % 2 ? 0.24 : -0.24, 1.6, this.length / 2 - 1.42 - row * 0.45)
    this.seats.setMatrixAt(index, matrix)
    this.seats.setColorAt(
      index,
      paintColor.set(taken ? '#ffffff' : BUS_COLORS[this.colorName].dark),
    )
    this.seats.instanceMatrix.needsUpdate = true
    this.seats.instanceColor.needsUpdate = true
  }

  /** Ocupa mais um lugar. Retorna true quando o ônibus fica lotado. */
  seatPassenger(tweener) {
    const index = this.seated++
    this.bounce = 1
    tweener.run(0.25, (t) => this.#paintSeat(index, 1 + Math.sin(t * Math.PI) * 0.7, true))
    return this.seated === this.capacity
  }

  get isFull() {
    return this.seated === this.capacity
  }

  /** Ponto onde os passageiros entram, em coordenadas do mundo. */
  doorPosition(out = new THREE.Vector3()) {
    return this.root.localToWorld(out.set(-BUS_WIDTH / 2, 0.1, this.length / 2 - 0.52))
  }

  /** Começa a percorrer um caminho; a traseira do ônibus está em distance = 0. */
  drive(path, { order = 0, stopAtEnd = true, mergeAt = 0, top = null, onArrive }) {
    this.driver = { path, distance: this.length, order, stopAtEnd, mergeAt, top, onArrive, waiting: 0 }
    this.speed = 0
  }

  #advance(dt, mustYield) {
    const { driver } = this
    const remaining = driver.path.length - driver.distance
    const brake = MOTION.busBraking
    const previous = this.speed
    let limit = MOTION.busMaxSpeed
    if (driver.stopAtEnd) limit = Math.min(limit, Math.sqrt(2 * brake * remaining) + 0.35)
    if (mustYield) this.speed = Math.max(0, this.speed - brake * 2.6 * dt)
    else this.speed = Math.min(limit, this.speed + MOTION.busAcceleration * dt)

    const step = Math.min(this.speed * dt, remaining)
    driver.distance += step
    this.#placeOnPath()
    this.axles.forEach((axle) => (axle.rotation.x += step / WHEEL_RADIUS))
    const acceleration = dt > 0 ? (this.speed - previous) / dt : 0
    this.pitch += (THREE.MathUtils.clamp(-acceleration * 0.0022, -0.05, 0.05) - this.pitch) * 0.18

    if (driver.path.length - driver.distance < 0.01) {
      this.driver = null
      this.speed = 0
      driver.onArrive?.()
    }
  }

  /** Os dois eixos seguem a curva, como em um veículo real. */
  #placeOnPath() {
    const { path, distance } = this.driver
    const center = distance - this.length / 2
    const [frontAxle, rearAxle] = wheelPositions(this.length)
    const front = path.pointAt(center + frontAxle)
    const rear = path.pointAt(center + rearAxle)
    const heading = Math.atan2(front.x - rear.x, front.z - rear.z)
    this.root.position.set(
      rear.x - Math.sin(heading) * rearAxle,
      0,
      rear.z - Math.cos(heading) * rearAxle,
    )
    this.root.rotation.y = heading
  }

  update(dt, mustYield = false) {
    if (this.driver) this.#advance(dt, mustYield)
    else this.pitch *= Math.max(0, 1 - dt * 8)

    this.bounce = Math.max(0, this.bounce - dt * 4.5)
    this.lift += ((this.selected ? 1 : 0) - this.lift) * Math.min(1, dt * 16)
    const squash = Math.sin(this.bounce * Math.PI) * 0.06
    this.body.scale.set(1 + squash + this.lift * 0.05, 1 - squash + this.lift * 0.05, 1 + this.lift * 0.03)
    this.body.position.y = this.lift * 0.1
    this.body.rotation.x = this.pitch
  }

  dispose() {
    this.root.removeFromParent()
    this.hitBox.geometry.dispose()
    this.seats.dispose()
  }
}
