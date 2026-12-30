// Mayor's Cup home-screen widget for Scriptable.
// Parameter: player slug, for example jesse-long.

const DATA_URL = 'https://jesuslargo.github.io/bandon-crew/widget/data.json'
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast?latitude=43.19&longitude=-124.39&daily=weather_code,temperature_2m_max,wind_speed_10m_max&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=America%2FLos_Angeles&forecast_days=16'
const APP_URL = 'https://jesuslargo.github.io/bandon-crew/'
const TRIP_ZONE = 'America/Los_Angeles'
const CACHE_DATA = 'mayors-cup-data.json'
const CACHE_WEATHER = 'mayors-cup-weather.json'

const INK = new Color('#2c2a26')
const MUTED = new Color('#5c564c')
const CARD = new Color('#fbf8f2')

async function main() {
  const slug = playerSlug()
  const feed = await loadJSON(DATA_URL, CACHE_DATA)
  const weather = await loadWeather()
  const player = feed && feed.players ? feed.players[slug] : null
  const widget = new ListWidget()
  widget.backgroundColor = CARD
  widget.url = APP_URL + '?me=' + encodeURIComponent(slug)
  widget.refreshAfterDate = new Date(Date.now() + 45 * 60 * 1000)
  widget.setPadding(10, 12, 8, 12)

  if (!player) {
    const missing = widget.addText(feed ? 'Unknown name code' : 'Schedule unavailable')
    missing.font = serif(14, true)
    missing.textColor = INK
    finish(widget)
    return
  }

  const family = config.widgetFamily || 'medium'
  if (family === 'small') drawSmall(widget, feed, player, weather)
  else drawBoard(widget, feed, player, weather, family === 'large')
  finish(widget)
}

function finish(widget) {
  if (config.runsInWidget) Script.setWidget(widget)
  else widget.presentMedium()
  Script.complete()
}

function playerSlug() {
  const raw = args.widgetParameter ? String(args.widgetParameter) : ''
  const slug = raw.trim().toLowerCase()
  return slug || 'jesse-long'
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
  } catch (error) {
    if (fm.fileExists(path)) return JSON.parse(fm.readString(path))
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

function serif(size, bold) {
  return new Font(bold ? 'Georgia-Bold' : 'Georgia', size)
}

function italic(size) {
  return new Font('Georgia-Italic', size)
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

function titleFor(feed, player, today) {
  if (today > feed.tripEnd) return 'Final record'
  if (today >= feed.tripStart) return 'Today'
  const days = daysUntil(today, feed.tripStart)
  return days + (days === 1 ? ' day' : ' days') + " to Mayor's Cup"
}

function teeCountdown(round, now) {
  const tee = Date.parse(round.date + 'T' + round.teeTime + ':00-08:00')
  const delta = tee - now.getTime()
  if (delta <= 0) return ''
  const hours = Math.floor(delta / 3600000)
  const minutes = Math.floor((delta % 3600000) / 60000)
  if (hours <= 0) return 'tees off in ' + minutes + 'm'
  return 'tees off in ' + hours + 'h ' + minutes + 'm'
}

function nextRound(player, today) {
  return player.rounds.find((round) => round.date >= today) || player.rounds[player.rounds.length - 1]
}

function drawSmall(widget, feed, player, weather) {
  const today = pacificParts().date
  const title = widget.addText(titleFor(feed, player, today))
  title.font = serif(13, true)
  title.textColor = INK
  title.centerAlignText()
  widget.addSpacer(8)

  const round = today >= feed.tripStart && today <= feed.tripEnd
    ? player.rounds.find((item) => item.date === today) || nextRound(player, today)
    : nextRound(player, today)
  if (!round) return

  const course = widget.addText(round.course)
  course.font = serif(16, true)
  course.textColor = INK
  const opponents = widget.addText(lastNames(round.opponents))
  opponents.font = italic(14)
  opponents.textColor = MUTED
  const meta = widget.addText(clock(round.teeTime))
  meta.font = Font.systemFont(12)
  meta.textColor = INK
  addWeather(widget, weather[round.date], 12)

  if (today >= feed.tripStart && today <= feed.tripEnd && round.date === today) {
    const countdown = teeCountdown(round, new Date())
    if (countdown) {
      const note = widget.addText(countdown)
      note.font = Font.systemFont(11)
      note.textColor = MUTED
    }
  }
}

function drawBoard(widget, feed, player, weather, large) {
  const now = new Date()
  const parts = pacificParts(now)
  const today = parts.date
  const onTrip = today >= feed.tripStart && today <= feed.tripEnd

  const title = widget.addText(titleFor(feed, player, today))
  title.font = serif(large ? 16 : 13, true)
  title.textColor = INK
  title.centerAlignText()
  widget.addSpacer(large ? 8 : 4)

  if (onTrip) {
    const pinned = player.rounds.find((round) => round.date === today)
    if (pinned) {
      const head = widget.addText(clock(pinned.teeTime) + '  ' + pinned.course)
      head.font = serif(large ? 18 : 14, true)
      head.textColor = INK
      const detail = widget.addText('With ' + pinned.partner + ' vs ' + lastNames(pinned.opponents))
      detail.font = italic(large ? 15 : 12)
      detail.textColor = MUTED
      const countdown = teeCountdown(pinned, now)
      if (countdown) {
        const note = widget.addText(countdown)
        note.font = Font.systemFont(large ? 13 : 11)
        note.textColor = MUTED
      }
      widget.addSpacer(large ? 6 : 3)
    }
  }

  for (const round of player.rounds) {
    if (onTrip && !large && round.date === today) {
      if (round.preserve) addPreserve(widget, weather[round.date], large)
      continue
    }
    addRound(widget, round, weather[round.date], large)
    if (round.preserve) addPreserve(widget, weather[round.date], large)
  }

  if (large && onTrip) {
    const event = nextEvent(feed.events || [], today, parts.hour * 60 + parts.minute)
    if (event) {
      widget.addSpacer(6)
      const line = widget.addText(event)
      line.font = Font.systemFont(12)
      line.textColor = MUTED
    }
  }
}

function addRound(widget, round, forecast, large) {
  const row = widget.addStack()
  row.layoutHorizontally()
  row.centerAlignContent()

  const day = row.addText(round.day + ' ' + String(Number(round.date.slice(8, 10))))
  day.font = Font.systemFont(large ? 12 : 10)
  day.textColor = MUTED

  row.addSpacer(6)
  if (large) {
    const names = row.addStack()
    names.layoutVertically()
    const course = names.addText(round.course)
    course.font = serif(15, true)
    course.textColor = INK
    course.lineLimit = 1
    const opponents = names.addText(lastNames(round.opponents))
    opponents.font = italic(14)
    opponents.textColor = MUTED
    opponents.lineLimit = 1
    row.addSpacer()
    const meta = row.addStack()
    meta.layoutVertically()
    const time = meta.addText(clock(round.teeTime))
    time.font = Font.systemFont(12)
    time.textColor = INK
    time.rightAlignText()
    addWeather(meta, forecast, 11)
  } else {
    const course = row.addText(round.course)
    course.font = serif(10, true)
    course.textColor = INK
    course.lineLimit = 1
    row.addSpacer(4)
    const opponents = row.addText(lastNames(round.opponents))
    opponents.font = italic(10)
    opponents.textColor = MUTED
    opponents.lineLimit = 1
    row.addSpacer()
    const time = row.addText(clock(round.teeTime))
    time.font = Font.systemFont(10)
    time.textColor = INK
    row.addSpacer(4)
    addWeather(row, forecast, 10)
  }
  widget.addSpacer(large ? 5 : 1)
}

function addPreserve(widget, forecast, large) {
  const row = widget.addStack()
  row.layoutHorizontally()
  row.centerAlignContent()
  const day = row.addText('Tue 12')
  day.font = Font.systemFont(large ? 12 : 10)
  day.textColor = MUTED
  row.addSpacer(6)
  const course = row.addText('Preserve, after Trails')
  course.font = serif(large ? 15 : 10, true)
  course.textColor = INK
  course.lineLimit = 1
  row.addSpacer()
  addWeather(row, forecast, large ? 11 : 10)
  widget.addSpacer(large ? 5 : 1)
}

function addWeather(stack, forecast, size) {
  const row = stack.addStack()
  row.layoutHorizontally()
  row.centerAlignContent()
  if (!forecast) {
    const dash = row.addText('—')
    dash.font = Font.systemFont(size)
    dash.textColor = MUTED
    return
  }
  const symbol = SFSymbol.named(forecast.symbol)
  if (symbol) {
    symbol.applyFont(Font.systemFont(size))
    const image = row.addImage(symbol.image)
    image.imageSize = new Size(size + 2, size + 2)
    image.tintColor = MUTED
    row.addSpacer(3)
  }
  const text = row.addText(forecast.high + '°  ' + forecast.wind + ' mph')
  text.font = Font.systemFont(size)
  text.textColor = MUTED
}

function nextEvent(events, today, nowMinutes) {
  const upcoming = events
    .map((item) => {
      const minutes = item.time ? Number(item.time.slice(0, 2)) * 60 + Number(item.time.slice(3, 5)) : 24 * 60
      return { item: item, minutes: minutes }
    })
    .filter((entry) => entry.item.day > today || (entry.item.day === today && entry.minutes >= nowMinutes))
    .sort((a, b) => (a.item.day + String(a.minutes).padStart(4, '0')).localeCompare(b.item.day + String(b.minutes).padStart(4, '0')))
  const next = upcoming[0]
  if (!next) return ''
  const evening = next.item.time && Number(next.item.time.slice(0, 2)) >= 17
  const when = next.item.day === today ? (evening ? 'Tonight' : 'Today') : next.item.day
  const time = next.item.time ? ' ' + clock(next.item.time) : ''
  const label = next.item.title === 'Fire pit' && String(next.item.detail).indexOf('Main Lodge fire pit') === 0
    ? 'Fire pit at the Main Lodge'
    : next.item.title
  return when + time + ': ' + label
}

main()
