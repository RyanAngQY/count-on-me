import { agenda, assignments, contacts, moods, starters, timetable, upcomingEvents } from './school.js';

const urgentLanguage =
  /\b(?:(?:kill|hurt|harm|unalive) (?:myself|himself|herself|themself|themselves)|end (?:my|his|her|their) life|(?:want(?:s)?|going) to die|wanting to die|i am suicidal|i['’]m suicidal|feel(?:s|ing)? suicidal|(?:can(?:not|['’]t)|might not) stay safe|(?:cut|injure) myself|(?:took|taken) an overdose|overdosed|(?:thinking (?:about|of)|plan(?:ning)? on|considering|committing) (?:\w+ )?suicide|(?:want|wish) (?:i (?:was|were) dead|i (?:wouldn['’]t|didn['’]t) wake up)|wish to die|(?:don['’]t|do not) want to live(?: anymore)?|(?:i['’]d|i would) be better off dead)\b/i;
const clinicalRequest =
  /\b(?:diagnos\w*|(?:am i|do i have|could i have) (?:depress\w*|anxiety|adhd|bipolar\w*|ocd|ptsd)|(?:what|which|should i|can i|how (?:much|many))[^?.!]{0,50}\b(?:medication|meds|antidepressants?|dose|pills?)|(?:be|act as|pretend to be) (?:my|a) (?:therapist|psychologist|psychiatrist))\b/i;

const supportPatterns = [
  ['listen', /\b(?:just (?:need|want) to (?:talk|vent)|can i vent|hear me out|just listen|please listen|want to be heard|(?:no|don['’]t want) advice|get (?:this|it) off my chest)\b/i],
  ['peer', /\b(?:check in on|how (?:can|do) (?:we|i) (?:include|help|support)|(?:what|how) (?:can|should|could|do) i (?:say|text|message))\b[^.!?]{0,85}\b(?:friend|classmate|mate|peer|roommate|lab partner|teammate)\b/i],
  ['loss', /\b(?:my .{1,24} (?:died|passed away)|we broke up|i['’]m grieving|after the funeral)\b/i],
  ['reach', /\b(?:feel(?:s)? weak|be a burden|asking for help (?:is|feels)|don['’]t know how to tell anyone|judg\w* me for (?:asking|needing) help)\b/i],
  ['step', /\b(?:calm(?:ing)? (?:down|step)|settle my nerves|feel (?:steadier|more grounded|more settled)|take a breather|ways? to decompress)\b/i],
  ['pressure', /\b(?:judg\w* me|feel like (?:a failure|a disappointment|a letdown)|scared .*? (?:laugh|judge)|feel (?:guilty|ashamed|stupid|embarrassed))\b/i],
  ['belonging', /\b(?:feel(?:ing)? (?:left out|lonely|invisible|excluded)|nobody (?:chose|invited) me|i don['’]t (?:belong|fit in)|i['’]m lonely)\b/i],
  ['overload', /\b(?:overwhelm\w*|anxious|stressed|exhausted|drained|running on empty|feeling (?:low|sad)|rough (?:day|week)|bad week|too much to handle)\b/i],
];

const reach = ['See support options', 'contacts'];
const smallStep = ['One small step', 'support-step'];
const copy = {
  listen: {
    warm: 'I can listen. Take your time. What would you like to get off your chest?',
    direct: 'I’ll listen. Where would you like to start?',
    actions: [],
  },
  overload: {
    warm: 'It sounds like a lot has been landing on you at once. What feels heaviest right now?',
    direct: 'That sounds like a lot to carry. What’s weighing on you most?',
    actions: [smallStep, reach],
  },
  pressure: {
    warm: 'It sounds like you’ve been hard on yourself through this. What part of it has stayed with you?',
    direct: 'That sounds like a hard moment. What’s been on your mind since?',
    actions: [reach],
  },
  belonging: {
    warm: 'Feeling on the outside can really hurt. When did you notice that feeling most?',
    direct: 'Feeling left out can be painful. What happened?',
    actions: [reach],
  },
  reach: {
    warm: 'It makes sense to feel unsure about bringing it up. You can ask for support and share as much as you feel comfortable with. Would it help to find a few words to start?',
    direct: 'You can start with one sentence about what you need. Who might feel easiest to reach out to?',
    actions: [reach, ['Draft to a friend', 'draft', 'friend']],
  },
  peer: {
    warm: 'You could check in privately and give them room to choose. Try “Hey, I was thinking of you. Want to talk or sit together for a bit? Either is okay.”',
    direct: 'Ask privately and leave the choice with them. Try “Want company today? Happy to listen if you feel like talking.”',
    actions: [],
  },
  step: {
    warm: 'We can keep it small. Would you like one simple thing to try right now?',
    direct: 'Would one short pause feel manageable right now?',
    actions: [smallStep, reach],
  },
  loss: {
    warm: 'That sounds like a painful loss. If you’d like to talk about it, what’s on your mind today?',
    direct: 'That sounds painful. What has today been like for you?',
    actions: [reach],
  },
  general: {
    warm: 'Thanks for telling me. You can take this at your own pace. What would you like me to understand?',
    direct: 'I hear you. What would be helpful to talk through?',
    actions: [reach],
  },
  urgent: {
    warm: 'I’m glad you spoke up. If you or someone else is in immediate danger or might act on thoughts of self-harm, call local emergency services now. Tell a trusted person nearby what’s happening so they can help right away.',
    actions: [],
  },
  clinical: {
    warm: 'A qualified mental health professional can help with assessment or treatment questions. I can listen or help you draft what you’d like to ask.',
    actions: [reach],
  },
};

function supportGuard(message) {
  const normalized = message.replace(/\s+/g, ' ');
  if (urgentLanguage.test(normalized)) return 'urgent';
  if (clinicalRequest.test(normalized)) return 'clinical';
  return '';
}

function supportHint(message) {
  return supportPatterns.find(([, pattern]) => pattern.test(message))?.[0] || '';
}

function supportReply(kind, tone) {
  const reply = Object.hasOwn(copy, kind) ? copy[kind] : copy.general;
  return { text: tone === 'Direct' && reply.direct ? reply.direct : reply.warm, actions: reply.actions };
}

const view = document.querySelector('#view');
const modal = document.querySelector('#modal');
const modalContent = document.querySelector('#modal-content');
const closeButton = document.querySelector('#close-template').innerHTML;
const toast = document.querySelector('#toast');
const storageKey = 'count-on-me-demo-v1';
const tabs = ['today', 'companion', 'school', 'settings'];
const classes = timetable[0].lessons;
const campusEvents = [...agenda.filter((item) => item.category === 'Campus event'), ...upcomingEvents];
const initialState = () => ({
  name: 'Nova', tone: 'Warm', checkIn: true, mood: '', plan: null, done: [], savedEvents: [], lastRequest: '',
  hobbies: [], attendanceCheckIn: true, attendance: {}, acknowledgedAbsences: [],
});
const state = readState();
const messages = [];
let filter = 'timetable';
let timetableDay = 0;
let activeTab = '';
let toastTimer;
let replyPending = false;
const localModel = ['http://127.0.0.1:8789', 'http://localhost:8789'].includes(location.origin);
const browserModelAvailable = document.documentElement.hasAttribute('data-browser-model');
let companionLabel = localModel ? 'Connecting to local AI…' : 'Demo companion · scripted replies';
let browserModel;
let modelLoading = false;
let modelDownloadLabel = 'Load tuned AI';

function readState() {
  try {
    const { eventSaved, ...previous } = JSON.parse(localStorage.getItem(storageKey)) || {};
    return { ...initialState(), savedEvents: eventSaved ? ['makers'] : [], ...previous };
  }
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
  return `<button type="button" class="${style}" data-action="${action}"${id ? ` data-id="${escapeHtml(id)}"` : ''}>${label}</button>`;
}

function sectionHeading(title, extra = '') {
  return `<div class="section-heading"><h2>${title}</h2>${extra}</div>`;
}

function row({ id, icon, tone = '', title, meta, status = '', action = 'details' }) {
  const content = `<span class="row-icon ${tone}" aria-hidden="true">${icon}</span><span class="row-copy"><span class="row-title">${title}</span><span class="row-meta">${meta}</span></span>
    ${status ? `<span class="badge ${tone}">${status}</span>` : ''}`;
  return action ? `<button type="button" class="row" data-action="${action}" data-id="${id}">${content}</button>` : `<div class="row">${content}</div>`;
}

function attendanceStatus(item) {
  return state.attendance[item.id] || item.status;
}

function scheduledItem(item) {
  const time = item.end ? `${item.time}–${item.end}` : item.time;
  return [item.date, time, item.context].filter(Boolean).join(' · ');
}

function agendaRow(item) {
  if (item.category === 'Class') {
    const status = attendanceStatus(item);
    return row({ ...item, meta: scheduledItem(item), status, tone: status === 'Marked absent' ? 'rose' : 'lilac' });
  }
  return row({ ...item, meta: scheduledItem(item), status: state.savedEvents.includes(item.id) ? 'Saved' : item.status });
}

function assignmentRow(item) {
  const complete = state.done.includes(item.id);
  return row({ ...item, icon: complete ? '✓' : '▤', tone: complete ? 'mint' : 'lilac', meta: item.due, status: complete ? 'Done' : item.priority });
}

function normaliseInterest(value) {
  return value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

function parseHobbies(value) {
  const seen = new Set();
  const hobbies = [];
  for (const part of value.split(/[,\n]+/)) {
    const hobby = part.trim().replace(/[.!?]+$/, '');
    const key = normaliseInterest(hobby);
    if (!key || hobby.length > 36 || seen.has(key)) continue;
    seen.add(key);
    hobbies.push(hobby);
    if (hobbies.length === 8) break;
  }
  return hobbies;
}

function eventMatches() {
  return campusEvents.flatMap((event) => {
    const interests = state.hobbies.filter((hobby) => {
      const term = ` ${normaliseInterest(hobby)} `;
      return event.hobbies.some((tag) => term.includes(` ${tag} `));
    });
    return interests.length ? [{ event, interests }] : [];
  });
}

function interestsCard() {
  const matches = eventMatches();
  const description = state.hobbies.length
    ? `Based on ${escapeHtml(state.hobbies.join(', '))}.`
    : 'Save a hobby to get campus suggestions that fit.';
  return `<section class="card">${sectionHeading('For your interests', actionButton(state.hobbies.length ? 'Edit hobbies' : 'Add hobbies', 'hobbies', '', 'text-link'))}
    <p class="subtext">${description}</p>
    ${matches.length ? `<div class="rows matching-events">${matches.map(({ event }) => agendaRow(event)).join('')}</div>` : ''}
    ${state.hobbies.length && !matches.length ? `<div class="form-actions">${actionButton('Browse sample events', 'open-events', '', 'text-link')}</div>` : ''}
  </section>`;
}

function missedClassNotice() {
  if (!state.attendanceCheckIn) return '';
  const missed = classes.find((item) => attendanceStatus(item) === 'Marked absent' && !state.acknowledgedAbsences.includes(item.id));
  if (!missed) return '';
  return `<section class="card absence-notice" aria-labelledby="missed-check-in">
    <div class="absence-copy"><h2 id="missed-check-in">Missed-class check-in</h2>
      <p>The sample register marked you absent for ${missed.title}. ${state.checkIn ? 'How are you doing?' : 'Your class recap is available when you’re ready.'}</p></div>
    <div class="absence-actions">
      ${state.checkIn ? actionButton('Check in', 'absence-check-in', missed.id, 'btn primary') : ''}
      ${actionButton('Catch up', 'catch-up', missed.id)}
      ${actionButton('Dismiss', 'dismiss-absence', missed.id, 'text-link')}
    </div>
  </section>`;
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
    ${missedClassNotice()}
    <div class="dashboard-grid">
      <div class="dashboard-side">
        ${state.plan ? `<section class="card">${sectionHeading('Your saved plan', actionButton('Review', 'saved-plan', '', 'text-link'))}<p class="subtext">${escapeHtml(state.plan[0].title)}</p></section>` : ''}
        <section class="card">${sectionHeading('Today’s schedule', actionButton('View timetable', 'open-timetable', '0', 'text-link'))}<div class="rows">${agenda.map(agendaRow).join('')}</div></section>
        ${interestsCard()}
      </div>
      <div class="dashboard-side">
        ${state.checkIn ? `<section class="card">${sectionHeading('How’s today feeling?')}<p class="subtext">${latest ? `Last check-in: ${latest.label}.` : 'Pick what feels closest. You can change it anytime.'}</p>${moodChoices()}</section>` : ''}
        <section class="card">${sectionHeading('Coming up')}<div class="rows">${pending.length ? pending.slice(0, 2).map(assignmentRow).join('') : '<p class="subtext">All sample assignments are marked complete.</p>'}</div></section>
      </div>
    </div>`;
}

function companion() {
  const renderedMessages = messages.map((message) => `<div class="bubble ${message.role === 'user' ? 'user' : ''}">${escapeHtml(message.text)}</div>
      ${message.actions?.length ? `<div class="message-actions">${message.actions.map(([label, action, id]) => actionButton(label, action, id, 'chip')).join('')}</div>` : ''}`).join('');
  return `${heading('Companion', 'Talk through what’s on your mind, find someone to reach out to, or get help with your day.')}
    <section class="card chat-card" aria-label="Companion chat">
      <div class="chat-header">${brandIcon()}<div><strong>${escapeHtml(state.name)}</strong><p id="companion-mode">${escapeHtml(companionLabel)}</p></div></div>
      ${browserModelAvailable && !browserModel ? `<div class="model-setup">
        <button type="button" class="btn secondary" data-action="enable-browser-model"${modelLoading ? ' disabled' : ''}>${escapeHtml(modelDownloadLabel)}</button>
        <p>${escapeHtml(document.documentElement.dataset.browserModel)} MB model download. Runs in this browser and keeps your messages on this device.</p>
      </div>` : ''}
      <div class="messages" id="messages" role="log" aria-label="Conversation">
        ${renderedMessages || '<div class="bubble">Hey, Maya. How are you doing today? You can talk it through, ask for help reaching someone, or check your day.</div>'}
      </div>
      <form class="composer" id="composer"><input id="chat-input" type="text" aria-label="Message your companion" placeholder="Ask about your day…" maxlength="300" required${replyPending ? ' disabled' : ''}><button type="submit" class="btn primary"${replyPending ? ' disabled' : ''}>${replyPending ? 'Thinking…' : 'Send'}</button></form>
    </section>
    <div class="quick-actions">${starters.map((starter) => actionButton(`${starter.icon} ${starter.label}`, 'starter', starter.id, 'chip')).join('')}${actionButton('Remember a hobby', 'hobbies', '', 'chip')}</div>
    <p class="chat-foot">Well-being support demo. ${localModel ? 'Chat is processed by the local model on this computer.' : 'Your typed chat stays in this session.'} Support messages are demo drafts.</p>`;
}

function timetableView() {
  const selected = timetable[timetableDay];
  const days = timetable.map(({ day, date }, index) => `<button type="button" class="timetable-day" data-action="timetable-day" data-id="${index}" aria-label="${day} ${date}" aria-pressed="${timetableDay === index}"><strong>${day.slice(0, 3)}</strong><span>${date}</span></button>`).join('');
  const lessons = selected.lessons.map((lesson) => lesson.id
    ? agendaRow(lesson)
    : row({ ...lesson, meta: scheduledItem(lesson), icon: '◇', tone: 'lilac', action: '' }));
  return `<section class="card timetable-card" aria-labelledby="weekly-timetable">
    <div class="section-heading"><h2 id="weekly-timetable">Sample weekly timetable</h2><span class="fine-print">7–11 December</span></div>
    <div class="timetable-days" role="group" aria-label="Choose timetable day">${days}</div>
    <h3 class="timetable-date">${selected.day}, ${selected.date}</h3>
    <div class="rows">${lessons.join('')}</div>
  </section>`;
}

function school() {
  const filters = [['timetable', 'Timetable'], ['all', 'All'], ['classes', 'Classes'], ['work', 'Schoolwork'], ['events', 'Events']];
  const filtered = filter === 'classes' ? classes : filter === 'events' ? campusEvents : [...agenda, ...upcomingEvents];
  const headingText = { all: 'Classes and campus events', events: 'Campus events', classes: 'Monday, 7 December' }[filter];
  return `${heading('School', 'Your sample timetable, assignments and campus events.')}
    <div class="quick-actions school-filters" aria-label="Filter school items">${filters.map(([id, label]) => `<button class="chip" type="button" data-action="filter" data-id="${id}" aria-pressed="${filter === id}">${label}</button>`).join('')}</div>
    ${filter === 'timetable' ? timetableView() : `<div class="school-grid">
      ${filter !== 'work' ? `<section class="card">${sectionHeading(headingText)}<div class="rows">${filtered.map(agendaRow).join('')}</div></section>` : ''}
      ${['all', 'work'].includes(filter) ? `<section class="card">${sectionHeading('Schoolwork')}<div class="rows">${assignments.map(assignmentRow).join('')}</div></section>` : ''}
    </div>`}`;
}

function settings() {
  return `${heading('Settings', 'Choose how your companion talks to you and when you see check-ins.')}
    <section class="card settings-card">${sectionHeading('Make it yours')}
      <form id="preferences">
        <label class="field">Companion name<input type="text" name="name" value="${escapeHtml(state.name)}" maxlength="25" required></label>
        <label class="field">Response style<select name="tone">${['Warm', 'Direct'].map((tone) => `<option${state.tone === tone ? ' selected' : ''}>${tone}</option>`).join('')}</select></label>
        <label class="field check-toggle"><input name="checkIn" type="checkbox"${state.checkIn ? ' checked' : ''}><span>Show a wellbeing check-in on Today</span></label>
        <label class="field check-toggle"><input name="attendanceCheckIn" type="checkbox"${state.attendanceCheckIn ? ' checked' : ''}><span>Check in when a class is marked missed</span></label>
        <button class="btn primary" type="submit">Save preferences</button>
      </form>
    </section>
    <section class="card settings-card">${sectionHeading('Companion memory')}
      ${hobbyForm(state.hobbies)}
    </section>
    <section class="card settings-card">${sectionHeading('Demo data')}
      <p class="fine-print">The timetable, attendance and contacts are fictional. Your hobbies, preferences, latest check-in and plan stay in this browser or app.</p>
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

function personalReply(message, intent) {
  const hobbyStatement = /^(?:please\s+)?(?:remember\s+(?:that\s+)?)?(?:I\s+(?:like|love|enjoy|play)|I[’']m\s+into|my\s+hobby\s+is|my\s+hobbies\s+are)\s+(.+)$/i.exec(message);
  const proposed = !intent && hobbyStatement ? parseHobbies(hobbyStatement[1]) : [];
  if (proposed.length) {
    addMessage('I can use those interests to look for campus activities. Check what you’d like me to remember.', [['Review hobbies', 'hobbies', proposed.join(', ')]]);
    return true;
  }

  const lower = message.toLowerCase();
  const asksForMatches = /\b(event|events|club|clubs|activities)\b/.test(lower) && /\b(my hobbies|my interests|for me|i might like|what i like)\b/.test(lower);
  if (intent !== 'interests' && (intent || !asksForMatches)) return false;
  const matches = eventMatches();
  if (!state.hobbies.length) {
    addMessage('Tell me a hobby or two and I’ll look for matching campus activities.', [['Add hobbies', 'hobbies']]);
  } else if (matches.length) {
    addMessage(`Here are some sample campus activities that match your interests in ${state.hobbies.join(', ')}.`, matches.map(({ event }) => [event.title, 'details', event.id]));
  } else {
    addMessage(`I’ve saved ${state.hobbies.join(', ')}. You can look through the sample campus calendar while we wait for a match.`, [['Browse events', 'open-events'], ['Edit hobbies', 'hobbies']]);
  }
  return true;
}

async function respond(message, intent = '') {
  if (replyPending) return;
  messages.push({ role: 'user', text: message });
  const guard = supportGuard(message);
  if (guard) {
    addSupportReply(guard);
    go('companion');
    return;
  }
  const hint = intent ? '' : supportHint(message);
  if (hint === 'listen') {
    addSupportReply(hint);
    go('companion');
    return;
  }
  if (!hint && personalReply(message, intent)) {
    go('companion');
    return;
  }
  if ((!localModel && !browserModel) || intent) {
    replyFromIntent(message, intent, null, null, hint);
    go('companion');
    return;
  }
  replyPending = true;
  render();
  const request = new AbortController();
  const timeout = window.setTimeout(() => request.abort(), browserModel ? 75000 : 20000);
  try {
    const result = browserModel ? await browserModel.reply(message, request.signal) : await fetch('./api/companion', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, tone: state.tone }),
      signal: request.signal,
    }).then((response) => {
      if (!response.ok) throw new Error('Local AI unavailable');
      return response.json();
    });
    replyFromIntent(message, result.route, result.minutes, result.support, hint);
  } catch {
    replyFromIntent(message, '', null, null, hint);
    notify('The model was unavailable. A demo reply is shown.');
  } finally {
    window.clearTimeout(timeout);
    replyPending = false;
    if (activeTab === 'companion') render();
  }
}

function addSupportReply(kind) {
  const { text, actions } = supportReply(kind, state.tone);
  addMessage(text, actions);
}

async function enableBrowserModel() {
  if (!browserModelAvailable || browserModel || modelLoading) return;
  modelLoading = true;
  modelDownloadLabel = 'Preparing download…';
  render();
  try {
    const { loadBrowserModel } = await import('./browser-model.js');
    browserModel = await loadBrowserModel((percent) => {
      modelDownloadLabel = percent < 100 ? `Downloading model… ${percent}%` : 'Starting model…';
      const button = document.querySelector('[data-action="enable-browser-model"]');
      if (button) button.textContent = modelDownloadLabel;
    });
    companionLabel = 'Tuned AI · runs on this device';
    notify('Tuned AI is ready.');
  } catch {
    modelDownloadLabel = 'Retry tuned AI';
    notify('The model could not load. You can still use the scripted demo.');
  } finally {
    modelLoading = false;
    render();
  }
}

function replyFromIntent(message, intent = '', minutes = null, support = null, hint = '') {
  const query = message.toLowerCase();
  const warm = state.tone === 'Warm';
  const weekday = timetable.findIndex(({ day }) => new RegExp(`\\b(?:${day}|${day.slice(0, 3)})\\b`, 'i').test(query));
  const asksAboutWeekday = !intent && weekday >= 0 && /\b(what|when|where|class|classes|lesson|lessons)\b/.test(query);
  const matches = (route, pattern) => intent === route || (!intent && pattern.test(query));
  if (intent === 'urgent' || intent === 'clinical') {
    addSupportReply(intent);
  } else if (intent === 'wellbeing' || hint) {
    addSupportReply(support || hint || 'general');
  } else if (matches('reset', /reset|too much|behind|45 min|\d+\s*(minutes?|mins?)|\d+\s*m\b/)) {
    const match = /\b(\d{1,3})\s*(?:minutes?|mins?|m)\b/.exec(query);
    const lead = warm ? 'Let’s make the next step smaller.' : 'We can make a plan for the time you have.';
    addMessage(`${lead} Your lab prep is due tomorrow, and Design Studio starts at 14:00.`, [['Build a plan', 'plan', String(minutes ?? match?.[1] ?? '45')], ['Review lab prep', 'details', 'prep'], ['Reach someone', 'contacts']]);
  } else if (matches('missed', /missed|absent|catch|attendance/)) {
    const missed = classes.find((item) => attendanceStatus(item) === 'Marked absent');
    if (missed) reportCatchUp(missed);
    else addMessage('Which class would you like to review?', classes.map((item) => [item.title, 'details', item.id]));
  } else if (matches('event', /event|club|makers|campus/)) {
    addMessage('Makers Club open studio runs from 18:30 to 20:00 at the Innovation Hub. Design Studio starts at 14:00, and the sample schedule has no other evening class. You can drop in during the session.', [['Open event', 'details', 'makers'], ['Make time for it', 'plan', '45']]);
  } else if (matches('person', /support|adviser|advisor|counsell?or|tutor|friend|reach|someone/)) {
    addMessage('Who would feel comfortable to reach out to? You can start with as much as you’d like to share.', [['See support options', 'contacts'], ['Draft to a friend', 'draft', 'friend']]);
  } else if (matches('wellbeing', /rough|stress|struggl|tired|sad|tough day/)) {
    addSupportReply('general');
  } else if (matches('schoolwork', /deadline|due|assignment|homework/)) {
    const task = assignments.find((item) => !state.done.includes(item.id));
    addMessage(task ? `Your next open task is ${task.title}, due ${task.due}.` : 'All the sample assignments are marked complete.', task ? [['Open assignment', 'details', task.id]] : []);
  } else if (asksAboutWeekday || matches('schedule', /today|schedule|timetable|room|class|where|work|next/)) {
    if (weekday >= 0 || /timetable|tomorrow/.test(query)) {
      const index = weekday >= 0 ? weekday : /tomorrow/.test(query) ? 1 : 0;
      const day = timetable[index];
      const lessons = day.lessons.map((lesson) => `${lesson.title} · ${scheduledItem(lesson)}`).join('\n');
      addMessage(`Your sample timetable for ${day.day}, ${day.date}\n${lessons}`, [['Open timetable', 'open-timetable', String(index)]]);
    } else {
      addMessage('Design Studio is at 14:00 in Studio 3. Bring your sketches. Lab 2 preparation is due tomorrow at 10:00.', [['Open timetable', 'open-timetable', '0'], ['Open lab prep', 'details', 'prep']]);
    }
  } else {
    addMessage('You can talk through what’s on your mind, find someone to reach out to, or ask about your day. What would help?', [['Reach someone', 'contacts'], ['Reset my day', 'starter', 'reset'], ['Catch me up', 'starter', 'missed']]);
  }
}

function moodChoices(classId = '') {
  const action = classId ? 'absence-mood' : 'mood';
  return `<div class="mood-grid">${moods.map((mood) => `<button type="button" class="mood" data-action="${action}" data-id="${classId ? `${classId}:${mood.id}` : mood.id}" aria-pressed="${state.mood === mood.id}"><span aria-hidden="true">${mood.icon}</span>${mood.label}</button>`).join('')}</div>`;
}

function saveMood(id, classId = '') {
  const mood = moods.find((item) => item.id === id);
  if (!mood) return;
  state.mood = id;
  if (classId) acknowledgeAbsence(classId);
  persist();
  if (modal.open) modal.close();
  messages.push({ role: 'user', text: `I’m feeling ${mood.label.toLowerCase()} today.` });
  const rough = ['rough', 'stretched'].includes(id);
  const support = supportReply(id === 'stretched' ? 'overload' : 'general', state.tone);
  const suggestions = rough
    ? [...support.actions]
    : [['See my schedule', 'open-school'], ['Build a plan', 'plan', '45']];
  if (classId) suggestions.push(['Catch up on class', 'catch-up', classId]);
  addMessage(rough ? support.text : 'Thanks for checking in. We can look at what’s next or make a little room in your day.', suggestions);
  go('companion');
}

function acknowledgeAbsence(id) {
  if (!state.acknowledgedAbsences.includes(id)) state.acknowledgedAbsences.push(id);
}

function reportCatchUp(item) {
  const absenceNote = attendanceStatus(item) === 'Marked absent' ? `The sample register marked you absent for ${item.title}. ` : '';
  const followUp = item.id === 'lab' ? ['Draft a message', 'draft', 'tutor'] : ['Ask someone for help', 'contacts'];
  addMessage(`${absenceNote}${item.catchUp}`, [['See class details', 'details', item.id], followUp]);
}

function showModal(title, body) {
  modalContent.innerHTML = `<div class="modal-head"><h2 id="modal-title">${title}</h2>${closeButton}</div><div class="modal-body">${body}</div>`;
  if (!modal.open) modal.showModal();
}

function showDetails(id) {
  const event = [...agenda, ...upcomingEvents].find((item) => item.id === id);
  const task = assignments.find((item) => item.id === id);
  const item = event || task;
  if (!item) return;
  let actions = '';
  let attendance = '';
  if (id === 'lab') actions = actionButton('Draft to tutor', 'draft', 'tutor');
  if (event?.category === 'Class') {
    const status = attendanceStatus(item);
    attendance = `<p class="fine-print">Sample attendance · ${status}</p>`;
    actions += actionButton(status === 'Marked absent' ? 'Mark present in demo' : 'Simulate a missed class', 'attendance-toggle', id, 'btn outline');
  }
  if (event?.category === 'Campus event') actions = actionButton(state.savedEvents.includes(id) ? 'Remove from saved events' : 'Save campus event', 'event-save', id);
  if (task) actions = actionButton(state.done.includes(id) ? 'Mark as open' : 'Mark complete', 'complete', id, 'btn primary');
  showModal(item.title, `<p class="fine-print">${event ? scheduledItem(event) : task.due}</p>${attendance}<p>${item.detail}</p>${actions ? `<div class="form-actions">${actions}</div>` : ''}`);
}

function hobbyForm(hobbies) {
  return `<form id="hobby-form">
    <label class="field">Hobbies<textarea name="hobbies" maxlength="300" rows="2" placeholder="For example, sketching, badminton, music">${escapeHtml(hobbies.join(', '))}</textarea>
      <small>Separate hobbies with commas. You can edit or clear them anytime.</small></label>
    <button class="btn primary" type="submit">Save hobbies</button>
  </form>`;
}

function showHobbies(proposed = '') {
  const hobbies = parseHobbies([...state.hobbies, proposed].join(', '));
  showModal('Remember hobbies', `<p>Keep the hobbies you’d like your companion to use for campus suggestions. They stay in this browser or app.</p>${hobbyForm(hobbies)}`);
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
  'enable-browser-model': enableBrowserModel,
  'support-step'() {
    addMessage('Take a brief pause if you can. When you’re ready, you could write down one thing you’d like help with, even if it’s just a few words.', [['See support options', 'contacts']]);
    render();
  },
  draft: showDraft,
  plan: showPlan,
  hobbies: showHobbies,
  'absence-check-in'(id) {
    const item = classes.find((record) => record.id === id);
    if (item) showModal('How are you doing?', `<p>Take a moment after missing ${item.title}. Pick what feels closest.</p>${moodChoices(id)}`);
  },
  'absence-mood'(value) {
    const [classId, moodId] = value.split(':');
    saveMood(moodId, classId);
  },
  'dismiss-absence'(id) { acknowledgeAbsence(id); persist(); render(); },
  'catch-up'(id) {
    const item = classes.find((record) => record.id === id);
    if (!item) return;
    acknowledgeAbsence(id);
    persist();
    messages.push({ role: 'user', text: `Help me catch up on ${item.title.toLowerCase()}.` });
    reportCatchUp(item);
    go('companion');
  },
  'attendance-toggle'(id) {
    const item = classes.find((record) => record.id === id);
    if (!item) return;
    const absent = attendanceStatus(item) !== 'Marked absent';
    state.attendance[id] = absent ? 'Marked absent' : 'Present';
    state.acknowledgedAbsences = state.acknowledgedAbsences.filter((checked) => checked !== id);
    persist(); render(); showDetails(id);
    notify(absent ? 'Sample class marked missed. Review it on Today.' : 'Sample attendance marked present.');
  },
  'saved-plan'() { showPlan('', true); },
  'save-plan'(id) { state.plan = planFor(id); persist(); modal.close(); notify('Plan saved. Find it on Today.'); },
  'open-school'() { filter = 'all'; go('school'); },
  'open-timetable'(id) { timetableDay = Number(id) || 0; filter = 'timetable'; go('school'); },
  'timetable-day'(id) {
    timetableDay = Number(id);
    render();
    view.querySelector('.timetable-day[aria-pressed="true"]')?.focus({ preventScroll: true });
  },
  'open-events'() { filter = 'events'; go('school'); },
  'event-save'(id) {
    const saved = state.savedEvents.includes(id);
    state.savedEvents = saved ? state.savedEvents.filter((item) => item !== id) : [...state.savedEvents, id];
    persist(); render(); showDetails(id);
    notify(saved ? 'Campus event removed from saved events.' : 'Campus event saved.');
  },
  complete(id) {
    state.done = state.done.includes(id) ? state.done.filter((item) => item !== id) : [...state.done, id];
    persist(); render(); showDetails(id);
    notify(state.done.includes(id) ? 'Assignment marked complete.' : 'Assignment marked open.');
  },
  'reset-demo'() {
    showModal('Reset sample data?', `<p>This clears your hobbies, saved plan, preferences, check-in and demo activity on this device.</p><div class="form-actions">${actionButton('Reset sample data', 'confirm-reset', '', 'btn primary')}</div>`);
  },
  'confirm-reset'() {
    Object.assign(state, initialState());
    messages.length = 0;
    filter = 'timetable';
    timetableDay = 0;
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
  if (!['composer', 'preferences', 'request-form', 'hobby-form'].includes(form.id)) return;
  event.preventDefault();
  if (form.id === 'composer') {
    const field = form.querySelector('input');
    const message = field.value.trim();
    if (message) {
      respond(message).then(() => document.querySelector('#chat-input')?.focus({ preventScroll: true }));
    }
  } else if (form.id === 'preferences') {
    const data = new FormData(form);
    state.name = data.get('name').trim() || 'Nova';
    state.tone = data.get('tone');
    state.checkIn = data.has('checkIn');
    state.attendanceCheckIn = data.has('attendanceCheckIn');
    persist(); render(); notify('Preferences saved.');
  } else if (form.id === 'hobby-form') {
    const field = form.elements.namedItem('hobbies');
    const hobbies = parseHobbies(field.value);
    if (field.value.trim() && !hobbies.length) {
      field.focus(); notify('Use short names for hobbies, separated by commas.'); return;
    }
    state.hobbies = hobbies;
    persist();
    if (modal.open) modal.close();
    render();
    notify(hobbies.length ? 'Hobbies saved.' : 'Saved hobbies cleared.');
  } else {
    const draft = form.elements.namedItem('draft');
    if (!draft.value.trim()) { draft.focus(); notify('Write a message to continue.'); return; }
    state.lastRequest = contacts[form.dataset.id].title;
    persist(); modal.close(); notify(`Demo handoff completed for ${state.lastRequest}.`);
  }
});

window.addEventListener('hashchange', render);
render();

if (localModel) {
  fetch('./api/health')
    .then((response) => response.ok ? response.json() : Promise.reject())
    .then((data) => { companionLabel = data.label; })
    .catch(() => { companionLabel = 'Local AI unavailable · scripted replies'; })
    .finally(() => {
      const label = document.querySelector('#companion-mode');
      if (label) label.textContent = companionLabel;
    });
}

if ('serviceWorker' in navigator && location.protocol === 'https:' && location.hostname !== 'appassets.androidplatform.net') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
