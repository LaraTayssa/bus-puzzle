import { DIRECTIONS } from '../config/layout.js'
import { GAME } from '../config/gameConfig.js'

/** Ocupante de uma célula com canteiro: nunca sai do lugar. */
export const OBSTACLE = '#'

/**
 * Regras puras do quebra-cabeça: sem Three.js, sem DOM e sem tempo.
 * É usada tanto pelo jogo quanto pelo verificador de fases (npm run verify:levels).
 *
 * Estados do ônibus: parked -> driving -> docked -> gone
 */
export class Board {
  /** Embarques já decididos e ainda não realizados. */
  #plan = []
  /** Ônibus que já saíram e ainda têm lugares sem reserva. */
  #line = []
  /** Quantas pessoas de cada fila já têm lugar reservado. */
  #planned = []

  constructor(level, dockCount = level.docks ?? GAME.docks) {
    this.cols = level.cols
    this.rows = level.rows
    this.obstacles = level.obstacles ?? []
    this.buses = new Map(
      level.buses.map((bus) => [
        bus.id,
        {
          ...bus,
          capacity: GAME.capacityByLength[bus.length],
          boarded: 0,
          state: 'parked',
          reserved: 0,
        },
      ]),
    )
    this.queues = level.queues.map((runs) =>
      runs.flatMap(([color, count]) => Array(count).fill(color)),
    )
    this.docks = Array(dockCount).fill(null)
    this.#planned = this.queues.map(() => 0)
    // Mapa de ocupação: célula -> id do ônibus ou OBSTACLE.
    this.grid = new Map(this.obstacles.map(([row, col]) => [this.#cell(row, col), OBSTACLE]))
    for (const bus of this.buses.values()) this.#occupy(bus, bus.id)
  }

  #cell(row, col) {
    return row * this.cols + col
  }

  #occupy(bus, value) {
    for (const { row, col } of Board.cellsOf(bus)) {
      if (value === null) this.grid.delete(this.#cell(row, col))
      else this.grid.set(this.#cell(row, col), value)
    }
  }

  static cellsOf(bus) {
    const horizontal = DIRECTIONS[bus.dir].col !== 0
    return Array.from({ length: bus.length }, (_, i) => ({
      row: bus.row + (horizontal ? 0 : i),
      col: bus.col + (horizontal ? i : 0),
    }))
  }

  occupantAt(row, col) {
    return this.grid.get(this.#cell(row, col)) ?? null
  }

  /** Examina a pista à frente do ônibus até a borda do estacionamento. */
  inspectPath(id) {
    const bus = this.buses.get(id)
    const step = DIRECTIONS[bus.dir]
    const cells = Board.cellsOf(bus)
    const front = step.row + step.col > 0 ? cells[cells.length - 1] : cells[0]
    let row = front.row + step.row
    let col = front.col + step.col
    let gap = 0
    while (row >= 0 && row < this.rows && col >= 0 && col < this.cols) {
      const blockerId = this.occupantAt(row, col)
      if (blockerId !== null) return { free: false, blockerId, gap }
      gap++
      row += step.row
      col += step.col
    }
    return { free: true, blockerId: null, gap }
  }

  /** Tenta tirar o ônibus da vaga e reservar uma plataforma de embarque. */
  dispatch(id) {
    const bus = this.buses.get(id)
    if (!bus || bus.state !== 'parked') return { status: 'ignored' }
    const path = this.inspectPath(id)
    if (!path.free) return { status: 'blocked', ...path }
    const dock = this.docks.indexOf(null)
    if (dock === -1) return { status: 'no-dock' }
    this.docks[dock] = id
    this.#occupy(bus, null)
    bus.state = 'driving'
    this.#planBoarding(id)
    return { status: 'ok', dock, gap: path.gap }
  }

  arrive(id) {
    this.buses.get(id).state = 'docked'
  }

  /**
   * Decide, já na saída da vaga, quem embarca em qual ônibus: atende as filas em ordem e enche
   * primeiro o ônibus que saiu primeiro. O resultado depende só da ordem das saídas, nunca da
   * velocidade dos toques ou das animações.
   */
  #planBoarding(id) {
    this.#line.push(this.buses.get(id))
    for (let queue = 0; queue < this.queues.length; queue++) {
      const color = this.queues[queue][this.#planned[queue]]
      const bus = color && this.#line.find((candidate) => candidate.color === color)
      if (!bus) continue
      this.#planned[queue]++
      this.#plan.push({ queue, color, busId: bus.id })
      bus.reserved++
      if (bus.reserved === bus.capacity) this.#line.splice(this.#line.indexOf(bus), 1)
      queue = -1 // recomeça pela primeira fila
    }
  }

  /** Retira o próximo passageiro cujo ônibus já está na plataforma, ou null. */
  takeNextBoarding() {
    const waiting = new Set()
    for (let i = 0; i < this.#plan.length; i++) {
      const next = this.#plan[i]
      if (waiting.has(next.queue)) continue
      const bus = this.buses.get(next.busId)
      if (bus.state !== 'docked') {
        waiting.add(next.queue)
        continue
      }
      this.#plan.splice(i, 1)
      this.queues[next.queue].shift()
      this.#planned[next.queue]--
      bus.boarded++
      return next
    }
    return null
  }

  /** O ônibus lotado liberou a plataforma. */
  release(id) {
    this.buses.get(id).state = 'gone'
    this.docks[this.docks.indexOf(id)] = null
  }

  get isWon() {
    return [...this.buses.values()].every((bus) => bus.state === 'gone')
  }

  /** Todas as plataformas ocupadas e nenhum passageiro da frente consegue embarcar. */
  get isStuck() {
    return (
      this.#plan.length === 0 &&
      this.docks.every((id) => {
        const bus = this.buses.get(id)
        return bus?.state === 'docked' && bus.boarded < bus.capacity
      })
    )
  }
}
