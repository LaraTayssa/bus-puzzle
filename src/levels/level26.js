/** Fase 26 */
export default {
  name: 'Duas plataformas',
  tip: 'Só duas vagas: cada saída precisa ser perfeita',
  cols: 5,
  rows: 6,
  docks: 2,
  buses: [
    { id: 'b1', color: 'blue', dir: 'left', length: 3, row: 0, col: 0 },
    { id: 'b2', color: 'red', dir: 'down', length: 2, row: 3, col: 4 },
    { id: 'b3', color: 'yellow', dir: 'left', length: 2, row: 5, col: 3 },
    { id: 'b4', color: 'red', dir: 'down', length: 2, row: 3, col: 0 },
    { id: 'b5', color: 'purple', dir: 'left', length: 3, row: 5, col: 0 },
    { id: 'b6', color: 'yellow', dir: 'right', length: 2, row: 2, col: 2 },
    { id: 'b7', color: 'green', dir: 'up', length: 2, row: 1, col: 4 },
    { id: 'b8', color: 'green', dir: 'left', length: 2, row: 1, col: 0 },
    { id: 'b9', color: 'blue', dir: 'right', length: 2, row: 0, col: 3 },
  ],
  queues: [
    [['blue', 4], ['green', 2], ['blue', 2], ['red', 8], ['yellow', 4]],
    [['green', 4], ['purple', 2], ['green', 2], ['purple', 4], ['blue', 4], ['yellow', 4]],
  ],
}
