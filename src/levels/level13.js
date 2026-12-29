/** Fase 13 */
export default {
  name: 'Quatro filas',
  tip: 'Mais filas, mais gente na frente para atender',
  cols: 6,
  rows: 6,
  docks: 4,
  buses: [
    { id: 'b1', color: 'blue', dir: 'left', length: 2, row: 1, col: 4 },
    { id: 'b2', color: 'green', dir: 'left', length: 2, row: 1, col: 2 },
    { id: 'b3', color: 'yellow', dir: 'up', length: 3, row: 1, col: 1 },
    { id: 'b4', color: 'purple', dir: 'right', length: 2, row: 0, col: 0 },
    { id: 'b5', color: 'red', dir: 'right', length: 3, row: 0, col: 3 },
    { id: 'b6', color: 'green', dir: 'right', length: 3, row: 4, col: 0 },
    { id: 'b7', color: 'blue', dir: 'down', length: 3, row: 2, col: 3 },
    { id: 'b8', color: 'purple', dir: 'right', length: 3, row: 5, col: 1 },
    { id: 'b9', color: 'yellow', dir: 'down', length: 2, row: 4, col: 5 },
    { id: 'b10', color: 'red', dir: 'down', length: 3, row: 2, col: 4 },
  ],
  queues: [
    [['blue', 2], ['yellow', 4], ['green', 3], ['blue', 4]],
    [['red', 4], ['green', 3], ['red', 4]],
    [['purple', 4], ['red', 2], ['green', 2], ['yellow', 3], ['red', 2]],
    [['purple', 2], ['blue', 4], ['purple', 4], ['green', 2], ['yellow', 3]],
  ],
}
