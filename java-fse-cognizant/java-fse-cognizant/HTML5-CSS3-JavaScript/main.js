// Exercise 1: JavaScript Basics & Setup
// JavaScript entry for Local Community Event Portal

console.log("Welcome to the Community Portal");

window.addEventListener('load', function () {
  // alert to notify when the page is fully loaded (Exercise 1)
  alert('Community Portal Loaded');
});

// Track whether the form has unsaved changes (Exercise 7: onbeforeunload)
let isFormDirty = false

// Exercise 5: Objects and Prototypes
function Event(id, name, date, category, seats) {
  this.id = id
  this.name = name
  this.date = date
  this.category = category
  this.seats = seats
}
Event.prototype.checkAvailability = function () {
  return this.seats > 0
}

// Exercise 2 & 6: Syntax, Data Types, Arrays and Methods
const PORTAL_NAME = 'Local Community Portal' // const for fixed
let totalRegistrations = 0 // let for changing
let eventsList = [
  new Event(1, 'Summer Music Fest', '2026-07-15', 'music', 10),
  new Event(2, 'Annual Food Fair', '2026-08-10', 'food', 5),
  new Event(3, 'Local Art Expo', '2026-09-05', 'art', 0)
]

function addNewEvent(name, date, category, seats) {
  const id = eventsList.length + 1
  eventsList.push(new Event(id, name, date, category, seats))
}
addNewEvent('Tech Workshop', '2026-10-12', 'workshop', 20)

// Exercise 4: Functions, Scope, Closures
function createCounter() {
  let count = 0
  return function () {
    count++
    return count
  }
}
const trackedRegs = createCounter()

// Exercise 7: DOM Manipulation
function displayEvents(list) {
  const container = document.querySelector('#eventsContainer')
  if (!container) return
  container.innerHTML = ''
  // Exercise 3: only show upcoming events that still have seats
  const filteredList = list.filter(ev => {
    try {
      const evDate = new Date(ev.date)
      const now = new Date()
      // skip past events and events with no seats
      return ev.seats > 0 && evDate >= new Date(now.toDateString())
    } catch (e) {
      return ev.seats > 0
    }
  })

  filteredList.forEach(ev => {
    const card = document.createElement('div')
    card.className = 'event-card'
    // Exercise 10: Modern JS - using template literal & destructuring
    const { id, name, date, category, seats } = ev
    const btn = seats === 0 ? '<button disabled>Sold Out</button>' : `<button onclick="registerUser(${id})">Register</button>`
    card.innerHTML = `<h3>${name}</h3><p>Category: ${category}</p><p>Date: ${date}</p><p id="seats-${id}">Seats: ${seats}</p>${btn}`
    container.appendChild(card)
    // Exercise 14: jQuery small effect if available
    if (typeof $ !== 'undefined') $(card).hide().fadeIn(400)
  })
}

// Exercise 3 & 8: Filtering and event helpers
function filterEvents() {
  const sel = document.getElementById('categoryFilter')
  const category = sel ? sel.value : 'all'
  const filtered = category === 'all' ? [...eventsList] : eventsList.filter(e => e.category === category)
  displayEvents(filtered)
}

function handleSearch(e) {
  if (e.key === 'Enter') {
    const q = document.getElementById('eventSearch').value.toLowerCase()
    const filtered = eventsList.filter(ev => ev.name.toLowerCase().includes(q))
    displayEvents(filtered)
  }
}

// Exercise 3: Conditionals, Loops, Error Handling
function registerUser(id) {
  try {
    const ev = eventsList.find(x => x.id === id)
    if (!ev) throw new Error('Event not found')
    if (!ev.checkAvailability()) throw new Error('No seats available')
    // Exercise 2: use -- operator to manage seats
    ev.seats--
    totalRegistrations = trackedRegs()
    alert('Registered for ' + ev.name + ' (total ' + totalRegistrations + ')')
    console.log('Event data:', Object.entries(ev)) // Exercise 5: Object.entries
    filterEvents()
  } catch (err) {
    alert('Registration failed: ' + err.message)
  }
}

// Exercise 9: Async JS, Promises, Async/Await
async function getAnnouncements() {
  const loader = document.getElementById('loader')
  if (!loader) return
  loader.innerText = 'Loading announcements...'
  try {
    // simulate fetch with timeout
    const data = await new Promise((resolve) => setTimeout(() => resolve(['Gardening workshop added', 'Music Fest update', 'Volunteer drive']), 900))
    const list = document.getElementById('announcementList')
    if (list) {
      list.innerHTML = ''
      data.forEach(i => { const li = document.createElement('li'); li.innerText = i; list.appendChild(li) })
    }
    loader.innerText = 'Latest Announcements'
  } catch (e) {
    loader.innerText = 'Could not load announcements'
  }
}

// Exercise 6: Event Feedback with Events Handling
function validatePhone() {
  const ph = document.getElementById('phoneField')
  if (!ph) return true
  const v = ph.value.trim()
  const ok = /^[0-9]{10}$/.test(v)
  ph.style.borderColor = ok ? '#ccc' : 'red'
  return ok
}

// Exercise 8: Saving User Preferences
function showFee(selectEl) {
  const fees = { music: '0', food: '50', art: '20', workshop: '10' }
  const v = selectEl.value
  const out = document.getElementById('feeDisplay')
  if (out) out.innerText = fees[v] !== undefined ? (fees[v] === '0' ? 'Free' : '₹' + fees[v]) : 'TBD'
  if (v) localStorage.setItem('preferredEventType', v)
}
function loadPreferences() {
  const pref = localStorage.getItem('preferredEventType')
  if (pref) {
    const sel = document.getElementById('eventSelect')
    if (sel) sel.value = pref
    const fake = { value: pref }
    showFee(fake)
  }
}
function clearPreferences() {
  localStorage.removeItem('preferredEventType')
  sessionStorage.clear()
  const sel = document.getElementById('eventSelect')
  if (sel) sel.value = ''
  const fee = document.getElementById('feeDisplay')
  if (fee) fee.innerText = 'Free'
}

// Exercise 9: Geolocation for Event Mapping
function findNearby() {
  const out = document.getElementById('geoOutput')
  if (!out) return
  if (!navigator.geolocation) { out.innerText = 'Geolocation not supported'; return }
  out.innerText = 'Locating...'
  navigator.geolocation.getCurrentPosition(function (pos) {
    const lat = pos.coords.latitude.toFixed(5)
    const lon = pos.coords.longitude.toFixed(5)
    out.innerText = 'Latitude: ' + lat + ', Longitude: ' + lon
  }, function (err) {
    if (err.code === 1) out.innerText = 'Permission denied for location'
    else if (err.code === 3) out.innerText = 'Timeout getting location'
    else out.innerText = 'Location error: ' + err.message
  }, { enableHighAccuracy: true, timeout: 10000 })
}

// Exercise 6: enlarge gallery image on double click
function enlargeImage(img) {
  if (!img) return
  img.classList.toggle('enlarged')
}
function updateCharCount() {
  const box = document.getElementById('messageBox')
  const out = document.getElementById('charCount')
  if (box && out) out.innerText = box.value.length
}

// Exercise 11 & 12: Forms and AJAX/Fetch
async function submitRegistration(form) {
  const name = form.elements['fullName'].value
  const email = form.elements['userEmail'].value
  if (name.length < 3) { document.getElementById('formFeedback').innerText = 'Name is too short'; return }
  if (!validatePhone()) { document.getElementById('formFeedback').innerText = 'Fix phone before submit'; return }
  document.getElementById('formFeedback').innerText = 'Sending...'
  try {
    // simulate network POST
    const res = await fetch('https://jsonplaceholder.typicode.com/posts', { method: 'POST', body: JSON.stringify({ name, email }), headers: { 'Content-Type': 'application/json' } })
    const j = await res.json()
    document.getElementById('formFeedback').innerText = 'Success id:' + j.id
    const out = document.getElementById('confirmOutput')
    if (out) out.value = 'Registered: ' + name + ' (id ' + j.id + ')'
    form.reset()
    // form cleared — no longer dirty
    isFormDirty = false
    updateCharCount()
  } catch (e) {
    document.getElementById('formFeedback').innerText = 'Send failed'
  }
}

// Exercise 13: Debugging and Testing
// Console logs are present above; use DevTools to set breakpoints on functions like registerUser or submitRegistration

// Exercise 14: jQuery usage note
// Example: $('#registerBtn').click(...) is used as an alternative to addEventListener. jQuery can simplify DOM selectors and effects.

// Wire up UI on DOMContentLoaded
document.addEventListener('DOMContentLoaded', function () {
  const form = document.getElementById('regForm')
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault()
      submitRegistration(form)
    })
    form.addEventListener('input', function () { isFormDirty = true })
  }

  const search = document.getElementById('eventSearch')
  if (search) search.addEventListener('keydown', handleSearch)
  const filter = document.getElementById('categoryFilter')
  if (filter) filter.addEventListener('change', filterEvents)
  const phone = document.getElementById('phoneField')
  if (phone) phone.addEventListener('blur', validatePhone)
  const msg = document.getElementById('messageBox')
  if (msg) msg.addEventListener('keyup', updateCharCount)

  const clearBtn = document.getElementById('clearPrefs')
  if (clearBtn) clearBtn.addEventListener('click', clearPreferences)
  const nearbyBtn = document.getElementById('findNearby')
  if (nearbyBtn) nearbyBtn.addEventListener('click', findNearby)

  // gallery dblclick handlers
  document.querySelectorAll('.gallery-img').forEach(img => img.addEventListener('dblclick', function () { enlargeImage(this) }))

  loadPreferences()
  updateCharCount()
  filterEvents()
  getAnnouncements()

  const video = document.getElementById('promoVideo')
  if (video) video.addEventListener('canplay', function () { const vmsg = document.getElementById('videoMsg'); if (vmsg) vmsg.innerText = 'Video ready to play' })

  // small jQuery example for exercise 14
  if (typeof $ !== 'undefined') {
    $('#registerBtn').click(function () { console.log('Register button clicked (jQuery handler)') })
  }
})

// Warn user when leaving if the form has unsaved changes (Exercise 7)
window.addEventListener('beforeunload', function (e) {
  if (isFormDirty) {
    e.preventDefault()
    e.returnValue = 'You have unsaved changes. Are you sure you want to leave?'
    return e.returnValue
  }
})
