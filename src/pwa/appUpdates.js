const CHECK_INTERVAL = 60 * 60 * 1000

/**
 * Registra o Service Worker (jogo offline) e aplica versões novas com segurança.
 * A versão nova é baixada em segundo plano e só entra quando canUpdate() permite;
 * caso contrário, fica para a próxima ida ao mapa ou a próxima abertura do jogo.
 *
 * Retorna uma função para avisar que o jogo chegou a um momento seguro.
 */
export function setupAppUpdates(canUpdate) {
  let registration = null
  let activated = false

  const applyIfSafe = () => {
    if (!canUpdate()) return
    if (activated) window.location.reload()
    else registration?.waiting?.postMessage({ type: 'SKIP_WAITING' })
  }

  const follow = (worker) => {
    worker.addEventListener('statechange', () => {
      // Outra aba pode ter ativado a versão nova: esta só recarrega quando for seguro.
      if (worker.state === 'activated') activated = true
      if (worker.state === 'installed' || worker.state === 'activated') applyIfSafe()
    })
  }

  const register = async () => {
    registration = await navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`)
    // Na primeira instalação não há versão anterior, então não há o que atualizar.
    if (registration.waiting) follow(registration.waiting)
    else if (registration.installing && registration.active) follow(registration.installing)
    registration.addEventListener('updatefound', () => {
      if (registration.active) follow(registration.installing)
    })
    applyIfSafe()

    // Um app instalado pode ficar dias aberto em segundo plano: procura versões ao voltar.
    let lastCheck = Date.now()
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible' || Date.now() - lastCheck < CHECK_INTERVAL) return
      lastCheck = Date.now()
      registration.update().catch(() => {}) // sem internet: tenta na próxima vez
    })
  }

  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    register().catch((error) => console.warn('Modo offline indisponível:', error))
  }
  return applyIfSafe
}
