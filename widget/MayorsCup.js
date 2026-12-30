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
  const slug = parts[0] || 'jesse-long'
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
  const image = await loadImage(ASSET_URL + 'logos/' + slug + '.png', 'mayors-cup-logo-' + slug + '.png')
  if (!image) return
  const view = stack.addImage(image)
  view.imageSize = new Size(size, Math.round(size * 0.68))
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

main()
