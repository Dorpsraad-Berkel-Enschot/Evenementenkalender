'use strict';

// Pas voor een nieuw kalenderjaar alleen deze configuratie aan.
const CONFIG = Object.freeze({
  year: 2027,
  apiUrl: 'https://script.google.com/macros/s/AKfycbz2LNFGOXk7UOp8OxZe5WbwwBSvfbzI0KM1E9I4cvKGl4FDAR6POjdSJyAIdmiCgC0/exec',
  version: '0.1.0',
  timeoutMs: 30000
});
const MONTHS = ['Januari','Februari','Maart','April','Mei','Juni','Juli','Augustus','September','Oktober','November','December'];
const dayFormat = new Intl.DateTimeFormat('nl-NL', {weekday:'short',timeZone:'UTC'});
const shortDate = new Intl.DateTimeFormat('nl-NL', {day:'numeric',month:'short',timeZone:'UTC'});
const statusEl = document.getElementById('status');
const eventsEl = document.getElementById('events');
const refreshEl = document.getElementById('refresh');
const updatedEl = document.getElementById('updated');
const title = `Evenementenkalender ${CONFIG.year}`;
document.title = title;
document.getElementById('calendar-title').textContent = title;
document.getElementById('version').textContent = `Pilot v${CONFIG.version}`;

function el(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value !== undefined) node.textContent = String(value);
  return node;
}

function parseDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(value + 'T12:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0,10) === value ? date : null;
}

function eventMonth(event) {
  const start = parseDate(event.startDate);
  if (start) return start.getUTCMonth() + 1;
  return Number.isInteger(event.month) && event.month >= 1 && event.month <= 12 ? event.month : 13;
}

function dateLabel(event) {
  const start = parseDate(event.startDate);
  const end = parseDate(event.endDate);
  if (!start) return { main: '—', sub: 'Datum volgt' };
  const firstDay = dayFormat.format(start);
  if (!end || end <= start) return {main: String(start.getUTCDate()).padStart(2,'0'), sub: firstDay};
  const sameMonth = start.getUTCMonth() === end.getUTCMonth() && start.getUTCFullYear() === end.getUTCFullYear();
  return {
    main: sameMonth ? `${start.getUTCDate()}–${end.getUTCDate()}` : `${shortDate.format(start)} – ${shortDate.format(end)}${start.getUTCFullYear() !== end.getUTCFullYear() ? ' ' + end.getUTCFullYear() : ''}`,
    sub: `${firstDay}–${dayFormat.format(end)}`
  };
}

function renderEvent(event) {
  const item = el('li','event');
  const date = el('div','date');
  const label = dateLabel(event);
  date.append(el('strong','',label.main),el('small','',label.sub));
  const body = el('div','event-body');
  body.append(el('h3','',event.title));
  if (event.location) body.append(el('p','location',event.location));
  if (event.provisional) body.append(el('p','provisional','Voorlopig evenement'));
  item.append(date,body);
  return item;
}

function renderCalendar(events) {
  const groups = new Map();
  const sorted = [...events].sort((a,b) => {
    const monthDiff = eventMonth(a) - eventMonth(b);
    if (monthDiff) return monthDiff;
    return (a.startDate || '9999').localeCompare(b.startDate || '9999') ||
      (a.startTime || '99:99').localeCompare(b.startTime || '99:99') ||
      a.title.localeCompare(b.title,'nl');
  });
  for (const event of sorted) {
    const month = eventMonth(event);
    if (!groups.has(month)) groups.set(month,[]);
    groups.get(month).push(event);
  }
  const fragment = document.createDocumentFragment();
  for (const [month, list] of groups) {
    const section = el('section','month');
    const heading = el('h2','',month === 13 ? 'Datum nog niet bekend' : `${MONTHS[month-1]} ${CONFIG.year}`);
    const ul = el('ul');
    list.forEach(event => ul.append(renderEvent(event)));
    section.append(heading,ul);
    fragment.append(section);
  }
  if (!events.length) fragment.append(el('p','','Er zijn nog geen evenementen gepubliceerd.'));
  eventsEl.replaceChildren(fragment);
}

async function loadCalendar() {
  refreshEl.disabled = true;
  eventsEl.setAttribute('aria-busy','true');
  statusEl.classList.remove('error');
  statusEl.textContent = 'Evenementen laden…';
  updatedEl.textContent = '';
  eventsEl.replaceChildren();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CONFIG.timeoutMs);
  try {
    const url = new URL(CONFIG.apiUrl);
    url.searchParams.set('_', String(Date.now()));
    const response = await fetch(url, {signal:controller.signal, cache:'no-store', credentials:'omit'});
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (data.success !== true || data.year !== CONFIG.year || !Array.isArray(data.events)) throw new Error('Onverwachte API-uitvoer of kalenderjaar.');
    if (!data.events.every(event => event && typeof event.title === 'string')) throw new Error('Ongeldige evenementgegevens.');
    renderCalendar(data.events);
    statusEl.textContent = `${data.events.length} ${data.events.length === 1 ? 'evenement' : 'evenementen'}`;
    const updated = new Date(data.updatedAt);
    if (Number.isFinite(updated.getTime())) updatedEl.textContent = 'Gegevens opgehaald: ' + updated.toLocaleString('nl-NL',{timeZone:'Europe/Amsterdam'});
  } catch (error) {
    console.error('Kalender laden mislukt:',error);
    statusEl.classList.add('error');
    statusEl.textContent = 'De evenementenkalender kan momenteel niet worden geladen. Probeer opnieuw.';
  } finally {
    clearTimeout(timer);
    eventsEl.setAttribute('aria-busy','false');
    refreshEl.disabled = false;
  }
}
refreshEl.addEventListener('click',loadCalendar);
loadCalendar();
