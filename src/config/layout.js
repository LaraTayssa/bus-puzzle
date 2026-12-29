/**
 * Medidas do cenário em unidades do mundo.
 * Eixos: +X = direita, +Z = em direção ao jogador. A grade começa em z = 0.
 */
export const CELL = 1.6
export const BUS_WIDTH = 1.24
export const BUS_GAP = 0.3

export const DIRECTIONS = {
  up: { dx: 0, dz: -1, row: -1, col: 0 },
  down: { dx: 0, dz: 1, row: 1, col: 0 },
  left: { dx: -1, dz: 0, row: 0, col: -1 },
  right: { dx: 1, dz: 0, row: 0, col: 1 },
}

export const busLength = (cells) => cells * CELL - BUS_GAP

const RING = 2.1
/** Distância entre a borda das vagas e o centro da via externa. */
const LANE = 1.3
const DOCK_SPACING = 2.25
const DOCK_FRONT_Z = -7.1
const EXIT_ROAD_Z = -8.1
const QUEUE_FRONT_Z = -9.85

export function createLayout({ cols, rows, docks, queues }) {
  const halfWidth = (cols * CELL) / 2
  const depth = rows * CELL
  const centered = (count, spacing) =>
    Array.from({ length: count }, (_, i) => (i - (count - 1) / 2) * spacing)

  return {
    halfWidth,
    depth,
    ringWidth: RING,
    // Pátios estreitos ainda precisam acomodar todas as plataformas.
    lotHalfWidth: Math.max(halfWidth + RING, (docks * DOCK_SPACING) / 2 + 0.9),
    lotBottom: depth + RING,
    ringLeft: -(halfWidth + LANE),
    ringRight: halfWidth + LANE,
    ringTop: -1.05,
    ringBottom: depth + LANE,
    dockXs: centered(docks, DOCK_SPACING),
    dockSpacing: DOCK_SPACING,
    dockFrontZ: DOCK_FRONT_Z,
    exitRoadZ: EXIT_ROAD_Z,
    exitRoadWidth: 2.2,
    queueXs: centered(queues, 3.1),
    queueFrontZ: QUEUE_FRONT_Z,
    queueSpacing: 0.9,
    queueVisible: 5,
    terminalZ: -14.4,
    // Painéis de próximos passageiros, no telhado do terminal.
    roofY: 3.17,
    panelZ: -15.85,
    panelDepth: 2.15,
    panelWidth: queues === 1 ? 8 : 2.95,

    /** Centro de um ônibus estacionado, a partir da sua célula superior esquerda. */
    busCenter({ row, col, length, dir }) {
      const horizontal = DIRECTIONS[dir].dx !== 0
      const w = horizontal ? length : 1
      const h = horizontal ? 1 : length
      return { x: (col + w / 2) * CELL - halfWidth, z: (row + h / 2) * CELL }
    },
  }
}
