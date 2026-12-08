export const agenda = [
  { id: 'lab', time: '09:00', title: 'Engineering lab', context: 'Lab 2 · Materials testing', category: 'Class', status: 'Marked absent', icon: '⌁', tone: 'rose', detail: 'The sample register has Maya marked absent. The lab covered the stress–strain graph and what to record during a materials test.' },
  { id: 'studio', time: '14:00', title: 'Design studio', context: 'Studio 3 · Bring your sketches', category: 'Class', status: 'Today', icon: '◇', tone: 'lilac', detail: 'Bring two concept sketches. The first 20 minutes are set aside for peer feedback.' },
  { id: 'makers', time: '18:30', title: 'Makers Club open studio', context: 'Innovation Hub · 18:30–20:00', category: 'Campus event', status: 'Drop in', icon: '✦', tone: 'mint', detail: 'Try a small build or watch a demo. Drop in any time between 18:30 and 20:00. The Innovation Hub is next to Studio 3 in this sample campus.' },
];

export const assignments = [
  { id: 'prep', title: 'Lab 2 preparation', due: 'Tue, 8 Dec · 10:00', detail: 'Sketch a stress–strain curve, label the elastic region, and write down one question to ask before the next lab.', minutes: 20, priority: 'Due tomorrow' },
  { id: 'reflection', title: 'Studio reflection', due: 'Thu, 10 Dec · 18:00', detail: 'Pick one piece of feedback from studio and write how it changed your design. A first draft can be two or three bullets.', minutes: 15, priority: 'This week' },
  { id: 'math', title: 'Math practice set', due: 'Fri, 11 Dec · 15:00', detail: 'Complete questions 1–4 on gradients and slopes. Start by reviewing the worked example from class.', minutes: 25, priority: 'This week' },
];

export const moods = [
  { id: 'good', icon: '◡', label: 'Good' },
  { id: 'okay', icon: '–', label: 'Okay' },
  { id: 'stretched', icon: '≈', label: 'Stretched' },
  { id: 'rough', icon: '◠', label: 'Rough' },
];

export const starters = [
  { id: 'reset', label: 'Reset my day', icon: '✦' },
  { id: 'missed', label: 'Catch me up', icon: '↻' },
  { id: 'event', label: 'Can I make the club event?', icon: '◇' },
  { id: 'person', label: 'Help me reach someone', icon: '☷' },
];

export const contacts = {
  tutor: { title: 'Lab tutor', detail: 'Coursework and catching up', draft: 'Hi, I missed Lab 2 and I’m trying to catch up before the next session. Could you point me to the first thing I should review? Thanks, Maya' },
  advisor: { title: 'Student support', detail: 'Talk through a difficult week', draft: 'Hi, I’m a student and I’d like to talk to someone about how things have been going. Could you let me know how to arrange a first check-in? Thanks, Maya' },
  friend: { title: 'Trusted friend', detail: 'Ask for company or practical help', draft: 'Hey, are you free to sit with me for a bit after class? I’ve had a lot on my mind and would appreciate the company.' },
};
