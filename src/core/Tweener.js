export const ease = {
  linear: (t) => t,
  outCubic: (t) => 1 - (1 - t) ** 3,
  inOutCubic: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
  outBack: (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2,
}

/** Animações presas ao relógio do jogo; clear() cancela tudo ao reiniciar. */
export class Tweener {
  #items = new Set()

  /** Retorna uma promessa resolvida ao terminar (nunca resolve se for cancelada). */
  run(duration, onUpdate, easing = ease.linear) {
    return new Promise((resolve) => {
      this.#items.add({ time: 0, duration, onUpdate, easing, resolve })
    })
  }

  wait(duration) {
    return this.run(duration, null)
  }

  update(dt) {
    for (const item of [...this.#items]) {
      item.time += dt
      const t = Math.min(item.time / item.duration, 1)
      item.onUpdate?.(item.easing(t))
      if (t >= 1) {
        this.#items.delete(item)
        item.resolve()
      }
    }
  }

  clear() {
    this.#items.clear()
  }
}
