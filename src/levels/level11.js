/** Fase 11 */
export default {
  name: 'Três plataformas',
  tip: 'Uma plataforma a menos: não ocupe sem necessidade',
  cols: 5,
  rows: 6,
  docks: 3,
  buses: [
    { id: 'b1', color: 'red', dir: 'down', length: 3, row: 1, col: 1 },
    { id: 'b2', color: 'blue', dir: 'down', length: 3, row: 1, col: 0 },
    { id: 'b3', color: 'yellow', dir: 'right', length: 2, row: 4, col: 0 },
    { id: 'b4', color: 'blue', dir: 'right', length: 2, row: 4, col: 3 },
    { id: 'b5', color: 'red', dir: 'up', length: 2, row: 3, col: 2 },
    { id: 'b6', color: 'yellow', dir: 'right', length: 2, row: 2, col: 2 },
    { id: 'b7', color: 'green', dir: 'left', length: 3, row: 0, col: 2 },
    { id: 'b8', color: 'green', dir: 'left', length: 2, row: 5, col: 0 },
  ],
  queues: [
    [['green', 4], ['yellow', 2], ['red', 3], ['blue', 2]],
    [['yellow', 4], ['red', 2], ['green', 4], ['blue', 4]],
    [['blue', 4], ['red', 2], ['green', 2], ['yellow', 2], ['red', 3]],
  ],
}
