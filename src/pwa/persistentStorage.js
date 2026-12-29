/**
 * Pede ao navegador para não apagar os dados do jogo quando faltar espaço.
 * É só um pedido: se for negado ou não existir, o jogo segue normalmente.
 */
export async function requestPersistentStorage() {
  try {
    if (await navigator.storage?.persisted?.()) return true
    return (await navigator.storage?.persist?.()) ?? false
  } catch {
    return false
  }
}
