/** Fase 8 */
export default {
  name: 'Trigêmeos',
  tip: 'Várias opções da mesma cor: escolha a que abre caminho',
  cols: 5,
  rows: 5,
  docks: 4,
  buses: [
    { id: 'b1', color: 'blue', dir: 'up', length: 2, row: 2, col: 3 },
    { id: 'b2', color: 'red', dir: 'up', length: 2, row: 2, col: 4 },
    { id: 'b3', color: 'yellow', dir: 'right', length: 2, row: 1, col: 2 },
    { id: 'b4', color: 'blue', dir: 'right', length: 3, row: 0, col: 2 },
    { id: 'b5', color: 'yellow', dir: 'down', length: 3, row: 1, col: 0 },
    { id: 'b6', color: 'red', dir: 'left', length: 2, row: 4, col: 0 },
    { id: 'b7', color: 'blue', dir: 'right', length: 2, row: 4, col: 3 },
    { id: 'b8', color: 'red', dir: 'up', length: 2, row: 0, col: 1 },
  ],
  queues: [
    [['red', 6], ['blue', 2], ['red', 4]],
    [['yellow', 7], ['blue', 4]],
    [['yellow', 3], ['red', 2], ['blue', 8]],
  ],
}
