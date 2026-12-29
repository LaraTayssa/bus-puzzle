import { Board } from './Board.js'

/** Resolve embarques e partidas até nada mais poder acontecer. */
function settle(board) {
  let next
  while ((next = board.takeNextBoarding())) {
    const bus = board.buses.get(next.busId)
    if (bus.boarded === bus.capacity) board.release(bus.id)
  }
}

function play(board, id) {
  if (board.dispatch(id).status !== 'ok') return false
  board.arrive(id)
  settle(board)
  return true
}

/** Refaz uma sequência de saídas. Retorna null se algum movimento for inválido. */
export function replay(level, order) {
  const board = new Board(level)
  return order.every((id) => play(board, id)) ? board : null
}

const movesOf = (board) =>
  board.docks.includes(null)
    ? [...board.buses.values()]
        .filter((bus) => bus.state === 'parked' && board.inspectPath(bus.id).free)
        .map((bus) => bus.id)
    : []

/** Busca em profundidade com memória. Retorna uma ordem vencedora ou null. */
export function solve(level) {
  const seen = new Set()
  const visit = (order) => {
    const board = replay(level, order)
    if (board.isWon) return order
    const key = [...board.buses.values()].map((b) => b.state[0] + b.boarded).join()
    if (seen.has(key)) return null
    seen.add(key)
    for (const id of movesOf(board)) {
      const found = visit([...order, id])
      if (found) return found
    }
    return null
  }
  return visit([])
}

/** Escolhe qualquer ônibus livre. */
const anyMove = (moves, board, random) => moves[Math.floor(random() * moves.length)]

/** Escolhe um ônibus da cor de alguém que já está na frente de uma fila, sem pensar adiante. */
const obviousMove = (moves, board, random) => {
  const fronts = new Set(board.queues.map((queue) => queue[0]))
  const matching = moves.filter((id) => fronts.has(board.buses.get(id).color))
  return anyMove(matching.length ? matching : moves, board, random)
}

function winRate(level, choose, runs, random) {
  let wins = 0
  for (let i = 0; i < runs; i++) {
    const board = new Board(level)
    for (let moves = movesOf(board); moves.length; moves = movesOf(board)) {
      play(board, choose(moves, board, random))
    }
    if (board.isWon) wins++
  }
  return wins / runs
}

/** Taxa de vitória jogando ao acaso (sem bater): quanto menor, mais difícil. */
export const randomWinRate = (level, runs = 400, random = Math.random) =>
  winRate(level, anyMove, runs, random)

/** Taxa de vitória de quem só olha a frente das filas: mede quanto planejamento a fase exige. */
export const obviousWinRate = (level, runs = 400, random = Math.random) =>
  winRate(level, obviousMove, runs, random)
