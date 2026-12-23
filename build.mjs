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
  'ChatGPT', 'Claude', 'Gemini', 'Perplexity',
  'Jev', 'Lovable', 'n8n', 'Notion', 'Figma', 'Google AI Studio']
const projects = ['Retrieval-augmented knowledge base', 'Ontology layer',
  'Spec-first coding', 'ApproveOps', 'MeshMCP']
const projectSummary = 'A PM operating system with Markdown skills and a runner for the full pipeline.'
const learning = 'In 2026 I am learning agent evaluation, retrieval, and multi-agent orchestration.'
const guide = [
  ["What I do","I’m an AI product manager."],
  ["The system I am building","Brahman OS, an operating system for product work."],
  ["The projects","Six projects, including ApproveOps and MeshMCP."],
  ["How to reach me","Open a GitHub issue using the contact card below."],
  ["Where to read my work","See “What I shipped” below for my latest updates."]
]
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
      const adjusted = value + 1.65 * (value - sum / Math.max(count,1))
      if (adjusted >= 90 || value > 244) continue
      const delay = ((x * 37 + y * 13) % 40) * 3
      const off = (x * 17 + y * 23 + x*y*7) % 40
      row += `<rect class="tile" x="${x * pixel}" y="${y * pixel}" width="${pixel-1}" height="${pixel-1}" style="--off:off${off};animation-delay:${delay}ms,0s"/>`
    }
    rows.push(`<g style="--row:row${y}">${row}</g>`)
  }
  return rows.join('\n')
}

function portraitMotion() {
  // Binary steps keep every visible tile solid. The two masks reset while
  // the other is closed, so the ten-second loop has no flash.
  const frames = Array.from({length:40}, (_,i) => {
    const start = (i*.47 + .1).toFixed(2)
    const end = (66 + i*.75).toFixed(2)
    return `@keyframes row${i}{0%,98%,100%{opacity:0}${start}%,97%{opacity:1}}
@keyframes off${i}{0%{visibility:visible}${end}%,100%{visibility:hidden}}`
  })
  return `${frames.join('\n')}
@media(prefers-reduced-motion:no-preference){
  .tile{animation:var(--row) 10s step-end infinite backwards,var(--off) 10s step-end infinite}
}`
}

async function get(url) {
  // Use the workflow's default token only for GitHub REST requests.
  const headers = {}
  if (new URL(url).origin === 'https://api.github.com' && process.env.GITHUB_ACTIONS && process.env.GITHUB_TOKEN)
    headers.Authorization = 'Bearer ' + process.env.GITHUB_TOKEN
  for (let i = 0; i < 3; i++) {
    try {
      const response = await fetch(url, { headers, signal: AbortSignal.timeout(15000) })
      if (!response.ok) throw Error(`GitHub returned ${response.status} for ${url}`)
      return response
    } catch (error) {
      if (i === 2) {
        if (process.env.GITHUB_ACTIONS) console.error('::error::GitHub request failed for ' + url + ' (' + error.message + ')')
        throw error
      }
      await wait(1500 * (i + 1))
    }
  }
}

async function publicData() {
  const url = `https://api.github.com/users/${account}`
  const user = await (await get(url)).json()
  if (user.login !== account) throw Error('Unexpected GitHub account')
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
  return { user, current, best, days }
}

function escape(value) {
  return String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
}
function reveal(content, phase = 0) {
  return `<g class="part" style="animation-delay:${(phase * .45).toFixed(2)}s">${content}</g>`
}
// Glyph advances in thousandths of an em, measured with CoreText for our
// existing faces. Printable ASCII, then ’ “ ”. Lock advances in the SVG so
// a different system font on a visitor's machine cannot widen a column.
const advances = {
  sans: [229,276,427,605,605,852,677,262,339,339,422,605,242,437,242,280,606,441,572,597,611,589,615,546,606,615,242,242,605,605,605,489,883,642,618,688,690,561,537,714,708,233,504,616,533,840,708,739,593,739,613,602,594,704,639,933,644,621,626,339,280,339,605,542,488,514,571,517,571,528,319,566,551,214,213,501,215,823,542,547,566,566,331,481,319,542,499,732,483,501,490,339,224,339,605,242,397,397],
  book: [241,331,412,643,610,817,710,215,375,375,472,643,270,374,270,469,614,430,559,552,565,528,566,502,596,566,312,312,643,643,643,479,929,671,654,642,749,653,599,725,815,390,518,694,604,927,767,744,610,744,702,561,619,756,667,976,710,615,602,375,469,375,643,643,500,504,560,454,574,483,325,509,582,293,292,536,286,881,591,539,571,560,410,432,345,575,497,737,505,492,444,430,375,430,643,227,410,410],
  serif: [254,376,510,703,641,879,799,269,447,447,482,703,328,379,328,472,701,490,626,625,649,599,648,554,676,648,367,367,703,703,703,548,967,758,757,715,834,721,671,807,913,446,595,817,686,1023,839,820,701,820,797,649,684,833,762,1126,809,732,689,447,472,447,703,703,500,596,646,531,663,572,393,577,680,354,346,632,344,1016,690,636,658,648,520,513,397,677,567,863,588,562,525,500,388,500,703,269,519,519]
}

function measure(value, size, face = 'sans') {
  let sum = 0
  for (const c of String(value)) {
    const n = c.codePointAt(0)
    const index = n >= 32 && n <= 126 ? n - 32 : {8217:95,8220:96,8221:97}[n]
    sum += advances[face][index] ?? 1100
  }
  return Math.ceil(sum * size / 1000)
}

function text(value, x, y, size, face = 'sans', box = width-pad-x) {
  const length = measure(value,size,face)
  if (!length || x < pad || x + box > width-pad || length > box)
    throw Error(`Text exceeds its column (${length}px in ${box}px): ${value}`)
  return `<text x="${x}" y="${y}" font-size="${size}" textLength="${length}" lengthAdjust="spacingAndGlyphs" class="${face}">${escape(value)}</text>`
}

// Validate every pair of rendered text boxes before writing either theme.
function checkLayout(id, height, svg) {
  const boxes = []
  for (const match of svg.matchAll(/<text x="([\d.]+)" y="([\d.]+)" font-size="([\d.]+)" textLength="([\d.]+)"/g)) {
    const [x,y,size,length] = match.slice(1).map(Number)
    const right = x + length, top = y - size*.82, bottom = y + size*.25
    const inset = id === 'footer' ? 12 : pad
    if (x < pad || right > width-pad || top < inset || bottom > height-inset)
      throw Error(`${id}: text outside padding at ${x},${y}`)
    if (boxes.some(b => x < b.right+8 && right+8 > b.x && top < b.bottom && bottom > b.top))
      throw Error(`${id}: text collision at ${x},${y}`)
    boxes.push({x,right,top,bottom})
  }
  if (boxes.length !== (svg.match(/<text\b/g) ?? []).length)
    throw Error(`${id}: unmeasured text`)
}

function squares(rows, x, y, step, gap) {
  let path = ''
  const d = step - gap
  rows.forEach((bits, j) => {
    for (let i = 0; i < 5; i++)
      if (bits & (16 >> i)) path += `M${x+i*step} ${y+j*step}h${d}v${d}h-${d}Z`
  })
  return `<path d="${path}"/>`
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
  const photo = `<g class="portrait" transform="translate(${width - pad - portraitSize} ${pad})">${portrait()}</g>`
  const line = text(bio,pad,heroHeight-46,21.5,'book')
  return nameplate() + photo + line
}
function items(values, columns) {
  return values.map((v,i) => {
    const x = pad + columns[i % columns.length], y = 129 + Math.floor(i/columns.length)*44
    return reveal(`<rect x="${x}" y="${y-13}" width="9" height="9"/>` +
      text(v, x+22, y, 22, 'sans', inner / columns.length - 28), (i+1)/values.length)
  }).join('')
}
function rule(y) {
  return `<rect x="${pad}" y="${y}" width="${inner}" height="1" opacity=".15"/>`
}

function flagship() {
  const lead = text('Brahman OS',pad,130,31,'serif') + text(projectSummary,pad,167,20)
  const names = projects.map((name,i) =>
    reveal(text(name,pad,232 + i*37,22), (i+1)/projects.length)
  ).join('')
  return reveal(lead + rule(195), .1) + names
}

function feed() {
  const entries = JSON.parse(readFileSync('changelog.json','utf8'))
  if (!Array.isArray(entries) || entries.length < 3) throw Error('Expected at least three changelog entries')
  for (const entry of entries) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(entry?.date) || !Number.isFinite(Date.parse(entry.date)) ||
        new Date(entry.date).toISOString().slice(0,10) !== entry.date ||
        typeof entry.title !== 'string' || !entry.title.trim())
      throw Error('Each changelog entry needs a YYYY-MM-DD date and a title')
  }
  // Prepend new entries. Stable sorting keeps the newest first on the same day.
  const recent = entries.sort((a,b) => b.date.localeCompare(a.date)).slice(0,3)
  const format = new Intl.DateTimeFormat('en-GB', {day:'numeric', month:'short', year:'numeric', timeZone:'UTC'})
  let y = 124
  const rows = recent.map(({date,title},i) => {
    const lines = ['']
    for (const word of title.trim().split(/\s+/)) {
      const next = (lines.at(-1) + ' ' + word).trim()
      if (measure(next,21) > inner-170) lines.push(word)
      else lines[lines.length-1] = next
    }
    const stamp = text(format.format(new Date(date)),pad,y,20,'serif',150)
    const content = lines.map((line,j) => text(line,pad+170,y+30*j,21)).join('')
    y += 30*(lines.length-1) + 58
    return reveal(stamp + content + (i < 2 ? rule(y-35) : ''), (i+1)/3)
  })
  return card('feed','What I shipped',y-12,rows.join(''))
}

function startHere() {
  return guide.map(([topic,detail],i) => {
    const y = 118 + 38*i
    return reveal(text(i+1,pad,y,19,'serif',24) + text(topic,pad+34,y,19,'serif',254) +
      text(detail,pad+300,y,19) + (i < guide.length-1 ? rule(y+13) : ''), (i+1)/guide.length)
  }).join('')
}

function stackCard() {
  const grid = items(stack,Array.from({length:4}, (_,i) => i * inner / 4))
  const note = text(learning,pad,329,21.5,'book')
  return grid + reveal(rule(290) + note, 1)
}

function metrics(values) {
  return values.map(([label,n],i) => {
    const x = pad + i * inner / values.length
    const limit = inner / values.length - 16
    return reveal(text(n, x, 151, 54, 'serif', limit) + text(label, x, 185, 21, 'sans', limit), .25 + .2*i)
  }).join('')
}
function calendarGrid(days) {
  // 52 full columns of seven consecutive days, ending today.
  return Array.from({length:52}, (_,i) => {
    const cells = days.slice(-364).slice(i*7,i*7+7).map(({level},j) =>
      `<rect opacity="${[.20,.42,.62,.82,1][level]}" x="${pad+i*15}" y="${216+j*15}" width="12" height="12"/>`
    ).join('')
    return `<g class="column" style="animation-delay:${i*30}ms">${cells}</g>`
  }).join('')
}
const digits = [
  [7,5,5,5,7], [2,6,2,2,7], [7,1,7,4,7], [7,1,7,1,7], [5,5,7,1,1],
  [7,4,7,1,7], [7,4,7,5,7], [7,1,2,2,2], [7,5,7,5,7], [7,5,7,1,7]
]

function sectionNumber(number) {
  const label = String(number).padStart(2,'0')
  return `<g class="marker" aria-label="${label}">${[...label].map((d,i) =>
    squares(digits[d].map(row => row << 2),pad + 16*i,pad+8,4,.6)).join('')}</g>`
}

function grain(dark) {
  return `<defs>
<filter id="grain" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" seed="12"/>
  <feColorMatrix type="saturate" values="0"/>
  <feComposite in2="SourceGraphic" operator="in"/>
</filter>
</defs>
<rect width="100%" height="100%" filter="url(#grain)" opacity="${dark ? .02 : .035}"/>`
}

function frame(id, height) {
  // Adjacent sides meet at the exact viewport boundary. Only the two ends
  // of the sheet have a horizontal outer edge.
  const sides = `M1 0V${height}M${width-1} 0V${height}`
  const cap = id === 'start' ? 'M0 1H860' : id === 'footer' ? `M0 ${height-1}H860` : ''
  return `<path d="${sides}${cap}" fill="none" stroke="currentColor" stroke-width="2" opacity=".42"/>`
}

function card(id, title, height, body) {
  return (dark, number) => {
    const inverted = id === 'building'
    const paper = inverted ? accent : dark ? ink : cream
    const foreground = dark || inverted ? cream : ink
    const heading = id === 'hero' ? sectionNumber(number)
      : id === 'start' ? reveal(`<g class="marker">${text(title,pad,72,36,'serif')}</g>`)
      : number ? reveal(sectionNumber(number) + text(title,pad+49,72,36,'serif')) : ''
    const divider = ['start','building','feed'].includes(id) ? '' : rule(0)
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" role="img">
<title>${escape(title)}</title>
<style>
svg{color:${foreground};fill:currentColor;font-family:system-ui,sans-serif}
.serif,.book{font-family:Georgia,serif}.serif{font-weight:bold}
${id === 'hero' ? `.marker{fill:${dark ? accent : ink}}.portrait{fill:${dark ? cream : accent}}
${portraitMotion()}` : `${inverted ? '' : '.marker{fill:'+accent+'}'}
@keyframes appear{from{opacity:0}to{opacity:1}}
@media(prefers-reduced-motion:no-preference){
  .part,.column{animation:appear .3s ease-out backwards}
}`}
</style>
<rect width="100%" height="100%" fill="${paper}" shape-rendering="crispEdges"/>
${inverted ? '' : grain(dark)}
${frame(id,height)}${divider}
${id === 'hero' ? `<rect x="${width-pad-portraitSize}" y="${pad}" width="${portraitSize}" height="${portraitSize}" fill="${paper}"/>` : ''}${heading}${body}
</svg>
`
    checkLayout(id,height,svg)
    return svg
  }
}

const {user, current, best, days} = await publicData()
const stats = [['Public repositories', user.public_repos], ['Followers', user.followers], ['Following', user.following]]
const streak = [['Current streak in days', current], ['Best in the last 365 days', best]]
const date = new Intl.DateTimeFormat('en-GB', {day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date())
const cards = {
  start: card('start','Start Here',318,startHere()),
  hero: card('hero',`Aviral Sharma. ${bio}`,heroHeight,hero()),
  stack: card('stack','Stack',375,stackCard()),
  stats: card('stats','GitHub stats',239,metrics(stats)),
  streak: card('streak','Contribution streak',358,metrics(streak)+calendarGrid(days)),
  projects: card('projects','Projects',426,flagship()),
  building: card('building','What I am building',254,work.map((line,i) => reveal(text(line,pad,130+38*i,26),.3+i*.3)).join('')),
  feed: feed(),
  contact: card('contact','How to reach me',179,reveal(text('Open an issue on GitHub',pad,132,26,'sans',720) +
    squares([31,3,5,9,16],790,105,6,1),.5)),
  footer: card('footer','rebuilt ' + date,60,`<rect class="marker" x="${pad}" y="26" width="8" height="8"/>` +
    text('rebuilt ' + date,pad+22,36,18,'book'))
}

// Read the actual sheet order, excluding the introduction and colophon.
const order = [...readFileSync('README.md','utf8').matchAll(/<img [^>]*src="assets\/([\w-]+)\.svg"/g)].map(m => m[1])
if (order.join() !== Object.keys(cards).join()) throw Error('README and generated card order differ')
const outputs = []
for (const dark of [false,true]) {
  const directory = dark ? 'assets/dark' : 'assets'
  mkdirSync(directory,{recursive:true})
  for (const [i,id] of order.entries()) {
    const number = i > 0 && i < order.length-1 ? i : null
    outputs.push([`${directory}/${id}.svg`, cards[id](dark,number)])
  }
}
for (const [file,svg] of outputs) writeFileSync(file,svg)
console.log('Checked text bounds and built', outputs.length, 'SVGs for', date)
