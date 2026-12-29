/** Fase 15 */
export default {
  name: 'Ordem de chegada',
  tip: 'Uma fila só e cores misturadas: planeje quem espera',
  cols: 6,
  rows: 6,
  docks: 4,
  buses: [
    { id: 'b1', color: 'yellow', dir: 'left', length: 2, row: 3, col: 4 },
    { id: 'b2', color: 'purple', dir: 'up', length: 2, row: 3, col: 0 },
    { id: 'b3', color: 'green', dir: 'up', length: 2, row: 1, col: 0 },
    { id: 'b4', color: 'red', dir: 'down', length: 3, row: 3, col: 1 },
    { id: 'b5', color: 'green', dir: 'down', length: 2, row: 2, col: 3 },
    { id: 'b6', color: 'yellow', dir: 'right', length: 3, row: 0, col: 0 },
    { id: 'b7', color: 'red', dir: 'right', length: 2, row: 5, col: 3 },
    { id: 'b8', color: 'blue', dir: 'right', length: 2, row: 4, col: 2 },
    { id: 'b9', color: 'blue', dir: 'up', length: 2, row: 0, col: 5 },
  ],
  queues: [
    [['blue', 2], ['yellow', 4], ['blue', 2], ['yellow', 2], ['red', 4], ['green', 6], ['red', 6], ['purple', 4], ['blue', 2], ['green', 2], ['yellow', 4], ['blue', 2]],
  ],
}
