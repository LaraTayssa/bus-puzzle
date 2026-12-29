/** Fase 3 */
export default {
  name: 'Fila única',
  tip: 'O telhado do terminal mostra quem vem depois na fila',
  cols: 4,
  rows: 5,
  docks: 4,
  buses: [
    { id: 'b1', color: 'yellow', dir: 'right', length: 2, row: 4, col: 0 },
    { id: 'b2', color: 'blue', dir: 'up', length: 2, row: 2, col: 1 },
    { id: 'b3', color: 'red', dir: 'down', length: 3, row: 2, col: 2 },
    { id: 'b4', color: 'green', dir: 'right', length: 2, row: 1, col: 0 },
    { id: 'b5', color: 'red', dir: 'left', length: 3, row: 0, col: 0 },
  ],
  queues: [
    [['green', 4], ['red', 6], ['yellow', 4], ['red', 6], ['blue', 4]],
  ],
}
