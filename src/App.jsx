import { useMemo, useState } from "react";
import {
  ArrowRight, ArrowUpRight, Award, BarChart3, BookOpen, CalendarCheck, CalendarDays,
  Check, ChevronDown, ChevronRight, CircleHelp, ClipboardCheck, Clock3, Download, FileText,
  Heart, LayoutDashboard, Lightbulb, Menu, MessageCircle, MoreHorizontal, Plus, Search,
  Sparkles, Star, Target, Users, WandSparkles, X, Zap,
} from "lucide-react";
import { initialStudents, monthlyAttendance, navigation } from "./data.js";

const pageTitles = Object.fromEntries(navigation.map((item) => [item.id, item.label]));
const iconMap = {
  overview: LayoutDashboard,
  academic: BarChart3,
  skills: Target,
  activities: Sparkles,
  interests: Heart,
  timeline: Clock3,
  reports: FileText,
};

function Avatar({ student, small = false }) {
  return <span className={`avatar avatar-${student.color}${small ? " avatar-sm" : ""}`}>{student.initials}</span>;
}

function Button({ children, variant = "primary", icon: Icon, ...props }) {
  return <button className={`button button-${variant}`} {...props}>{Icon && <Icon size={16} strokeWidth={2} />}{children}</button>;
}

function SectionHeading({ title, subtitle, action }) {
  return <div className="section-heading"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action}</div>;
}

function PageIntro({ eyebrow, title, subtitle, action }) {
  return <div className="page-intro"><div><span className="eyebrow intro-eyebrow">{eyebrow}</span><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>;
}

function Modal({ title, subtitle, onClose, children }) {
  return <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-heading"><div className="modal-heading"><div><h2 id="modal-heading">{title}</h2>{subtitle && <p>{subtitle}</p>}</div><button className="icon-button" aria-label="Close dialog" onClick={onClose}><X size={19} /></button></div>{children}</section></div>;
}

function Sparkline({ color = "#5687ef" }) {
  return <svg className="sparkline" viewBox="0 0 100 36" aria-label="Upward trend"><path d="M2 28 C14 24 16 28 25 20 S39 22 47 15 S57 21 66 12 S80 17 87 7 L98 9" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" /><path d="M2 28 C14 24 16 28 25 20 S39 22 47 15 S57 21 66 12 S80 17 87 7 L98 9 V36 H2Z" fill={color} opacity=".08" /></svg>;
}

function ProgressRing({ value, color = "#5687ef" }) {
  const circumference = 2 * Math.PI * 37;
  return <div className="ring-wrap"><svg viewBox="0 0 92 92" className="ring-svg" aria-label={`${value}%`}><circle cx="46" cy="46" r="37" fill="none" stroke="#edf1f7" strokeWidth="8" /><circle cx="46" cy="46" r="37" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={circumference * (1 - value / 100)} transform="rotate(-90 46 46)" /></svg><span>{value}%</span></div>;
}

function MarksChart({ student, compact = false }) {
  const points = student.subjects;
  const coords = points.map((subject, index) => `${70 + index * 190},${158 - subject.score * 1.15}`).join(" ");
  return <div className={`chart-area${compact ? " chart-compact" : ""}`}><svg viewBox="0 0 820 220" role="img" aria-label={`Subject marks for ${student.name}`}>{[30, 70, 110, 150, 190].map((y, index) => <g key={y}><line x1="52" x2="795" y1={y} y2={y} stroke="#eef1f6" strokeDasharray="4 5" /><text x="8" y={y + 4} fill="#98a1b3" fontSize="11">{100 - index * 20}%</text></g>)}<polyline points={coords} fill="none" stroke="#5687ef" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />{points.map((subject, index) => { const x = 70 + index * 190; const y = 158 - subject.score * 1.15; return <g key={subject.name}><circle cx={x} cy={y} r="5" fill="#fff" stroke="#5687ef" strokeWidth="3" /><text x={x} y="211" textAnchor="middle" fill="#7d8798" fontSize="11">{subject.name}</text></g>; })}</svg></div>;
}

function AttendanceChart({ value }) {
  return <div className="attendance-chart" aria-label="Monthly attendance this year">{monthlyAttendance.map((month, index) => <div className="attendance-column" key={`${month}-${index}`}><div className={`attendance-bar${index === 9 ? " bar-active" : ""}`} style={{ height: `${month * 0.68}px` }} title={`${month}%`} /><span>{["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"][index]}</span></div>)}<span className="attendance-chart-caption">{value}% avg.</span></div>;
}

function SkillRadar({ skills }) {
  const center = 150;
  const radius = 105;
  const angle = (index) => (Math.PI * 2 * index) / skills.length - Math.PI / 2;
  const points = (scaleFor) => skills.map((skill, i) => `${center + Math.cos(angle(i)) * radius * scaleFor(skill, i)},${center + Math.sin(angle(i)) * radius * scaleFor(skill, i)}`).join(" ");
  return <svg viewBox="0 0 300 300" className="radar-svg" role="img" aria-label="Skills competency radar chart">{[0.25, 0.5, 0.75, 1].map((scale) => <polygon key={scale} points={points(() => scale)} fill="none" stroke="#e9eef5" strokeWidth="1" />)}{skills.map((_, i) => <line key={`line-${i}`} x1={center} y1={center} x2={center + Math.cos(angle(i)) * radius} y2={center + Math.sin(angle(i)) * radius} stroke="#e9eef5" />)}<polygon points={points((skill) => skill.score / 100)} fill="#5687ef" fillOpacity=".15" stroke="#5687ef" strokeWidth="2.5" strokeLinejoin="round" />{skills.map((skill, i) => <text key={skill.name} x={center + Math.cos(angle(i)) * (radius + 23)} y={center + Math.sin(angle(i)) * (radius + 23) + 4} textAnchor="middle" fill="#768198" fontSize="9.5">{skill.name.split(" ")[0]}</text>)}</svg>;
}

function StudentCard({ student, onSelect }) {
  return <button className="student-card" onClick={() => onSelect(student)} aria-label={`Open ${student.name}'s profile`}><div className="student-card-top"><Avatar student={student} /><span className={`status-pill status-${student.status.toLowerCase().replace(" ", "-")}`}>{student.status}</span></div><h3>{student.name}</h3><span className="student-card-grade">Grade {student.grade} · Section {student.section}</span><div className="student-card-stats"><span><BookOpen size={14} /> {student.average}% avg.</span><span><CalendarCheck size={14} /> {student.attendance}%</span></div><div className="student-card-bottom"><span>View student profile</span><ArrowRight size={15} /></div></button>;
}

function EmptyState({ title, detail }) {
  return <div className="empty-state"><span className="empty-icon"><Search size={22} /></span><h3>{title}</h3><p>{detail}</p></div>;
}

export default function App() {
  const [students, setStudents] = useState(initialStudents);
  const [role, setRole] = useState("Teacher");
  const [activePage, setActivePage] = useState("overview");
  const [selectedStudent, setSelectedStudent] = useState(initialStudents[0]);
  const [gradeFilter, setGradeFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [profile, setProfile] = useState(null);
  const [modal, setModal] = useState(null);
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const [notice, setNotice] = useState("");

  const scopedStudents = useMemo(() => role === "Teacher" ? students : [students.find((student) => student.id === "hamza") ?? students[0]], [role, students]);
  const visibleStudents = useMemo(() => scopedStudents.filter((student) => {
    const matchesGrade = gradeFilter === "all" || String(student.grade) === gradeFilter;
    const matchesSearch = student.name.toLowerCase().includes(search.toLowerCase()) || student.roll.toLowerCase().includes(search.toLowerCase());
    return matchesGrade && matchesSearch;
  }), [gradeFilter, scopedStudents, search]);
  const student = students.find((item) => item.id === selectedStudent.id) ?? scopedStudents[0];
  const navigate = (id) => { setActivePage(id); setMobileSidebar(false); };
  const flashNotice = (message) => { setNotice(message); window.setTimeout(() => setNotice(""), 3200); };
  const openStudent = (item) => { setSelectedStudent(item); setProfile(item); };
  const updateStudent = (id, patch) => {
    setStudents((current) => current.map((item) => item.id === id ? { ...item, ...patch } : item));
    setSelectedStudent((current) => current.id === id ? { ...current, ...patch } : current);
    setProfile((current) => current?.id === id ? { ...current, ...patch } : current);
  };
  const actionModal = (action) => {
    if (role !== "Teacher") { flashNotice("These demo actions are available in the Teacher role."); return; }
    setModal(action);
  };
  const submitRecord = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    if (modal === "attendance") {
      const attendance = formData.get("attendance");
      if (attendance === "absent") updateStudent(student.id, { attendance: Math.max(0, student.attendance - 1) });
      if (attendance === "present") updateStudent(student.id, { attendance: Math.min(100, student.attendance + 1) });
      flashNotice(`${student.name} marked ${attendance}.`);
    } else if (modal === "marks") {
      const subjectName = formData.get("subject");
      const score = Number(formData.get("score"));
      const subjects = student.subjects.map((item) => item.name === subjectName ? { ...item, score } : item);
      updateStudent(student.id, { subjects, average: Math.round(subjects.reduce((sum, item) => sum + item.score, 0) / subjects.length) });
      flashNotice(`${subjectName} mark saved for ${student.name}.`);
    } else if (modal === "homework") {
      updateStudent(student.id, { homework: formData.get("homework") });
      flashNotice(`Homework updated for ${student.name}.`);
    } else {
      updateStudent(student.id, { feedback: formData.get("feedback") });
      flashNotice(`Feedback saved for ${student.name}.`);
    }
    setModal(null);
  };

  return <div className="app-shell">
    <aside className={`sidebar${mobileSidebar ? " sidebar-open" : ""}`}>
      <div className="brand"><div className="brand-mark"><BookOpen size={20} strokeWidth={2.2} /></div><div className="brand-copy"><strong>learning<span>journey</span></strong><small>STUDENT GROWTH PORTAL</small></div><button className="mobile-close icon-button" aria-label="Close navigation" onClick={() => setMobileSidebar(false)}><X size={19} /></button></div>
      <div className="school-switcher"><div className="school-badge">B</div><div><strong>Brightwood Academy</strong><small>Academic year 2025–26</small></div><ChevronDown size={15} /></div>
      <div className="sidebar-label">WORKSPACE</div>
      <nav className="side-nav" aria-label="Main navigation">{navigation.map((item) => { const Icon = iconMap[item.icon]; return <button key={item.id} className={`nav-item${activePage === item.id ? " nav-active" : ""}`} onClick={() => navigate(item.id)}><Icon size={18} strokeWidth={activePage === item.id ? 2.2 : 1.8} /><span>{item.label}</span>{item.id === "reports" && <span className="nav-new">2</span>}</button>; })}</nav>
      <div className="sidebar-spacer" /><div className="sidebar-help"><div className="help-icon"><CircleHelp size={17} /></div><div><strong>Need a hand?</strong><span>Explore the quick guide</span></div><ArrowRight size={15} /></div>
      <div className="sidebar-profile"><div className="teacher-avatar">{role === "Teacher" ? "AM" : role === "Student" ? "HK" : "FK"}</div><div className="sidebar-profile-copy"><strong>{role === "Teacher" ? "Ayesha Malik" : role === "Student" ? "Hamza Khan" : "Farah Khan"}</strong><span>{role}</span></div><MoreHorizontal size={19} /></div>
    </aside>
    {mobileSidebar && <button className="sidebar-scrim" aria-label="Close navigation" onClick={() => setMobileSidebar(false)} />}
    <main className="main-panel">
      <header className="topbar"><div className="topbar-left"><button className="mobile-menu icon-button" aria-label="Open navigation" onClick={() => setMobileSidebar(true)}><Menu size={21} /></button><div className="breadcrumbs"><span>Workspace</span><ChevronRight size={14} /><strong>{pageTitles[activePage]}</strong></div></div><div className="topbar-actions"><div className="role-picker"><span>View as</span><select aria-label="Choose demo role" value={role} onChange={(event) => { setRole(event.target.value); setSelectedStudent(students.find((item) => item.id === "hamza") ?? students[0]); setProfile(null); setSearch(""); setGradeFilter("all"); }}><option>Teacher</option><option>Student</option><option>Parent/Guardian</option></select><ChevronDown size={14} /></div><span className="topbar-divider" /><button className="today-pill" onClick={() => flashNotice("You're viewing the October 2025 demo term.")}><CalendarDays size={15} /><span>Oct 2025</span><ChevronDown size={14} /></button><button className="topbar-avatar" aria-label={`Current role: ${role}`}>{role === "Teacher" ? "AM" : role === "Student" ? "HK" : "FK"}</button></div></header>
      <div className="page-scroll"><div className="page-content">
        {activePage === "overview" && <OverviewPage role={role} student={student} students={visibleStudents} totalStudents={scopedStudents.length} search={search} setSearch={setSearch} gradeFilter={gradeFilter} setGradeFilter={setGradeFilter} onSelect={openStudent} onAction={actionModal} onNavigate={navigate} />}
        {activePage === "academic" && <AcademicPage role={role} student={student} students={scopedStudents} onAction={actionModal} onSelect={(item) => setSelectedStudent(item)} />}
        {activePage === "skills" && <SkillsPage student={student} role={role} />}
        {activePage === "extracurriculars" && <ActivitiesPage student={student} students={scopedStudents} role={role} onSelect={setSelectedStudent} />}
        {activePage === "interests" && <InterestsPage student={student} />}
        {activePage === "timeline" && <TimelinePage student={student} />}
        {activePage === "reports" && <ReportsPage student={student} role={role} onNotice={flashNotice} />}
        <footer className="page-footer"><span>© 2025 Brightwood Academy · Fictional demo data</span><span>Made for every learning journey <Heart size={12} fill="#f3a5aa" stroke="none" /></span></footer>
      </div></div>
    </main>
    {profile && <StudentProfile student={students.find((item) => item.id === profile.id) ?? profile} onClose={() => setProfile(null)} onNavigate={(page) => { setActivePage(page); setProfile(null); }} />}
    {modal && <ActionDialog modal={modal} student={student} onClose={() => setModal(null)} onSubmit={submitRecord} />}
    {notice && <div className="toast"><span className="toast-check"><Check size={14} /></span>{notice}</div>}
  </div>;
}

function WelcomeBanner({ role, student, onAction, onNavigate }) {
  const title = role === "Teacher" ? "Good morning, Ayesha" : role === "Student" ? `Keep it up, ${student.name.split(" ")[0]}` : "Welcome back, Farah";
  const copy = role === "Teacher" ? "Here’s a little snapshot of the wonderful progress your class is making." : role === "Student" ? "Your learning journey is full of little wins. Here’s how you’re doing." : "Take a look at Hamza’s latest progress and classroom highlights.";
  return <section className="welcome-banner"><div className="welcome-copy"><span className="eyebrow"><Sparkles size={14} /> YOUR LEARNING SPACE</span><h1>{title} <span>✦</span></h1><p>{copy}</p><div className="banner-actions"><Button icon={role === "Teacher" ? Plus : BarChart3} onClick={() => role === "Teacher" ? onAction("marks") : onNavigate("academic")}>{role === "Teacher" ? "Add a new mark" : "View my progress"}</Button><button className="banner-link" onClick={() => onNavigate("timeline")}>Explore growth <ArrowRight size={15} /></button></div></div><div className="welcome-art" aria-hidden="true"><div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" /><div className="art-sun"><Sparkles size={34} /></div><div className="art-star star-one">✦</div><div className="art-star star-two">✧</div><div className="art-star star-three">·</div><div className="art-cloud cloud-one" /><div className="art-cloud cloud-two" /></div><div className="banner-decoration decor-a">✳</div><div className="banner-decoration decor-b">✧</div></section>;
}

function MetricCard({ label, value, detail, icon: Icon, tone, chart, trend, onClick }) {
  return <div className="metric-card"><div className={`metric-icon metric-${tone}`}><Icon size={18} /></div><div className="metric-card-heading"><span>{label}</span>{chart && <Sparkline color={tone === "purple" ? "#9883e8" : "#f2a060"} />}</div><strong className="metric-value">{value}</strong><div className="metric-detail">{detail}</div>{trend && <button className="metric-link" onClick={onClick}>{trend} <ArrowRight size={12} /></button>}</div>;
}

function OverviewPage({ role, student, students, totalStudents, search, setSearch, gradeFilter, setGradeFilter, onSelect, onAction, onNavigate }) {
  const isTeacher = role === "Teacher";
  return <>
    <WelcomeBanner role={role} student={student} onAction={onAction} onNavigate={onNavigate} />
    <div className="metrics-grid">
      <MetricCard label={isTeacher ? "Students in class" : "Grade level"} value={isTeacher ? String(totalStudents).padStart(2, "0") : `Grade ${student.grade}`} detail={isTeacher ? "Across Grades 1–10" : `Section ${student.section} · Roll ${student.roll}`} icon={Users} tone="blue" trend={isTeacher ? "View class" : "My class"} onClick={() => onNavigate("academic")} />
      <MetricCard label="Academic average" value={`${student.average}%`} detail={<><ArrowUpRight size={13} /> {student.trend} this term</>} icon={BookOpen} tone="purple" chart />
      <MetricCard label="Attendance" value={`${student.attendance}%`} detail={<><span className="metric-dot" /> Looking good this month</>} icon={CalendarCheck} tone="green" />
      <MetricCard label="Skills growing" value={String(student.skills.length).padStart(2, "0")} detail="Across 5 key competencies" icon={Zap} tone="orange" chart />
    </div>
    {isTeacher && <div className="teacher-tools"><span>QUICK ACTIONS</span><button onClick={() => onAction("attendance")}><CalendarCheck size={15} /> Record attendance</button><button onClick={() => onAction("homework")}><ClipboardCheck size={15} /> Manage homework</button><button onClick={() => onAction("feedback")}><MessageCircle size={15} /> Add feedback</button></div>}
    <div className="overview-main-grid">
      <section className="panel marks-panel"><SectionHeading title="Academic progress" subtitle="A closer look at this term’s subject scores" action={<button className="text-button" onClick={() => onNavigate("academic")}>See all <ArrowRight size={14} /></button>} /><div className="chart-legend"><span><i className="legend-dot blue-dot" /> Current term</span><span className="legend-period">Term 1 · 2025</span></div><MarksChart student compact /><div className="subject-summary">{student.subjects.map((subject) => <div key={subject.name}><span><i style={{ backgroundColor: subject.color }} />{subject.name}</span><strong>{subject.score}%</strong></div>)}</div></section>
      <section className="panel attendance-panel"><SectionHeading title="Attendance" subtitle="Showing a lovely habit of showing up" action={<button className="icon-button" aria-label="Attendance options"><MoreHorizontal size={19} /></button>} /><div className="attendance-summary"><div><strong>{student.attendance}%</strong><span>Attendance rate</span><small><span className="trend-up"><ArrowUpRight size={13} /> 2.4%</span> vs last month</small></div><ProgressRing value={student.attendance} color="#45bb8b" /></div><AttendanceChart value={student.attendance} /><div className="attendance-foot"><span><i className="legend-dot green-dot" /> Days present</span><span><strong>20</strong> / 22 school days</span></div></section>
    </div>
    <div className="overview-bottom-grid">
      <section className="panel students-panel"><SectionHeading title={isTeacher ? "Your students" : role === "Student" ? "Your learning snapshot" : "Hamza’s learning snapshot"} subtitle={isTeacher ? "A quick look at everyone’s progress" : "Your progress, all in one place"} action={isTeacher ? <span className="student-count">{totalStudents} students <span>·</span> Grades 1–10</span> : <button className="text-button" onClick={() => onNavigate("reports")}>My portfolio <ArrowRight size={14} /></button>} />
        {isTeacher ? <><div className="student-filters"><label className="search-field"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search students…" aria-label="Search students" /><kbd>⌘ K</kbd></label><label className="grade-filter"><span>Grade</span><select value={gradeFilter} onChange={(event) => setGradeFilter(event.target.value)} aria-label="Filter by grade"><option value="all">All grades</option>{Array.from({ length: 10 }, (_, index) => <option key={index + 1} value={index + 1}>Grade {index + 1}</option>)}</select><ChevronDown size={14} /></label></div>{students.length ? <div className="student-card-grid">{students.map((item) => <StudentCard key={item.id} student={item} onSelect={onSelect} />)}</div> : <EmptyState title="No students found" detail="Try a different name or grade filter." />}</> : <div className="learner-snapshot"><div className="snapshot-profile"><Avatar student={student} /><div><strong>{student.name}</strong><span>Grade {student.grade} · Section {student.section}</span></div><button className="text-button" onClick={() => onNavigate("academic")}>My records <ArrowRight size={14} /></button></div><div className="snapshot-message"><span className="snapshot-star"><Star size={16} fill="#f5b755" /></span><p><strong>A note from your teacher</strong><br />{student.feedback}</p><button className="text-button" onClick={() => onNavigate("timeline")}>See my growth <ArrowRight size={14} /></button></div><div className="next-homework"><span className="homework-icon"><BookOpen size={17} /></span><span><strong>Up next: {student.homework}</strong><small>Keep going — you’ve got this!</small></span><ArrowRight size={15} /></div></div>}
      </section>
      <section className="panel skills-panel"><SectionHeading title="Growing beautifully" subtitle="A whole-child view of development" action={<button className="text-button" onClick={() => onNavigate("skills")}>All skills <ArrowRight size={14} /></button>} /><div className="skill-preview"><SkillRadar skills={student.skills} /><div className="skill-highlight"><div className="skill-highlight-icon"><Lightbulb size={17} /></div><div><strong>Creative thinking</strong><span>One of your brightest strengths</span></div><span className="highlight-score">{student.skills.find((item) => item.name === "Creativity")?.score ?? 0}%</span></div></div></section>
    </div>
  </>;
}

function AcademicPage({ role, student, students, onAction, onSelect }) {
  const [range, setRange] = useState("This term");
  return <><PageIntro eyebrow="THE LEARNING STORY" title="Academic progress" subtitle="Small steps add up to wonderful things. Here’s a closer look at the learning along the way." action={role === "Teacher" && <Button icon={Plus} onClick={() => onAction("marks")}>Update marks</Button>} />
    {role === "Teacher" && students.length > 1 && <div className="academic-student-picker">{students.map((item) => <button key={item.id} className={`picker-student${student.id === item.id ? " picker-selected" : ""}`} onClick={() => onSelect(item)}><Avatar student={item} small /><span>{item.name}</span></button>)}</div>}
    <div className="academic-summary-grid"><div className="panel academic-average-card"><span className="section-kicker">OVERALL AVERAGE</span><div className="average-big">{student.average}<span>%</span></div><span className="average-trend"><ArrowUpRight size={15} /> Up {student.trend.replace("+", "")} from last term</span><Sparkline color="#5687ef" /></div><div className="panel academic-best-card"><span className="section-kicker">BRIGHT SPOT</span><div className="best-subject-icon"><Award size={20} /></div><h3>{[...student.subjects].sort((a, b) => b.score - a.score)[0].name}</h3><p>A subject where you’re finding your rhythm</p><strong>{Math.max(...student.subjects.map((item) => item.score))}% <span>personal best</span></strong></div><div className="panel academic-next-card"><span className="section-kicker">A LITTLE NUDGE</span><div className="nudge-icon"><Lightbulb size={18} /></div><h3>Keep the momentum</h3><p>Steady practice is making a difference. Your latest term shows encouraging growth.</p><button onClick={() => window.print()}>Print progress <ArrowRight size={14} /></button></div></div>
    <section className="panel academic-chart-panel"><SectionHeading title="Subject performance" subtitle="How things are going across each subject" action={<label className="range-select"><select value={range} onChange={(event) => setRange(event.target.value)}><option>This term</option><option>Last term</option><option>This year</option></select><ChevronDown size={14} /></label>} /><div className="chart-legend"><span><i className="legend-dot blue-dot" /> {range}</span><span className="legend-period">Assessment scores</span></div><MarksChart student /></section>
    <section className="panel subject-table-panel"><SectionHeading title="Your subjects" subtitle="Assessment results for this term" action={<span className="table-term">TERM 1 · 2025</span>} /><div className="responsive-table"><table><thead><tr><th>SUBJECT</th><th>CLASS MARK</th><th>PROGRESS</th><th>STATUS</th></tr></thead><tbody>{student.subjects.map((subject) => <tr key={subject.name}><td><span className="subject-name"><i style={{ background: subject.color }} />{subject.name}</span></td><td><strong className="subject-mark">{subject.score}%</strong></td><td><div className="table-progress"><span style={{ width: `${subject.score}%`, background: subject.color }} /></div></td><td><span className={`table-status ${subject.score >= 85 ? "status-strong" : "status-steady"}`}>{subject.score >= 85 ? "Strong progress" : "Steady progress"}</span></td></tr>)}</tbody></table></div></section>
  </>;
}

function SkillIcon({ index }) {
  const icons = [Lightbulb, MessageCircle, WandSparkles, Users, Target];
  const Icon = icons[index % icons.length];
  return <Icon size={15} />;
}

function SkillsPage({ student, role }) {
  return <><PageIntro eyebrow="GROWING IN EVERY WAY" title="Skills & competencies" subtitle="Learning is more than marks. These are the everyday strengths taking shape." /><div className="skills-dashboard-grid"><section className="panel radar-panel"><SectionHeading title="A growing constellation" subtitle={`Competency snapshot for ${student.name}`} /><div className="radar-large"><SkillRadar skills={student.skills} /></div><div className="radar-legend"><span><i className="legend-dot blue-dot" /> Current strengths</span><span>On a scale of 100</span></div></section><section className="panel competency-panel"><SectionHeading title="Your strengths" subtitle="Every skill is a strength in progress" /><div className="competency-list">{student.skills.map((skill, index) => <div className="competency-row" key={skill.name}><div className="competency-heading"><span><span className={`competency-symbol symbol-${index}`}><SkillIcon index={index} /></span>{skill.name}</span><strong>{skill.score}%</strong></div><div className="competency-track"><span style={{ width: `${skill.score}%` }} /></div><span className="competency-note">{skill.score >= 90 ? "A real strength — keep shining!" : skill.score >= 80 ? "Growing steadily, one day at a time." : "New opportunities to practise and grow."}</span></div>)}</div></section></div><section className="growth-callout"><span><Sparkles size={20} /></span><div><strong>{role === "Teacher" ? "Noticing the whole learner" : "You're more than your marks"}</strong><p>Skills bloom at different times. Celebrate curiosity, kind collaboration, creative thinking and every brave attempt.</p></div></section></>;
}

const clubDetails = {
  "Robotics club": ["🤖", "club-blue", "Building, tinkering & creative problem-solving", "Tuesdays · 3:15 pm"],
  Football: ["⚽", "club-green", "Teamwork, movement & friendly competition", "Wednesdays · 3:30 pm"],
  "Science fair": ["🔭", "club-purple", "Exploring questions and sharing discoveries", "Showcase · October 18"],
  "Debate club": ["🎙️", "club-purple", "Finding your voice and listening with curiosity", "Mondays · 3:15 pm"],
  Cricket: ["🏏", "club-green", "Teamwork, practice and friendly competition", "Wednesdays · 3:30 pm"],
  "School magazine": ["✍️", "club-peach", "Writing, editing & sharing student stories", "Thursdays · 3:00 pm"],
  "Art studio": ["🎨", "club-peach", "Experimenting with colour, shape and ideas", "Wednesdays · 3:00 pm"],
  Choir: ["🎵", "club-blue", "Learning, listening and making music together", "Fridays · 2:45 pm"],
  "Reading circle": ["📚", "club-green", "Sharing stories and finding new favourites", "Tuesdays · 3:00 pm"],
  Photography: ["📷", "club-purple", "Discovering the world through a new lens", "Thursdays · 3:00 pm"],
  "Drama club": ["🎭", "club-peach", "Bringing characters and stories to life", "Mondays · 3:30 pm"],
  "Environment club": ["🌱", "club-green", "Caring for the school garden and our planet", "Fridays · 3:00 pm"],
  Badminton: ["🏸", "club-blue", "Building coordination, focus and team spirit", "Thursdays · 3:30 pm"],
  Coding: ["💻", "club-purple", "Solving playful problems with code", "Tuesdays · 3:15 pm"],
};

function ActivitiesPage({ student, students, role, onSelect }) {
  return <><PageIntro eyebrow="BEYOND THE CLASSROOM" title="Extracurriculars" subtitle="Clubs, teams and the things that make every school day a little more colourful." /><div className="activity-hero"><div className="activity-hero-orb">✳</div><span className="eyebrow">MAKING ROOM TO EXPLORE</span><h2>There’s more than one way to shine.</h2><p>{student.name} is exploring {student.activities.length} wonderful activities this term.</p><div className="activity-counts"><div><strong>{student.activities.length}</strong><span>active activities</span></div><div className="activity-count-divider" /><div><strong>{student.interests.length}</strong><span>personal interests</span></div><div className="activity-count-divider" /><div><strong>{student.grade}</strong><span>current grade</span></div></div></div>{role === "Teacher" && students.length > 1 && <div className="activity-student-tabs">{students.map((item) => <button key={item.id} className={student.id === item.id ? "activity-tab-active" : ""} onClick={() => onSelect(item)}>{item.name}</button>)}</div>}<div className="activity-grid">{student.activities.map((activity, index) => { const [icon, color, detail, day] = clubDetails[activity] ?? ["✨", "club-blue", "A chance to explore and learn something new", "See your class teacher"]; return <article className="activity-card" key={activity}><div className={`activity-illustration ${color}`}><span>{icon}</span><span className="activity-illustration-star">✧</span></div><div className="activity-card-body"><span className="activity-label">ACTIVITY {String(index + 1).padStart(2, "0")}</span><h3>{activity}</h3><p>{detail}</p><div className="activity-card-footer"><span><CalendarDays size={14} />{day}</span><span className="activity-status-dot">Active</span></div></div></article>; })}</div><section className="panel activities-note"><div className="activities-note-icon"><Heart size={19} /></div><div><strong>A little reminder</strong><p>Trying something new counts. Every activity is a chance to discover a different kind of strength.</p></div></section></>;
}

function InterestsPage({ student }) {
  const categories = [
    ["📚", "Books & stories", "A cosy corner for imagination"],
    ["🎨", "Making & creating", "Ideas made by hand"],
    ["🌿", "Outdoors & nature", "Little wonders in the world"],
    ["⚽", "Movement & play", "Good energy, shared together"],
    ["🎵", "Music & rhythm", "Finding a beat and a voice"],
    ["🔭", "Curiosity & discovery", "Questions worth following"],
  ];
  return <><PageIntro eyebrow="THE THINGS THAT MAKE YOU, YOU" title="Interests & hobbies" subtitle="A little window into the ideas, activities and things that spark joy." /><section className="interest-feature"><div className="interest-feature-art"><span>✿</span><span>✳</span><span>✧</span><span>◡</span></div><div className="interest-feature-copy"><span className="eyebrow">THINGS I LOVE</span><h2>Every curiosity has a story.</h2><p>These are the things {student.name.split(" ")[0]} loves exploring beyond the classroom — each one a spark worth following.</p><div className="interest-chips">{student.interests.map((interest) => <span key={interest}><Heart size={13} />{interest}</span>)}</div></div></section><SectionHeading title="A world of interests" subtitle="Every interest opens a new door" /><div className="interest-category-grid">{categories.map(([icon, title, detail], index) => <article className={`interest-category interest-cat-${index}`} key={title}><span className="interest-emoji">{icon}</span><div><h3>{title}</h3><p>{detail}</p></div><ArrowUpRight size={17} /></article>)}</div><section className="interest-reflection"><span className="reflection-icon"><Lightbulb size={19} /></span><p><strong>What’s next?</strong> There’s always something new to try. Keep following the things that make you curious.</p><span className="reflection-sparkle">✧</span></section></>;
}

function TimelinePage({ student }) {
  const colors = { star: "timeline-gold", check: "timeline-blue", spark: "timeline-mint", heart: "timeline-pink" };
  const icons = { star: Star, check: Check, spark: Sparkles, heart: Heart };
  return <><PageIntro eyebrow="LITTLE MOMENTS, BIG GROWTH" title="Growth timeline" subtitle="Look how far you’ve come. Every little moment is part of the story." /><div className="timeline-summary"><div className="timeline-summary-icon"><Sparkles size={21} /></div><div><span>THE STORY SO FAR</span><strong>{student.timeline.length} proud moments</strong></div><p>Learning isn’t a straight line. Look at all the lovely things along the way.</p><span className="timeline-summary-stamp">✳</span></div><div className="timeline-layout"><div className="timeline-column"><div className="timeline-year-label">OCTOBER 2025 <span>✧</span></div>{student.timeline.map((event, index) => { const Icon = icons[event.type] ?? Star; return <article className="timeline-event" key={`${event.date}-${event.title}`}><div className={`timeline-marker ${colors[event.type]}`}><Icon size={16} fill={event.type === "star" || event.type === "heart" ? "currentColor" : "none"} /></div><div className="timeline-event-card"><div className="timeline-event-top"><span className="timeline-date">{event.date}</span><span className="timeline-moment">{index === 0 ? "A HIGHLIGHT" : "A LITTLE WIN"}</span></div><h3>{event.title}</h3><p>{event.description}</p>{index === 0 && <span className="timeline-celebrate"><Sparkles size={12} /> Proud of this moment!</span>}</div></article>; })}<div className="timeline-next"><div className="timeline-marker timeline-future"><Plus size={16} /></div><div><strong>The next chapter is yours to write.</strong><p>Keep learning, keep growing, keep being you.</p></div></div></div><aside className="timeline-sidebar"><section className="panel timeline-aside-card"><span className="timeline-aside-icon"><Heart size={17} /></span><h3>Your journey, your pace.</h3><p>There’s no rush. Every kind thing, brave question and new discovery deserves to be remembered.</p><div className="timeline-aside-decoration">✿</div></section><div className="timeline-stat-card"><span>THIS MONTH</span><strong>{student.timeline.length}</strong><small>moments worth celebrating</small><Sparkline color="#45bb8b" /></div></aside></div></>;
}

function PortfolioCard({ icon: Icon, label, title, description, tone, meta }) {
  return <article className="portfolio-card"><div className={`portfolio-card-icon portfolio-icon-${tone}`}><Icon size={18} /></div><span className="section-kicker">{label}</span><h3>{title}</h3><p>{description}</p><span className="portfolio-card-meta">{meta}</span></article>;
}

function ReportsPage({ student, role, onNotice }) {
  const [activeTab, setActiveTab] = useState("overview");
  const handleDownload = (name) => {
    const content = [`Learning Journey — ${name}`, `${student.name} | Grade ${student.grade}`, `Academic average: ${student.average}%`, `Attendance: ${student.attendance}%`, "", "Subject marks:", ...student.subjects.map((item) => `${item.name}: ${item.score}%`), "", "Skills:", ...student.skills.map((item) => `${item.name}: ${item.score}%`)].join("\n");
    const url = URL.createObjectURL(new Blob([content], { type: "text/plain" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${student.name.toLowerCase().replaceAll(" ", "-")}-learning-journey.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
    onNotice("Your sample learning report has been downloaded.");
  };
  return <><PageIntro eyebrow="LOOK HOW FAR YOU’VE COME" title="Reports & portfolio" subtitle="A growing collection of progress, achievements and everyday wins." action={<Button icon={Download} onClick={() => handleDownload("progress-report")}>Download report</Button>} /><div className="portfolio-cover"><div className="portfolio-cover-left"><span className="eyebrow">LEARNING JOURNEY · PORTFOLIO</span><h2>A record of progress,<br />pride and possibility.</h2><p>{student.name} · Grade {student.grade} · Term 1, 2025</p><div className="portfolio-tags"><span><BookOpen size={12} /> Learning</span><span><Star size={12} /> Growing</span><span><Heart size={12} /> Flourishing</span></div></div><div className="portfolio-cover-art" aria-hidden="true"><div className="portfolio-sun">✦</div><div className="portfolio-ridge ridge-one" /><div className="portfolio-ridge ridge-two" /><span className="portfolio-flower">✿</span><span className="portfolio-sparkle">✧</span></div><span className="portfolio-cover-number">01 — 04</span></div><div className="portfolio-tabbar">{[["overview", "Overview"], ["highlights", "Highlights"], ["reflection", "Reflection"]].map(([id, label]) => <button key={id} onClick={() => setActiveTab(id)} className={activeTab === id ? "portfolio-tab-active" : ""}>{label}</button>)}</div>{activeTab === "overview" && <div className="portfolio-grid"><PortfolioCard icon={BookOpen} label="ACADEMIC SNAPSHOT" title={`${student.average}% overall average`} description="A thoughtful look at this term’s subject progress." tone="blue" meta="Term 1 · 2025" /><PortfolioCard icon={CalendarCheck} label="SHOWING UP" title={`${student.attendance}% attendance`} description="Every day is another chance to learn something new." tone="green" meta="20 days present" /><PortfolioCard icon={Target} label="SKILLS IN BLOOM" title={`${student.skills.length} growing strengths`} description="Communication, creativity, curiosity and more." tone="purple" meta="Whole-child growth" /><PortfolioCard icon={Award} label="A PROUD MOMENT" title={student.timeline[0].title} description={student.timeline[0].description} tone="orange" meta={student.timeline[0].date} /></div>}{activeTab === "highlights" && <section className="panel portfolio-highlights"><SectionHeading title="Moments to remember" subtitle="Small and mighty milestones from this term" />{student.timeline.map((event) => <div className="highlight-row" key={event.title}><span className="highlight-star"><Star size={15} /></span><span><strong>{event.title}</strong><small>{event.description}</small></span><span>{event.date}</span></div>)}</section>}{activeTab === "reflection" && <section className="panel reflection-panel"><span className="reflection-panel-icon"><Heart size={19} /></span><span className="section-kicker">A NOTE FROM YOUR TEACHER</span><blockquote>“{student.feedback}”</blockquote><div><Avatar student={student} small /><span>With encouragement,<strong>Ayesha Malik · Class Teacher</strong></span></div></section>}<section className="portfolio-download-bar"><span className="download-bar-icon"><FileText size={18} /></span><div><strong>Your learning story, ready to keep</strong><p>Download a simple, shareable summary of this demo record.</p></div><Button variant="outline" icon={Download} onClick={() => handleDownload("portfolio")}>Download portfolio</Button></section>{role !== "Teacher" && <p className="demo-caption">This is a fictional learning portfolio created for demonstration.</p>}</>;
}

function StudentProfile({ student, onClose, onNavigate }) {
  return <div className="profile-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><aside className="profile-drawer" role="dialog" aria-modal="true" aria-labelledby="profile-title"><div className="profile-drawer-top"><span>STUDENT PROFILE</span><button className="icon-button" aria-label="Close profile" onClick={onClose}><X size={19} /></button></div><div className="profile-hero"><Avatar student={student} /><h2 id="profile-title">{student.name}</h2><span>Grade {student.grade} · Section {student.section}</span><span className={`status-pill status-${student.status.toLowerCase().replace(" ", "-")}`}>{student.status}</span></div><div className="profile-quick-stats"><div><span>Average</span><strong>{student.average}%</strong></div><div><span>Attendance</span><strong>{student.attendance}%</strong></div><div><span>Roll no.</span><strong>{student.roll}</strong></div></div><div className="profile-section"><SectionHeading title="Subject scores" /><div className="profile-subjects">{student.subjects.map((item) => <div key={item.name}><span>{item.name}</span><strong>{item.score}%</strong><div className="table-progress"><span style={{ width: `${item.score}%`, background: item.color }} /></div></div>)}</div></div><div className="profile-section"><SectionHeading title="Teacher’s note" /><div className="profile-feedback"><MessageCircle size={16} /><p>{student.feedback}</p></div></div><div className="profile-section"><SectionHeading title="Currently exploring" /><div className="interest-chips">{student.activities.map((activity) => <span key={activity}>{activity}</span>)}</div></div><div className="profile-actions"><Button onClick={() => onNavigate("academic")} icon={BarChart3}>View full progress</Button><button className="profile-secondary" onClick={() => onNavigate("timeline")}>Open growth timeline <ArrowRight size={14} /></button></div></aside></div>;
}

function ActionDialog({ modal, student, onClose, onSubmit }) {
  const config = {
    attendance: { title: "Record attendance", subtitle: `Update today's attendance for ${student.name}.`, icon: CalendarCheck },
    marks: { title: "Update academic marks", subtitle: `Add or update a subject mark for ${student.name}.`, icon: BookOpen },
    homework: { title: "Manage homework", subtitle: `Set the next homework task for ${student.name}.`, icon: ClipboardCheck },
    feedback: { title: "Add teacher feedback", subtitle: `Share an encouraging note with ${student.name}.`, icon: MessageCircle },
  }[modal];
  const Icon = config.icon;
  const selectedSubject = student.subjects[0];
  return <Modal title={config.title} subtitle={config.subtitle} onClose={onClose}><form className="action-form" onSubmit={onSubmit}><div className="form-student"><Avatar student={student} small /><span><strong>{student.name}</strong><small>Grade {student.grade} · Section {student.section}</small></span><Icon size={18} /></div>{modal === "attendance" && <><label>Attendance status<select name="attendance" defaultValue="present"><option value="present">Present</option><option value="absent">Absent — excused</option><option value="late">Late arrival</option></select></label><p className="form-hint">Present and absent selections update the demo attendance rate.</p></>}{modal === "marks" && <><label>Subject<select name="subject" defaultValue={selectedSubject.name}>{student.subjects.map((item) => <option key={item.name}>{item.name}</option>)}</select></label><label>Assessment mark (%)<input type="number" name="score" min="0" max="100" required defaultValue={selectedSubject.score} /></label><p className="form-hint">Updating a mark also recalculates the overall average.</p></>}{modal === "homework" && <label>Homework task<input name="homework" maxLength="100" required defaultValue={student.homework} placeholder="e.g. Chapter 4 reading" /></label>}{modal === "feedback" && <><label>Teacher's note<textarea name="feedback" rows="4" maxLength="280" required defaultValue={student.feedback} placeholder="Share an encouraging observation…" /></label><p className="form-hint">A kind, specific note can make a student's day.</p></>}<div className="form-footer"><button type="button" className="button button-outline" onClick={onClose}>Cancel</button><Button type="submit" icon={Check}>Save changes</Button></div></form></Modal>;
}
