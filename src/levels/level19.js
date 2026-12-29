/** Fase 19 */
export default {
  name: 'Redemoinho',
  tip: 'Uma longa corrente de bloqueios: encontre o primeiro elo',
  cols: 6,
  rows: 7,
  docks: 4,
  buses: [
    { id: 'b1', color: 'red', dir: 'down', length: 2, row: 3, col: 4 },
    { id: 'b2', color: 'blue', dir: 'up', length: 3, row: 1, col: 2 },
    { id: 'b3', color: 'orange', dir: 'left', length: 2, row: 6, col: 4 },
    { id: 'b4', color: 'purple', dir: 'left', length: 2, row: 6, col: 2 },
    { id: 'b5', color: 'purple', dir: 'right', length: 3, row: 0, col: 1 },
    { id: 'b6', color: 'orange', dir: 'left', length: 3, row: 5, col: 2 },
    { id: 'b7', color: 'blue', dir: 'up', length: 2, row: 5, col: 0 },
    { id: 'b8', color: 'red', dir: 'up', length: 2, row: 2, col: 0 },
    { id: 'b9', color: 'yellow', dir: 'up', length: 2, row: 0, col: 0 },
    { id: 'b10', color: 'green', dir: 'left', length: 3, row: 4, col: 1 },
    { id: 'b11', color: 'yellow', dir: 'right', length: 3, row: 1, col: 3 },
    { id: 'b12', color: 'green', dir: 'right', length: 2, row: 0, col: 4 },
  ],
  queues: [
    [['yellow', 4], ['orange', 3], ['red', 2], ['purple', 2], ['blue', 2], ['orange', 2], ['blue', 3]],
    [['yellow', 4], ['green', 4], ['red', 2], ['green', 6], ['purple', 3]],
    [['yellow', 2], ['blue', 2], ['orange', 3], ['red', 2], ['purple', 2], ['red', 2], ['orange', 2], ['blue', 3], ['purple', 3]],
  ],
}
