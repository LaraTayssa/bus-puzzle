/** Fase 7 */
export default {
  name: 'Só gigantes',
  tip: 'Ônibus de 6 lugares demoram mais para encher',
  cols: 5,
  rows: 6,
  docks: 3,
  buses: [
    { id: 'b1', color: 'red', dir: 'right', length: 3, row: 5, col: 0 },
    { id: 'b2', color: 'blue', dir: 'down', length: 3, row: 3, col: 4 },
    { id: 'b3', color: 'red', dir: 'up', length: 3, row: 3, col: 3 },
    { id: 'b4', color: 'yellow', dir: 'left', length: 3, row: 2, col: 2 },
    { id: 'b5', color: 'blue', dir: 'up', length: 3, row: 1, col: 0 },
    { id: 'b6', color: 'green', dir: 'left', length: 3, row: 0, col: 1 },
  ],
  queues: [
    [['green', 4], ['blue', 7], ['red', 8]],
    [['blue', 3], ['green', 2], ['blue', 2], ['yellow', 6], ['red', 4]],
  ],
}
