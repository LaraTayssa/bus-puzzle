/** Fase 17 */
export default {
  name: 'Vaivém',
  tip: 'Cada fileira aponta para um lado',
  cols: 6,
  rows: 7,
  docks: 4,
  buses: [
    { id: 'b1', color: 'yellow', dir: 'right', length: 2, row: 2, col: 4 },
    { id: 'b2', color: 'red', dir: 'left', length: 3, row: 3, col: 1 },
    { id: 'b3', color: 'purple', dir: 'up', length: 3, row: 1, col: 0 },
    { id: 'b4', color: 'red', dir: 'right', length: 3, row: 0, col: 0 },
    { id: 'b5', color: 'green', dir: 'right', length: 3, row: 0, col: 3 },
    { id: 'b6', color: 'blue', dir: 'left', length: 2, row: 5, col: 4 },
    { id: 'b7', color: 'purple', dir: 'right', length: 2, row: 6, col: 4 },
    { id: 'b8', color: 'yellow', dir: 'left', length: 2, row: 5, col: 2 },
    { id: 'b9', color: 'green', dir: 'right', length: 3, row: 4, col: 1 },
    { id: 'b10', color: 'blue', dir: 'right', length: 2, row: 4, col: 4 },
    { id: 'b11', color: 'blue', dir: 'left', length: 2, row: 5, col: 0 },
    { id: 'b12', color: 'red', dir: 'left', length: 2, row: 6, col: 2 },
  ],
  queues: [
    [['green', 3], ['red', 10], ['purple', 2], ['red', 3]],
    [['blue', 10], ['green', 2], ['yellow', 4], ['purple', 3]],
    [['green', 3], ['blue', 2], ['yellow', 4], ['green', 4], ['red', 3], ['purple', 5]],
  ],
}
