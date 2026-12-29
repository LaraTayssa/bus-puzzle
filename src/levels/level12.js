/** Fase 12 */
export default {
  name: 'Avenida estreita',
  tip: 'Aqui só se sai por cima ou por baixo',
  cols: 6,
  rows: 6,
  docks: 4,
  obstacles: [[1, 0], [2, 0], [3, 0], [4, 0], [1, 5], [2, 5], [3, 5], [4, 5]],
  buses: [
    { id: 'b1', color: 'green', dir: 'up', length: 2, row: 3, col: 1 },
    { id: 'b2', color: 'yellow', dir: 'up', length: 2, row: 1, col: 1 },
    { id: 'b3', color: 'blue', dir: 'left', length: 2, row: 0, col: 0 },
    { id: 'b4', color: 'purple', dir: 'down', length: 2, row: 0, col: 3 },
    { id: 'b5', color: 'blue', dir: 'down', length: 2, row: 2, col: 3 },
    { id: 'b6', color: 'green', dir: 'down', length: 2, row: 4, col: 3 },
    { id: 'b7', color: 'red', dir: 'down', length: 3, row: 2, col: 4 },
    { id: 'b8', color: 'yellow', dir: 'up', length: 3, row: 2, col: 2 },
    { id: 'b9', color: 'red', dir: 'up', length: 2, row: 0, col: 2 },
  ],
  queues: [
    [['blue', 4], ['purple', 2], ['yellow', 4], ['green', 2]],
    [['red', 4], ['purple', 2], ['red', 2], ['yellow', 6]],
    [['blue', 4], ['green', 6], ['red', 4]],
  ],
}
