import { useEffect, useMemo, useState } from "react";

const emptyForm = { name: "", email: "", course: "" };

export default function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function loadStudents() {
    try {
      const response = await fetch("/api/students");
      if (!response.ok) throw new Error("Could not load students");
      setStudents(await response.json());
      setMessage("");
    } catch {
      setMessage("Unable to connect to the API. Check that the backend is running.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadStudents(); }, []);

  const filteredStudents = useMemo(() =>
    students.filter((student) =>
      `${student.name} ${student.email} ${student.course}`
        .toLowerCase().includes(search.toLowerCase())
    ), [students, search]);

  const presentCount = students.filter((student) => student.today_status === "Present").length;
  const absentCount = students.filter((student) => student.today_status === "Absent").length;
  const markedCount = presentCount + absentCount;
  const attendanceRate = markedCount ? Math.round((presentCount / markedCount) * 100) : 0;

  function updateForm(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function saveStudent(event) {
    event.preventDefault();
    const url = editingId ? `/api/students/${editingId}` : "/api/students";
    const response = await fetch(url, {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    const data = response.status === 204 ? null : await response.json();

    if (!response.ok) {
      setMessage(data?.error || "Could not save student");
      return;
    }

    setForm(emptyForm);
    setEditingId(null);
    setMessage(editingId ? "Student updated successfully." : "Student added successfully.");
    await loadStudents();
  }

  function startEdit(student) {
    setEditingId(student.id);
    setForm({ name: student.name, email: student.email, course: student.course });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteStudent(id) {
    if (!window.confirm("Delete this student and their attendance records?")) return;
    const response = await fetch(`/api/students/${id}`, { method: "DELETE" });
    if (response.ok) {
      setMessage("Student deleted.");
      await loadStudents();
    } else {
      setMessage("Could not delete student.");
    }
  }

  async function markAttendance(student, status) {
    const response = await fetch(`/api/students/${student.id}/attendance`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });
    if (response.ok) {
      setMessage(`${student.name} marked ${status.toLowerCase()}.`);
      await loadStudents();
    } else {
      setMessage("Could not update attendance.");
    }
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
  }

  return (
    <main className="shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">C</span><span>classroom</span></div>
        <div className="side-label">WORKSPACE</div>
        <div className="nav-item active"><span>▦</span> Overview</div>
        <div className="nav-item"><span>♙</span> Students</div>
        <div className="nav-item"><span>✓</span> Attendance</div>
        <div className="sidebar-bottom">
          <div className="avatar">AD</div>
          <div><strong>Administrator</strong><small>School workspace</small></div>
        </div>
      </aside>

      <section className="main-content">
        <header className="header">
          <div><span className="breadcrumb">Workspace / Overview</span><h1>Attendance overview</h1></div>
          <div className="today-pill">● &nbsp; Today</div>
        </header>

        <section className="welcome">
          <div><span className="welcome-tag">YOUR CLASSROOM AT A GLANCE</span><h2>Good morning, Admin 👋</h2><p>Here's what's happening with your students today.</p></div>
          <div className="welcome-art">✦</div>
        </section>

        <section className="stats">
          <article className="stat-card"><div className="stat-icon purple">♙</div><span>Total students</span><strong>{students.length}</strong><small>Registered students</small></article>
          <article className="stat-card"><div className="stat-icon green">✓</div><span>Present today</span><strong>{presentCount}</strong><small>Marked present</small></article>
          <article className="stat-card"><div className="stat-icon orange">−</div><span>Absent today</span><strong>{absentCount}</strong><small>Marked absent</small></article>
          <article className="stat-card"><div className="stat-icon blue">◷</div><span>Attendance rate</span><strong>{attendanceRate}%</strong><small>Of marked students</small></article>
        </section>

        <section className="content-grid">
          <article className="panel student-panel">
            <div className="panel-heading"><div><h3>Student directory</h3><p>Manage your classroom and daily attendance.</p></div><span className="count-badge">{students.length} students</span></div>
            <div className="toolbar"><input className="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="⌕  Search students..." aria-label="Search students" /><button className="refresh-button" onClick={loadStudents}>↻ Refresh</button></div>
            {message && <div className="message">{message}</div>}
            {loading ? <div className="empty">Loading students...</div> : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>STUDENT</th><th>COURSE</th><th>ATTENDANCE</th><th>ACTIONS</th></tr></thead>
                  <tbody>
                    {filteredStudents.map((student) => (
                      <tr key={student.id}>
                        <td><div className="student-name"><span className="student-avatar">{student.name.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase()}</span><div><strong>{student.name}</strong><small>{student.email}</small></div></div></td>
                        <td>{student.course}</td>
                        <td><span className={`status ${student.today_status ? student.today_status.toLowerCase() : "pending"}`}>{student.today_status || "Not marked"}</span></td>
                        <td><div className="actions"><button title="Mark present" className="icon-action present-action" onClick={() => markAttendance(student, "Present")}>✓</button><button title="Mark absent" className="icon-action absent-action" onClick={() => markAttendance(student, "Absent")}>−</button><button title="Edit student" className="icon-action" onClick={() => startEdit(student)}>✎</button><button title="Delete student" className="icon-action delete-action" onClick={() => deleteStudent(student.id)}>×</button></div></td>
                      </tr>
                    ))}
                    {!filteredStudents.length && <tr><td colSpan="4" className="empty">No students found. Add a student to get started.</td></tr>}
                  </tbody>
                </table>
              </div>
            )}
          </article>

          <aside className="panel form-panel">
            <div className="panel-heading"><div><h3>{editingId ? "Edit student" : "Add a student"}</h3><p>{editingId ? "Update student details." : "Add someone to your classroom."}</p></div></div>
            <form onSubmit={saveStudent}>
              <label>Full name<input name="name" value={form.name} onChange={updateForm} placeholder="e.g. Asha Rao" required /></label>
              <label>Email address<input name="email" type="email" value={form.email} onChange={updateForm} placeholder="asha@example.com" required /></label>
              <label>Course / Class<input name="course" value={form.course} onChange={updateForm} placeholder="e.g. Computer Science" required /></label>
              <button className="primary-button" type="submit">{editingId ? "Save changes" : "+ Add student"}</button>
              {editingId && <button className="cancel-button" type="button" onClick={cancelEdit}>Cancel editing</button>}
            </form>
            <div className="tip"><strong>Quick tip</strong><p>Use the green check and orange minus buttons in the student list to record today's attendance.</p></div>
          </aside>
        </section>
        <footer>Classroom · Student Attendance Management <span>Built for CI/CD practice</span></footer>
      </section>
    </main>
  );
}
