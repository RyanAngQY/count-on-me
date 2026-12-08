import { agenda, assignments, contacts, moods, starters } from './school.js';

const view = document.querySelector('#view');
const modal = document.querySelector('#modal');
const modalContent = document.querySelector('#modal-content');
const closeButton = document.querySelector('#close-template').innerHTML;
const toast = document.querySelector('#toast');
const storageKey = 'count-on-me-demo-v1';
const tabs = ['today', 'companion', 'school', 'settings'];
const initialState = () => ({ name: 'Nova', tone: 'Warm', checkIn: true, mood: '', plan: null, done: [], eventSaved: false, lastRequest: '' });
const state = readState();
const messages = [];
let filter = 'all';
let activeTab = '';
let toastTimer;

function readState() {
  try { return { ...initialState(), ...JSON.parse(localStorage.getItem(storageKey)) }; }
  catch { return initialState(); }
}

function persist() {
  try { localStorage.setItem(storageKey, JSON.stringify(state)); }
  catch { notify('Changes will stay available for this session.'); }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

function notify(message) {
  window.clearTimeout(toastTimer);
  toast.hidden = false;
  toast.textContent = message;
  toastTimer = window.setTimeout(() => { toast.hidden = true; }, 3200);
}

function go(tab) {
  if (location.hash === `#${tab}`) render();
  else location.hash = tab;
}

function brandIcon() {
  return '<span class="brand-icon" aria-hidden="true"><i></i><i></i></span>';
}

function heading(title, description = '', kicker = '') {
  return `<div class="page-head">${kicker ? `<p class="kicker">${kicker}</p>` : ''}<h1>${title}</h1>${description ? `<p>${description}</p>` : ''}</div>`;
}

function actionButton(label, action, id = '', style = 'btn secondary') {
  return `<button type="button" class="${style}" data-action="${action}"${id ? ` data-id="${id}"` : ''}>${label}</button>`;
}

function sectionHeading(title, extra = '') {
  return `<div class="section-heading"><h2>${title}</h2>${extra}</div>`;
}

function row({ id, icon, tone = '', title, meta, status = '', action = 'details' }) {
  return `<button type="button" class="row" data-action="${action}" data-id="${id}">
    <span class="row-icon ${tone}" aria-hidden="true">${icon}</span><span class="row-copy"><span class="row-title">${title}</span><span class="row-meta">${meta}</span></span>
    ${status ? `<span class="badge ${tone}">${status}</span>` : ''}</button>`;
}

function agendaRow(item) {
  return row({ ...item, meta: `${item.time} · ${item.context}`, status: item.id === 'makers' && state.eventSaved ? 'Saved' : item.status });
}

function assignmentRow(item) {
  const complete = state.done.includes(item.id);
  return row({ ...item, icon: complete ? '✓' : '▤', tone: complete ? 'mint' : 'lilac', meta: item.due, status: complete ? 'Done' : item.priority });
}

function today() {
  const latest = moods.find((mood) => mood.id === state.mood);
  const pending = assignments.filter((assignment) => !state.done.includes(assignment.id));
  return `${heading('Hey, Maya.', 'Here’s what’s happening at school today.', 'Monday, 7 December')}
    <section class="hero" aria-labelledby="hero-title">
      <div class="hero-content"><div class="hero-label"><span aria-hidden="true">✦</span>${escapeHtml(state.name)}, your companion</div>
        <h2 id="hero-title">Let’s reset your day.</h2><p>Make room for what matters, one doable step at a time.</p>
        ${actionButton('Reset my day', 'starter', 'reset', 'btn light')}</div>
      <div class="orb-stage" aria-hidden="true"><div class="orbit"></div><div class="orbit second"></div><span class="star one">✦</span><span class="star two">✧</span><span class="star three">✦</span><div class="orb"><i></i><i></i></div></div>
    </section>
    <div class="dashboard-grid">
      <div class="dashboard-side">
        ${state.plan ? `<section class="card">${sectionHeading('Your saved plan', actionButton('Review', 'saved-plan', '', 'text-link'))}<p class="subtext">${escapeHtml(state.plan[0].title)}</p></section>` : ''}
        <section class="card">${sectionHeading('Today’s schedule', '<a class="text-link" href="#school">View school</a>')}<div class="rows">${agenda.map(agendaRow).join('')}</div></section>
      </div>
      <div class="dashboard-side">
        ${state.checkIn ? `<section class="card">${sectionHeading('How’s today feeling?')}<p class="subtext">${latest ? `Last check-in: ${latest.label}.` : 'Pick what feels closest. You can change it anytime.'}</p><div class="mood-grid">${moods.map((mood) => `<button type="button" class="mood" data-action="mood" data-id="${mood.id}" aria-pressed="${state.mood === mood.id}"><span aria-hidden="true">${mood.icon}</span>${mood.label}</button>`).join('')}</div></section>` : ''}
        <section class="card">${sectionHeading('Coming up')}<div class="rows">${pending.length ? pending.slice(0, 2).map(assignmentRow).join('') : '<p class="subtext">All sample assignments are marked complete.</p>'}</div></section>
      </div>
    </div>`;
}

function companion() {
  const renderedMessages = messages.map((message) => `<div class="bubble ${message.role === 'user' ? 'user' : ''}">${escapeHtml(message.text)}</div>
      ${message.actions?.length ? `<div class="message-actions">${message.actions.map(([label, action, id]) => actionButton(label, action, id, 'chip')).join('')}</div>` : ''}`).join('');
  return `${heading('Companion', 'Ask about your day, make a plan, or talk through how school is going.')}
    <section class="card chat-card" aria-label="Companion chat">
      <div class="chat-header">${brandIcon()}<div><strong>${escapeHtml(state.name)}</strong><p>Demo companion · scripted replies</p></div></div>
      <div class="messages" id="messages" role="log" aria-label="Conversation">
        ${renderedMessages || '<div class="bubble">Hey, Maya. I can help with your schedule, catch-up work or a rough day. What would you like to do?</div>'}
      </div>
      <form class="composer" id="composer"><input id="chat-input" type="text" aria-label="Message your companion" placeholder="Ask about your day…" maxlength="300" required><button type="submit" class="btn primary">Send</button></form>
    </section>
    <div class="quick-actions">${starters.map((starter) => actionButton(`${starter.icon} ${starter.label}`, 'starter', starter.id, 'chip')).join('')}</div>
    <p class="chat-foot">Use the sample scenario. Your typed chat stays in this session.</p>`;
}

function school() {
  const filters = [['all', 'All'], ['classes', 'Classes'], ['work', 'Schoolwork'], ['events', 'Events']];
  const filtered = filter === 'classes' ? agenda.filter((item) => item.category === 'Class') : filter === 'events' ? agenda.filter((item) => item.category === 'Campus event') : agenda;
  return `${heading('School', 'Your sample timetable, assignments and campus events.')}
    <div class="quick-actions school-filters" aria-label="Filter school items">${filters.map(([id, label]) => `<button class="chip" type="button" data-action="filter" data-id="${id}" aria-pressed="${filter === id}">${label}</button>`).join('')}</div>
    <div class="school-grid">
      ${filter !== 'work' ? `<section class="card">${sectionHeading(filter === 'events' ? 'Campus events' : 'Monday, 7 December')}<div class="rows">${filtered.map(agendaRow).join('')}</div></section>` : ''}
      ${['all', 'work'].includes(filter) ? `<section class="card">${sectionHeading('Schoolwork')}<div class="rows">${assignments.map(assignmentRow).join('')}</div></section>` : ''}
    </div>`;
}

function settings() {
  return `${heading('Settings', 'Choose how your companion talks to you and when you see check-ins.')}
    <section class="card settings-card">${sectionHeading('Make it yours')}
      <form id="preferences">
        <label class="field">Companion name<input type="text" name="name" value="${escapeHtml(state.name)}" maxlength="25" required></label>
        <label class="field">Response style<select name="tone">${['Warm', 'Direct'].map((tone) => `<option${state.tone === tone ? ' selected' : ''}>${tone}</option>`).join('')}</select></label>
        <label class="field check-toggle"><input name="checkIn" type="checkbox"${state.checkIn ? ' checked' : ''}><span>Show a wellbeing check-in on Today</span></label>
        <button class="btn primary" type="submit">Save preferences</button>
      </form>
    </section>
    <section class="card settings-card" style="margin-top: 14px">${sectionHeading('Demo data')}
      <p class="fine-print">The timetable, attendance and contacts are fictional. Preferences, the latest check-in and plan are stored on this device or browser.</p>
      ${state.lastRequest ? `<p class="fine-print" style="margin-top: 8px">Last simulated handoff: ${escapeHtml(state.lastRequest)}.</p>` : ''}
      <div class="form-actions">${actionButton('Reset sample data', 'reset-demo', '', 'btn outline')}</div>
    </section>`;
}

function render() {
  const requested = location.hash.slice(1);
  const tab = tabs.includes(requested) ? requested : 'today';
  const changed = tab !== activeTab;
  activeTab = tab;
  for (const link of document.querySelectorAll('[data-tab]')) {
    if (link.dataset.tab === tab) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  view.innerHTML = ({ today, companion, school, settings })[tab]();
  if (changed) {
    window.scrollTo(0, 0);
    view.focus({ preventScroll: true });
  }
  const log = document.querySelector('#messages');
  if (log) log.scrollTop = log.scrollHeight;
}

function addMessage(text, actions = []) {
  messages.push({ role: 'assistant', text, actions });
  if (messages.length > 50) messages.splice(0, 2);
}

function respond(message, intent = '') {
  messages.push({ role: 'user', text: message });
  const query = message.toLowerCase();
  const warm = state.tone === 'Warm';
  if (intent === 'reset' || /reset|overwhelm|too much|behind|45 min|\d+\s*(minutes?|mins?)|\d+\s*m\b/.test(query)) {
    const match = /\b(\d{1,3})\s*(?:minutes?|mins?|m)\b/.exec(query);
    addMessage(`${warm ? 'Let’s make the next step smaller. ' : ''}Your lab prep is due tomorrow, and Design Studio starts at 14:00. We can make a plan for the time you have.`, [['Build a plan', 'plan', match ? match[1] : '45'], ['Review lab prep', 'details', 'prep'], ['Reach someone', 'contacts']]);
  } else if (intent === 'missed' || /missed|absent|catch|attendance/.test(query)) {
    addMessage('The sample register shows Engineering Lab marked absent. Lab 2 covered the stress–strain curve. Start by sketching one curve and writing one question for the tutor.', [['See lab details', 'details', 'lab'], ['Draft a message', 'draft', 'tutor']]);
  } else if (intent === 'event' || /event|club|makers|campus/.test(query)) {
    addMessage('Makers Club open studio runs from 18:30 to 20:00 at the Innovation Hub. Design Studio starts at 14:00, and the sample schedule has no other evening class. You can drop in during the session.', [['Open event', 'details', 'makers'], ['Make time for it', 'plan', '45']]);
  } else if (intent === 'person' || /support|adviser|advisor|counsell?or|tutor|friend|reach|someone/.test(query)) {
    addMessage('Who would you prefer to talk to? You can review and edit the message before trying the demo handoff.', [['See support options', 'contacts'], ['Draft to a friend', 'draft', 'friend']]);
  } else if (/rough|stress|struggl|anxious|tired|sad|exhaust|bad week/.test(query)) {
    addMessage(warm ? 'I’m glad you said something. Would it help to make school feel more manageable, or is there someone you’d like to talk to?' : 'Choose a smaller plan or reach someone you trust.', [['Build a plan', 'plan', '20'], ['Reach someone', 'contacts']]);
  } else if (/today|schedule|room|class|where|deadline|due|work|assignment|next/.test(query)) {
    addMessage('Design Studio is at 14:00 in Studio 3. Bring your sketches. Lab 2 preparation is due tomorrow at 10:00.', [['See the schedule', 'open-school'], ['Open lab prep', 'details', 'prep']]);
  } else {
    addMessage('I can help with the sample schedule, a missed lab, or planning a difficult day. Which one would you like to try?', [['Reset my day', 'starter', 'reset'], ['Catch me up', 'starter', 'missed'], ['Reach someone', 'contacts']]);
  }
  go('companion');
}

function saveMood(id) {
  const mood = moods.find((item) => item.id === id);
  if (!mood) return;
  state.mood = id;
  persist();
  messages.push({ role: 'user', text: `I’m feeling ${mood.label.toLowerCase()} today.` });
  const rough = ['rough', 'stretched'].includes(id);
  addMessage(rough ? 'Thanks for checking in. Would a smaller plan help, or would you prefer to talk to someone?' : 'Thanks for checking in. We can look at what’s next or make a little room in your day.', rough
    ? [['Build a smaller plan', 'plan', '20'], ['Reach someone', 'contacts']]
    : [['See my schedule', 'open-school'], ['Build a plan', 'plan', '45']]);
  go('companion');
}

function showModal(title, body) {
  modalContent.innerHTML = `<div class="modal-head"><h2 id="modal-title">${title}</h2>${closeButton}</div><div class="modal-body">${body}</div>`;
  if (!modal.open) modal.showModal();
}

function showDetails(id) {
  const event = agenda.find((item) => item.id === id);
  const task = assignments.find((item) => item.id === id);
  const item = event || task;
  if (!item) return;
  let actions = '';
  if (id === 'lab') actions = actionButton('Draft to tutor', 'draft', 'tutor');
  if (id === 'makers') actions = actionButton(state.eventSaved ? 'Remove from saved events' : 'Save campus event', 'event-save');
  if (task) actions = actionButton(state.done.includes(id) ? 'Mark as open' : 'Mark complete', 'complete', id, 'btn primary');
  showModal(item.title, `<p class="fine-print">${event ? `${event.time} · ${event.context}` : task.due}</p><p>${item.detail}</p>${actions ? `<div class="form-actions">${actions}</div>` : ''}`);
}

function planFor(minutes) {
  const available = Number(minutes);
  const time = Number.isFinite(available) ? Math.max(5, Math.min(120, available)) : 45;
  const beforeClass = Math.min(time, 45);
  const task = assignments.find((assignment) => !state.done.includes(assignment.id));
  const work = Math.min(task?.minutes || 10, Math.max(5, beforeClass - 10));
  const buffer = Math.max(0, beforeClass - work);
  const firstStep = { title: `${work} min · ${task?.title || 'Review design sketches'}`, detail: task ? task.detail : 'Choose one sketch to take into Design Studio.' };
  const remaining = buffer ? `${buffer} min available for a break and the walk to class.` : 'Head to class once you finish the brief step.';
  return [firstStep, { title: '14:00 · Go to Design Studio', detail: `${remaining} Bring your sketches.` }, { title: '18:30–20:00 · Makers Club', detail: 'The open studio is drop-in. Keep it on your schedule if you still feel like going.' }];
}

function showPlan(minutes, saved = false) {
  const plan = saved ? state.plan : planFor(minutes);
  if (!plan) return;
  const entries = plan.map((item) => `<li><strong>${escapeHtml(item.title)}</strong><span>${escapeHtml(item.detail)}</span></li>`).join('');
  showModal(saved ? 'Your saved plan' : 'Reset my day', `<p>${saved ? 'Saved on this device for the sample day.' : 'A plan for your next class and the rest of the day.'}</p><ol class="plan-list">${entries}</ol>
    <div class="form-actions">${saved ? '' : actionButton('Save this plan', 'save-plan', minutes, 'btn primary')}${actionButton('Ask someone for help', 'contacts')}</div>`);
}

function showContacts() {
  const list = Object.entries(contacts).map(([id, contact]) => row({ id, title: contact.title, meta: contact.detail, icon: '✉', action: 'draft' })).join('');
  showModal('Reach someone', `<p>Choose who you’d like to contact. The prototype uses sample recipients.</p><div class="rows">${list}</div>`);
}

function showDraft(id) {
  const person = contacts[id];
  if (!person) return;
  showModal('Review your message', `<form id="request-form" data-id="${id}"><p class="fine-print">To ${person.title} · Demo handoff</p><label class="field" style="margin-top: 10px">Your message<textarea name="draft" maxlength="600" required>${escapeHtml(person.draft)}</textarea></label><p class="fine-print">Submitting this draft simulates the handoff inside Count on Me.</p><div class="form-actions"><button class="btn primary" type="submit">Send demo message</button></div></form>`);
}

const actions = {
  starter(id) { const starter = starters.find((item) => item.id === id); if (starter) respond(starter.label, id); },
  mood: saveMood,
  filter(id) { filter = id; render(); view.querySelector(`[data-id="${id}"]`)?.focus(); },
  details: showDetails,
  contacts: showContacts,
  draft: showDraft,
  plan: showPlan,
  'saved-plan'() { showPlan('', true); },
  'save-plan'(id) { state.plan = planFor(id); persist(); modal.close(); notify('Plan saved. Find it on Today.'); },
  'open-school'() { filter = 'all'; go('school'); },
  'event-save'() {
    state.eventSaved = !state.eventSaved;
    persist(); render(); showDetails('makers');
    notify(state.eventSaved ? 'Campus event saved.' : 'Campus event removed from saved events.');
  },
  complete(id) {
    state.done = state.done.includes(id) ? state.done.filter((item) => item !== id) : [...state.done, id];
    persist(); render(); showDetails(id);
    notify(state.done.includes(id) ? 'Assignment marked complete.' : 'Assignment marked open.');
  },
  'reset-demo'() {
    showModal('Reset sample data?', `<p>This clears your saved plan, preferences, check-in and demo activity on this device.</p><div class="form-actions">${actionButton('Reset sample data', 'confirm-reset', '', 'btn primary')}</div>`);
  },
  'confirm-reset'() {
    Object.assign(state, initialState());
    messages.length = 0;
    filter = 'all';
    persist(); modal.close(); go('today'); notify('Sample data reset.');
  },
};

document.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (button) actions[button.dataset.action]?.(button.dataset.id);
  if (event.target === modal) {
    const bounds = modal.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) modal.close();
  }
});

document.addEventListener('submit', (event) => {
  const form = event.target;
  if (!['composer', 'preferences', 'request-form'].includes(form.id)) return;
  event.preventDefault();
  if (form.id === 'composer') {
    const field = form.querySelector('input');
    const message = field.value.trim();
    if (message) {
      respond(message);
      document.querySelector('#chat-input')?.focus({ preventScroll: true });
    }
  } else if (form.id === 'preferences') {
    const data = new FormData(form);
    state.name = data.get('name').trim() || 'Nova';
    state.tone = data.get('tone');
    state.checkIn = data.has('checkIn');
    persist(); render(); notify('Preferences saved.');
  } else {
    const draft = form.elements.namedItem('draft');
    if (!draft.value.trim()) { draft.focus(); notify('Write a message to continue.'); return; }
    state.lastRequest = contacts[form.dataset.id].title;
    persist(); modal.close(); notify(`Demo handoff completed for ${state.lastRequest}.`);
  }
});

window.addEventListener('hashchange', render);
render();

if ('serviceWorker' in navigator && location.protocol === 'https:' && location.hostname !== 'appassets.androidplatform.net') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
