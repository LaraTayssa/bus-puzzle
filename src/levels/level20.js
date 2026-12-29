/** Fase 20 */
export default {
  name: 'Trio apertado',
  tip: 'Três plataformas e três filas: cada vaga conta',
  cols: 6,
  rows: 6,
  docks: 3,
  buses: [
    { id: 'b1', color: 'yellow', dir: 'right', length: 3, row: 2, col: 0 },
    { id: 'b2', color: 'blue', dir: 'up', length: 3, row: 2, col: 4 },
    { id: 'b3', color: 'purple', dir: 'left', length: 3, row: 0, col: 2 },
    { id: 'b4', color: 'yellow', dir: 'up', length: 2, row: 2, col: 5 },
    { id: 'b5', color: 'red', dir: 'right', length: 3, row: 1, col: 3 },
    { id: 'b6', color: 'green', dir: 'down', length: 3, row: 2, col: 3 },
    { id: 'b7', color: 'blue', dir: 'right', length: 3, row: 5, col: 1 },
    { id: 'b8', color: 'green', dir: 'down', length: 3, row: 3, col: 0 },
    { id: 'b9', color: 'red', dir: 'down', length: 2, row: 4, col: 5 },
    { id: 'b10', color: 'purple', dir: 'left', length: 2, row: 1, col: 1 },
  ],
  queues: [
    [['blue', 4], ['purple', 4], ['green', 6], ['yellow', 4]],
    [['red', 4], ['purple', 4], ['green', 2], ['blue', 2], ['red', 2], ['blue', 2], ['yellow', 2]],
    [['blue', 2], ['purple', 2], ['green', 4], ['red', 4], ['blue', 2], ['yellow', 4]],
  ],
}
