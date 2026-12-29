import { GAME } from '../config/gameConfig.js'
import { DIFFICULTIES, LEVELS } from '../levels/index.js'
import { icons } from './icons.js'

/** Tela inicial: mapa com todas as fases, agrupadas por dificuldade. */
export class LevelMap {
  constructor(root, save) {
    this.save = save
    this.el = Object.fromEntries(
      [...root.querySelectorAll('[data-map]')].map((node) => [node.dataset.map, node]),
    )
  }

  static template() {
    return `
      <section class="screen map" data-screen="map" aria-label="Seleção de fases" inert>
        <div class="map-scroll" data-map="scroll" tabindex="-1">
          <header class="map-head">
            <h1 class="logo"><span>Bora,</span> <span>Busão!</span></h1>
            <div class="map-stats">
              <div class="pill coins" aria-label="Moedas">${icons.coin}<b data-map="coins"></b></div>
              <div class="map-progress">
                <span data-map="completed"></span>
                <div class="track"><i data-map="bar"></i></div>
              </div>
            </div>
          </header>
          <div class="bands" data-map="bands"></div>
        </div>
        <footer class="map-foot">
          <button class="button big continue" data-action="continue">
            <span data-map="continueLabel"></span>
            <small data-map="continueLevel"></small>
          </button>
        </footer>
      </section>`
  }

  render() {
    const { save, el } = this
    const total = LEVELS.length
    const current = save.currentLevel(total)
    const done = save.completedCount
    const finished = done >= total

    el.coins.textContent = save.coins
    el.completed.textContent = `${done} de ${total} fases concluídas`
    el.bar.style.transform = `scaleX(${done / total})`
    el.continueLabel.textContent = finished ? 'Jogar de novo' : done ? 'Continuar' : 'Jogar'
    el.continueLevel.textContent = `Fase ${current + 1} · ${LEVELS[current].name}`
    el.bands.innerHTML = DIFFICULTIES.map((group) => this.#band(group, finished ? -1 : current)).join('')

    // Deixa a fase atual visível ao abrir o mapa.
    el.scroll.scrollTop = 0
    const target = el.bands.querySelector('.current')?.closest('.band')
    const hidden = target && target.offsetTop + target.offsetHeight > el.scroll.clientHeight
    el.scroll.scrollTop = hidden
      ? target.offsetTop - (el.scroll.clientHeight - target.offsetHeight) / 2
      : 0
  }

  #band({ name, from, to, color }, current) {
    const indexes = Array.from({ length: to - from + 1 }, (_, i) => from - 1 + i)
    const done = indexes.filter((index) => this.save.starsOf(index)).length
    return `
      <section class="band" style="--band: ${color}">
        <h2><span>${name}</span><small>${done}/${indexes.length}</small></h2>
        <div class="road">${indexes.map((index) => this.#node(index, index === current)).join('')}</div>
      </section>`
  }

  #node(index, isCurrent) {
    const number = index + 1
    const stars = this.save.starsOf(index)
    if (!this.save.isUnlocked(index)) {
      return `
        <button class="node locked" disabled aria-label="Fase ${number}, bloqueada">
          <span class="disc"><b>${number}</b>${icons.lock}</span>
        </button>`
    }
    const status = stars ? `concluída com ${stars} de ${GAME.lives} estrelas` : 'fase atual'
    const row = Array.from(
      { length: GAME.lives },
      (_, i) => `<i class="${i < stars ? 'on' : ''}">${icons.star}</i>`,
    ).join('')
    return `
      <button class="node ${stars ? 'done' : ''} ${isCurrent ? 'current' : ''}" data-action="level"
        data-level="${index}" title="${LEVELS[index].name}"
        aria-label="Fase ${number}, ${LEVELS[index].name}, ${status}">
        ${isCurrent ? `<span class="marker">${icons.bus}</span>` : ''}
        <span class="disc"><b>${number}</b>${stars ? `<em>${icons.check}</em>` : ''}</span>
        <span class="node-stars">${row}</span>
      </button>`
  }
}
