import { tr } from './lang.ts'
export const canUpdate =
  import.meta.env.PROD && location.protocol !== 'pocket:' && 'serviceWorker' in navigator

function register() {
  return navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
}

if (canUpdate)
  void register().catch(() => {
    // A first visit can lose connectivity. The settings button retries registration.
  })

async function checkVersion() {
  const service = navigator.serviceWorker
  const registration = (await service.getRegistration('./')) ?? (await register())
  if (!registration.installing && !registration.waiting) await registration.update()
  const worker = registration.installing ?? registration.waiting ?? registration.active
  if (!worker) throw new Error('No active worker')
  // The worker activates automatically after caching the entire release.
  await new Promise<void>((resolve, reject) => {
    function check() {
      if (worker.state === 'redundant') reject(new Error('Installation failed'))
      else if (worker.state === 'activated' && service.controller === worker) resolve()
      else return
      worker.removeEventListener('statechange', check)
      service.removeEventListener('controllerchange', check)
    }
    worker.addEventListener('statechange', check)
    service.addEventListener('controllerchange', check)
    check()
  })
  // An automatic update may already have activated since this page opened.
  const response = await fetch('./index.html')
  const latest = new DOMParser().parseFromString(await response.text(), 'text/html')
  const version = latest.documentElement.dataset.build
  if (!version) throw new Error('Missing build ID')
  return version !== document.documentElement.dataset.build
}

export async function updateApp(button: HTMLButtonElement, status: HTMLElement) {
  if (!navigator.onLine) {
    status.textContent = tr('You’re offline. Connect to the internet to update.')
    return
  }
  button.disabled = true
  status.textContent = tr('Checking for updates…')
  let timer: number
  try {
    const timeout = new Promise<never>((_, reject) => {
      timer = window.setTimeout(reject, 45000)
    })
    if (await Promise.race([checkVersion(), timeout])) {
      button.id = 'reloadApp'
      button.textContent = tr('Reload App')
      status.textContent = tr(
        'Update ready. Reloading ends your current game and discards unsaved settings.',
      )
    } else {
      status.textContent = tr('Pocket Kings is up to date.')
    }
  } catch {
    status.textContent = navigator.onLine
      ? tr('Couldn’t check for updates. Please try again.')
      : tr('You’re offline. Connect to the internet to update.')
  } finally {
    clearTimeout(timer)
    button.disabled = false
  }
}
