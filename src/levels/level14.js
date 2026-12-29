/** Fase 14 */
export default {
  name: 'Contramão',
  tip: 'Todos querem cruzar o pátio: ache quem destrava os outros',
  cols: 6,
  rows: 6,
  docks: 4,
  buses: [
    { id: 'b1', color: 'blue', dir: 'left', length: 2, row: 0, col: 2 },
    { id: 'b2', color: 'red', dir: 'down', length: 3, row: 0, col: 0 },
    { id: 'b3', color: 'yellow', dir: 'down', length: 2, row: 3, col: 0 },
    { id: 'b4', color: 'green', dir: 'down', length: 2, row: 0, col: 1 },
    { id: 'b5', color: 'blue', dir: 'right', length: 3, row: 4, col: 1 },
    { id: 'b6', color: 'yellow', dir: 'right', length: 3, row: 2, col: 1 },
    { id: 'b7', color: 'purple', dir: 'up', length: 2, row: 3, col: 5 },
    { id: 'b8', color: 'green', dir: 'down', length: 3, row: 0, col: 4 },
    { id: 'b9', color: 'red', dir: 'right', length: 2, row: 5, col: 0 },
  ],
  queues: [
    [['green', 3], ['red', 2], ['blue', 2], ['green', 4], ['yellow', 4]],
    [['red', 4], ['green', 3], ['blue', 4], ['yellow', 2]],
    [['red', 4], ['yellow', 2], ['purple', 4], ['yellow', 2], ['blue', 4]],
  ],
}
