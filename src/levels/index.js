import level01 from './level01.js'
import level02 from './level02.js'
import level03 from './level03.js'
import level04 from './level04.js'
import level05 from './level05.js'
import level06 from './level06.js'
import level07 from './level07.js'
import level08 from './level08.js'
import level09 from './level09.js'
import level10 from './level10.js'
import level11 from './level11.js'
import level12 from './level12.js'
import level13 from './level13.js'
import level14 from './level14.js'
import level15 from './level15.js'
import level16 from './level16.js'
import level17 from './level17.js'
import level18 from './level18.js'
import level19 from './level19.js'
import level20 from './level20.js'
import level21 from './level21.js'
import level22 from './level22.js'
import level23 from './level23.js'
import level24 from './level24.js'
import level25 from './level25.js'
import level26 from './level26.js'
import level27 from './level27.js'
import level28 from './level28.js'
import level29 from './level29.js'
import level30 from './level30.js'

/** Para criar uma fase nova: adicione o arquivo e inclua-o nesta lista. */
export const LEVELS = [
  level01, level02, level03, level04, level05,
  level06, level07, level08, level09, level10,
  level11, level12, level13, level14, level15,
  level16, level17, level18, level19, level20,
  level21, level22, level23, level24, level25,
  level26, level27, level28, level29, level30,
]

/**
 * Grupos do mapa. obviousWin = faixa aceita de vitórias de quem só olha a frente das
 * filas, sem planejar (medida por npm run verify:levels). Quanto menor, mais estratégia.
 */
export const DIFFICULTIES = [
  { name: 'Muito fáceis', from: 1, to: 5, color: '#22b45a', obviousWin: [0.95, 1] },
  { name: 'Fáceis', from: 6, to: 10, color: '#12a8b8', obviousWin: [0.85, 1] },
  { name: 'Médias', from: 11, to: 15, color: '#1f7bff', obviousWin: [0.4, 0.72] },
  { name: 'Médias/difíceis', from: 16, to: 20, color: '#8a3df0', obviousWin: [0.25, 0.55] },
  { name: 'Difíceis', from: 21, to: 25, color: '#f0660c', obviousWin: [0.1, 0.38] },
  { name: 'Muito difíceis', from: 26, to: 30, color: '#e02644', obviousWin: [0, 0.22] },
]
