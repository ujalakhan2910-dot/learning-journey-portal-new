/* Role selection, routing and teacher actions. Demo only: this is not authentication. */
(function () {
  'use strict';
  const D = window.LJData;
  const { esc, avatar } = window.UI;
  const root = document.getElementById('app');

  let session = Store.session(); // { role, studentId, grade }
  const view = { subject: 'Overall Average', compare: 1, search: '', gradeFilter: '' };

  const isTeacher = () => session && session.role === 'teacher';
  const roleName = { teacher: 'Teacher', student: 'Student', parent: 'Parent/Guardian' };

  function toast(message) {
    const box = document.getElementById('toast');
    box.textContent = message;
    box.classList.add('show');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => box.classList.remove('show'), 3000);
  }

  function save(message) {
    const ok = Store.save();
    render(true);
    toast(ok ? message : 'Changed for now, but this browser would not save it.');
  }

  function route() {
    const name = location.hash.replace(/^#\//, '');
    if (name === 'students' && isTeacher()) return 'students';
    if (Pages[name]) return name;
    return isTeacher() && !session.studentId ? 'students' : 'overview';
  }

  function loginView() {
    const students = Store.all();
    const options = (label) => students.map((s) => '<option value="' + s.id + '">' + esc(label(s)) + '</option>').join('');
    return '<main class="login"><div class="login-head"><span class="logo" aria-hidden="true">🎓</span><h1>Learning Journey</h1><p>A Child\'s Education Growth Portal</p></div>' +
      '<div class="login-cards">' +
      '<form class="card" data-role="teacher"><h2>👩‍🏫 Teacher</h2><p>View all students, record attendance, update marks, manage homework and give feedback.</p><button class="btn">Continue as Teacher</button></form>' +
      '<form class="card" data-role="student"><h2>🧒 Student</h2><p>See your own progress in this grade and earlier grades.</p><label>Choose student<select name="studentId">' + options((s) => s.name + ' — Grade ' + s.grade) + '</select></label><button class="btn">Continue as Student</button></form>' +
      '<form class="card" data-role="parent"><h2>👪 Parent/Guardian</h2><p>Follow your linked child\'s growth.</p><label>Choose parent account<select name="studentId">' + options((s) => s.parent + ' (child: ' + s.name + ')') + '</select></label><button class="btn">Continue as Parent</button></form>' +
      '</div><p class="notice">Demo role selection only. This is <b>not</b> secure authentication. All names and records are fictional.</p></main>';
  }

  function studentsView() {
    const grades = Array.from({ length: D.MAX_GRADE }, (_, i) => i + 1);
    return '<h1>Students</h1><div class="filters"><label>Search by name<input type="search" id="search" value="' + esc(view.search) + '" placeholder="e.g. Sara"></label>' +
      '<label>Grade<select id="grade-filter"><option value="">All grades</option>' + grades.map((g) => '<option value="' + g + '"' + (String(g) === view.gradeFilter ? ' selected' : '') + '>Grade ' + g + '</option>').join('') + '</select></label></div>' +
      '<div id="student-list">' + studentList() + '</div>';
  }

  function studentList() {
    const query = view.search.trim().toLowerCase();
    const found = Store.all().filter((s) => s.name.toLowerCase().includes(query) && (!view.gradeFilter || String(s.grade) === view.gradeFilter));
    if (!found.length) return '<p class="card muted">No students match this search and grade.</p>';
    return '<div class="student-grid">' + found.map((s) => {
      const year = s.years[s.grade - 1];
      return '<button type="button" class="card student" data-action="open" data-id="' + s.id + '">' + avatar(s, 72) + '<strong>' + esc(s.name) + '</strong><span>Grade ' + s.grade + ' · ' + s.roll + '</span>' +
        '<span>Average ' + Calc.average(year) + '% · Attendance ' + Calc.attendance(year.attendance).rate + '%</span><span class="link">Open profile →</span></button>';
    }).join('') + '</div>';
  }

  function render(keepScroll) {
    const y = window.scrollY;
    Charts.clear();
    if (!session || (session.role !== 'teacher' && !Store.get(session.studentId))) {
      session = null;
      root.innerHTML = loginView();
      return;
    }
    const page = route();
    const student = session.studentId ? Store.get(session.studentId) : null;
    if (student) session.grade = Math.min(Math.max(1, session.grade || student.grade), student.grade);
    const grade = student ? session.grade : null;
    view.compare = grade > 1 ? Math.min(Math.max(1, view.compare || 1), grade - 1) : null;
    if (view.subject !== 'Overall Average' && student && student.years[grade - 1].marks[view.subject] === undefined) view.subject = 'Overall Average';
    const context = { student, grade, teacher: isTeacher(), subject: view.subject, compare: view.compare };

    const link = (key, icon, label) => '<a href="#/' + key + '"' + (key === page ? ' class="active" aria-current="page"' : '') + '><span aria-hidden="true">' + icon + '</span> ' + esc(label) + '</a>';
    const nav = (isTeacher() ? link('students', '👥', 'Students') : '') + Object.keys(Pages).map((k) => link(k, Pages[k].icon, Pages[k].title)).join('');

    let content;
    if (page === 'students') content = studentsView();
    else if (!student) content = '<div class="card"><h2>Choose a student first</h2><p>Open the <a href="#/students">Students list</a> and click a profile.</p></div>';
    else content = Pages[page].render(context);

    const picker = student && page !== 'students'
      ? '<span class="who">' + esc(student.name) + '</span><label class="inline">View <select id="grade-pick">' + student.years.map((yr) => '<option value="' + yr.grade + '"' + (yr.grade === grade ? ' selected' : '') + '>Grade ' + yr.grade + ' (' + yr.year + ')' + (yr.grade === student.grade ? ' – current' : '') + '</option>').join('') + '</select></label>'
      : '';

    root.innerHTML = '<header class="topbar"><button type="button" class="menu" data-action="menu" aria-label="Open menu">☰</button>' +
      '<div class="brand"><span aria-hidden="true">🎓</span><div><strong>Learning Journey</strong><small>A Child\'s Education Growth Portal</small></div></div>' +
      '<div class="top-actions">' + picker + '<span class="badge">' + roleName[session.role] + ' (demo)</span><button type="button" class="btn ghost" data-action="logout">Switch role</button></div></header>' +
      '<div class="layout"><nav class="sidebar" aria-label="Main">' + nav + (isTeacher() ? '<button type="button" class="link reset" data-action="reset">↺ Reset demo data</button>' : '') + '</nav>' +
      '<div class="scrim" data-action="menu"></div><main class="content">' + content + '</main></div>';

    document.title = (page === 'students' ? 'Students' : Pages[page].title) + ' · Learning Journey';
    if (student && page !== 'students' && Pages[page].after) Pages[page].after(context);
    window.scrollTo(0, keepScroll ? y : 0);
  }

  const currentYear = () => Store.get(session.studentId).years[session.grade - 1];

  root.addEventListener('click', (event) => {
    const target = event.target.closest('[data-action]');
    if (!target) return;
    const { action, id } = target.dataset;

    if (action === 'menu') document.body.classList.toggle('menu-open');
    else if (action === 'print') window.print();
    else if (action === 'logout') {
      session = null; Store.setSession(null);
      Object.assign(view, { subject: 'Overall Average', compare: 1, search: '', gradeFilter: '' });
      history.replaceState(null, '', location.pathname + location.search);
      render();
    } else if (action === 'reset' && isTeacher()) {
      if (!window.confirm('Reset all demo data? Your saved changes will be lost.')) return;
      Store.reset(); render(); toast('Demo data restored.');
    } else if (action === 'grade') {
      session.grade = Number(target.dataset.grade); Store.setSession(session); render(true);
    } else if (action === 'open' && isTeacher()) {
      session.studentId = id; session.grade = Store.get(id).grade; Store.setSession(session);
      location.hash = '#/overview';
    } else if (isTeacher() && action === 'edit-homework') {
      const item = currentYear().homework.find((h) => h.id === id);
      const form = document.getElementById('homework-form');
      ['id', 'title', 'subject', 'due', 'status'].forEach((k) => { form.elements[k].value = item[k]; });
      document.getElementById('homework-submit').textContent = 'Save homework';
      form.elements.title.focus();
    } else if (isTeacher() && (action === 'delete-homework' || action === 'delete-feedback')) {
      const key = action === 'delete-homework' ? 'homework' : 'feedback';
      if (!window.confirm('Delete this ' + key + ' entry?')) return;
      const year = currentYear();
      year[key] = year[key].filter((item) => item.id !== id);
      save('Deleted.');
    }
  });

  root.addEventListener('reset', (event) => {
    if (event.target.getAttribute('id') === 'homework-form') {
      event.target.elements.id.value = '';
      document.getElementById('homework-submit').textContent = 'Add homework';
    }
  });

  root.addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.target;
    const formId = form.getAttribute('id'); // form.id is shadowed by an input named "id"
    const data = Object.fromEntries(new FormData(form));

    if (form.dataset.role) {
      session = { role: form.dataset.role, studentId: data.studentId || null, grade: null };
      Store.setSession(session);
      const next = session.role === 'teacher' ? '#/students' : '#/overview';
      if (location.hash === next) render(); else location.hash = next;
      return;
    }
    if (!isTeacher()) return; // students and parents are read-only

    const year = currentYear();
    if (formId === 'marks-form') {
      const values = Object.entries(data).map(([k, v]) => [k, Number(v)]);
      if (values.some(([, v]) => !Number.isInteger(v) || v < 0 || v > 100)) { toast('Marks must be whole numbers from 0 to 100.'); return; }
      values.forEach(([k, v]) => { year.marks[k] = v; });
      save('Marks saved.');
    } else if (formId === 'attendance-form') {
      const day = new Date(data.date + 'T00:00:00').getDay();
      if (day === 0 || day === 6) { toast('That date is a weekend. Choose a school day.'); return; }
      year.attendance[data.date] = data.status;
      save('Attendance recorded.');
    } else if (formId === 'homework-form') {
      const title = data.title.trim();
      if (!title) { toast('Please enter a title.'); return; }
      const item = { id: data.id || 'hw' + Date.now(), title, subject: data.subject, due: data.due, status: data.status };
      const index = year.homework.findIndex((h) => h.id === item.id);
      if (index >= 0) year.homework[index] = item; else year.homework.push(item);
      save(index >= 0 ? 'Homework updated.' : 'Homework added.');
    } else if (formId === 'feedback-form') {
      const text = data.text.trim();
      if (!text) { toast('Please write some feedback.'); return; }
      const today = year.year === D.CURRENT_YEAR ? D.todayISO() : year.year + '-12-31';
      year.feedback.push({ id: 'fb' + Date.now(), date: today, teacher: 'Teacher', text });
      save('Feedback added.');
    }
  });

  root.addEventListener('input', (event) => {
    if (event.target.id === 'search') {
      view.search = event.target.value;
      document.getElementById('student-list').innerHTML = studentList();
    }
  });

  root.addEventListener('change', (event) => {
    const el = event.target;
    if (el.id === 'grade-filter') {
      view.gradeFilter = el.value;
      document.getElementById('student-list').innerHTML = studentList();
    } else if (el.id === 'grade-pick') {
      session.grade = Number(el.value); Store.setSession(session); render(true);
    } else if (el.id === 'subject-pick') {
      view.subject = el.value; render(true);
    } else if (el.id === 'compare-pick') {
      view.compare = Number(el.value); render(true);
    }
  });

  window.addEventListener('hashchange', () => { document.body.classList.remove('menu-open'); render(); });
  render();
})();
