/** Fase 2 */
export default {
  name: 'Cada um pro seu lado',
  tip: 'A seta no teto mostra para onde o ônibus sai',
  cols: 4,
  rows: 4,
  docks: 4,
  buses: [
    { id: 'b1', color: 'red', dir: 'right', length: 2, row: 1, col: 2 },
    { id: 'b2', color: 'yellow', dir: 'down', length: 2, row: 2, col: 2 },
    { id: 'b3', color: 'blue', dir: 'up', length: 3, row: 0, col: 0 },
    { id: 'b4', color: 'blue', dir: 'down', length: 2, row: 0, col: 1 },
    { id: 'b5', color: 'red', dir: 'down', length: 2, row: 2, col: 1 },
  ],
  queues: [
    [['red', 2], ['blue', 3], ['red', 4], ['blue', 4]],
    [['red', 2], ['blue', 3], ['yellow', 4]],
  ],
}
