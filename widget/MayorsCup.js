// Bandon Crew home-screen widget for Scriptable.
// Parameter: jesse-long, or jesse-long:next, jesse-long:1 through jesse-long:5, or jesse-long:bets.

const DATA_URL = 'https://jesuslargo.github.io/bandon-crew/widget/data.json'
const ASSET_URL = 'https://jesuslargo.github.io/bandon-crew/widget/'
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast?latitude=43.19&longitude=-124.39&daily=weather_code,temperature_2m_max,wind_speed_10m_max&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=America%2FLos_Angeles&forecast_days=16'
const APP_URL = 'https://jesuslargo.github.io/bandon-crew/'
const TRIP_ZONE = 'America/Los_Angeles'
const CACHE_DATA = 'mayors-cup-data.json'
const CACHE_WEATHER = 'mayors-cup-weather.json'

const INK = new Color('#ffffff')
const MUTED = new Color('#8a8b90')
const BASE = new Color('#0b0b0c')
const LIFT = new Color('#2a2a2e')
const LINE = new Color('#ffffff', 0.12)

async function main() {
  const choice = parseParameter()
  const feed = await loadJSON(DATA_URL, CACHE_DATA)
  const weather = await loadWeather()
  const player = feed && feed.players ? feed.players[choice.slug] : null
  const widget = new ListWidget()
  widget.backgroundColor = BASE
  widget.refreshAfterDate = new Date(Date.now() + 45 * 60 * 1000)
  widget.setPadding(14, 16, 14, 16)

  if (!player) {
    widget.url = APP_URL + '?me=' + encodeURIComponent(choice.slug)
    const missing = widget.addText(feed ? 'Unknown name code' : 'Schedule unavailable')
    missing.font = Font.semiboldSystemFont(16)
    missing.textColor = INK
    finish(widget)
    return
  }

  const today = pacificParts().date
  const round = selectedRound(player, choice.card, today)
  widget.url = tapURL(choice, round)

  const coverSlug = choice.card === 'bets' ? '' : (round ? round.courseSlug : '')
  const cover = coverSlug ? await loadImage(ASSET_URL + 'covers/' + coverSlug + '.png', 'mayors-cup-cover-' + coverSlug + '.png') : null
  if (cover) widget.backgroundImage = cover
  else widget.backgroundGradient = liftGradient()

  const family = config.widgetFamily || 'medium'
  if (choice.card === 'bets') await drawBets(widget, player, family)
  else if (family === 'small') await drawSmall(widget, feed, player, round, weather, today)
  else if (family === 'large') await drawLarge(widget, feed, player, round, weather, today)
  else await drawHero(widget, feed, player, round, weather, today, false)

  finish(widget)
}

function finish(widget) {
  if (config.runsInWidget) Script.setWidget(widget)
  else widget.presentMedium()
  Script.complete()
}

function liftGradient() {
  const gradient = new LinearGradient()
  gradient.colors = [LIFT, BASE]
  gradient.locations = [0, 1]
  return gradient
}

function parseParameter() {
  const raw = args.widgetParameter ? String(args.widgetParameter).trim().toLowerCase() : ''
  const parts = raw.split(':')
  const aliases = { 'mike-sangiocomo': 'mike-sangiacomo', 'steve-sangiocomo': 'steve-sangiacomo' }
  const slug = aliases[parts[0]] || parts[0] || 'jesse-long'
  const card = parts[1] || 'next'
  return { slug: slug, card: card }
}

function selectedRound(player, card, today) {
  if (card === 'bets') return null
  if (card >= '1' && card <= '5') return player.rounds[Number(card) - 1] || player.rounds[0]
  return upcomingRound(player, today)
}

function upcomingRound(player, today) {
  return player.rounds.find((round) => round.date >= today) || player.rounds[player.rounds.length - 1]
}

function tapURL(choice, round) {
  const base = APP_URL + '?me=' + encodeURIComponent(choice.slug)
  if (choice.card === 'bets') return base + '#/bets'
  if (round && round.id) return base + '#/schedule/' + round.id
  return base
}

async function loadJSON(url, cacheName) {
  const fm = FileManager.local()
  const path = fm.joinPath(fm.documentsDirectory(), cacheName)
  try {
    const request = new Request(url)
    request.timeoutInterval = 20
    const data = await request.loadJSON()
    fm.writeString(path, JSON.stringify(data))
    return data
  } catch {
    if (fm.fileExists(path)) return JSON.parse(fm.readString(path))
    return null
  }
}

async function loadImage(url, cacheName) {
  const fm = FileManager.local()
  const path = fm.joinPath(fm.documentsDirectory(), cacheName)
  try {
    const request = new Request(url)
    request.timeoutInterval = 20
    const image = await request.loadImage()
    fm.writeImage(path, image)
    return image
  } catch {
    if (fm.fileExists(path)) return fm.readImage(path)
    return null
  }
}

async function loadWeather() {
  const data = await loadJSON(WEATHER_URL, CACHE_WEATHER)
  const days = {}
  if (!data || !data.daily || !data.daily.time) return days
  for (let i = 0; i < data.daily.time.length; i++) {
    const high = data.daily.temperature_2m_max[i]
    const wind = data.daily.wind_speed_10m_max[i]
    const code = data.daily.weather_code[i]
    if (high == null || wind == null) continue
    days[data.daily.time[i]] = {
      high: Math.round(high),
      wind: Math.round(wind),
      symbol: symbolFor(code, wind),
    }
  }
  return days
}

function symbolFor(code, wind) {
  if (code >= 95) return 'cloud.bolt.rain.fill'
  if (code >= 71 && code <= 77) return 'cloud.snow.fill'
  if (code >= 51) return 'cloud.rain.fill'
  if (code === 45 || code === 48) return 'cloud.fog.fill'
  if (wind >= 20) return 'wind'
  if (code >= 1) return 'cloud.sun.fill'
  return 'sun.max.fill'
}

function pacificParts(date) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TRIP_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date || new Date())
  const read = (type) => {
    const part = parts.find((item) => item.type === type)
    return part ? part.value : ''
  }
  return {
    date: read('year') + '-' + read('month') + '-' + read('day'),
    hour: Number(read('hour')),
    minute: Number(read('minute')),
  }
}

function daysUntil(from, to) {
  const start = Date.parse(from + 'T12:00:00Z')
  const end = Date.parse(to + 'T12:00:00Z')
  return Math.round((end - start) / 86400000)
}

function clock(value) {
  if (!value) return ''
  const bits = value.split(':')
  const hour = Number(bits[0])
  const suffix = hour >= 12 ? 'PM' : 'AM'
  const display = hour % 12 === 0 ? 12 : hour % 12
  return display + ':' + bits[1] + ' ' + suffix
}

function lastNames(names) {
  return names.map((name) => {
    const parts = String(name).trim().split(/\s+/)
    if (parts.length > 1 && parts[parts.length - 1].toLowerCase() === 'sr') {
      return parts[parts.length - 2] + ' Sr'
    }
    return parts[parts.length - 1]
  }).join(', ')
}

function headline(feed, round, today, card) {
  if (today > feed.tripEnd) return 'Final record'
  if (card === 'next' && today >= feed.tripStart && today <= feed.tripEnd) return 'Today'
  if (today < feed.tripStart && card === 'next') {
    const days = daysUntil(today, feed.tripStart)
    return days + (days === 1 ? ' day' : ' days')
  }
  return round ? round.day + ' ' + String(Number(round.date.slice(8, 10))) : "Mayor's Cup"
}

function teeCountdown(round, now) {
  if (!round) return ''
  const tee = Date.parse(round.date + 'T' + round.teeTime + ':00-08:00')
  const delta = tee - now.getTime()
  if (delta <= 0) return ''
  const hours = Math.floor(delta / 3600000)
  const minutes = Math.floor((delta % 3600000) / 60000)
  if (hours <= 0) return 'Tees off in ' + minutes + 'm'
  return 'Tees off in ' + hours + 'h ' + minutes + 'm'
}

function addLabel(stack, text, size, weight, color) {
  const label = stack.addText(text)
  if (weight === 600) label.font = Font.semiboldSystemFont(size)
  else if (weight === 500) label.font = Font.mediumSystemFont(size)
  else label.font = Font.regularSystemFont(size)
  label.textColor = color
  return label
}

async function addLogo(stack, slug, size) {
  let image = null
  const encoded = typeof LOGOS !== 'undefined' ? LOGOS[slug] : null
  if (encoded) image = Image.fromData(Data.fromBase64String(encoded))
  if (!image) image = await loadImage(ASSET_URL + 'logos/' + slug + '.png', 'mayors-cup-logo-' + slug + '.png')
  if (!image) return
  const view = stack.addImage(image)
  const natural = image.size
  if (natural && natural.width && natural.height) {
    view.imageSize = new Size(size, Math.max(1, Math.round(size * natural.height / natural.width)))
  } else {
    view.imageSize = new Size(size, Math.round(size * 115 / 168))
  }
}

function addWeather(stack, forecast, size) {
  const row = stack.addStack()
  row.layoutHorizontally()
  row.centerAlignContent()
  if (!forecast) {
    addLabel(row, '—', size, 400, MUTED)
    return
  }
  const symbol = SFSymbol.named(forecast.symbol)
  if (symbol) {
    symbol.applyFont(Font.systemFont(size))
    const image = row.addImage(symbol.image)
    image.imageSize = new Size(size + 2, size + 2)
    image.tintColor = MUTED
    row.addSpacer(4)
  }
  addLabel(row, forecast.high + '°  ' + forecast.wind + ' mph', size, 400, MUTED)
}

async function drawSmall(widget, feed, player, round, weather, today) {
  if (!round) return
  await addLogo(widget, round.courseSlug, 54)
  widget.addSpacer(8)
  addLabel(widget, round.course, 16, 600, INK).lineLimit = 1
  addLabel(widget, clock(round.teeTime), 13, 500, INK)
  widget.addSpacer(4)
  const count = headline(feed, round, today, 'next')
  addLabel(widget, count, 13, 500, MUTED)
  const countdown = today === round.date ? teeCountdown(round, new Date()) : ''
  if (countdown) addLabel(widget, countdown, 12, 400, MUTED)
}

async function drawHero(widget, feed, player, round, weather, today, large) {
  if (!round) return
  const top = widget.addStack()
  top.layoutHorizontally()
  top.centerAlignContent()
  addLabel(top, headline(feed, round, today, parseParameter().card), large ? 28 : 22, 600, INK)
  top.addSpacer()
  addWeather(top, weather[round.date], large ? 13 : 12)

  widget.addSpacer(large ? 12 : 8)
  const body = widget.addStack()
  body.layoutHorizontally()
  body.centerAlignContent()
  await addLogo(body, round.courseSlug, large ? 78 : 62)
  body.addSpacer(12)
  const copy = body.addStack()
  copy.layoutVertically()
  addLabel(copy, round.course, large ? 22 : 18, 600, INK).lineLimit = 1
  addLabel(copy, clock(round.teeTime), large ? 15 : 13, 500, INK)
  addLabel(copy, 'With ' + round.partner, large ? 13 : 12, 400, MUTED).lineLimit = 1
  addLabel(copy, 'vs ' + lastNames(round.opponents), large ? 13 : 12, 400, MUTED).lineLimit = 1

  if (round.preserve) {
    widget.addSpacer(8)
    const chip = widget.addStack()
    chip.backgroundColor = new Color('#ffffff', 0.08)
    chip.cornerRadius = 8
    chip.setPadding(4, 8, 4, 8)
    chip.layoutHorizontally()
    chip.centerAlignContent()
    await addLogo(chip, 'bandon-preserve', 16)
    chip.addSpacer(6)
    addLabel(chip, 'Preserve after', 12, 500, INK)
  }

  const onTrip = today >= feed.tripStart && today <= feed.tripEnd
  const countdown = onTrip && round.date === today ? teeCountdown(round, new Date()) : ''
  if (countdown) {
    widget.addSpacer(6)
    addLabel(widget, countdown, 13, 500, MUTED)
  }
}

async function drawLarge(widget, feed, player, round, weather, today) {
  await drawHero(widget, feed, player, round, weather, today, true)
  widget.addSpacer(12)
  const rule = widget.addStack()
  rule.backgroundColor = LINE
  rule.size = new Size(0, 1)
  widget.addSpacer(8)

  for (const item of player.rounds) {
    if (round && item.id === round.id) continue
    const row = widget.addStack()
    row.layoutHorizontally()
    row.centerAlignContent()
    await addLogo(row, item.courseSlug, 28)
    row.addSpacer(8)
    const copy = row.addStack()
    copy.layoutVertically()
    addLabel(copy, item.course, 14, 600, INK).lineLimit = 1
    addLabel(copy, item.day + '  ' + clock(item.teeTime), 12, 400, MUTED).lineLimit = 1
    row.addSpacer()
    addWeather(row, weather[item.date], 11)
    widget.addSpacer(6)
  }
}

async function drawBets(widget, player, family) {
  const bets = player.bets || []
  if (!bets.length) {
    await addLogo(widget, 'bandon-dunes-resort', family === 'small' ? 64 : 88)
    widget.addSpacer(10)
    addLabel(widget, 'No open bets yet', family === 'small' ? 15 : 18, 600, INK)
    if (family !== 'small') addLabel(widget, 'Open Bandon Crew to post one.', 13, 400, MUTED)
    return
  }

  addLabel(widget, 'Bets', 22, 600, INK)
  if (player.balance) {
    widget.addSpacer(4)
    addLabel(widget, player.balance, 15, 500, INK)
  }
  widget.addSpacer(8)
  const limit = family === 'large' ? 5 : family === 'small' ? 2 : 3
  for (const bet of bets.slice(0, limit)) {
    addLabel(widget, bet.title, 14, 600, INK).lineLimit = 1
    addLabel(widget, bet.detail, 12, 400, MUTED).lineLimit = 1
    widget.addSpacer(6)
  }
}

// Course logos, built in so they show without a network fetch.
const LOGOS = {
  'bandon-dunes-resort': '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',
  'bandon-dunes': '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',
  'bandon-preserve': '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',
  'bandon-trails': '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',
  'old-macdonald': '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',
  'pacific-dunes': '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',
  'punchbowl': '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',
  'sheep-ranch': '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',
  'shortys': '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'
}

main()
