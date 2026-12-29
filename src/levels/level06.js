/** Fase 6 */
export default {
  name: 'Mão dupla',
  tip: 'Colunas vizinhas saem para lados opostos',
  cols: 5,
  rows: 5,
  docks: 4,
  buses: [
    { id: 'b1', color: 'green', dir: 'down', length: 2, row: 1, col: 2 },
    { id: 'b2', color: 'blue', dir: 'right', length: 2, row: 4, col: 2 },
    { id: 'b3', color: 'blue', dir: 'left', length: 2, row: 3, col: 1 },
    { id: 'b4', color: 'yellow', dir: 'down', length: 2, row: 2, col: 0 },
    { id: 'b5', color: 'red', dir: 'down', length: 3, row: 2, col: 4 },
    { id: 'b6', color: 'red', dir: 'up', length: 2, row: 2, col: 3 },
    { id: 'b7', color: 'yellow', dir: 'up', length: 2, row: 0, col: 3 },
  ],
  queues: [
    [['yellow', 2], ['red', 8], ['blue', 2], ['green', 4]],
    [['red', 2], ['yellow', 6], ['blue', 6]],
  ],
}
