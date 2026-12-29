/**
 * Fase 10 (a fase original do jogo).
 * buses: row/col = célula superior esquerda; length = 2 (4 lugares) ou 3 (6 lugares).
 * queues: cada fila é uma lista de [cor, quantidade], começando por quem está na frente.
 * A soma de passageiros por cor deve ser igual à soma de lugares (npm run verify:levels).
 */
export default {
  name: 'Hora do rush',
  tip: 'Pátio cheio: olhe as filas antes de liberar cada ônibus',
  cols: 6,
  rows: 7,
  docks: 4,
  buses: [
    { id: 'b1', color: 'red', dir: 'right', length: 3, row: 2, col: 1 },
    { id: 'b2', color: 'blue', dir: 'right', length: 2, row: 5, col: 1 },
    { id: 'b3', color: 'yellow', dir: 'down', length: 3, row: 1, col: 4 },
    { id: 'b4', color: 'green', dir: 'left', length: 2, row: 4, col: 1 },
    { id: 'b5', color: 'purple', dir: 'up', length: 3, row: 0, col: 5 },
    { id: 'b6', color: 'red', dir: 'down', length: 3, row: 4, col: 0 },
    { id: 'b7', color: 'blue', dir: 'right', length: 3, row: 6, col: 2 },
    { id: 'b8', color: 'yellow', dir: 'left', length: 3, row: 3, col: 1 },
    { id: 'b9', color: 'green', dir: 'right', length: 3, row: 5, col: 3 },
    { id: 'b10', color: 'purple', dir: 'left', length: 2, row: 1, col: 2 },
    { id: 'b11', color: 'red', dir: 'up', length: 3, row: 1, col: 0 },
    { id: 'b12', color: 'blue', dir: 'up', length: 2, row: 3, col: 5 },
  ],
  queues: [
    [['red', 4], ['green', 3], ['red', 3], ['purple', 3], ['blue', 2], ['red', 2], ['yellow', 6]],
    [['red', 2], ['blue', 6], ['purple', 4], ['green', 2], ['blue', 2], ['red', 1], ['yellow', 3]],
    [['green', 3], ['blue', 4], ['purple', 2], ['red', 3], ['green', 2], ['purple', 1], ['red', 3], ['yellow', 3]],
  ],
}
