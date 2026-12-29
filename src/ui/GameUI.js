import { GAME } from '../config/gameConfig.js'
import { icons } from './icons.js'
import { LevelMap } from './LevelMap.js'

const LOSS = {
  lives: ['Muitas batidas!', 'Só saia quando as setas estiverem verdes.'],
  docks: ['Plataformas lotadas!', 'Observe quem está na frente das filas antes de escolher o próximo ônibus.'],
}

const TIPS = {
  start: 'Toque em um ônibus com o caminho livre',
  noDock: 'Todas as plataformas estão ocupadas',
  crash: 'Caminho bloqueado! Você perdeu uma vida',
}

/** Mesma condição usada em hud.css para levar a interface às laterais. */
const sideLayout = window.matchMedia('(orientation: landscape) and (max-height: 500px)')

/** HUD e telas do jogo. Só conversa com o jogo por eventos e ações. */
export class GameUI {
  constructor(root, events, save, actions) {
    this.root = root
    this.actions = actions
    this.events = events
    root.innerHTML = template()
    this.el = Object.fromEntries(
      [...root.querySelectorAll('[data-el]')].map((node) => [node.dataset.el, node]),
    )
    this.map = new LevelMap(root, save)
    root.addEventListener('click', (event) => {
      const button = event.target.closest('[data-action]')
      if (button) this.#run(button.dataset.action, Number(button.dataset.level))
    })
    this.#listen(events)
  }

  /** Altura ocupada pela interface, para a câmera enquadrar a área livre. */
  get insets() {
    if (sideLayout.matches) return { top: 8, bottom: 8 }
    const tip = this.el.tip.getBoundingClientRect()
    return {
      top: this.el.hud.getBoundingClientRect().bottom + 6,
      bottom: window.innerHeight - tip.top + 6,
    }
  }

  #run(action, level) {
    if (action === 'map') {
      this.actions.map()
      return this.showMap()
    }
    this.#showScreen(null)
    this.actions[action](level)
  }

  #listen(events) {
    events.on('level:loaded', ({ number, name, tip, lives, coins, total }) => {
      this.total = total
      this.el.level.textContent = `Fase ${number}`
      this.el.levelName.textContent = name
      this.el.coins.textContent = coins
      this.coins = coins
      this.#setLives(lives)
      this.#setProgress(0)
      this.#showTip(tip ?? TIPS.start)
    })
    events.on('lives:changed', ({ lives }) => {
      this.#setLives(lives)
      replay(this.el.lives, 'shake')
      replay(this.el.flash, 'show')
      this.#showTip(TIPS.crash, 'danger')
    })
    events.on('bus:no-dock', () => this.#showTip(TIPS.noDock, 'warning'))
    events.on('bus:launched', () => this.#showTip(null))
    events.on('bus:departed', ({ done }) => this.#setProgress(done))
    events.on('game:won', (result) => this.#showWin(result))
    events.on('game:lost', ({ reason }) => {
      const [title, text] = LOSS[reason]
      this.el.loseTitle.textContent = title
      this.el.loseText.textContent = text
      this.el.loseIcon.innerHTML = reason === 'lives' ? icons.heart : icons.bus
      this.#showScreen('lose')
    })
  }

  #setLives(lives) {
    this.el.lives.setAttribute('aria-label', `${lives} vidas`)
    ;[...this.el.lives.children].forEach((heart, i) => heart.classList.toggle('lost', i >= lives))
  }

  #setProgress(done) {
    this.el.progressText.textContent = `${done}/${this.total}`
    this.el.progressBar.style.transform = `scaleX(${done / this.total})`
    if (done) replay(this.el.progress, 'pop')
  }

  #showTip(text, tone = '') {
    clearTimeout(this.tipTimer)
    this.el.tip.className = `tip ${tone} ${text ? '' : 'hidden'}`
    if (!text) return
    this.el.tip.textContent = text
    if (tone) this.tipTimer = setTimeout(() => this.#showTip(null), 2200)
  }

  #showWin({ coins, stars, hasNext, allCompleted, totalCoins }) {
    ;[...this.el.stars.children].forEach((star, i) => star.classList.toggle('on', i < stars))
    this.el.stars.setAttribute('aria-label', `${stars} de ${GAME.lives} estrelas`)
    this.el.reward.textContent = `+${coins}`
    this.el.next.hidden = !hasNext
    this.el.winTitle.textContent = allCompleted ? 'Você zerou o jogo!' : 'Fase concluída!'
    this.el.winText.textContent = allCompleted
      ? 'Todas as fases foram concluídas. Parabéns!'
      : 'Todos os passageiros embarcaram.'
    this.#showScreen('win')
    this.#countCoins(totalCoins)
  }

  #countCoins(target) {
    const from = this.coins
    const start = performance.now() + 500
    const step = (now) => {
      // Um reinício rápido já atualizou o valor: para a contagem.
      if (this.screen !== 'win') return void (this.el.coins.textContent = target)
      const t = Math.min(Math.max((now - start) / 800, 0), 1)
      this.el.coins.textContent = Math.round(from + (target - from) * t)
      if (t < 1) requestAnimationFrame(step)
      else replay(this.el.coinPill, 'pop')
    }
    this.coins = target
    requestAnimationFrame(step)
  }

  #showScreen(name) {
    this.screen = name
    for (const screen of this.root.querySelectorAll('.screen')) {
      const active = screen.dataset.screen === name
      screen.classList.toggle('active', active)
      screen.inert = !active
      if (active) screen.querySelector('.button:not([hidden])').focus({ preventScroll: true })
    }
    // Com uma janela aberta, o restante da interface não recebe toques nem foco.
    this.el.hud.inert = name !== null
    this.el.hud.classList.toggle('hidden', name === 'map')
    if (name) this.#showTip(null)
  }

  get onMap() {
    return this.screen === 'map'
  }

  showMap() {
    this.#showScreen('map')
    this.map.render()
    this.events.emit('map:shown')
  }
}

/** Reinicia uma animação CSS disparada por classe. */
function replay(node, className) {
  node.classList.remove(className)
  void node.offsetWidth
  node.classList.add(className)
}

function template() {
  const repeat = (icon) => `<span>${icon}</span>`.repeat(GAME.lives)
  return `
    <div class="flash" data-el="flash"></div>
    <header class="hud" data-el="hud">
      <div class="hud-row">
        <div class="pill lives" data-el="lives" role="img">${repeat(icons.heart)}</div>
        <div class="badge">
          <strong data-el="level"></strong>
          <small data-el="levelName"></small>
        </div>
        <div class="hud-right">
          <div class="pill coins" data-el="coinPill" aria-label="Moedas">${icons.coin}<b data-el="coins">0</b></div>
          <button class="icon-button" data-action="restart" aria-label="Reiniciar fase" title="Reiniciar fase">${icons.restart}</button>
        </div>
      </div>
      <div class="hud-row second">
        <button class="icon-button" data-action="map" aria-label="Voltar ao mapa de fases" title="Mapa de fases">${icons.map}</button>
        <span class="mini-logo">${GAME.title}</span>
        <div class="progress" data-el="progress" aria-label="Ônibus que já partiram">
          ${icons.bus}
          <div class="track"><i data-el="progressBar"></i></div>
          <b data-el="progressText"></b>
        </div>
      </div>
    </header>
    <div class="tip" data-el="tip" role="status"></div>

    ${LevelMap.template()}

    <section class="screen modal" data-screen="win" role="dialog" aria-label="Fase concluída" inert>
      <div class="card">
        <div class="ribbon" data-el="winTitle"></div>
        <div class="stars" data-el="stars" role="img">${repeat(icons.star)}</div>
        <p class="card-text" data-el="winText"></p>
        <div class="reward">${icons.coin}<b data-el="reward"></b></div>
        <button class="button" data-el="next" data-action="next">Próxima fase</button>
        <div class="button-row">
          <button class="button secondary" data-action="restart">Repetir</button>
          <button class="button secondary" data-action="map">Mapa</button>
        </div>
      </div>
    </section>

    <section class="screen modal" data-screen="lose" role="dialog" aria-label="Fim de jogo" inert>
      <div class="card">
        <div class="ribbon red" data-el="loseTitle"></div>
        <div class="broken" data-el="loseIcon"></div>
        <p class="card-text" data-el="loseText"></p>
        <button class="button" data-action="restart">Tentar de novo</button>
        <div class="button-row">
          <button class="button secondary" data-action="map">Mapa</button>
        </div>
      </div>
    </section>`
}
