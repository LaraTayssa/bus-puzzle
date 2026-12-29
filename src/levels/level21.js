/** Fase 21 */
export default {
  name: 'Cruzamento',
  tip: 'Pátio em cruz: as saídas passam pelo centro',
  cols: 7,
  rows: 7,
  docks: 4,
  obstacles: [[0, 0], [0, 1], [1, 0], [1, 1], [0, 5], [0, 6], [1, 5], [1, 6], [5, 0], [5, 1], [6, 0], [6, 1], [5, 5], [5, 6], [6, 5], [6, 6]],
  buses: [
    { id: 'b1', color: 'red', dir: 'down', length: 2, row: 0, col: 3 },
    { id: 'b2', color: 'yellow', dir: 'right', length: 3, row: 4, col: 2 },
    { id: 'b3', color: 'green', dir: 'right', length: 2, row: 2, col: 3 },
    { id: 'b4', color: 'green', dir: 'left', length: 3, row: 3, col: 3 },
    { id: 'b5', color: 'purple', dir: 'left', length: 2, row: 3, col: 1 },
    { id: 'b6', color: 'blue', dir: 'right', length: 2, row: 2, col: 5 },
    { id: 'b7', color: 'purple', dir: 'left', length: 3, row: 2, col: 0 },
    { id: 'b8', color: 'red', dir: 'down', length: 2, row: 5, col: 3 },
    { id: 'b9', color: 'blue', dir: 'right', length: 2, row: 4, col: 5 },
    { id: 'b10', color: 'yellow', dir: 'up', length: 2, row: 0, col: 2 },
    { id: 'b11', color: 'orange', dir: 'left', length: 2, row: 4, col: 0 },
    { id: 'b12', color: 'orange', dir: 'up', length: 2, row: 0, col: 4 },
  ],
  queues: [
    [['orange', 4], ['blue', 2], ['green', 5], ['purple', 4], ['blue', 4]],
    [['red', 4], ['green', 3], ['blue', 2], ['green', 2], ['orange', 2], ['red', 2], ['purple', 2], ['yellow', 2]],
    [['purple', 4], ['orange', 2], ['yellow', 8], ['red', 2]],
  ],
}
