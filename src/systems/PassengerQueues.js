import * as THREE from 'three'
import { MOTION } from '../config/gameConfig.js'
import { LOOKS, Passenger } from '../entities/Passenger.js'
import { createCounter, createForecast } from './laneSigns.js'

const PERSON_SCALE = 1.22

/** Agrupa pessoas seguidas da mesma cor. */
function groupsOf(colors) {
  const groups = []
  for (const color of colors) {
    const last = groups[groups.length - 1]
    if (last?.color === color) last.count++
    else groups.push({ color, count: 1 })
  }
  return groups
}

/** Filas de passageiros: posições, avanço, embarque e placas de contagem. */
export class PassengerQueues {
  constructor(scene, layout, queues) {
    this.layout = layout
    this.group = new THREE.Group()
    scene.add(this.group)
    this.walking = new Set()
    let look = 0
    this.lanes = queues.map((colors, lane) => {
      const people = colors.map((color) => {
        const passenger = new Passenger(color, look++ % LOOKS)
        this.group.add(passenger.mesh)
        return passenger
      })
      const sign = createCounter()
      sign.object.position.set(layout.queueXs[lane], 2.75, layout.terminalZ + 0.15)
      const forecast = createForecast(layout.panelWidth, layout.panelDepth, groupsOf(colors.slice(layout.queueVisible)).length)
      forecast.object.position.set(layout.queueXs[lane], layout.roofY, layout.panelZ)
      this.group.add(sign.object, forecast.object)
      return { people, sign, forecast }
    })
    this.lanes.forEach((_, lane) => this.#arrange(lane, true))
  }

  #arrange(lane, instant = false) {
    const { queueXs, queueFrontZ, queueSpacing, queueVisible } = this.layout
    const { people, sign, forecast } = this.lanes[lane]
    people.forEach((passenger, i) => {
      const slot = Math.min(i, queueVisible)
      const position = new THREE.Vector3(queueXs[lane], 0, queueFrontZ - slot * queueSpacing)
      // Quem ainda não cabe na fila espera dentro do terminal.
      passenger.targetSize = i < queueVisible ? PERSON_SCALE : 0
      passenger.mesh.visible = i <= queueVisible
      passenger.queueAt(position, MOTION.passengerQueueSpeed, instant)
    })
    sign.set(people.length)
    forecast.set(groupsOf(people.slice(queueVisible).map((passenger) => passenger.color)))
  }

  get inTransit() {
    return this.walking.size
  }

  /** O primeiro da fila caminha até a porta do ônibus. */
  board(lane, bus, onSeated) {
    const passenger = this.lanes[lane].people.shift()
    this.walking.add(passenger)
    this.#arrange(lane)
    passenger.targetSize = PERSON_SCALE
    const door = bus.doorPosition()
    const aisle = new THREE.Vector3(door.x + 0.36, 0, this.layout.dockFrontZ - 0.25)
    passenger.board([aisle, door], MOTION.passengerWalkSpeed, () => {
      this.walking.delete(passenger)
      passenger.dispose()
      onSeated()
    })
  }

  update(dt) {
    for (const { people } of this.lanes) {
      for (let i = 0; i < people.length && i <= this.layout.queueVisible; i++) people[i].update(dt)
    }
    this.walking.forEach((passenger) => passenger.update(dt))
  }

  dispose() {
    this.lanes.forEach(({ sign, forecast }) => {
      sign.dispose()
      forecast.dispose()
    })
    this.group.removeFromParent()
  }
}
