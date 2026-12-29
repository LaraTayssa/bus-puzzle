/** Fase 4 */
export default {
  name: 'Volta na praça',
  tip: 'Ônibus bloqueado? Libere primeiro quem está na frente',
  cols: 5,
  rows: 5,
  docks: 4,
  obstacles: [[2, 2]],
  buses: [
    { id: 'b1', color: 'blue', dir: 'right', length: 2, row: 3, col: 3 },
    { id: 'b2', color: 'yellow', dir: 'right', length: 2, row: 1, col: 1 },
    { id: 'b3', color: 'red', dir: 'right', length: 2, row: 4, col: 0 },
    { id: 'b4', color: 'green', dir: 'up', length: 3, row: 0, col: 3 },
    { id: 'b5', color: 'blue', dir: 'left', length: 2, row: 2, col: 0 },
    { id: 'b6', color: 'red', dir: 'down', length: 2, row: 3, col: 2 },
  ],
  queues: [
    [['blue', 4], ['green', 6], ['red', 4]],
    [['blue', 4], ['red', 4], ['yellow', 4]],
  ],
}
