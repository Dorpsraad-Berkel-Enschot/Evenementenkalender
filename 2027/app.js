'use strict';

// Pas voor een nieuw kalenderjaar alleen deze configuratie aan.
const CONFIG = Object.freeze({
  year: 2027,
  apiUrl: 'https://script.google.com/macros/s/AKfycbz2LNFGOXk7UOp8OxZe5WbwwBSvfbzI0KM1E9I4cvKGl4FDAR6POjdSJyAIdmiCgC0/exec',
  version: '0.2.1',
  timeoutMs: 30000
});
const MONTHS = ['Januari','Februari','Maart','April','Mei','Juni','Juli','Augustus','September','Oktober','November','December'];
const dayFormat = new Intl.DateTimeFormat('nl-NL', {weekday:'short',timeZone:'UTC'});
const shortDate = new Intl.DateTimeFormat('nl-NL', {day:'numeric',month:'short',timeZone:'UTC'});
const statusEl = document.getElementById('status');
const eventsEl = document.getElementById('events');
const refreshEl = document.getElementById('refresh');
const updatedEl = document.getElementById('updated');
const searchEl = document.getElementById('search');
const monthEl = document.getElementById('month');
const clearEl = document.getElementById('clear');
let allEvents = [];
let loaded = false;
const expanded = new Set();
MONTHS.forEach((name, i) => monthEl.add(new Option(name, String(i+1))));
monthEl.add(new Option('Datum nog niet bekend', '13'));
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

const fullDate = new Intl.DateTimeFormat('nl-NL', {weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
function detailDate(event) {
  const start = parseDate(event.startDate), end = parseDate(event.endDate);
  if (!start) return eventMonth(event) === 13 ? 'Datum nog niet bekend' : `${MONTHS[eventMonth(event)-1]} ${CONFIG.year} – datum volgt`;
  return fullDate.format(start) + (end && end > start ? ' t/m ' + fullDate.format(end) : '');
}
function safeUrl(value) {
  try { const url = new URL(value); return ['https:','http:'].includes(url.protocol) && !url.username && !url.password ? url.href : ''; }
  catch { return ''; }
}
function renderEvent(event) {
  const item = el('li','event');
  const details = el('details','event-details');
  const summary = el('summary','event-summary');
  const date = el('div','date');
  const label = dateLabel(event);
  date.append(el('strong','',label.main),el('small','',label.sub));
  const body = el('div','event-body');
  body.append(el('span','event-title',event.title));
  if (event.location) body.append(el('p','location',event.location));
  if (event.provisional) body.append(el('p','provisional','Voorlopig evenement'));
  const chevron = el('span','chevron');
  chevron.setAttribute('aria-hidden','true');
  summary.append(date,body,chevron);
  const panel = el('div','detail-panel');
  const dl = el('dl');
  function field(name,value) {
    if (!value) return;
    dl.append(el('dt','',name),el('dd','',value));
  }
  field('Datum', detailDate(event));
  field('Tijd', [event.startTime,event.endTime].filter(Boolean).join(' – '));
  field('Locatie',event.location);
  field('Organisatie',event.organization);
  if (event.provisional) field('Status','Voorlopig – nog niet definitief bevestigd');
  panel.append(dl);
  if (event.description) panel.append(el('p','description',event.description));
  const url = safeUrl(event.infoUrl);
  if (url) {
    const link = el('a','info-link','Meer informatie ↗');
    link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label','Meer informatie over '+event.title+' (nieuw tabblad)');
    panel.append(link);
  }
  details.append(summary,panel);
  details.open = expanded.has(String(event.id));
  details.addEventListener('toggle',()=> {
    if (!details.isConnected) return;
    if (details.open) expanded.add(String(event.id)); else expanded.delete(String(event.id));
  });
  item.append(details);
  return item;
}

function normalize(value) {
  return String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('nl');
}
function applyFilters() {
  if (!loaded) return;
  const words = normalize(searchEl.value).trim().split(/\s+/).filter(Boolean);
  const month = Number(monthEl.value);
  const filtered = allEvents.filter(event => {
    const haystack = normalize([event.title,event.location,event.organization,event.description].join(' '));
    const matchesMonth = month === 13
  ? !parseDate(event.startDate)
  : !month || eventMonth(event) === month;

return matchesMonth && words.every(word => haystack.includes(word));
  });
  renderCalendar(filtered);
  statusEl.textContent = `${filtered.length} ${filtered.length === 1 ? 'evenement' : 'evenementen'}` + (words.length || month ? ` van ${allEvents.length}` : '');
  clearEl.disabled = !searchEl.value && !month;
}
searchEl.addEventListener('input',applyFilters);
monthEl.addEventListener('change',applyFilters);
clearEl.addEventListener('click',()=> { searchEl.value=''; monthEl.value='0'; expanded.clear(); applyFilters(); searchEl.focus(); });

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
  if (!events.length) fragment.append(el('p','empty',allEvents.length ? 'Geen evenementen gevonden. Pas je zoekopdracht of maandfilter aan.' : 'Er zijn nog geen evenementen gepubliceerd.'));
  eventsEl.replaceChildren(fragment);
}

async function loadCalendar() {
  refreshEl.disabled = true;
  loaded = false;
  searchEl.disabled = monthEl.disabled = clearEl.disabled = true;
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
    allEvents = data.events;
    loaded = true;
    searchEl.disabled = monthEl.disabled = false;
    applyFilters();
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
