/** Fase 25 */
export default {
  name: 'Ferradura',
  tip: 'O jardim divide o pátio em dois braços',
  cols: 7,
  rows: 7,
  docks: 4,
  obstacles: [[0, 2], [0, 3], [0, 4], [1, 2], [1, 3], [1, 4], [2, 2], [2, 3], [2, 4], [3, 2], [3, 3], [3, 4]],
  buses: [
    { id: 'b1', color: 'purple', dir: 'down', length: 2, row: 0, col: 5 },
    { id: 'b2', color: 'green', dir: 'left', length: 2, row: 4, col: 4 },
    { id: 'b3', color: 'red', dir: 'right', length: 2, row: 5, col: 5 },
    { id: 'b4', color: 'green', dir: 'left', length: 2, row: 6, col: 5 },
    { id: 'b5', color: 'orange', dir: 'up', length: 2, row: 4, col: 0 },
    { id: 'b6', color: 'yellow', dir: 'up', length: 3, row: 0, col: 0 },
    { id: 'b7', color: 'yellow', dir: 'up', length: 3, row: 1, col: 6 },
    { id: 'b8', color: 'purple', dir: 'up', length: 3, row: 3, col: 1 },
    { id: 'b9', color: 'blue', dir: 'down', length: 3, row: 4, col: 2 },
    { id: 'b10', color: 'orange', dir: 'down', length: 3, row: 4, col: 3 },
    { id: 'b11', color: 'blue', dir: 'up', length: 3, row: 0, col: 1 },
    { id: 'b12', color: 'red', dir: 'down', length: 2, row: 5, col: 4 },
    { id: 'b13', color: 'red', dir: 'left', length: 2, row: 6, col: 0 },
  ],
  queues: [
    [['orange', 3], ['blue', 2], ['red', 2], ['orange', 3], ['yellow', 4], ['purple', 2], ['green', 2], ['red', 2], ['blue', 2]],
    [['purple', 3], ['red', 4], ['yellow', 4], ['orange', 4], ['green', 4], ['blue', 2]],
    [['purple', 3], ['red', 4], ['yellow', 4], ['blue', 4], ['green', 2], ['purple', 2], ['blue', 2]],
  ],
}
