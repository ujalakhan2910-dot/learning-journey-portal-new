/* Saving (localStorage) and all calculations. Every number on screen comes from here. */
(function () {
  'use strict';
  const D = window.LJData;
  const KEY = 'learningJourney.data.v1';
  const SESSION = 'learningJourney.session.v1';

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (Array.isArray(saved) && saved.length) return saved;
    } catch (e) { /* storage unavailable or damaged: use fresh demo data */ }
    return D.buildStudents();
  }

  let students = load();

  const Store = {
    all: () => students,
    get: (id) => students.find((s) => s.id === id),
    save() {
      try { localStorage.setItem(KEY, JSON.stringify(students)); return true; } catch (e) { return false; }
    },
    reset() {
      try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
      students = D.buildStudents();
    },
    session() {
      try { return JSON.parse(sessionStorage.getItem(SESSION)); } catch (e) { return null; }
    },
    setSession(value) {
      try {
        if (value) sessionStorage.setItem(SESSION, JSON.stringify(value));
        else sessionStorage.removeItem(SESSION);
      } catch (e) { /* session simply will not survive a refresh */ }
    }
  };

  const mean = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0);

  const Calc = {
    mean,
    average: (year) => Math.round(mean(Object.values(year.marks))),
    attendance(days) {
      const values = Object.values(days);
      const present = values.filter((v) => v === 'P').length;
      const late = values.filter((v) => v === 'L').length;
      const absent = values.filter((v) => v === 'A').length;
      return { present, late, absent, total: values.length, rate: values.length ? Math.round(((present + late) / values.length) * 100) : 0 };
    },
    monthly(days) {
      const months = {};
      Object.keys(days).sort().forEach((date) => {
        const m = date.slice(5, 7);
        (months[m] = months[m] || {})[date] = days[date];
      });
      const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return Object.keys(months).sort().map((m) => ({ label: names[Number(m) - 1], rate: Calc.attendance(months[m]).rate }));
    },
    /* Summary of everything from Grade 1 up to the selected grade. */
    summary(student, grade) {
      const years = student.years.slice(0, grade);
      const now = years[years.length - 1];
      const first = years[0];
      const subjects = new Set(years.flatMap((y) => Object.keys(y.marks)));
      const activities = new Set(years.flatMap((y) => y.activities.map((a) => a.name)));
      const achievements = years.flatMap((y) => y.achievements.map((a) => Object.assign({ grade: y.grade, year: y.year }, a)));
      return {
        years, now, first,
        average: Calc.average(now),
        change: Calc.average(now) - Calc.average(first),
        subjects: subjects.size,
        newSubjects: subjects.size - Object.keys(first.marks).length,
        skillsDeveloped: D.SKILLS.filter((k) => now.skills[k] >= 60).length,
        activities: activities.size,
        achievements,
        wins: achievements.filter((a) => a.type === 'Competition' && /winner/i.test(a.title)).length
      };
    },
    insights(student, grade) {
      const now = student.years[grade - 1];
      const byValue = (obj) => Object.keys(obj).sort((a, b) => obj[b] - obj[a]);
      const subjects = byValue(now.marks);
      const skills = byValue(now.skills);
      const weakSkill = skills[skills.length - 1];
      const weakSubject = subjects[subjects.length - 1];
      return {
        strength: skills.slice(0, 2).join(' and ') + ', with the best mark in ' + subjects[0] + ' (' + now.marks[subjects[0]] + '%).',
        develop: weakSkill + ' (' + now.skills[weakSkill] + '/100) and ' + weakSubject + ' (' + now.marks[weakSubject] + '%).',
        next: 'Set one weekly practice goal for ' + weakSubject + ' and try an activity that builds ' + weakSkill.toLowerCase() + '.'
      };
    }
  };

  window.Store = Store;
  window.Calc = Calc;
})();
