import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { setTimeout as wait } from 'node:timers/promises'

const accent = '#4A7A3A'
const cream = '#F7F4EC'
const ink = '#14120F'
const account = 'Aviral-PM'
const width = 860, pad = 40, inner = width - 2 * pad
const bio = 'AI product manager building Brahman OS, an operating system for product work.'
const unit = 4, pixel = 2 * unit, portraitSize = 40 * pixel
const heroHeight = pad + portraitSize + 100
const stack = ['GitHub', 'Node', 'Python', 'Vercel', 'Codex', 'Claude Code',
  'Jev', 'Lovable', 'n8n', 'Notion', 'Figma', 'Google AI Studio']
const projects = ['Retrieval-augmented knowledge base', 'Ontology layer',
  'Spec-first coding', 'ApproveOps', 'MeshMCP', 'Brahman OS']
const work = [
  'building Brahman OS, a PM operating system where each',
  'agent is a markdown skill in a repo and a small runner',
  'executes the pipeline end to end.'
]
process.chdir(fileURLToPath(new URL('.', import.meta.url)))

// Baseline interleaved JPEG. Each DC coefficient gives the average of an
// 8x8 block. Skip the higher frequencies and retain only the cropped luma.
function cropJPEG(data, left, top, size) {
  const tables = new Map(), quant = new Map(), channels = new Map()
  const crop = new Float64Array((size / 8) ** 2)
  const check = ok => { if (!ok) throw Error('Expected a baseline JPEG containing the configured crop') }
  check(data.readUInt16BE(0) === 0xffd8)
  let pos = 2, w, h, interval, scan
  while (!scan) {
    check(data[pos++] === 255)
    const marker = data[pos++], end = pos + data.readUInt16BE(pos)
    pos += 2
    if (marker === 0xc0) {
      check(data[pos] === 8)
      h = data.readUInt16BE(pos + 1)
      w = data.readUInt16BE(pos + 3)
      check(left + size <= w && top + size <= h)
      for (let p = pos + 6; p < end; p += 3) {
        const s = data[p + 1]
        channels.set(data[p], { x: s >> 4, y: s & 15, q: data[p + 2], dc: 0 })
      }
    } else if (marker === 0xdb) {
      while (pos < end) {
        check(data[pos] < 16)
        quant.set(data[pos], data[pos + 1])
        pos += 65
      }
    } else if (marker === 0xc4) {
      while (pos < end) {
        const table = new Map()
        tables.set(data[pos++], table)
        const counts = data.subarray(pos, pos + 16)
        pos += 16
        let code = 1
        for (const count of counts) {
          code *= 2
          for (let j = 0; j < count; j++) table.set(code++, data[pos++])
        }
      }
    } else if (marker === 0xdd) {
      interval = data.readUInt16BE(pos)
    } else if (marker === 0xda) {
      check(channels.size && channels.size === data[pos])
      scan = []
      for (let i = 0; i < data[pos]; i++) {
        const c = channels.get(data[pos + 1 + i * 2])
        const pair = data[pos + 2 + i * 2]
        scan.push({ ...c, low: tables.get(pair >> 4), high: tables.get(16 + (pair & 15)) })
      }
    }
    check(end >= pos && end <= data.length)
    pos = end
  }
  let byte, bits = 0
  function read(n) {
    let value = 0
    while (n--) {
      if (!bits) {
        check(pos < data.length)
        byte = data[pos++]
        if (byte === 255) check(data[pos++] === 0)
        bits = 8
      }
      value = value * 2 + ((byte >> --bits) & 1)
    }
    return value
  }
  function symbol(table) {
    let code = 1
    do {
      check(code < 65536)
      code = code * 2 + read(1)
    } while (!table.has(code))
    return table.get(code)
  }
  const luma = scan[0]
  check(scan.every(c => c.x <= luma.x && c.y <= luma.y && c.x && c.y))
  let unit = 0
  for (let y = 0; y < top + size; y += 8 * luma.y) {
    for (let x = 0; x < w; x += 8 * luma.x) {
      if (interval && unit && unit % interval === 0) {
        bits = 0
        check(data[pos++] === 255 && (data[pos++] & 248) === 208)
        for (const c of scan) c.dc = 0
      }
      unit++
      for (const c of scan) {
        for (let block = 0; block < c.x * c.y; block++) {
          const n = symbol(c.low), value = read(n)
          c.dc += value < 2 ** (n - 1) ? value + 1 - 2 ** n : value
          for (let k = 1; k < 64; k++) {
            const run = symbol(c.high)
            if (!run) break
            k += run >> 4
            read(run & 15)
          }
          const u = x - left + 8 * (block % c.x)
          const v = y - top + 8 * Math.floor(block / c.x)
          if (c === luma && u >= 0 && u < size && v >= 0 && v < size)
            crop[v / 8 * (size / 8) + u / 8] = 128 + c.dc * quant.get(c.q) / 8
        }
      }
    }
  }
  return crop
}

function portrait() {
  const file = 'profile/avatar.jpg'
  if (!existsSync(file)) {
    console.warn('Add profile/avatar.jpg and run node build.mjs')
    return '<circle cx="160" cy="124" r="56"/><path d="M48 268a112 64 0 0 1 224 0Z"/>'
  }
  const size = 1040
  const crop = cropJPEG(readFileSync(file), 216, 0, size)
  const step = size / 40
  // Local contrast preserves the eyes and mouth at this resolution.
  const mean = (x,y) => {
    let sum = 0
    for (let j = y * step; j < (y + 1) * step; j++)
      for (let i = x * step; i < (x + 1) * step; i++)
        sum += crop[(j >> 3) * (size / 8) + (i >> 3)]
    return sum / (step * step)
  }
  const pixels = Array.from({length:1600}, (_,i) => mean(i % 40, Math.floor(i/40)))
  const rows = []
  for (let y = 0; y < 40; y++) {
    let row = ''
    for (let x = 0; x < 40; x++) {
      const index = y*40 + x
      const value = pixels[index]
      let sum = 0, count = 0
      for (let j = Math.max(0,y-2); j <= Math.min(39,y+2); j++)
        for (let i = Math.max(0,x-2); i <= Math.min(39,x+2); i++) {
          const neighbor = pixels[j*40+i]
          if (neighbor < 245) { sum += neighbor; count++ }
        }
      const adjusted = value + .85 * (value - sum / Math.max(count,1))
      const level = value > 244 ? 6 : [22,45,74,106,145].filter(t => adjusted > t).length
      // Stagger the cells within each row, moving down the crop in two seconds.
      const delay = 45 * y + ((x * 37 + y * 13) % 40) * 3
      row += `<rect x="${x * pixel}" y="${y * pixel}" width="${pixel - .4}" height="${pixel - .4}" class="tile tone${level}" style="animation-delay:${delay}ms"/>`
    }
    rows.push(row)
  }
  return rows.join('\n')
}

async function get(url) {
  for (let i = 0; i < 3; i++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(15000) })
      if (!response.ok) throw Error(`GitHub returned ${response.status} for ${url}`)
      return response
    } catch (error) {
      if (i === 2) throw error
      await wait(1500 * (i + 1))
    }
  }
}

async function publicData() {
  const url = `https://api.github.com/users/${account}`
  const user = await (await get(url)).json()
  if (user.login !== account) throw Error('Unexpected GitHub account')
  const counts = new Map()
  for (let page = 1; page <= Math.ceil(user.public_repos / 100); page++) {
    const repos = await (await get(`${url}/repos?type=owner&per_page=100&page=${page}`)).json()
    for (const { language, fork, private: hidden } of repos) {
      if (language && !fork && !hidden) counts.set(language, (counts.get(language) ?? 0) + 1)
    }
  }
  const languages = [...counts].sort((a,b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 5)
  const calendar = await (await get(`https://github.com/users/${account}/contributions`)).text()
  const days = [...calendar.matchAll(/<td\b[^>]*data-date="([\d-]+)"[^>]*data-level="([0-4])"/g)]
    .map(([, date, level]) => ({date, level: Number(level)})).sort((a,b) => a.date.localeCompare(b.date))
  if (days.length < 365 || days.some((d,i) => i && Date.parse(d.date) - Date.parse(days[i-1].date) !== 86400000))
    throw Error('Incomplete GitHub contribution calendar')
  let current = 0, best = 0
  for (const [i, day] of days.slice(-365).entries()) {
    if (day.level) current++
    else if (i !== 364) current = 0 // Today may still be in progress.
    best = Math.max(best, current)
  }
  return { user, languages, current, best, days }
}

function escape(value) {
  return String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
}
function reveal(content, phase = 0) {
  return `<g class="part" style="animation-delay:${(phase * .45).toFixed(2)}s">${content}</g>`
}
function text(value, x, y, size, cls = '') {
  return `<text x="${x}" y="${y}" font-size="${size}" class="${cls}">${escape(value)}</text>`
}
function squares(rows, x, y, step, gap) {
  let path = ''
  const d = step - gap
  rows.forEach((bits, j) => {
    for (let i = 0; i < 5; i++)
      if (bits & (16 >> i)) path += `M${x+i*step} ${y+j*step}h${d}v${d}h-${d}Z`
  })
  return `<path class="green" d="${path}"/>`
}
function nameplate() {
  const letters = {
    A:[14,17,17,31,17,17,17], V:[17,17,17,17,17,10,4], I:[31,4,4,4,4,4,31],
    R:[30,17,17,30,20,18,17], L:[16,16,16,16,16,16,31], S:[15,16,16,14,1,1,30],
    H:[17,17,17,31,17,17,17], M:[17,27,21,21,17,17,17]
  }
  const pitch = 3 * unit
  const firstRow = pad + (portraitSize - 16 * pitch) / 2
  return ['AVIRAL','SHARMA'].map((word,line) => [...word].map((c,i) =>
    squares(letters[c], pad + 6*pitch*i, firstRow + 9*pitch*line, pitch, 2)
  ).join('')).join('')
}
function hero() {
  const photo = `<g transform="translate(${width - pad - portraitSize} ${pad})">${portrait()}</g>`
  const line = `<text x="${pad}" y="${heroHeight - 46}" font-family="Georgia,serif" font-size="23" textLength="${inner}" lengthAdjust="spacingAndGlyphs">${bio}</text>`
  // The three dashes share one leading edge and fade into a short tail.
  const beam = [80, 50, 24].map((length,i) =>
    `<rect class="beam" x="1.5" y="1.5" width="${width-3}" height="${heroHeight-3}" rx="18.5" pathLength="1000" stroke-dasharray="${length} ${1000-length}" opacity="${[.25,.55,1][i]}" style="animation-delay:-${(80-length)*.008}s"/>`
  ).join('')
  return nameplate() + photo + line + beam
}
function items(values, columns) {
  return values.map((v,i) => {
    const x = pad + columns[i % columns.length], y = 129 + Math.floor(i/columns.length)*44
    return reveal(`<rect class="green" x="${x}" y="${y-13}" width="9" height="9"/>` +
      text(v, x+22, y, 22), (i+1)/values.length)
  }).join('')
}
function metrics(values) {
  return values.map(([label,n],i) => {
    const x = pad + i * inner / values.length
    return reveal(text(n, x, 151, 54, 'serif') + text(label, x, 185, 21), .25 + .2*i)
  }).join('')
}
function calendarGrid(days) {
  // 52 full columns of seven consecutive days, ending today.
  return Array.from({length:52}, (_,i) => {
    const cells = days.slice(-364).slice(i*7,i*7+7).map(({level},j) =>
      `<rect class="green" opacity="${[.20,.42,.62,.82,1][level]}" x="${pad+i*15}" y="${216+j*15}" width="12" height="12"/>`
    ).join('')
    return `<g class="column" style="animation-delay:${i*30}ms">${cells}</g>`
  }).join('')
}
function mix(a,b,t) {
  const rgb = hex => hex.slice(1).match(/../g).map(c => parseInt(c,16))
  return '#' + rgb(a).map((v,i) => Math.round(v*(1-t)+rgb(b)[i]*t).toString(16).padStart(2,'0')).join('')
}
const icons = {
  stack:[31,0,31,0,31], stats:[1,5,5,21,21], languages:[4,10,17,10,4],
  streak:[1,3,14,12,16], projects:[24,31,17,17,31], building:[4,14,31,14,4], contact:[31,27,21,17,31]
}
// Keep the texture behind the content and inside the rounded paper.
function grain(dark) {
  return `<defs>
<filter id="grain" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" seed="12"/>
  <feColorMatrix type="saturate" values="0"/>
  <feComposite in2="SourceGraphic" operator="in"/>
</filter>
</defs>
<rect width="100%" height="100%" rx="20" filter="url(#grain)" opacity="${dark ? .045 : .08}"/>`
}

function card(id, title, height, body) {
  const heading = icons[id] ? reveal(squares(icons[id], pad, pad+4, 6, 1) + text(title, pad+48, pad+30, 36, 'serif')) : ''
  return dark => {
    const inverted = id === 'building'
    const paper = inverted ? (dark ? cream : accent) : (dark ? ink : cream)
    const foreground = paper === cream ? ink : cream
    const shadows = dark ? [.34, .55, .77] : [0, 1/3, 2/3]
    // Let the lightest, background cells show the grain of the paper below.
    const tones = [...shadows.map(t => mix(ink,accent,t)), accent,
      mix(accent,cream,1/3), mix(accent,cream,2/3), 'none']
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img">
<title>${escape(title)}</title>
<style>
svg{color:${foreground};fill:currentColor;font-family:system-ui,sans-serif}
.paper{fill:${paper}}.green{fill:${inverted ? foreground : accent}}.serif{font-family:Georgia,serif;font-weight:bold}
${id === 'hero' ? tones.map((color,i) => `.tone${i}{fill:${color}}`).join('') : ''}
@keyframes appear{from{opacity:0}to{opacity:1}}
@media(prefers-reduced-motion:no-preference){
  .part,.column{animation:appear .3s ease-out backwards}
}
${id === 'hero' ? `.beam{fill:none;stroke:${accent};stroke-width:2.5;stroke-linecap:round}
@keyframes orbit{to{stroke-dashoffset:-1000}}
@media(prefers-reduced-motion:no-preference){
  .tile{animation:appear .13s ease-out backwards}
  .beam{animation:orbit 8s linear infinite}
}
@media(prefers-reduced-motion:reduce){.beam{display:none}}` : ''}
</style>
<rect class="paper" width="100%" height="100%" rx="20"/>
${paper === accent ? '' : grain(paper === ink)}
${heading}${body}
</svg>
`
  }
}

const {user, languages, current, best, days} = await publicData()
const stats = [['Public repositories', user.public_repos], ['Followers', user.followers], ['Following', user.following]]
const streak = [['Current streak in days', current], ['Best in the last 365 days', best]]
const languageRows = languages.length ? languages.map(([lang,n],i) =>
  reveal(text(lang, pad, 130+i*46, 22) + text(n, 775, 130+i*46, 22) +
    `<rect class="green" x="350" y="${115+i*46}" width="${380*n/languages[0][1]}" height="14"/>`, (i+1)/languages.length)
).join('') : reveal(text('No public language data yet.', pad, 130, 23), .5)
const cards = {
  hero: card('hero',`Aviral Sharma. ${bio}`,heroHeight,hero()),
  stack: card('stack','Stack',307,items(stack,[0,260,520])),
  stats: card('stats','GitHub stats',231,metrics(stats)),
  languages: card('languages','Top languages',176 + languages.length*46,languageRows +
    (languages.length ? reveal(text('Primary language by public repository count, excluding forks',pad,130+languages.length*46,19)) : '')),
  streak: card('streak','Contribution streak',358,metrics(streak)+calendarGrid(days)),
  projects: card('projects','Projects',263,items(projects,[0,480])),
  building: card('building','What I am building',252,work.map((line,i) => reveal(text(line,pad,130+38*i,26),.3+i*.3)).join('')),
  contact: card('contact','How to reach me',179,reveal(text('Open an issue on GitHub',pad,132,26) +
    squares([31,3,5,9,16],790,105,6,1),.5))
}
for (const dark of [false, true]) {
  const directory = dark ? 'assets/dark' : 'assets'
  mkdirSync(directory, {recursive:true})
  for (const [id,render] of Object.entries(cards)) writeFileSync(`${directory}/${id}.svg`, render(dark))
}
console.log('Built', Object.keys(cards).length, 'cards in light and dark', {stats,languages,streak})
