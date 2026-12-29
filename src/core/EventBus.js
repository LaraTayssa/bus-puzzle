/**
 * Canal de eventos do jogo. A interface (e, no futuro, sons e estatísticas)
 * escuta estes eventos sem depender da cena 3D.
 */
export class EventBus {
  #listeners = new Map()

  on(type, listener) {
    if (!this.#listeners.has(type)) this.#listeners.set(type, new Set())
    this.#listeners.get(type).add(listener)
    return () => this.#listeners.get(type).delete(listener)
  }

  emit(type, payload) {
    this.#listeners.get(type)?.forEach((listener) => listener(payload))
  }
}
