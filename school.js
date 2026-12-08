export const agenda = [
  { id: 'lab', time: '09:00', end: '11:00', title: 'Engineering lab', context: 'Lab 2 · Materials testing', category: 'Class', status: 'Marked absent', icon: '⌁', tone: 'rose', detail: 'The lab covered the stress–strain graph and what to record during a materials test.', catchUp: 'Start by sketching a stress–strain curve and writing one question for your tutor.' },
  { id: 'studio', time: '14:00', end: '16:00', title: 'Design studio', context: 'Studio 3 · Bring your sketches', category: 'Class', status: 'Today', icon: '◇', tone: 'lilac', detail: 'Bring two concept sketches. The first 20 minutes are set aside for peer feedback.', catchUp: 'Choose two concept sketches and ask a teammate what feedback the group discussed.' },
  { id: 'makers', time: '18:30', title: 'Makers Club open studio', context: 'Innovation Hub · 18:30–20:00', category: 'Campus event', status: 'Drop in', icon: '✦', tone: 'mint', hobbies: ['making', 'building', 'crafts', 'design', 'robotics', 'engineering', 'coding', 'programming', '3d printing'], detail: 'Try a small build or watch a demo. Drop in any time between 18:30 and 20:00. The Innovation Hub is next to Studio 3 in this sample campus.' },
];

export const timetable = [
  { day: 'Monday', date: '7 Dec', lessons: agenda.filter((item) => item.category === 'Class') },
  { day: 'Tuesday', date: '8 Dec', lessons: [
    { time: '09:30', end: '10:30', title: 'Engineering mathematics', context: 'Lecture Hall 1', status: 'Lecture' },
    { time: '13:00', end: '14:30', title: 'Academic writing', context: 'Seminar Room 4', status: 'Seminar' },
  ] },
  { day: 'Wednesday', date: '9 Dec', lessons: [
    { time: '10:00', end: '11:30', title: 'Computing fundamentals', context: 'Computer Lab 1', status: 'Lab' },
    { time: '14:00', end: '15:00', title: 'Materials science', context: 'Lecture Hall 2', status: 'Lecture' },
  ] },
  { day: 'Thursday', date: '10 Dec', lessons: [
    { time: '09:00', end: '10:30', title: 'Design studio', context: 'Studio 3', status: 'Studio' },
    { time: '12:30', end: '13:30', title: 'Engineering mathematics', context: 'Tutorial Room 2', status: 'Tutorial' },
  ] },
  { day: 'Friday', date: '11 Dec', lessons: [
    { time: '10:00', end: '11:00', title: 'Computing fundamentals', context: 'Lecture Hall 1', status: 'Lecture' },
    { time: '13:00', end: '14:00', title: 'Project consultation', context: 'Studio 3', status: 'Consultation' },
  ] },
];

export const upcomingEvents = [
  { id: 'sketch-walk', date: 'Tue, 8 Dec', time: '17:00', title: 'Campus sketch walk', context: 'Library courtyard', category: 'Campus event', status: 'Drop in', icon: '✎', tone: 'lilac', hobbies: ['art', 'drawing', 'sketching', 'illustration', 'painting', 'photography'], detail: 'Meet at the library courtyard for a relaxed 30-minute sketch walk. Bring paper or a tablet. You can sketch with the group or just walk along.' },
  { id: 'badminton', date: 'Wed, 9 Dec', time: '18:00', title: 'Casual badminton', context: 'Sports hall', category: 'Campus event', status: 'Drop in', icon: '◇', tone: 'mint', hobbies: ['badminton', 'sports', 'fitness', 'exercise', 'racket sports'], detail: 'An hour of casual doubles in the sports hall. Spare rackets are available in this sample event.' },
  { id: 'music', date: 'Thu, 10 Dec', time: '17:30', title: 'Music club open jam', context: 'Student lounge', category: 'Campus event', status: 'Drop in', icon: '♪', tone: 'rose', hobbies: ['music', 'guitar', 'piano', 'singing', 'drumming', 'songwriting', 'bass', 'keyboard'], detail: 'Bring an instrument, sing with the group, or come and listen. The session starts at 17:30.' },
  { id: 'games', date: 'Fri, 11 Dec', time: '16:30', title: 'Games club drop-in', context: 'Student lounge', category: 'Campus event', status: 'Drop in', icon: '▦', tone: 'lilac', hobbies: ['gaming', 'board games', 'video games', 'tabletop', 'chess', 'games'], detail: 'Play a quick board game or join a cooperative console game. The club welcomes beginners and drop-in players.' },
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
  { id: 'schedule', label: 'View my timetable', icon: '▦' },
  { id: 'missed', label: 'Catch me up', icon: '↻' },
  { id: 'event', label: 'Can I make the club event?', icon: '◇' },
  { id: 'interests', label: 'Events for my hobbies', icon: '✧' },
  { id: 'person', label: 'Help me reach someone', icon: '☷' },
];

export const contacts = {
  tutor: { title: 'Lab tutor', detail: 'Coursework and catching up', draft: 'Hi, I missed Lab 2 and I’m trying to catch up before the next session. Could you point me to the first thing I should review? Thanks, Maya' },
  advisor: { title: 'Student support', detail: 'Talk through a difficult week', draft: 'Hi, I’m a student and I’d like to talk to someone about how things have been going. Could you let me know how to arrange a first check-in? Thanks, Maya' },
  friend: { title: 'Trusted friend', detail: 'Ask for company or practical help', draft: 'Hey, are you free to sit with me for a bit after class? I’ve had a lot on my mind and would appreciate the company.' },
};
