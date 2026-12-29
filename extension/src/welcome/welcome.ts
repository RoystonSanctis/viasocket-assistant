const SLIDE_LABELS = [
  'AI & Voice Builder',
  'Dependency Graph',
  'Flow ↔ Graph Jump',
  'Execution Heatmap',
  'Log Timeline',
  'Export Filtered Logs',
  'Copy, Paste & Beautify',
  'Subfunctions in JS',
  'Smart Step Rename',
]

const AUTO_ADVANCE_MS = 4500

const track = document.getElementById('slides-track') as HTMLElement
const stageLabel = document.getElementById('stage-label') as HTMLElement
const progressFill = document.getElementById('progress-fill') as HTMLElement
const stageViewport = document.getElementById('slides-viewport') as HTMLElement
const slides = Array.from(document.querySelectorAll<HTMLElement>('.slide'))
const dots = Array.from(document.querySelectorAll<HTMLButtonElement>('.dot'))
const featureItems = Array.from(document.querySelectorAll<HTMLElement>('.feature-item'))
const prevBtn = document.getElementById('prev-btn') as HTMLButtonElement
const nextBtn = document.getElementById('next-btn') as HTMLButtonElement
const getStartedBtn = document.getElementById('get-started-btn') as HTMLButtonElement
const settingsBtn = document.getElementById('settings-btn') as HTMLButtonElement
const versionEl = document.getElementById('ext-version') as HTMLElement

try {
  const version = chrome.runtime.getManifest?.().version
  if (version && versionEl) versionEl.textContent = `v${version}`
} catch {
  // Ignore when previewed outside extension context.
}

let current = 0
let autoTimer: number | null = null
let paused = false

function restartProgress(): void {
  progressFill.classList.remove('running')
  void progressFill.offsetWidth
  if (!paused) progressFill.classList.add('running')
}

function scheduleNext(): void {
  if (autoTimer !== null) {
    window.clearTimeout(autoTimer)
    autoTimer = null
  }
  if (paused) return
  autoTimer = window.setTimeout(() => {
    goTo((current + 1) % slides.length)
  }, AUTO_ADVANCE_MS)
}

function goTo(index: number): void {
  current = (index + slides.length) % slides.length
  track.style.transform = `translateX(-${current * 100}%)`
  stageLabel.textContent = SLIDE_LABELS[current] ?? ''

  slides.forEach((s, i) => s.classList.toggle('is-active', i === current))
  dots.forEach((d, i) => {
    d.classList.toggle('active', i === current)
    d.setAttribute('aria-selected', String(i === current))
  })
  featureItems.forEach((item, i) => {
    const isActive = i === current
    item.classList.toggle('active', isActive)
    if (isActive) {
      item.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    }
  })

  restartProgress()
  scheduleNext()
}

prevBtn.addEventListener('click', () => goTo(current - 1))
nextBtn.addEventListener('click', () => goTo(current + 1))

dots.forEach((dot) => {
  dot.addEventListener('click', () => {
    const idx = Number(dot.dataset.index)
    if (!Number.isNaN(idx)) goTo(idx)
  })
})

featureItems.forEach((item) => {
  item.addEventListener('click', () => {
    const idx = Number(item.dataset.index)
    if (!Number.isNaN(idx)) goTo(idx)
  })
})

stageViewport.addEventListener('mouseenter', () => {
  paused = true
  if (autoTimer !== null) {
    window.clearTimeout(autoTimer)
    autoTimer = null
  }
  progressFill.classList.remove('running')
})

stageViewport.addEventListener('mouseleave', () => {
  paused = false
  restartProgress()
  scheduleNext()
})

function closeWelcome(): void {
  try {
    chrome.tabs?.getCurrent((tab) => {
      if (tab?.id !== undefined) {
        chrome.tabs.remove(tab.id)
      } else {
        window.close()
      }
    })
  } catch {
    window.close()
  }
}

getStartedBtn.addEventListener('click', closeWelcome)

settingsBtn.addEventListener('click', () => {
  try {
    chrome.runtime.openOptionsPage()
  } catch {
    window.open('options.html', '_blank')
  }
})

window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') goTo(current + 1)
  else if (e.key === 'ArrowLeft') goTo(current - 1)
  else if (e.key === 'Escape') closeWelcome()
})

goTo(0)
