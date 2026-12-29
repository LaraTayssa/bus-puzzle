import * as THREE from 'three'
import { GAME, MOTION } from '../config/gameConfig.js'
import { CELL, createLayout } from '../config/layout.js'
import { Bus } from '../entities/Bus.js'
import { LEVELS } from '../levels/index.js'
import { InputController } from '../systems/InputController.js'
import { Particles } from '../systems/Particles.js'
import { PassengerQueues } from '../systems/PassengerQueues.js'
import { routeToCity, routeToDock } from '../systems/RoutePath.js'
import { SelectionFx } from '../systems/SelectionFx.js'
import { findYielding } from '../systems/Traffic.js'
import { createEnvironment } from '../world/Environment.js'
import { createGround } from '../world/groundTexture.js'
import { Board } from './Board.js'
import { ease, Tweener } from './Tweener.js'

/** Conecta as regras (Board) à cena 3D e avisa a interface por eventos. */
export class Game {
  constructor(stage, events, save) {
    this.stage = stage
    this.events = events
    this.save = save
    this.tweener = new Tweener()
    this.particles = new Particles(stage.scene)
    this.selection = new SelectionFx(stage.scene)
    this.buses = new Map()
    this.state = 'menu'
    this.input = new InputController(stage, {
      targets: () => this.#parkedBuses().map((bus) => bus.hitBox),
      onPreview: (id) => this.#select(id),
      onConfirm: (id) => this.#sendBus(id),
    })
    this.loadLevel(save.currentLevel(LEVELS.length))
  }

  get hasNextLevel() {
    return this.levelIndex + 1 < LEVELS.length
  }

  loadLevel(index) {
    const level = LEVELS[index]
    // Reiniciar a mesma fase reaproveita o cenário e fica instantâneo.
    const keepScenery = this.scenery && index === this.levelIndex
    this.#clearLevel(keepScenery)
    this.levelIndex = index
    this.board = new Board(level)
    this.layout = createLayout({
      cols: level.cols,
      rows: level.rows,
      docks: this.board.docks.length,
      queues: level.queues.length,
    })
    this.lives = GAME.lives
    this.launches = 0
    this.boardingClock = 0
    this.stuckFor = 0
    this.departures = []
    this.departing = null
    this.busy = new Set()

    if (!keepScenery) {
      this.scenery = new THREE.Group()
      this.scenery.add(createEnvironment(this.layout, level.obstacles), createGround(level, this.layout))
      this.stage.scene.add(this.scenery)
    }
    this.queues = new PassengerQueues(this.stage.scene, this.layout, this.board.queues)
    for (const data of this.board.buses.values()) {
      const bus = new Bus(data, this.layout.busCenter(data))
      this.buses.set(data.id, bus)
      this.stage.scene.add(bus.root)
    }
    this.#frameCamera()
    this.events.emit('level:loaded', {
      number: index + 1,
      name: level.name,
      tip: level.tip,
      lives: this.lives,
      coins: this.save.coins,
      total: this.buses.size,
    })
  }

  start() {
    this.state = 'playing'
    this.events.emit('game:started')
  }

  restart() {
    this.loadLevel(this.levelIndex)
    this.start()
  }

  /** Abre uma fase desbloqueada. */
  play(index) {
    if (!LEVELS[index] || !this.save.isUnlocked(index)) return false
    this.loadLevel(index)
    this.start()
    return true
  }

  nextLevel() {
    return this.play(this.levelIndex + 1)
  }

  /** Sai da partida e volta ao menu; a fase recomeça do zero na próxima vez. */
  leave() {
    this.state = 'menu'
    this.#select(null)
  }

  #clearLevel(keepScenery) {
    this.tweener.clear()
    this.particles.clear()
    this.selection.hide()
    this.selectedId = null
    this.buses.forEach((bus) => bus.dispose())
    this.buses.clear()
    this.queues?.dispose()
    if (keepScenery) return
    this.scenery?.traverse((node) => {
      node.geometry?.dispose()
      if (node.isInstancedMesh) node.dispose()
      if (node.material?.map) {
        node.material.map.dispose()
        node.material.dispose()
      }
    })
    this.scenery?.removeFromParent()
  }

  #frameCamera() {
    const { lotHalfWidth, lotBottom, terminalZ } = this.layout
    const x = lotHalfWidth + 0.3
    this.stage.frame([
      new THREE.Vector3(-x, 0, lotBottom + 0.4),
      new THREE.Vector3(x, 0, lotBottom + 0.4),
      new THREE.Vector3(-6, 3.1, terminalZ - 3.7),
      new THREE.Vector3(6, 3.1, terminalZ - 3.7),
    ])
  }

  #parkedBuses() {
    if (this.state !== 'playing') return []
    return [...this.buses.values()].filter(
      (bus) => this.board.buses.get(bus.id).state === 'parked' && !this.busy.has(bus.id),
    )
  }

  #select(id) {
    if (id === this.selectedId) return
    const previous = this.buses.get(this.selectedId)
    if (previous) previous.selected = false
    this.selectedId = id
    const bus = this.buses.get(id)
    if (!bus) return this.selection.hide()
    bus.selected = true
    this.selection.show(bus, this.board.inspectPath(id))
    this.events.emit('bus:selected', { id })
  }

  async #sendBus(id) {
    const bus = this.buses.get(id)
    this.#select(id)
    this.busy.add(id)
    const result = this.board.dispatch(id)

    if (result.status === 'no-dock') {
      this.events.emit('bus:no-dock')
      await this.#wiggle(bus)
      this.busy.delete(id)
      if (this.selectedId === id) this.#select(null)
      return
    }

    // Um instante de seleção visível antes de o ônibus arrancar.
    await this.tweener.wait(0.16)
    if (this.selectedId === id) this.#select(null)
    if (result.status === 'blocked') return this.#crash(bus, result)

    this.particles.smoke(
      bus.root.position.x - (bus.direction.dx * bus.length) / 2,
      bus.root.position.z - (bus.direction.dz * bus.length) / 2,
    )
    const { path, top } = routeToDock(bus, this.layout.dockXs[result.dock], this.layout)
    bus.drive(path, {
      top,
      order: ++this.launches,
      mergeAt: bus.length + result.gap * CELL + 0.15,
      onArrive: () => {
        this.board.arrive(id)
        bus.bounce = 1
        this.events.emit('bus:docked', { id })
      },
    })
    this.events.emit('bus:launched', { id })
  }

  #wiggle(bus) {
    return this.tweener.run(0.35, (t) => {
      // Se já arrancou, quem controla a direção é o trajeto.
      if (bus.driver) return
      bus.root.rotation.y = bus.homeHeading + Math.sin(t * Math.PI * 5) * 0.06 * (1 - t)
    })
  }

  /** Avança até bater no ônibus da frente, perde uma vida e volta para a vaga. */
  async #crash(bus, { gap, blockerId }) {
    const { dx, dz } = bus.direction
    const reach = gap * CELL + 0.26
    const move = (amount) => {
      bus.root.position.x = bus.home.x + dx * amount
      bus.root.position.z = bus.home.z + dz * amount
    }
    await this.tweener.run(0.12 + reach * 0.05, (t) => move(reach * t * t))

    const nose = reach + bus.length / 2
    this.particles.impact(bus.home.x + dx * nose, bus.home.z + dz * nose)
    this.stage.shake(0.4)
    bus.bounce = 1
    const blocker = this.buses.get(blockerId)
    if (blocker && !blocker.driver && !this.busy.has(blockerId)) {
      blocker.bounce = 1
      this.#wiggle(blocker)
    }
    if (this.state === 'playing') {
      this.lives--
      this.events.emit('lives:changed', { lives: this.lives })
      if (this.lives === 0) this.#lose('lives')
    }
    await this.tweener.run(0.3 + reach * 0.05, (t) => move(reach * (1 - t)), ease.outCubic)
    this.busy.delete(bus.id)
  }

  #boardPassengers(dt) {
    this.boardingClock -= dt
    // Os passageiros esperam na calçada enquanto um ônibus lotado sai.
    if (this.boardingClock > 0 || this.departures.length || this.departing) return
    const next = this.board.takeNextBoarding()
    if (!next) return
    this.boardingClock = MOTION.boardingInterval
    const bus = this.buses.get(next.busId)
    this.queues.board(next.queue, bus, () => {
      const full = bus.seatPassenger(this.tweener)
      this.events.emit('passenger:boarded', { color: next.color })
      if (full) this.departures.push(bus)
    })
  }

  #departFullBuses() {
    if (this.departing) {
      // A rua ficou livre: libera a plataforma e a travessia.
      const { bus, dockX } = this.departing
      if (bus.root.position.x - bus.length / 2 > dockX + 1.4) {
        this.board.release(bus.id)
        this.departing = null
        this.events.emit('bus:departed', {
          done: [...this.board.buses.values()].filter((b) => b.state === 'gone').length,
        })
        if (this.board.isWon) this.#win()
      }
      return
    }
    if (!this.departures.length || this.queues.inTransit) return
    const bus = this.departures.shift()
    const { x, z } = bus.root.position
    this.departing = { bus, dockX: x }
    this.particles.confetti(x, z, 26)
    this.particles.smoke(x, z + bus.length / 2)
    bus.drive(routeToCity(bus, this.layout), {
      order: ++this.launches,
      stopAtEnd: false,
      onArrive: () => {
        bus.dispose()
        this.buses.delete(bus.id)
      },
    })
  }

  #checkStuck(dt) {
    const idle = !this.queues.inTransit && !this.departures.length && !this.departing
    this.stuckFor = idle && this.board.isStuck ? this.stuckFor + dt : 0
    if (this.stuckFor > 0.7) this.#lose('docks')
  }

  async #win() {
    this.state = 'won'
    this.#select(null)
    const reward = GAME.coins.win + GAME.coins.perLife * this.lives
    const coins = this.save.completeLevel(this.levelIndex, { coins: reward, stars: this.lives })
    const result = {
      coins,
      stars: this.lives,
      hasNext: this.hasNextLevel,
      allCompleted: this.save.completedCount >= LEVELS.length,
    }
    for (let i = 0; i < 4; i++) {
      this.particles.confetti((i - 1.5) * 3, 1 + (i % 2) * 4, 60, 1.5)
      await this.tweener.wait(0.22)
    }
    this.events.emit('game:won', { ...result, totalCoins: this.save.coins })
  }

  async #lose(reason) {
    this.state = 'lost'
    this.#select(null)
    await this.tweener.wait(0.8)
    this.events.emit('game:lost', { reason })
  }

  update(dt) {
    this.tweener.update(dt)
    const buses = [...this.buses.values()]
    const yielding = findYielding(buses, dt)
    buses.forEach((bus) => bus.update(dt, yielding.has(bus)))
    this.queues.update(dt)
    if (this.state === 'playing') {
      this.#boardPassengers(dt)
      this.#departFullBuses()
      if (this.state === 'playing') this.#checkStuck(dt)
    }
    this.selection.update(dt)
    this.particles.update(dt)
  }
}
