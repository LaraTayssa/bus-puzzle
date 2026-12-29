/** Fase 9 */
export default {
  name: 'Canto verde',
  tip: 'O jardim fecha um canto: use as outras saídas',
  cols: 6,
  rows: 5,
  docks: 4,
  obstacles: [[0, 0], [0, 1], [1, 0], [1, 1]],
  buses: [
    { id: 'b1', color: 'blue', dir: 'right', length: 2, row: 2, col: 1 },
    { id: 'b2', color: 'green', dir: 'down', length: 3, row: 2, col: 4 },
    { id: 'b3', color: 'green', dir: 'down', length: 2, row: 2, col: 3 },
    { id: 'b4', color: 'blue', dir: 'up', length: 3, row: 2, col: 5 },
    { id: 'b5', color: 'red', dir: 'right', length: 2, row: 0, col: 4 },
    { id: 'b6', color: 'yellow', dir: 'right', length: 2, row: 1, col: 3 },
    { id: 'b7', color: 'red', dir: 'left', length: 3, row: 4, col: 1 },
    { id: 'b8', color: 'yellow', dir: 'down', length: 3, row: 2, col: 0 },
  ],
  queues: [
    [['red', 4], ['green', 6], ['yellow', 2], ['blue', 2]],
    [['blue', 3], ['red', 3], ['yellow', 4], ['blue', 2]],
    [['blue', 3], ['green', 2], ['red', 3], ['green', 2], ['yellow', 4]],
  ],
}
