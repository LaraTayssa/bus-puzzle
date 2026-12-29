/** Fase 24 */
export default {
  name: 'Funil',
  tip: 'Uma única fila com seis cores: leia o painel até o fim',
  cols: 6,
  rows: 7,
  docks: 4,
  buses: [
    { id: 'b1', color: 'orange', dir: 'left', length: 2, row: 1, col: 2 },
    { id: 'b2', color: 'blue', dir: 'up', length: 3, row: 1, col: 1 },
    { id: 'b3', color: 'orange', dir: 'down', length: 3, row: 1, col: 0 },
    { id: 'b4', color: 'green', dir: 'left', length: 3, row: 0, col: 1 },
    { id: 'b5', color: 'red', dir: 'down', length: 2, row: 5, col: 0 },
    { id: 'b6', color: 'purple', dir: 'right', length: 3, row: 4, col: 0 },
    { id: 'b7', color: 'blue', dir: 'up', length: 2, row: 3, col: 4 },
    { id: 'b8', color: 'yellow', dir: 'down', length: 3, row: 3, col: 5 },
    { id: 'b9', color: 'green', dir: 'right', length: 3, row: 6, col: 3 },
    { id: 'b10', color: 'purple', dir: 'up', length: 2, row: 1, col: 4 },
    { id: 'b11', color: 'red', dir: 'up', length: 3, row: 0, col: 5 },
    { id: 'b12', color: 'yellow', dir: 'down', length: 2, row: 5, col: 2 },
  ],
  queues: [
    [['green', 3], ['red', 4], ['green', 3], ['yellow', 4], ['blue', 4], ['yellow', 2], ['green', 4], ['purple', 4], ['red', 4], ['green', 2], ['purple', 2], ['yellow', 4], ['purple', 4], ['blue', 4], ['orange', 4], ['red', 2], ['blue', 2], ['orange', 6]],
  ],
}
