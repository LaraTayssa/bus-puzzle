/** Fase 16 */
export default {
  name: 'Duas ilhas',
  tip: 'As ilhas cortam as pistas: observe as rotas que sobram',
  cols: 6,
  rows: 7,
  docks: 4,
  obstacles: [[2, 1], [2, 2], [4, 3], [4, 4]],
  buses: [
    { id: 'b1', color: 'yellow', dir: 'right', length: 2, row: 5, col: 3 },
    { id: 'b2', color: 'purple', dir: 'down', length: 2, row: 5, col: 5 },
    { id: 'b3', color: 'blue', dir: 'up', length: 3, row: 2, col: 0 },
    { id: 'b4', color: 'blue', dir: 'right', length: 2, row: 0, col: 0 },
    { id: 'b5', color: 'green', dir: 'up', length: 2, row: 0, col: 5 },
    { id: 'b6', color: 'purple', dir: 'right', length: 3, row: 3, col: 1 },
    { id: 'b7', color: 'red', dir: 'up', length: 3, row: 0, col: 4 },
    { id: 'b8', color: 'red', dir: 'up', length: 3, row: 0, col: 3 },
    { id: 'b9', color: 'green', dir: 'left', length: 3, row: 1, col: 0 },
    { id: 'b10', color: 'yellow', dir: 'left', length: 3, row: 5, col: 0 },
    { id: 'b11', color: 'red', dir: 'right', length: 2, row: 3, col: 4 },
  ],
  queues: [
    [['red', 3], ['yellow', 4], ['green', 4], ['blue', 8]],
    [['yellow', 3], ['purple', 4], ['red', 3], ['green', 2], ['red', 3], ['purple', 3]],
    [['yellow', 3], ['red', 3], ['green', 4], ['red', 2], ['purple', 3], ['red', 2], ['blue', 2]],
  ],
}
