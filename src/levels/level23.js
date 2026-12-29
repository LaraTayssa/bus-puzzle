/** Fase 23 */
export default {
  name: 'Nó cego',
  tip: 'Todos apontam para o centro: desfaça o nó de fora para dentro',
  cols: 7,
  rows: 7,
  docks: 4,
  buses: [
    { id: 'b1', color: 'purple', dir: 'left', length: 2, row: 0, col: 3 },
    { id: 'b2', color: 'green', dir: 'up', length: 2, row: 0, col: 1 },
    { id: 'b3', color: 'purple', dir: 'down', length: 2, row: 0, col: 0 },
    { id: 'b4', color: 'green', dir: 'right', length: 3, row: 5, col: 0 },
    { id: 'b5', color: 'yellow', dir: 'right', length: 2, row: 3, col: 0 },
    { id: 'b6', color: 'blue', dir: 'right', length: 2, row: 2, col: 0 },
    { id: 'b7', color: 'orange', dir: 'down', length: 2, row: 2, col: 6 },
    { id: 'b8', color: 'orange', dir: 'right', length: 2, row: 4, col: 0 },
    { id: 'b9', color: 'red', dir: 'up', length: 2, row: 5, col: 5 },
    { id: 'b10', color: 'blue', dir: 'down', length: 2, row: 2, col: 3 },
    { id: 'b11', color: 'red', dir: 'left', length: 2, row: 6, col: 3 },
    { id: 'b12', color: 'red', dir: 'right', length: 2, row: 4, col: 2 },
    { id: 'b13', color: 'yellow', dir: 'up', length: 2, row: 3, col: 5 },
  ],
  queues: [
    [['blue', 4], ['orange', 4], ['red', 2], ['green', 3]],
    [['yellow', 8], ['red', 2], ['purple', 4]],
    [['blue', 4], ['orange', 2], ['red', 6]],
    [['green', 4], ['orange', 2], ['green', 3], ['red', 2], ['purple', 4]],
  ],
}
