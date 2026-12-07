import { addDays, daysUntil, todayStr } from '../src/lib/dates.ts'
import { parseDelimitedText } from '../src/lib/import/csv.ts'
import { buildImportPlan } from '../src/lib/import/plan.ts'
import { parseSheet } from '../src/lib/import/rows.ts'
import { demoFixtures } from './data.js'
import { translations } from './copy.js'

const language = document.documentElement.lang === 'en' ? 'en' : 'zh'
const copy = translations[language]
const fixture = demoFixtures(language)
const today = todayStr()
const devices = fixture.devices.map(item => {
  const lastReplacement = addDays(today, item.dueIn - item.interval)
  const nextReplacement = addDays(lastReplacement, item.interval)
  const days = daysUntil(nextReplacement, today)
  const status = days < 0 ? 'overdue' : days <= 7 ? 'soon' : 'later'
  return { ...item, lastReplacement, nextReplacement, days, status }
}).sort((a, b) => a.days - b.days)
const orders = fixture.orders
const labels = copy.statuses
const get = id => document.getElementById(id)

function renderMetrics() {
  const values = [
    [copy.installations, devices.length],
    [labels.overdue, devices.filter(device => device.status === 'overdue').length],
    [labels.soon, devices.filter(device => device.status === 'soon').length],
    [copy.pendingOrders, orders.filter(order => !order.done).length],
  ]
  get('metrics').innerHTML = values.map(([name, value]) =>
    `<article class="metric"><span>${name}</span><strong>${value}</strong></article>`
  ).join('')
}

function renderDevices() {
  const status = get('filter').value
  const visible = devices.filter(item => status === 'all' || item.status === status)
  get('device-rows').innerHTML = visible.map(item => `
    <tr>
      <td><button type="button" class="device-name" data-device="${item.id}">${item.client}</button><small>${item.model} · ${item.id}</small></td>
      <td>${item.site}</td><td>${item.nextReplacement}</td>
      <td><span class="pill ${item.status}">${labels[item.status]}</span></td>
    </tr>`
  ).join('')
}

function renderOrders() {
  get('order-rows').innerHTML = orders.map(order => `
    <article class="order-row">
      <div><h3>${order.action}</h3><p>${order.id} · ${order.device} · ${order.assignee}</p></div>
      ${order.done ? `<span class="pill">${copy.completed}</span>` : `<button type="button" class="secondary" data-order="${order.id}">${copy.complete}</button>`}
    </article>`
  ).join('')
}

get('filter').addEventListener('change', renderDevices)
get('device-rows').addEventListener('click', event => {
  const item = devices.find(device => device.id === event.target.dataset.device)
  if (!item) return
  get('details-content').innerHTML = `<h2>${item.client}</h2><p>${item.model} · ${item.site}</p>
    <dl><dt>${copy.filter}</dt><dd>${item.stage}</dd><dt>${copy.cycle}</dt><dd>${item.interval} ${copy.days}</dd>
    <dt>${copy.lastReplacement}</dt><dd>${item.lastReplacement}</dd><dt>${copy.nextReplacement}</dt><dd>${item.nextReplacement}</dd></dl>`
  get('details').showModal()
})

get('order-rows').addEventListener('click', event => {
  const order = orders.find(item => item.id === event.target.dataset.order)
  if (!order || order.done) return
  order.done = true
  renderOrders()
  renderMetrics()
  get('order-message').textContent = copy.completedMessage(order.id)
})

for (const tab of document.querySelectorAll('[data-view]')) {
  tab.addEventListener('click', () => {
    for (const button of document.querySelectorAll('[data-view]')) {
      const active = tab === button
      button.setAttribute('aria-pressed', String(active))
      get(button.dataset.view).hidden = !active
    }
  })
}

get('sample').textContent = fixture.csv
get('preview').addEventListener('click', () => {
  const sheet = parseSheet(parseDelimitedText(fixture.csv))
  if (!sheet) {
    get('preview-results').textContent = copy.importFailed
    return
  }
  const plan = buildImportPlan(sheet, fixture.existing, fixture.operator)
  get('preview-results').innerHTML = `<h3>${copy.importPlan}</h3>
    <p>${copy.importCounts(plan.newClients.length, plan.newDevices.length, plan.deviceUpdates.length)}</p>
    <p>${copy.importNote}</p>`
})

renderMetrics()
renderDevices()
renderOrders()
