import '@/css/index.css'
import jobs from '../experience.json'

function element<K extends keyof HTMLElementTagNameMap> (tag: K, content = ''): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag)
  node.textContent = content
  return node
}

function required<T extends HTMLElement = HTMLElement> (selector: string): T {
  const node = document.querySelector<T>(selector)
  if (node === null) throw new Error('Missing element ' + selector)
  return node
}

const menu = required<HTMLDetailsElement>('details')
const nav = required('nav')
const main = required('main')
const progress = required<HTMLElement>('.track div')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')

function link (name: string, href: string): HTMLAnchorElement {
  const anchor = element('a', name)
  anchor.href = href
  return anchor
}

required<HTMLAnchorElement>('#start').href = '#' + (jobs[0]?.id ?? 'contact')
for (const [index, job] of jobs.entries()) {
  const section = element('section')
  section.id = job.id
  section.style.setProperty('--brand', job.color)
  section.style.setProperty('--ink', job.ink)
  const date = element('h2', job.period)
  const layout = element('article')
  const photo = element('img')
  photo.src = job.photo
  photo.alt = job.alt
  photo.loading = 'lazy'
  const title = element('h3', job.role + ' at')
  const logo = element('img')
  logo.src = job.logo
  logo.alt = job.company
  title.append(logo)
  const story = element('div')
  const tags = element('ul')
  tags.hidden = job.technologies.length === 0
  tags.setAttribute('aria-label', 'Technologies')
  for (const tag of job.technologies) {
    tags.append(element('li', tag))
  }
  story.append(element('p', job.description), tags, link('Visit ' + job.company + ' ↗', job.url))
  layout.append(photo, title, story)
  section.append(date, layout)
  main.append(section)
  if (index < jobs.length - 1) {
    const gap = element('div')
    gap.className = 'transition'
    gap.style.setProperty('--brand', job.color)
    gap.setAttribute('aria-hidden', 'true')
    main.append(gap)
  }
  nav.append(link(job.company, '#' + job.id))
}
nav.append(link('Contact', '#contact'))
required('footer').style.setProperty('--previous', jobs[jobs.length - 1]?.color ?? '#fff')
document.addEventListener('click', event => {
  if (!(event.target instanceof Element && event.target.closest('summary') !== null)) menu.open = false
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.open) {
    menu.open = false
    menu.querySelector('summary')?.focus()
  }
})

const milestones = Array.from(main.querySelectorAll<HTMLElement>('section:not(#about) h2'))
const divider = required('.roles b')
const track = required('.track')
const intro = document.querySelector<SVGSVGElement>('.intro-line')
const curve = intro?.querySelector('path')
const tip = intro?.querySelector('circle')
let origin = 0
let startX = 0
let endX = 0
let distance = 0

// On narrow screens the curve turns earlier to clear the biography.
// Solve y(t) = (1 - bend)t + bend*t² before drawing the visible segment.
let bend = 0
function drawIntro (height: number): void {
  if (curve == null || tip == null) return
  const fraction = Math.min(1, Math.max(0, height / distance))
  const linear = 1 - bend
  const t = 2 * fraction / (linear + Math.sqrt(linear * linear + 4 * bend * fraction))
  const delta = endX - startX
  const y = distance * fraction
  const firstY = distance * linear * t / 3
  const x = startX + delta * t * t * (3 - 2 * t)
  const controlX = startX + delta * t * t
  curve.setAttribute('d', `M ${startX} 0 C ${startX} ${firstY} ${controlX} ${firstY + y / 3} ${x} ${y}`)
  tip.setAttribute('cx', String(x))
  tip.setAttribute('cy', String(y))
  tip.style.display = t >= 1 ? 'none' : ''
}

const articles = Array.from(main.querySelectorAll('article'))
const previous: number[] = []

// Derive every stage from the line tip so reversing scroll retraces the same frames.
function reveal (index: number, offset: number): void {
  const phase = reduced.matches ? 1 : Math.max(0, Math.min(1, (offset / innerHeight + 0.12) / 0.48))
  if (previous[index] === phase) return
  previous[index] = phase
  const style = articles[index].style
  const stages = ['--photo', '--heading', '--copy']
  stages.forEach((name, i) => {
    const t = Math.max(0, Math.min(1, (phase - i * 0.15) / 0.7))
    style.setProperty(name, String(t * t * (3 - 2 * t)))
  })
}

let points: number[] = []
let frame = 0
function draw (): void {
  frame = 0
  const initial = origin + Math.min(60, innerHeight * 0.08)
  const head = Math.max(initial + scrollY * 0.65, scrollY + innerHeight * 0.64)
  const position = reduced.matches ? main.offsetHeight : head - main.offsetTop
  drawIntro(position + main.offsetTop - origin)
  const depth = position - track.offsetTop
  progress.hidden = depth <= 0
  progress.style.height = String(Math.max(0, Math.min(depth, main.offsetHeight - track.offsetTop))) + 'px'
  milestones.forEach((node, i) => {
    node.classList.toggle('reached', points[i] <= position)
    reveal(i, position - points[i])
  })
}
function schedule (): void {
  if (frame === 0) frame = requestAnimationFrame(draw)
}
function measure (): void {
  bend = innerWidth <= 760 ? 0.85 : 0.35
  const rect = divider.getBoundingClientRect()
  origin = rect.bottom + scrollY - 1
  startX = rect.left + rect.width / 2
  endX = track.getBoundingClientRect().left + track.offsetWidth / 2
  points = milestones.map(node => node.getBoundingClientRect().top + scrollY + node.offsetHeight / 2 - main.offsetTop)
  const join = points[0] ?? 0
  distance = Math.max(1, main.offsetTop + join - origin)
  track.style.top = String(join) + 'px'
  if (intro != null) {
    intro.style.top = String(origin) + 'px'
    intro.style.height = String(distance) + 'px'
  }
  schedule()
}
const observer = new ResizeObserver(measure)
observer.observe(divider)
observer.observe(main)
observer.observe(document.body)
window.addEventListener('scroll', schedule, { passive: true })
window.addEventListener('resize', measure)
void document.fonts.ready.then(measure)
reduced.addEventListener('change', schedule)
