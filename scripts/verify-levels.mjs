/**
 * Confere se cada fase é consistente, única, tem solução e está na dificuldade certa.
 * Uso: npm run verify:levels
 */
import { DIRECTIONS } from '../src/config/layout.js'
import { Board, OBSTACLE } from '../src/core/Board.js'
import { obviousWinRate, randomWinRate, replay, solve } from '../src/core/solver.js'
import { GAME } from '../src/config/gameConfig.js'
import { BUS_COLORS } from '../src/config/palette.js'
import { DIFFICULTIES, LEVELS } from '../src/levels/index.js'

const RUNS = 300

/** Sorteio com semente fixa: o relatório é igual em toda execução. */
function seeded(seed) {
  let state = seed
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 2 ** 32
  }
}

function findProblems(level) {
  const problems = []
  const taken = new Map((level.obstacles ?? []).map(([row, col]) => [`${row},${col}`, 'canteiro']))
  const balance = {}
  for (const bus of level.buses) {
    if (!BUS_COLORS[bus.color]) problems.push(`${bus.id}: cor desconhecida "${bus.color}"`)
    balance[bus.color] = (balance[bus.color] ?? 0) + GAME.capacityByLength[bus.length]
    for (const { row, col } of Board.cellsOf(bus)) {
      const key = `${row},${col}`
      if (row < 0 || col < 0 || row >= level.rows || col >= level.cols)
        problems.push(`${bus.id}: fora do estacionamento`)
      if (taken.has(key)) problems.push(`${bus.id} e ${taken.get(key)} se sobrepõem em ${key}`)
      taken.set(key, bus.id)
    }
  }
  for (const [color, count] of level.queues.flat()) balance[color] = (balance[color] ?? 0) - count
  for (const [color, diff] of Object.entries(balance))
    if (diff !== 0) problems.push(`${color}: lugares menos passageiros = ${diff}`)

  // Um ônibus virado para um canteiro nunca conseguiria sair.
  const onlyObstacles = new Board({ ...level, buses: [] })
  for (const bus of level.buses) {
    const { row, col } = DIRECTIONS[bus.dir]
    let [r, c] = [bus.row, bus.col]
    while (r >= 0 && c >= 0 && r < level.rows && c < level.cols) {
      if (onlyObstacles.occupantAt(r, c) === OBSTACLE) {
        problems.push(`${bus.id}: saída fechada por um canteiro`)
        break
      }
      r += row
      c += col
    }
  }
  return problems
}

/** Assinaturas do pátio em todos os giros e espelhos, ignorando cores: detecta cópias disfarçadas. */
function layoutSignatures(level) {
  const cells = []
  for (const bus of level.buses) {
    const { row, col } = DIRECTIONS[bus.dir]
    for (const cell of Board.cellsOf(bus)) cells.push([cell.row, cell.col, row, col])
  }
  for (const [row, col] of level.obstacles ?? []) cells.push([row, col, 0, 0])
  const turn = (list) => list.map(([r, c, dr, dc]) => [c, -r, dc, -dr])
  const flip = (list) => list.map(([r, c, dr, dc]) => [r, -c, dr, -dc])
  const signature = (list) => {
    const top = Math.min(...list.map(([r]) => r))
    const left = Math.min(...list.map(([, c]) => c))
    return list.map(([r, c, dr, dc]) => [r - top, c - left, dr, dc].join()).sort().join('|')
  }
  const all = []
  for (let list of [cells, flip(cells)]) {
    for (let i = 0; i < 4; i++) {
      all.push(signature(list))
      list = turn(list)
    }
  }
  return all
}

let failed = 0
const seenLayouts = new Map()
const names = new Set()

LEVELS.forEach((level, index) => {
  const number = index + 1
  const group = DIFFICULTIES.find(({ from, to }) => number >= from && number <= to)
  const problems = findProblems(level)
  if (!group) problems.push('fase sem grupo de dificuldade')
  if (names.has(level.name)) problems.push(`nome repetido: ${level.name}`)
  names.add(level.name)

  const signatures = layoutSignatures(level)
  const copy = signatures.map((s) => seenLayouts.get(s)).find(Boolean)
  if (copy) problems.push(`pátio igual ao da fase ${copy}`)
  seenLayouts.set(signatures[0], number)

  let line = ''
  if (!problems.length) {
    const solution = solve(level)
    if (!solution || !replay(level, solution)?.isWon) problems.push('fase sem solução')
    else {
      const random = randomWinRate(level, RUNS, seeded(number))
      const obvious = obviousWinRate(level, RUNS, seeded(number))
      const [min, max] = group.obviousWin
      if (obvious < min || obvious > max)
        problems.push(`dificuldade fora do grupo "${group.name}": ${obvious}`)
      const percent = (value) => `${(value * 100).toFixed(1)}%`.padStart(6)
      line =
        `${level.name.padEnd(22)} ${group.name.padEnd(16)} ${level.cols}x${level.rows}  ` +
        `${String(level.buses.length).padStart(2)} ônibus  ${level.docks} plataformas  ` +
        `${level.queues.length} filas  acaso ${percent(random)}  óbvio ${percent(obvious)}\n` +
        `      ${solution.join(' ')}`
    }
  }
  if (problems.length) {
    failed++
    console.error(`✗ Fase ${number}\n  ${problems.join('\n  ')}`)
  } else console.log(`✓ ${String(number).padStart(2)}  ${line}`)
})

console.log(`\n${LEVELS.length - failed} de ${LEVELS.length} fases aprovadas`)
process.exit(failed ? 1 : 0)
