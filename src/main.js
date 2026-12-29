import './style.css'
import { EventBus } from './core/EventBus.js'
import { Game } from './core/Game.js'
import { SaveData } from './core/SaveData.js'
import { LEVELS } from './levels/index.js'
import { setupAppUpdates } from './pwa/appUpdates.js'
import { requestPersistentStorage } from './pwa/persistentStorage.js'
import { GameUI } from './ui/GameUI.js'
import { Stage } from './world/Stage.js'

async function boot() {
  const app = document.querySelector('#app')
  app.innerHTML = '<canvas id="scene"></canvas><div id="ui"></div>'

  // As placas 3D são desenhadas em canvas: a fonte precisa estar pronta antes.
  await Promise.allSettled([
    document.fonts.load('800 40px "Baloo 2"', 'Bora 123'),
    document.fonts.load('700 40px "Baloo 2"', 'Bora 123'),
  ])

  let stage
  try {
    stage = new Stage(app.querySelector('#scene'))
  } catch (error) {
    console.error(error)
    document.querySelector('#splash').remove()
    app.innerHTML = '<p class="fatal">Este aparelho não conseguiu iniciar os gráficos 3D (WebGL).</p>'
    return
  }

  const events = new EventBus()
  let game
  const save = new SaveData()
  const ui = new GameUI(app.querySelector('#ui'), events, save, {
    continue: () => game.play(save.currentLevel(LEVELS.length)),
    level: (index) => game.play(index),
    map: () => game.leave(),
    restart: () => game.restart(),
    next: () => game.nextLevel(),
  })
  game = new Game(stage, events, save)

  const updateInsets = () => {
    const { top, bottom } = ui.insets
    stage.setInsets(top, bottom)
  }
  updateInsets()
  await stage.prepare()
  window.addEventListener('resize', updateInsets)
  events.on('level:loaded', updateInsets)

  stage.render(0)
  let last = performance.now()
  stage.renderer.setAnimationLoop((now) => {
    // Limita o passo para o jogo não "pular" ao voltar de outra aba.
    const dt = Math.min(Math.max((now - last) / 1000, 0), 0.05)
    last = now
    // O mapa cobre a tela inteira: poupa bateria sem desenhar o 3D atrás dele.
    if (ui.onMap) return
    game.update(dt)
    stage.render(dt)
  })

  ui.showMap()
  document.querySelector('#splash').remove()

  // Versões novas só entram com o mapa aberto, nunca no meio de uma partida.
  events.on('map:shown', setupAppUpdates(() => ui.onMap))

  // Só pede proteção aos dados quando já existe progresso para proteger.
  if (save.completedCount) requestPersistentStorage()
  events.on('game:won', requestPersistentStorage)

  if (import.meta.env.DEV) window.__game = game
}

boot()
