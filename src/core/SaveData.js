const KEY = 'bora-busao:save:v1'

/** Progresso salvo no aparelho. Continua funcionando em memória se o storage falhar. */
export class SaveData {
  constructor() {
    // stars: índice da fase -> melhor resultado (1 a 3). Ter estrelas = fase concluída.
    this.data = { coins: 0, stars: {} }
    try {
      const saved = JSON.parse(localStorage.getItem(KEY))
      if (Number.isFinite(saved?.coins)) this.data.coins = Math.max(0, saved.coins)
      for (const [index, stars] of Object.entries(saved?.stars ?? {})) {
        if (/^\d+$/.test(index) && stars >= 1) this.data.stars[index] = Math.min(3, Math.floor(stars))
      }
    } catch {
      /* storage bloqueado ou corrompido: usa os valores padrão */
    }
  }

  get coins() {
    return this.data.coins
  }

  get completedCount() {
    return Object.keys(this.data.stars).length
  }

  starsOf(index) {
    return this.data.stars[index] ?? 0
  }

  /** A primeira fase é livre; as demais abrem ao vencer a anterior. */
  isUnlocked(index) {
    return index === 0 || this.starsOf(index) > 0 || this.starsOf(index - 1) > 0
  }

  /** Primeira fase ainda não concluída, ou a última se todas já foram. */
  currentLevel(total) {
    for (let i = 0; i < total; i++) if (!this.starsOf(i)) return i
    return total - 1
  }

  /**
   * Registra a vitória e devolve quantas moedas foram ganhas: a recompensa só vale na
   * primeira conclusão. Repetir a fase ainda pode melhorar as estrelas.
   */
  completeLevel(index, { coins, stars }) {
    const earned = this.starsOf(index) ? 0 : coins
    this.data.coins += earned
    this.data.stars[index] = Math.max(this.starsOf(index), stars)
    try {
      localStorage.setItem(KEY, JSON.stringify(this.data))
    } catch {
      /* sem persistência nesta sessão */
    }
    return earned
  }
}
