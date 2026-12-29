/** Fase 5 */
export default {
  name: 'Rua dos micros',
  tip: 'Micro-ônibus têm 4 lugares: enchem rápido',
  cols: 5,
  rows: 4,
  docks: 4,
  buses: [
    { id: 'b1', color: 'red', dir: 'left', length: 2, row: 1, col: 3 },
    { id: 'b2', color: 'red', dir: 'left', length: 2, row: 3, col: 3 },
    { id: 'b3', color: 'yellow', dir: 'left', length: 2, row: 0, col: 3 },
    { id: 'b4', color: 'green', dir: 'down', length: 2, row: 1, col: 1 },
    { id: 'b5', color: 'blue', dir: 'left', length: 2, row: 3, col: 1 },
    { id: 'b6', color: 'yellow', dir: 'right', length: 2, row: 2, col: 2 },
    { id: 'b7', color: 'blue', dir: 'down', length: 2, row: 0, col: 0 },
  ],
  queues: [
    [['yellow', 2], ['blue', 4], ['red', 4], ['green', 2], ['red', 4]],
    [['yellow', 4], ['blue', 4], ['yellow', 2], ['green', 2]],
  ],
}
