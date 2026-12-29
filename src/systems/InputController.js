import * as THREE from 'three'

/**
 * Toque, caneta e mouse sobre os ônibus.
 * Pressionar seleciona; soltar sobre o mesmo ônibus confirma; arrastar para fora cancela.
 */
export class InputController {
  #raycaster = new THREE.Raycaster()
  #pointer = new THREE.Vector2()
  #pressed = null

  constructor(stage, { targets, onPreview, onConfirm }) {
    this.stage = stage
    this.targets = targets
    const { canvas } = stage

    canvas.addEventListener('pointerdown', (event) => {
      if (!event.isPrimary || event.button !== 0) return
      this.#pressed = this.#pick(event)
      if (this.#pressed) canvas.setPointerCapture(event.pointerId)
      onPreview(this.#pressed)
    })
    canvas.addEventListener('pointermove', (event) => {
      if (!event.isPrimary) return
      const id = this.#pick(event)
      if (event.pointerType === 'mouse') canvas.style.cursor = id ? 'pointer' : 'default'
      if (this.#pressed) onPreview(id === this.#pressed ? id : null)
      else if (event.pointerType === 'mouse') onPreview(id)
    })
    canvas.addEventListener('pointerup', (event) => {
      if (!event.isPrimary) return
      const pressed = this.#pressed
      this.#pressed = null
      if (pressed && this.#pick(event) === pressed) onConfirm(pressed)
      else onPreview(null)
    })
    const cancel = () => {
      this.#pressed = null
      onPreview(null)
    }
    canvas.addEventListener('pointercancel', cancel)
    canvas.addEventListener('pointerleave', () => this.#pressed || onPreview(null))
  }

  #pick(event) {
    const rect = this.stage.canvas.getBoundingClientRect()
    this.#pointer.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((event.clientY - rect.top) / rect.height) * 2,
    )
    this.#raycaster.setFromCamera(this.#pointer, this.stage.camera)
    return this.#raycaster.intersectObjects(this.targets(), false)[0]?.object.userData.busId ?? null
  }
}
