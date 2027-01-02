import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { setTimeout as wait } from 'node:timers/promises'

const accent = '#4A7A3A'
const cream = '#F7F4EC'
const ink = '#14120F'
const account = 'Aviral-PM'
const width = 860, pad = 40, inner = width - 2 * pad
const bioLines = ['AI product manager. I build tools that turn research into',
  'product requirements and evaluate AI systems before they ship.']
const bio = bioLines.join(' ')
const unit = 4, pixel = 2 * unit, portraitSize = 40 * pixel
const lineHeight = 30
const heroHeight = pad + portraitSize + 100 + lineHeight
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
      const adjusted = value + .85 * (value - sum / Math.max(count,1))
      const level = value > 244 ? 6 : [22,45,74,106,145].filter(t => adjusted > t).length
      // Stagger the cells within each row, moving down the crop in two seconds.
      const delay = ((x * 37 + y * 13) % 40) * 3
      row += `<rect x="${x * pixel}" y="${y * pixel}" width="${pixel - .4}" height="${pixel - .4}" class="tile tone${level}" style="animation-delay:${delay}ms"/>`
    }
    rows.push(`<g style="--row:row${y}">${row}</g>`)
  }
  return rows.join('\n')
}

function portraitMotion() {
  // A shared fade hides the tile resets, including the last 117ms of stagger.
  const rows = Array.from({length:40}, (_,y) => {
    const start = y * .4
    return `@keyframes row${y}{${start.toFixed(1)}%{opacity:0}${(start+3.5).toFixed(1)}%,97%{opacity:1}98%,100%{opacity:0}}`
  })
  return `${rows.join('\n')}
@keyframes fade{0%,66%{opacity:1}96%,100%{opacity:0}}
@media(prefers-reduced-motion:no-preference){
  .portrait{animation:fade 10s ease-in-out infinite}
  .tile{opacity:0;animation:var(--row) 10s ease-in-out infinite backwards}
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
// existing faces. Printable ASCII, then ’ “ ”. Use unkerned widths so the
// check runs identically on macOS and the Node-only GitHub runner.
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

// Check the generated markup before writing any files. Explicit right edges
// reserve space for adjacent columns, icons and gaps, not just the card edge.
function checkWidths(id, theme, svg, errors) {
  let count = 0
  function check(label, x, length, end) {
    const available = Math.min(end, width - pad) - x
    count++
    if (x < pad || !Number.isFinite(length + available) || length > available)
      errors.push(theme + '/' + id + ' "' + label + '": ' + length + 'px exceeds ' + available + 'px available')
  }
  if (id === 'hero') {
    // Six pixel letters per row, five squares per letter and a one-square gap.
    for (const word of nameRows)
      check(word, pad, (6 * word.length - 1) * 3 * unit - 2, width - pad - portraitSize)
  }
  for (const m of svg.matchAll(/<text\b([^>]*)>([^<]*)<\/text>/g)) {
    const attrs = Object.fromEntries([...m[1].matchAll(/([\w-]+)="([^"]*)"/g)].map(a => [a[1],a[2]]))
    const value = m[2].replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&amp;','&')
    const face = attrs.class === 'serif' ? 'serif' : attrs['font-family'] ? 'book' : 'sans'
    const natural = measure(value, Number(attrs['font-size']), face)
    check(value, Number(attrs.x), Math.max(natural, Number(attrs.textLength ?? 0)), Number(attrs['data-end'] ?? width - pad))
  }
  if (count !== (svg.match(/<text\b/g) ?? []).length + (id === 'hero' ? nameRows.length : 0))
    throw Error(theme + '/' + id + ': unmeasured text in ' + svg.match(/<text\b[^>]*>.*?<\/text>/g))
  return count
}

function text(value, x, y, size, cls = '', end = width - pad, lockWidth = false) {
  // Keep Start Here columns aligned even when Georgia falls back to another font.
  const fixed = lockWidth ? ` textLength="${measure(value,size,cls || 'sans')}" lengthAdjust="spacingAndGlyphs"` : ''
  return `<text x="${x}" y="${y}" font-size="${size}" class="${cls}"${fixed} data-end="${end}">${escape(value)}</text>`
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
const nameRows = ['AVIRAL','SHARMA']
function nameplate() {
  const letters = {
    A:[14,17,17,31,17,17,17], V:[17,17,17,17,17,10,4], I:[31,4,4,4,4,4,31],
    R:[30,17,17,30,20,18,17], L:[16,16,16,16,16,16,31], S:[15,16,16,14,1,1,30],
    H:[17,17,17,31,17,17,17], M:[17,27,21,21,17,17,17]
  }
  const pitch = 3 * unit
  const firstRow = pad + (portraitSize - 16 * pitch) / 2
  return nameRows.map((word,line) => [...word].map((c,i) =>
    squares(letters[c], pad + 6*pitch*i, firstRow + 9*pitch*line, pitch, 2)
  ).join('')).join('')
}
// Break at the clause boundary instead of relying on SVG text compression.
function twoLines(value, y, size) {
  let lines = value
  if (!Array.isArray(value)) {
    const split = value.indexOf(', ') + 1
    if (!split) throw Error('Missing line break in ' + value)
    lines = [value.slice(0,split),value.slice(split+1)]
  }
  return lines.map((line,i) =>
    `<text x="${pad}" y="${y+i*lineHeight}" font-family="Georgia,serif" font-size="${size}">${escape(line)}</text>`
  ).join('')
}

function hero() {
  const photo = `<g class="portrait" transform="translate(${width - pad - portraitSize} ${pad})">${portrait()}</g>`
  return nameplate() + photo + twoLines(bioLines,heroHeight-46-lineHeight,23)
}
function items(values, columns) {
  return values.map((v,i) => {
    const x = pad + columns[i % columns.length], y = 129 + Math.floor(i/columns.length)*44
    return reveal(`<rect class="green" x="${x}" y="${y-13}" width="9" height="9"/>` +
      text(v, x+22, y, 22, '', x + inner / columns.length - 6), (i+1)/values.length)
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
      if (next.length > 54) lines.push(word)
      else lines[lines.length-1] = next
    }
    const stamp = text(format.format(new Date(date)),pad,y,20,'serif',pad+170-16)
    const content = lines.map((line,j) => text(line,pad+170,y+30*j,21)).join('')
    y += 30*(lines.length-1) + 58
    return reveal(stamp + content + (i < 2 ? rule(y-35) : ''), (i+1)/3)
  })
  return card('feed','What I shipped',y-12,rows.join(''))
}

function startHere() {
  const labelX = pad + 34
  const labelWidth = Math.max(...guide.map(([topic]) => measure(topic,19,'serif')))
  const valueX = labelX + labelWidth + 32
  return guide.map(([topic,detail],i) => {
    const y = 118 + 38*i
    return reveal(text(i+1,pad,y,19,'serif',labelX-8) +
      text(topic,labelX,y,19,'serif',valueX-24,true) +
      text(detail,valueX,y,19,'',width-pad,true) + (i < guide.length-1 ? rule(y+13) : ''), (i+1)/guide.length)
  }).join('')
}

function stackCard() {
  const grid = items(stack,Array.from({length:4}, (_,i) => i * inner / 4))
  const note = twoLines(learning,329,22)
  return grid + reveal(rule(290) + note, 1)
}

function metrics(values) {
  return values.map(([label,n],i) => {
    const x = pad + i * inner / values.length
    const end = x + inner / values.length - 16
    return reveal(text(n, x, 151, 54, 'serif',end) + text(label, x, 185, 21,'',end), .25 + .2*i)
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
  start:[4,2,31,2,4], feed:[10,31,17,21,31],
  stack:[31,0,31,0,31], stats:[1,5,5,21,21],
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
${id === 'hero' ? portraitMotion() : `@keyframes appear{from{opacity:0}to{opacity:1}}
@media(prefers-reduced-motion:no-preference){
  .part,.column{animation:appear .3s ease-out backwards}
}`}

</style>
<rect class="paper" width="100%" height="100%" rx="20"/>
${paper === accent ? '' : grain(paper === ink)}
${heading}${body}
</svg>
`
  }
}

const {user, current, best, days} = await publicData()
const stats = [['Public repositories', user.public_repos], ['Followers', user.followers], ['Following', user.following]]
const streak = [['Current streak in days', current], ['Best in the last 365 days', best]]
const cards = {
  start: card('start','Start Here',316,startHere()),
  hero: card('hero',`Aviral Sharma. ${bio}`,heroHeight,hero()),
  stack: card('stack','Stack',375+lineHeight,stackCard()),
  stats: card('stats','GitHub stats',231,metrics(stats)),
  streak: card('streak','Contribution streak',358,metrics(streak)+calendarGrid(days)),
  projects: card('projects','Projects',426,flagship()),
  building: card('building','What I am building',252,work.map((line,i) => reveal(text(line,pad,130+38*i,26),.3+i*.3)).join('')),
  feed: feed(),
  contact: card('contact','How to reach me',179,reveal(text('Open an issue on GitHub',pad,132,26,'',790-16) +
    squares([31,3,5,9,16],790,105,6,1),.5))
}
const outputs = [], errors = []
for (const dark of [false, true]) {
  const theme = dark ? 'dark' : 'light'
  const directory = dark ? 'assets/dark' : 'assets'
  let count = 0
  const before = errors.length
  for (const [id,render] of Object.entries(cards)) {
    const svg = render(dark)
    count += checkWidths(id, theme, svg, errors)
    outputs.push([`${directory}/${id}.svg`, svg.replace(/ data-end="[^"]*"/g,'')])
  }
  console.log(`${theme}: ${Object.keys(cards).length} cards, ${count} strings, ${errors.length-before} overflows`)
}
if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log('PASS: all text fits its column and the 40px card padding.')
mkdirSync('assets/dark', {recursive:true})
for (const [file, svg] of outputs) writeFileSync(file, svg)
console.log('Built', outputs.length, 'SVGs.')
