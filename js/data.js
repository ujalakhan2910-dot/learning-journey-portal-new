/* Fictional demo data. Everything is generated the same way on every load. */
(function () {
  'use strict';

  const CURRENT_YEAR = 2026;
  const TODAY = '2026-12-11'; // last day covered by the demo records

  const SUBJECTS = [
    { name: 'Mathematics', from: 1, icon: '➗' },
    { name: 'English', from: 1, icon: '📘' },
    { name: 'Urdu', from: 1, icon: '✒️' },
    { name: 'Science', from: 1, icon: '🔬' },
    { name: 'Islamiat', from: 1, icon: '🕌' },
    { name: 'Computer Studies', from: 3, icon: '💻' },
    { name: 'Social Studies', from: 4, icon: '🌍' }
  ];

  const CORE_SKILLS = ['Communication', 'Creativity', 'Digital Literacy', 'Problem Solving', 'Leadership', 'Teamwork'];
  const MORE_SKILLS = ['Reading', 'Public Speaking', 'Critical Thinking', 'Coding', 'Time Management', 'Research'];
  const SKILLS = CORE_SKILLS.concat(MORE_SKILLS);

  /* averages: one target per grade. activities/interests: [name, fromGrade, toGrade, ...] */
  const PROFILES = [
    {
      id: 'hamza', name: 'Hamza Khan', grade: 8, parent: 'Mr. Imran Khan', roll: 'LJ-801', look: { skin: '#e8b48c', hair: '#2b1d14', shirt: '#0f766e' },
      story: 'An energetic sportsman who balanced a busy cricket season with a return to stronger grades.',
      averages: [74, 76, 78, 75, 68, 71, 77, 81],
      subjectBias: { Mathematics: 3, English: -4, Urdu: -1, Science: 1, Islamiat: 4, 'Computer Studies': 0, 'Social Studies': -3 },
      skillBias: { Teamwork: 16, Leadership: 12, Communication: 3, Reading: -9, 'Time Management': -6, Coding: -8 },
      activities: [['Cricket', 2, 8, '🏏'], ['Football', 1, 4, '⚽'], ['Athletics', 5, 8, '🏃'], ['Scouts', 6, 8, '🧭']],
      interests: [['Cricket', 1, 8, 3, 5], ['Building blocks', 1, 3, 4, 2], ['Video games', 4, 7, 4, 2], ['Fitness', 6, 8, 2, 5], ['Geography', 7, 8, 3, 4]],
      achievements: [[3, 'Sports Day sprint winner', 'Competition'], [5, 'Junior cricket team selection', 'Certificate'], [6, 'Inter-school athletics: second place', 'Competition'], [7, 'Cricket team vice-captain', 'Leadership'], [8, 'Inter-school cricket cup winner', 'Competition']]
    },
    {
      id: 'ayaan', name: 'Ayaan Khan', grade: 8, parent: 'Mrs. Nadia Khan', roll: 'LJ-802', look: { skin: '#dca27a', hair: '#1f1611', shirt: '#1d4ed8' },
      story: 'From a curious learner to a confident, multi-skilled student with a strong interest in STEM.',
      averages: [62, 66, 65, 72, 76, 79, 86, 93],
      subjectBias: { Mathematics: 2, English: -1, Urdu: -4, Science: 0, Islamiat: 1, 'Computer Studies': 5, 'Social Studies': -3 },
      skillBias: { 'Problem Solving': 12, Coding: 10, 'Digital Literacy': 8, Communication: -9, 'Public Speaking': -12 },
      activities: [['Art & Craft', 1, 4, '🎨'], ['Sports', 2, 8, '⚽'], ['Debate', 5, 8, '🎤'], ['Robotics', 6, 8, '🤖']],
      interests: [['Drawing', 1, 4, 4, 2], ['Puzzles', 1, 8, 3, 5], ['Football', 2, 8, 3, 4], ['Coding', 5, 8, 2, 5], ['Robotics', 6, 8, 3, 5]],
      achievements: [[2, 'Confident Speaker award', 'Certificate'], [4, 'Class creativity project prize', 'Certificate'], [6, 'Inter-school robotics challenge winner', 'Competition'], [7, 'Inter-school maths quiz winner', 'Competition'], [8, 'Inter-school science fair winner', 'Competition']]
    },
    {
      id: 'sara', name: 'Sara Ahmed', grade: 7, parent: 'Mrs. Farah Ahmed', roll: 'LJ-701', look: { skin: '#edbd96', hair: '#3a2417', shirt: '#be185d', long: true },
      story: 'A thoughtful reader and artist whose writing and presentation skills keep growing.',
      averages: [78, 82, 85, 83, 86, 88, 89],
      subjectBias: { Mathematics: -8, English: 7, Urdu: 5, Science: -2, Islamiat: 3, 'Computer Studies': -3, 'Social Studies': 2 },
      skillBias: { Creativity: 14, Reading: 15, Communication: 10, 'Problem Solving': -8, Coding: -10 },
      activities: [['Art & Craft', 1, 7, '🎨'], ['Story Club', 2, 7, '📚'], ['Badminton', 4, 6, '🏸'], ['Debate', 6, 7, '🎤']],
      interests: [['Drawing', 1, 7, 4, 5], ['Story writing', 2, 7, 2, 5], ['Gardening', 1, 3, 4, 2], ['Photography', 5, 7, 2, 4], ['Calligraphy', 4, 7, 3, 4]],
      achievements: [[2, 'Reading Star certificate', 'Certificate'], [4, 'Inter-school art contest winner', 'Competition'], [5, 'Story published in school magazine', 'Certificate'], [7, 'Inter-school essay competition winner', 'Competition']]
    },
    {
      id: 'ali', name: 'Ali Raza', grade: 8, parent: 'Mr. Kashif Raza', roll: 'LJ-803', look: { skin: '#cf9570', hair: '#17100c', shirt: '#b45309' },
      story: 'A steady improver who has gained confidence through hands-on learning and regular practice.',
      averages: [55, 58, 63, 61, 67, 70, 69, 74],
      subjectBias: { Mathematics: -10, English: -2, Urdu: 6, Science: 2, Islamiat: 7, 'Computer Studies': 4, 'Social Studies': 0 },
      skillBias: { Teamwork: 10, Creativity: 7, 'Problem Solving': -11, 'Time Management': -9, 'Public Speaking': -4 },
      activities: [['Football', 1, 8, '⚽'], ['Science Club', 4, 8, '🧪'], ['Naat & Recitation', 3, 6, '🎙️'], ['Robotics', 7, 8, '🤖']],
      interests: [['Football', 1, 8, 4, 4], ['Cycling', 1, 5, 4, 3], ['Repairing gadgets', 4, 8, 2, 5], ['Cooking', 6, 8, 2, 3]],
      achievements: [[3, 'Recitation competition runner-up', 'Competition'], [5, 'Most Improved Learner', 'Certificate'], [7, 'Science Club model certificate', 'Certificate'], [8, 'Perseverance award', 'Certificate']]
    },
    {
      id: 'maham', name: 'Maham Noor', grade: 9, parent: 'Dr. Sana Noor', roll: 'LJ-901', look: { skin: '#e5ad85', hair: '#24160f', shirt: '#6d28d9', long: true },
      story: 'A high achiever in science and debate who recovered well after a challenging Grade 6.',
      averages: [84, 86, 88, 87, 90, 82, 86, 91, 93],
      subjectBias: { Mathematics: 1, English: 3, Urdu: -3, Science: 5, Islamiat: 1, 'Computer Studies': -1, 'Social Studies': -5 },
      skillBias: { 'Critical Thinking': 9, Research: 10, 'Public Speaking': 7, Teamwork: -8, Creativity: -4 },
      activities: [['Debate', 3, 9, '🎤'], ['Science Club', 4, 9, '🧪'], ['Swimming', 1, 5, '🏊'], ['Community Service', 7, 9, '🤝']],
      interests: [['Reading', 1, 9, 3, 5], ['Astronomy', 4, 9, 2, 5], ['Swimming', 1, 5, 4, 3], ['Debating', 3, 9, 2, 5], ['Volunteering', 7, 9, 3, 4]],
      achievements: [[3, 'Class debate winner', 'Competition'], [5, 'Inter-school science olympiad winner', 'Competition'], [7, 'Community Service certificate', 'Certificate'], [8, 'Inter-school debate winner', 'Competition'], [9, 'Student council representative', 'Leadership']]
    }
  ];

  const MILESTONES = [
    ['Foundation', 'Basics, reading, number sense'], ['Discovery', 'Confidence, communication'],
    ['Exploration', 'Computer studies, teamwork'], ['Expansion', 'Social studies, research'],
    ['Development', 'Public speaking, responsibility'], ['Specialisation', 'Deeper subject interests'],
    ['Growth', 'Leadership, competitions'], ['Emerging Potential', 'Projects, advanced problem solving'],
    ['Focus', 'Exam preparation, career interests'], ['Readiness', 'Board preparation, future pathways']
  ];

  const PROJECTS = ['My Family and Neighbourhood', 'Plants Around Us', 'Water Saving Poster', 'Solar System Model',
    'Our City: Then and Now', 'Healthy Food Survey', 'Recycling Awareness Campaign', 'Renewable Energy Model',
    'Career Exploration Study', 'Community Problem-Solving Project'];

  function seeded(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    return function () {
      h += 0x6D2B79F5;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, Math.round(n)));
  const pad = (n) => String(n).padStart(2, '0');

  function attendanceFor(year, rnd) {
    const days = {};
    const rate = 0.9 + rnd() * 0.07;
    const d = new Date(Date.UTC(year, 0, 1));
    while (d.getUTCFullYear() === year) {
      const iso = year + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
      if (iso > TODAY) break;
      const weekday = d.getUTCDay();
      const summer = d.getUTCMonth() === 5 || d.getUTCMonth() === 6;
      if (weekday !== 0 && weekday !== 6 && !summer) {
        const r = rnd();
        days[iso] = r < rate ? 'P' : r < rate + 0.03 ? 'L' : 'A';
      }
      d.setUTCDate(d.getUTCDate() + 1);
    }
    return days;
  }

  function buildYear(p, grade) {
    const rnd = seeded(p.id + grade);
    const year = CURRENT_YEAR - (p.grade - grade);
    const average = p.averages[grade - 1];

    const marks = {};
    SUBJECTS.filter((s) => s.from <= grade).forEach((s) => {
      marks[s.name] = clamp(average + p.subjectBias[s.name] + (rnd() * 6 - 3), 35, 99);
    });

    const skills = {};
    SKILLS.forEach((name) => {
      const base = 30 + (grade - 1) * 5.5 + (average - 70) * 0.35;
      skills[name] = clamp(base + (p.skillBias[name] || 0) + (rnd() * 8 - 4), 15, 98);
    });

    const activities = p.activities.filter((a) => grade >= a[1] && grade <= a[2]).map((a) => ({ name: a[0], icon: a[3] }));
    const interests = p.interests.filter((i) => grade >= i[1] && grade <= i[2]).map((i) => {
      const span = Math.max(1, i[2] - i[1]);
      return { name: i[0], level: clamp(i[3] + (i[4] - i[3]) * ((grade - i[1]) / span), 1, 5) };
    });
    const achievements = p.achievements.filter((a) => a[0] === grade).map((a) => ({ title: a[1], type: a[2] }));

    const subjectNames = Object.keys(marks);
    const best = subjectNames.reduce((a, b) => (marks[b] > marks[a] ? b : a));
    const weak = subjectNames.reduce((a, b) => (marks[b] < marks[a] ? b : a));
    const isCurrent = grade === p.grade;

    const homework = [
      { id: p.id + grade + 'h1', title: best + ' practice worksheet', subject: best, due: year + '-10-16', status: 'Completed' },
      { id: p.id + grade + 'h2', title: weak + ' revision exercise', subject: weak, due: year + '-11-20', status: 'Completed' },
      { id: p.id + grade + 'h3', title: 'English reading summary', subject: 'English', due: year + (isCurrent ? '-12-18' : '-12-04'), status: isCurrent ? 'Pending' : 'Completed' }
    ];

    const first = p.name.split(' ')[0];
    const previous = grade > 1 ? p.averages[grade - 2] : null;
    const trend = previous === null ? 'has made a positive start to school.'
      : average > previous ? 'has improved on last year\'s results.'
        : average < previous ? 'found parts of this year challenging and will benefit from steady practice.'
          : 'has kept a consistent standard.';
    const feedback = [{ id: p.id + grade + 'f1', date: year + '-11-27', teacher: 'Class Teacher', text: first + ' ' + trend + ' Strongest subject: ' + best + '. Keep working on ' + weak + '.' }];

    return {
      grade, year, marks, skills, activities, interests, achievements, homework, feedback,
      attendance: attendanceFor(year, rnd),
      projects: [PROJECTS[grade - 1]]
    };
  }

  function buildStudents() {
    return PROFILES.map((p) => ({
      id: p.id, name: p.name, grade: p.grade, parent: p.parent, roll: p.roll, look: p.look, story: p.story,
      years: Array.from({ length: p.grade }, (_, i) => buildYear(p, i + 1))
    }));
  }

  // Real date on the user's computer (local time, not UTC). Used for new entries.
  // Falls back to the demo's last day if the computer's clock is outside the demo year.
  function todayISO() {
    const n = new Date();
    const p = (x) => String(x).padStart(2, '0');
    const iso = n.getFullYear() + '-' + p(n.getMonth() + 1) + '-' + p(n.getDate());
    return n.getFullYear() === CURRENT_YEAR ? iso : TODAY;
  }

  window.LJData = { CURRENT_YEAR, TODAY, todayISO, SUBJECTS, CORE_SKILLS, SKILLS, MILESTONES, MAX_GRADE: 10, buildStudents };
})();
