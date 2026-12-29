/** Fase 1 */
export default {
  name: 'Primeira viagem',
  tip: 'Toque em um ônibus e veja a turma da mesma cor embarcar',
  cols: 4,
  rows: 4,
  docks: 4,
  buses: [
    { id: 'b1', color: 'yellow', dir: 'left', length: 2, row: 1, col: 2 },
    { id: 'b2', color: 'blue', dir: 'up', length: 2, row: 1, col: 0 },
    { id: 'b3', color: 'red', dir: 'left', length: 2, row: 0, col: 2 },
    { id: 'b4', color: 'red', dir: 'down', length: 2, row: 0, col: 1 },
  ],
  queues: [
    [['blue', 4], ['yellow', 4]],
    [['red', 8]],
  ],
}
