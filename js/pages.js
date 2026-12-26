/* Page templates. Each page returns HTML and may provide an after() step for charts. */
(function () {
  'use strict';
  const D = window.LJData;

  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const signed = (n) => (n > 0 ? '+' : '') + n;
  const trendClass = (n) => (n > 0 ? 'up' : n < 0 ? 'down' : '');
  const niceDate = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  const plural = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');

  /* Original illustrated avatar, drawn in SVG. */
  function avatar(student, size) {
    const l = student.look;
    return '<svg class="avatar" width="' + size + '" height="' + size + '" viewBox="0 0 100 100" role="img" aria-label="Illustration of ' + esc(student.name) + '">' +
      '<circle cx="50" cy="50" r="50" fill="#dbeafe"/>' +
      (l.long ? '<path d="M22 48c0-24 12-34 28-34s28 10 28 34v30H22z" fill="' + l.hair + '"/>' : '') +
      '<path d="M18 94c3-20 17-27 32-27s29 7 32 27a50 50 0 0 1-64 0z" fill="' + l.shirt + '"/>' +
      '<circle cx="50" cy="45" r="22" fill="' + l.skin + '"/>' +
      '<path d="M28 43c-2-18 9-27 22-27s24 9 22 27c-7-3-11-8-13-13-7 8-18 12-31 13z" fill="' + l.hair + '"/>' +
      '<circle cx="42" cy="47" r="2.5" fill="#1f2937"/><circle cx="58" cy="47" r="2.5" fill="#1f2937"/>' +
      '<path d="M43 56q7 6 14 0" stroke="#7c2d12" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>';
  }

  const card = (title, body, extra) => '<section class="card ' + (extra || '') + '"><h2>' + title + '</h2>' + body + '</section>';
  const stat = (icon, value, label, tone) => '<div class="stat ' + tone + '"><span class="stat-icon" aria-hidden="true">' + icon + '</span><div><strong>' + value + '</strong><span>' + label + '</span></div></div>';
  const chartBox = (id, label) => '<div class="chart"><canvas id="' + id + '" role="img" aria-label="' + esc(label) + '"></canvas></div>';
  const table = (head, rows, empty) => rows.length
    ? '<div class="table-wrap"><table><thead><tr>' + head.map((h) => '<th>' + h + '</th>').join('') + '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>'
    : '<p class="muted">' + (empty || 'No records yet.') + '</p>';

  function subjectTrends(student, grade) {
    const picks = Array.from(new Set([1, Math.ceil(grade / 2), grade - 1, grade])).filter((g) => g >= 1).sort((a, b) => a - b);
    const rows = Object.keys(student.years[grade - 1].marks).map((name) => {
      const info = D.SUBJECTS.find((s) => s.name === name);
      const start = student.years.find((y) => y.marks[name] !== undefined);
      const diff = student.years[grade - 1].marks[name] - start.marks[name];
      const change = start.grade === grade ? 'New' : '<span class="' + trendClass(diff) + '">' + signed(diff) + ' percentage points</span>' + (start.grade > 1 ? ' <small>since G' + start.grade + '</small>' : ' <small>since G1</small>');
      return '<tr><td>' + info.icon + ' ' + name + '</td>' + picks.map((g) => {
        const v = student.years[g - 1].marks[name];
        return '<td>' + (v === undefined ? '–' : v + '%') + '</td>';
      }).join('') + '<td>' + change + '</td></tr>';
    });
    return table(['Subject'].concat(picks.map((g) => 'G' + g), ['Change (percentage points)']), rows);
  }

  function journey(years, selected) {
    return '<ol class="journey">' + years.map((y) => {
      const m = D.MILESTONES[y.grade - 1];
      const icon = ['🎒', '🌱', '🔭', '🔎', '🎤', '⚙️', '🏅', '🚀', '🎯', '🎓'][y.grade - 1];
      return '<li class="' + (y.grade === selected ? 'selected' : '') + '"><button type="button" data-action="grade" data-grade="' + y.grade + '">' +
        '<span class="pill">Grade ' + y.grade + '</span><span class="journey-icon" aria-hidden="true">' + icon + '</span>' +
        '<strong>' + m[0] + '</strong><small>' + m[1] + '</small><small>' + y.year + ' · ' + Calc.average(y) + '%</small></button></li>';
    }).join('') + '</ol>';
  }

  const activitySpans = (years) => {
    const map = new Map();
    years.forEach((y) => y.activities.forEach((a) => {
      if (!map.has(a.name)) map.set(a.name, { name: a.name, icon: a.icon, grades: [] });
      map.get(a.name).grades.push(y.grade);
    }));
    return Array.from(map.values());
  };
  const span = (grades) => (grades.length > 1 ? 'G' + grades[0] + ' – G' + grades[grades.length - 1] : 'G' + grades[0]);

  function activityCards(years) {
    const current = years[years.length - 1].grade;
    return '<div class="tiles">' + activitySpans(years).map((a) =>
      '<div class="tile"><span class="tile-icon" aria-hidden="true">' + a.icon + '</span><strong>' + esc(a.name) + '</strong><small>' + span(a.grades) +
      ' · ' + plural(a.grades.length, 'year') + '</small><span class="badge ' + (a.grades.includes(current) ? 'green' : '') + '">' + (a.grades.includes(current) ? 'Active' : 'Earlier') + '</span></div>').join('') + '</div>';
  }

  const feedbackList = (list, editable) => list.length ? '<ul class="feed">' + list.slice().sort((a, b) => b.date.localeCompare(a.date)).map((f) =>
    '<li><p>' + esc(f.text) + '</p><small>' + esc(f.teacher) + ' · ' + niceDate(f.date) + '</small>' +
    (editable ? ' <button type="button" class="link danger" data-action="delete-feedback" data-id="' + esc(f.id) + '">Delete</button>' : '') + '</li>').join('') + '</ul>'
    : '<p class="muted">No feedback recorded for this grade.</p>';

  const Pages = {};

  Pages.overview = {
    title: 'Overview', icon: '🏠',
    render({ student, grade }) {
      const s = Calc.summary(student, grade);
      const tips = Calc.insights(student, grade);
      const attendance = Calc.attendance(s.now.attendance);
      return '<div class="banner">' + avatar(student, 104) + '<div><h1>' + esc(student.name) + '</h1>' +
        '<p>Grade ' + grade + ' · Academic year ' + s.now.year + ' · Roll no. ' + student.roll + '</p>' +
        '<p>Journey: Grade 1 (' + s.first.year + ') – Grade ' + grade + ' (' + s.now.year + ') · Guardian: ' + esc(student.parent) + '</p></div>' +
        '<blockquote>' + esc(student.story) + '</blockquote></div>' +
        '<div class="stats">' +
        stat('🎓', s.years.length, 'Years tracked', 'violet') + stat('📖', s.subjects, 'Subjects explored', 'green') +
        stat('⭐', s.skillsDeveloped, 'Skills at 60+', 'amber') + stat('🏆', s.activities, 'Co-curriculars', 'pink') +
        stat('📈', signed(s.change), 'Percentage points since Grade 1', 'blue') + '</div>' +
        '<div class="grid three">' +
        card('Academic Progress', chartBox('c-average', 'Overall average by grade')) +
        card('Skills Development', chartBox('c-skills', 'Skills radar')) +
        card('Key Growth Highlights', '<ul class="highlights">' +
          '<li>📈 <b>' + signed(s.change) + ' percentage points</b> in overall average</li>' +
          '<li>📚 <b>' + s.newSubjects + '</b> new subjects introduced</li>' +
          '<li>👥 <b>' + s.activities + '</b> co-curriculars joined</li>' +
          '<li>⚡ <b>' + s.skillsDeveloped + ' of ' + D.SKILLS.length + '</b> skills rated 60 or higher</li>' +
          '<li>🥇 <b>' + s.wins + '</b> inter-school or class ' + (s.wins === 1 ? 'win' : 'wins') + '</li>' +
          '<li>🗓️ <b>' + attendance.rate + '%</b> attendance in Grade ' + grade + '</li></ul>') +
        '</div>' +
        card('The Education Journey (Grade 1 – ' + grade + ')', journey(s.years, grade) + '<a class="more" href="#/timeline">View full timeline →</a>') +
        '<div class="grid three">' +
        card('Subjects &amp; Grade Trends', subjectTrends(student, grade)) +
        card('Extracurricular Journey', activityCards(s.years) + '<a class="more" href="#/extracurriculars">View all →</a>') +
        card('Insights &amp; Next Steps', '<div class="insight green"><b>Strength:</b> ' + tips.strength + '</div>' +
          '<div class="insight amber"><b>Development area:</b> ' + tips.develop + '</div>' +
          '<div class="insight blue"><b>Next step:</b> ' + tips.next + '</div>') +
        '</div>';
    },
    after({ student, grade }) {
      const years = student.years.slice(0, grade);
      Charts.line('c-average', years.map((y) => 'G' + y.grade), years.map(Calc.average), 'Overall average');
      const series = [{ label: 'Grade ' + grade, data: D.CORE_SKILLS.map((k) => years[grade - 1].skills[k]) }];
      if (grade > 1) series.push({ label: 'Grade 1', data: D.CORE_SKILLS.map((k) => years[0].skills[k]) });
      Charts.radar('c-skills', D.CORE_SKILLS, series);
    }
  };

  Pages.academics = {
    title: 'Academic Progress', icon: '📚',
    render({ student, grade, teacher, subject }) {
      const year = student.years[grade - 1];
      const a = Calc.attendance(year.attendance);
      const names = D.SUBJECTS.filter((s) => s.from <= grade).map((s) => s.name);
      const marksRows = names.map((name) => {
        const prev = grade > 1 ? student.years[grade - 2].marks[name] : undefined;
        const diff = prev === undefined ? null : year.marks[name] - prev;
        return '<tr><td>' + name + '</td><td>' + (teacher
          ? '<input type="number" min="0" max="100" step="1" required name="' + name + '" value="' + year.marks[name] + '" aria-label="' + name + ' mark">'
          : year.marks[name] + '%') + '</td><td>' + (diff === null ? '–' : '<span class="' + trendClass(diff) + '">' + signed(diff) + ' percentage points</span>') + '</td></tr>';
      });
      const marksTable = table(['Subject', 'Mark', 'Change from previous grade'], marksRows);

      const history = table(['Subject'].concat(student.years.slice(0, grade).map((y) => 'G' + y.grade)),
        names.map((name) => '<tr><td>' + name + '</td>' + student.years.slice(0, grade).map((y) => '<td>' + (y.marks[name] === undefined ? '–' : y.marks[name]) + '</td>').join('') + '</tr>'));

      const hw = table(['Homework', 'Subject', 'Due', 'Status'].concat(teacher ? [''] : []), year.homework.slice().sort((x, y) => y.due.localeCompare(x.due)).map((h) =>
        '<tr><td>' + esc(h.title) + '</td><td>' + esc(h.subject) + '</td><td>' + niceDate(h.due) + '</td><td><span class="badge ' + (h.status === 'Completed' ? 'green' : h.status === 'Missing' ? 'red' : 'amber') + '">' + h.status + '</span></td>' +
        (teacher ? '<td class="nowrap"><button type="button" class="link" data-action="edit-homework" data-id="' + esc(h.id) + '">Edit</button> <button type="button" class="link danger" data-action="delete-homework" data-id="' + esc(h.id) + '">Delete</button></td>' : '') + '</tr>'), 'No homework recorded.');

      const options = (list, chosen) => list.map((v) => '<option' + (v === chosen ? ' selected' : '') + '>' + v + '</option>').join('');
      const lastDate = Object.keys(year.attendance).sort().pop();
      const recent = Object.keys(year.attendance).sort().slice(-8).reverse().map((d) =>
        '<tr><td>' + niceDate(d) + '</td><td>' + { P: 'Present', L: 'Late', A: 'Absent' }[year.attendance[d]] + '</td></tr>');

      return '<h1>Academic Progress <small>Grade ' + grade + ' · ' + year.year + '</small></h1>' +
        (teacher && grade < student.grade ? '<p class="notice">You are editing a past record (Grade ' + grade + ').</p>' : '') +
        '<div class="stats">' + stat('📊', Calc.average(year) + '%', 'Average', 'blue') + stat('✅', a.rate + '%', 'Attendance (incl. late)', 'green') +
        stat('⏰', a.late, 'Late days', 'amber') + stat('❌', a.absent, 'Absent days', 'pink') + '</div>' +
        '<div class="grid two">' +
        card('Marks trend <select id="subject-pick" aria-label="Subject for trend">' + options(['Overall Average'].concat(names), subject) + '</select>', chartBox('c-marks', 'Marks trend')) +
        card('Monthly attendance', chartBox('c-attendance', 'Attendance by month')) + '</div>' +
        '<div class="grid two">' +
        card('Marks in Grade ' + grade, teacher ? '<form id="marks-form">' + marksTable + '<button class="btn">Save marks</button></form>' : marksTable) +
        card('Attendance register', (teacher
          ? '<form id="attendance-form" class="form row"><label>Date<input type="date" name="date" required min="' + year.year + '-01-01" max="' + (year.year === D.CURRENT_YEAR ? D.todayISO() : year.year + '-12-31') + '" value="' + (year.year === D.CURRENT_YEAR ? D.todayISO() : lastDate) + '"></label>' +
          '<label>Status<select name="status"><option value="P">Present</option><option value="L">Late</option><option value="A">Absent</option></select></label><button class="btn">Record attendance</button></form>' : '') +
          '<p class="muted">Latest entries</p>' + table(['Date', 'Status'], recent)) + '</div>' +
        card('Marks by subject and year (%)', history) +
        card('Homework', hw + (teacher
          ? '<form id="homework-form" class="form row"><input type="hidden" name="id"><label>Title<input name="title" required maxlength="100"></label><label>Subject<select name="subject">' + options(names) + '</select></label>' +
          '<label>Due date<input type="date" name="due" required></label><label>Status<select name="status">' + options(['Pending', 'Completed', 'Missing']) + '</select></label><button class="btn" id="homework-submit">Add homework</button><button type="reset" class="btn ghost">Clear</button></form>' : '')) +
        card('Teacher feedback', feedbackList(year.feedback, teacher) + (teacher
          ? '<form id="feedback-form" class="form"><label>New feedback<textarea name="text" rows="3" required maxlength="600"></textarea></label><button class="btn">Add feedback</button></form>' : ''));
    },
    after({ student, grade, subject }) {
      const years = student.years.slice(0, grade).filter((y) => subject === 'Overall Average' || y.marks[subject] !== undefined);
      Charts.line('c-marks', years.map((y) => 'G' + y.grade), years.map((y) => (subject === 'Overall Average' ? Calc.average(y) : y.marks[subject])), subject);
      const months = Calc.monthly(student.years[grade - 1].attendance);
      Charts.bar('c-attendance', months.map((m) => m.label), months.map((m) => m.rate), 'Attendance');
    }
  };

  Pages.skills = {
    title: 'Skills & Competencies', icon: '🧠',
    render({ student, grade, compare }) {
      const now = student.years[grade - 1];
      const then = compare ? student.years[compare - 1] : null;
      const picker = grade > 1
        ? '<label class="inline">Compare Grade ' + grade + ' with <select id="compare-pick">' + Array.from({ length: grade - 1 }, (_, i) => '<option value="' + (i + 1) + '"' + (i + 1 === compare ? ' selected' : '') + '>Grade ' + (i + 1) + '</option>').join('') + '</select></label>'
        : '<p class="muted">Grade 1 is the first year, so there is nothing earlier to compare.</p>';
      const rows = D.SKILLS.map((k) => {
        const diff = then ? now.skills[k] - then.skills[k] : null;
        return '<tr><td>' + k + '</td><td><div class="meter"><i style="width:' + now.skills[k] + '%"></i></div></td><td>' + now.skills[k] + '</td>' +
          (then ? '<td>' + then.skills[k] + '</td><td class="' + trendClass(diff) + '">' + signed(diff) + '</td>' : '') + '</tr>';
      });
      return '<h1>Skills &amp; Competencies <small>Grade ' + grade + '</small></h1>' + picker +
        '<div class="grid two">' + card('Core skills', chartBox('c-core', 'Core skills radar')) + card('Further competencies', chartBox('c-more', 'Further competencies radar')) + '</div>' +
        card('Skill ratings (out of 100)', table(['Skill', 'Level', 'G' + grade].concat(then ? ['G' + compare, 'Change'] : []), rows));
    },
    after({ student, grade, compare }) {
      const draw = (id, keys) => {
        const series = [{ label: 'Grade ' + grade, data: keys.map((k) => student.years[grade - 1].skills[k]) }];
        if (compare) series.push({ label: 'Grade ' + compare, data: keys.map((k) => student.years[compare - 1].skills[k]) });
        Charts.radar(id, keys, series);
      };
      draw('c-core', D.CORE_SKILLS);
      draw('c-more', D.SKILLS.filter((k) => !D.CORE_SKILLS.includes(k)));
    }
  };

  Pages.extracurriculars = {
    title: 'Extracurriculars', icon: '⚽',
    render({ student, grade }) {
      const s = Calc.summary(student, grade);
      return '<h1>Extracurriculars <small>Grade 1 – ' + grade + '</small></h1>' +
        card('Activities', activityCards(s.years)) +
        card('Participation by grade', table(['Activity'].concat(s.years.map((y) => 'G' + y.grade)),
          activitySpans(s.years).map((a) => '<tr><td>' + a.icon + ' ' + esc(a.name) + '</td>' + s.years.map((y) => '<td>' + (a.grades.includes(y.grade) ? '●' : '–') + '</td>').join('') + '</tr>'))) +
        card('Achievements', table(['Grade', 'Year', 'Achievement', 'Type'], s.achievements.slice().reverse().map((a) =>
          '<tr><td>' + a.grade + '</td><td>' + a.year + '</td><td>' + esc(a.title) + '</td><td><span class="badge">' + a.type + '</span></td></tr>'), 'No achievements up to this grade.'));
    }
  };

  Pages.interests = {
    title: 'Interests & Hobbies', icon: '🎨',
    render({ student, grade }) {
      const years = student.years.slice(0, grade);
      const names = Array.from(new Set(years.flatMap((y) => y.interests.map((i) => i.name))));
      const level = (y, name) => { const found = y.interests.find((i) => i.name === name); return found ? found.level : 0; };
      const now = years[grade - 1].interests;
      return '<h1>Interests &amp; Hobbies <small>Grade ' + grade + '</small></h1>' +
        card('In Grade ' + grade, '<div class="tiles">' + now.map((i) => '<div class="tile"><strong>' + esc(i.name) + '</strong><span class="stars" aria-label="Interest level ' + i.level + ' of 5">' + '★'.repeat(i.level) + '<span>' + '★'.repeat(5 - i.level) + '</span></span></div>').join('') + '</div>') +
        card('How interests changed', table(['Interest'].concat(years.map((y) => 'G' + y.grade)), names.map((n) => '<tr><td>' + esc(n) + '</td>' + years.map((y) => {
          const v = level(y, n);
          return '<td>' + (v ? '<span class="heat h' + v + '">' + v + '</span>' : '–') + '</td>';
        }).join('') + '</tr>')) + '<p class="muted">Interest level from 1 (low) to 5 (very high).</p>');
    }
  };

  Pages.timeline = {
    title: 'Growth Timeline', icon: '🧭',
    render({ student, grade }) {
      const years = student.years.slice(0, grade);
      return '<h1>Growth Timeline <small>Grade 1 – ' + grade + '</small></h1><ol class="timeline">' + years.slice().reverse().map((y) => {
        const m = D.MILESTONES[y.grade - 1];
        const prev = y.grade > 1 ? student.years[y.grade - 2] : null;
        const diff = prev ? Calc.average(y) - Calc.average(prev) : null;
        const added = prev ? Object.keys(y.marks).filter((k) => prev.marks[k] === undefined) : [];
        const started = y.activities.filter((a) => !prev || !prev.activities.some((p) => p.name === a.name)).map((a) => a.name);
        return '<li class="card"><h2>Grade ' + y.grade + ' · ' + m[0] + ' <small>' + y.year + '</small></h2><p>' + m[1] + '</p><ul>' +
          '<li>Average ' + Calc.average(y) + '%' + (diff === null ? '' : ' (<span class="' + trendClass(diff) + '">' + signed(diff) + ' percentage points</span>)') + ' · Attendance ' + Calc.attendance(y.attendance).rate + '%</li>' +
          (added.length ? '<li>New subjects: ' + added.join(', ') + '</li>' : '') +
          (started.length ? '<li>Activities started: ' + esc(started.join(', ')) + '</li>' : '') +
          y.achievements.map((a) => '<li>🏅 ' + esc(a.title) + '</li>').join('') +
          '<li>Project: ' + esc(y.projects[0]) + '</li></ul></li>';
      }).join('') + '</ol>';
    }
  };

  Pages.reports = {
    title: 'Reports & Portfolio', icon: '📄',
    render({ student, grade }) {
      const year = student.years[grade - 1];
      const s = Calc.summary(student, grade);
      const a = Calc.attendance(year.attendance);
      const letter = (m) => (m >= 90 ? 'A+' : m >= 80 ? 'A' : m >= 70 ? 'B' : m >= 60 ? 'C' : m >= 50 ? 'D' : 'Needs support');
      return '<h1 class="no-print">Reports &amp; Portfolio <small>Grade ' + grade + '</small></h1>' +
        '<p class="no-print"><button type="button" class="btn" data-action="print">Print / Save as PDF</button></p>' +
        '<section class="card report"><h2>Report Card — ' + esc(student.name) + '</h2><p>Grade ' + grade + ' · Academic year ' + year.year + ' · Roll no. ' + student.roll + ' · Guardian: ' + esc(student.parent) + '</p>' +
        table(['Subject', 'Mark', 'Grade'], Object.keys(year.marks).map((k) => '<tr><td>' + k + '</td><td>' + year.marks[k] + '%</td><td>' + letter(year.marks[k]) + '</td></tr>')
          .concat(['<tr><th>Overall average</th><th>' + Calc.average(year) + '%</th><th>' + letter(Calc.average(year)) + '</th></tr>'])) +
        '<p><b>Attendance:</b> ' + a.rate + '% (' + a.present + ' present, ' + a.late + ' late, ' + a.absent + ' absent of ' + a.total + ' recorded days)</p>' +
        '<h3>Teacher feedback</h3>' + feedbackList(year.feedback, false) +
        '<p class="muted">Demonstration report with fictional data. Not an official school document.</p></section>' +
        '<div class="no-print">' +
        card('Certificates &amp; awards', s.achievements.length ? '<div class="tiles">' + s.achievements.slice().reverse().map((c) =>
          '<div class="tile certificate"><span class="tile-icon" aria-hidden="true">🏅</span><strong>' + esc(c.title) + '</strong><small>Grade ' + c.grade + ' · ' + c.year + '</small><small>Demo record</small></div>').join('') + '</div>' : '<p class="muted">No certificates up to this grade.</p>') +
        card('Projects', table(['Grade', 'Year', 'Project'], s.years.slice().reverse().map((y) => '<tr><td>' + y.grade + '</td><td>' + y.year + '</td><td>' + esc(y.projects[0]) + '</td></tr>'))) + '</div>';
    }
  };

  window.Pages = Pages;
  window.UI = { esc, avatar, signed };
})();
