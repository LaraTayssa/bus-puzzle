/** Fase 18 */
export default {
  name: 'Escadaria',
  tip: 'Todos saem para cima ou para a direita: desça a escada degrau por degrau',
  cols: 6,
  rows: 7,
  docks: 4,
  buses: [
    { id: 'b1', color: 'purple', dir: 'right', length: 2, row: 5, col: 0 },
    { id: 'b2', color: 'red', dir: 'up', length: 2, row: 5, col: 4 },
    { id: 'b3', color: 'blue', dir: 'up', length: 3, row: 0, col: 0 },
    { id: 'b4', color: 'blue', dir: 'right', length: 2, row: 4, col: 0 },
    { id: 'b5', color: 'yellow', dir: 'up', length: 2, row: 1, col: 4 },
    { id: 'b6', color: 'green', dir: 'up', length: 3, row: 3, col: 5 },
    { id: 'b7', color: 'orange', dir: 'up', length: 3, row: 2, col: 2 },
    { id: 'b8', color: 'orange', dir: 'right', length: 3, row: 0, col: 2 },
    { id: 'b9', color: 'red', dir: 'up', length: 3, row: 0, col: 5 },
    { id: 'b10', color: 'green', dir: 'up', length: 2, row: 2, col: 1 },
    { id: 'b11', color: 'purple', dir: 'up', length: 2, row: 0, col: 1 },
    { id: 'b12', color: 'yellow', dir: 'left', length: 2, row: 6, col: 2 },
  ],
  queues: [
    [['red', 3], ['green', 5], ['yellow', 4], ['purple', 2], ['orange', 4]],
    [['blue', 4], ['purple', 4], ['red', 4], ['yellow', 4], ['orange', 4]],
    [['blue', 2], ['green', 3], ['red', 3], ['green', 2], ['orange', 4], ['purple', 2], ['blue', 4]],
  ],
}
