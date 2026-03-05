import { useState, useEffect, useRef } from "react";

const ENERGY_LEVELS = ["Low", "Medium", "High"];
const PRIORITIES = ["Low", "Medium", "High", "Critical"];
const ENERGY_COLORS = { Low: "#03b971ff", Medium: "#FCD34D", High: "#f50c0cff" };
const PRIORITY_COLORS = { Low: "#6594cbff", Medium: "#e4b310ff", High: "#d35a03ff", Critical: "#9b1313ff" };
const ENERGY_ICONS = { Low: "🌙", Medium: "⚡", High: "🔥" };

function scoreTask(task, userEnergy, now) {
  const energyMap = { Low: 1, Medium: 2, High: 3 };
  const priorityMap = { Low: 1, Medium: 2, High: 3, Critical: 5 };
  const userE = energyMap[userEnergy];
  const taskE = energyMap[task.energy];
  const energyMatch = 3 - Math.abs(userE - taskE);
  const priorityScore = priorityMap[task.priority] * 10;
  const deadlineScore = task.deadline
    ? Math.max(0, 100 - (new Date(task.deadline) - now) / (1000 * 60 * 60))
    : 0;
  return energyMatch * 5 + priorityScore + deadlineScore;
}

function generateSchedule(tasks, userEnergy, availableMinutes) {
  const now = new Date();
  const scored = tasks
    .filter(t => !t.done)
    .map(t => ({ ...t, score: scoreTask(t, userEnergy, now) }))
    .sort((a, b) => b.score - a.score);

  let remaining = availableMinutes;
  const schedule = [];
  for (const t of scored) {
    if (remaining <= 0) break;
    if (t.duration <= remaining) {
      schedule.push(t);
      remaining -= t.duration;
    }
  }
  return schedule;
}

const initialTasks = [
  { id: 1, title: "Complete project report", priority: "Critical", duration: 90, energy: "High", deadline: new Date(Date.now() + 2 * 3600000).toISOString().slice(0,16), done: false },
  { id: 2, title: "Review lecture notes", priority: "High", duration: 45, energy: "Medium", deadline: new Date(Date.now() + 5 * 3600000).toISOString().slice(0,16), done: false },
  { id: 3, title: "Reply to emails", priority: "Medium", duration: 20, energy: "Low", deadline: "", done: false },
  { id: 4, title: "Exercise session", priority: "Medium", duration: 30, energy: "High", deadline: "", done: false },
  { id: 5, title: "Read research paper", priority: "Low", duration: 40, energy: "Medium", deadline: new Date(Date.now() + 24 * 3600000).toISOString().slice(0,16), done: false },
];

export default function App() {
  const [tasks, setTasks] = useState(initialTasks);
  const [userEnergy, setUserEnergy] = useState("Medium");
  const [availableHours, setAvailableHours] = useState(3);
  const [schedule, setSchedule] = useState([]);
  const [view, setView] = useState("home");
  const [showForm, setShowForm] = useState(false);
  const [animKey, setAnimKey] = useState(0);
  const [newTask, setNewTask] = useState({ title: "", priority: "Medium", duration: 30, energy: "Medium", deadline: "" });
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    const s = generateSchedule(tasks, userEnergy, availableHours * 60);
    setSchedule(s);
  }, [tasks, userEnergy, availableHours]);

  const handleGenerate = () => {
    setFlash(true);
    setAnimKey(k => k + 1);
    setTimeout(() => setFlash(false), 600);
    setView("schedule");
  };

  const addTask = () => {
    if (!newTask.title.trim()) return;
    setTasks(prev => [...prev, { ...newTask, id: Date.now(), done: false }]);
    setNewTask({ title: "", priority: "Medium", duration: 30, energy: "Medium", deadline: "" });
    setShowForm(false);
  };

  const toggleDone = (id) => setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const deleteTask = (id) => setTasks(prev => prev.filter(t => t.id !== id));

  const completedCount = tasks.filter(t => t.done).length;
  const totalTasks = tasks.length;
  const productivityPct = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0A0A0F",
      fontFamily: "'Syne', sans-serif",
      color: "#F0EDE8",
      overflowX: "hidden",
      position: "relative",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #0A0A0F; }
        ::-webkit-scrollbar-thumb { background: #2D2D3A; border-radius: 2px; }
        .glow-btn { transition: all 0.2s ease; }
        .glow-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 32px rgba(118,87,255,0.4); }
        .task-card { transition: all 0.25s ease; }
        .task-card:hover { transform: translateX(4px); }
        .nav-tab { transition: all 0.2s ease; cursor: pointer; }
        .nav-tab:hover { color: #A78BFA; }
        .pulse-ring { animation: pulseRing 2s infinite; }
        @keyframes pulseRing {
          0% { box-shadow: 0 0 0 0 rgba(118,87,255,0.4); }
          70% { box-shadow: 0 0 0 12px rgba(118,87,255,0); }
          100% { box-shadow: 0 0 0 0 rgba(118,87,255,0); }
        }
        .slide-in { animation: slideIn 0.4s cubic-bezier(0.16,1,0.3,1) forwards; }
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .stagger-1 { animation-delay: 0.05s; opacity: 0; }
        .stagger-2 { animation-delay: 0.1s; opacity: 0; }
        .stagger-3 { animation-delay: 0.15s; opacity: 0; }
        .stagger-4 { animation-delay: 0.2s; opacity: 0; }
        .stagger-5 { animation-delay: 0.25s; opacity: 0; }
        .flash-overlay { animation: flashAnim 0.5s ease; }
        @keyframes flashAnim {
          0% { opacity: 0; } 30% { opacity: 0.15; } 100% { opacity: 0; }
        }
        input, select { outline: none; }
        .energy-btn { transition: all 0.2s ease; cursor: pointer; }
        .energy-btn:hover { transform: scale(1.05); }
        .del-btn { transition: all 0.2s; cursor: pointer; opacity: 0.3; }
        .del-btn:hover { opacity: 1; color: #F87171; }
        .check-box { transition: all 0.2s; cursor: pointer; }
        .check-box:hover { transform: scale(1.1); }
        .orbit { animation: orbit 20s linear infinite; }
        @keyframes orbit {
          from { transform: rotate(0deg) translateX(120px) rotate(0deg); }
          to { transform: rotate(360deg) translateX(120px) rotate(-360deg); }
        }
        .orbit2 { animation: orbit2 14s linear infinite reverse; }
        @keyframes orbit2 {
          from { transform: rotate(0deg) translateX(80px) rotate(0deg); }
          to { transform: rotate(360deg) translateX(80px) rotate(-360deg); }
        }
      `}</style>

      {/* Background decoration */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "10%", right: "5%", width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle, rgba(118,87,255,0.12) 0%, transparent 70%)" }} />
        <div style={{ position: "absolute", bottom: "15%", left: "0%", width: 250, height: 250, borderRadius: "50%", background: "radial-gradient(circle, rgba(99,202,183,0.08) 0%, transparent 70%)" }} />
        <div style={{ position: "absolute", top: "50%", left: "50%", width: 1, height: 1 }}>
          <div className="orbit" style={{ width: 6, height: 6, borderRadius: "50%", background: "rgba(118,87,255,0.4)" }} />
          <div className="orbit2" style={{ width: 4, height: 4, borderRadius: "50%", background: "rgba(99,202,183,0.3)" }} />
        </div>
      </div>

      {/* Flash overlay */}
      {flash && <div className="flash-overlay" style={{ position: "fixed", inset: 0, background: "#7657FF", zIndex: 100, pointerEvents: "none" }} />}

      {/* Main container */}
      <div style={{ maxWidth: 420, margin: "0 auto", minHeight: "100vh", display: "flex", flexDirection: "column", position: "relative", zIndex: 1 }}>

        {/* Header */}
        <div style={{ padding: "28px 20px 0" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <div style={{ fontSize: 11, letterSpacing: "0.2em", color: "#7657FF", textTransform: "uppercase", fontFamily: "'DM Mono', monospace" }}>Smart Task Optimizer</div>
              <h1 style={{ fontSize: 26, fontWeight: 800, lineHeight: 1.1, marginTop: 4 }}>Energy-Based<br /><span style={{ color: "#7657FF" }}>Scheduler</span></h1>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 11, color: "#6B6B7A", fontFamily: "'DM Mono', monospace" }}>{new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}</div>
              <div style={{ marginTop: 6, display: "flex", gap: 6, justifyContent: "flex-end" }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#63CAB7", boxShadow: "0 0 8px #63CAB7" }} />
                <div style={{ fontSize: 11, color: "#63CAB7", fontFamily: "'DM Mono', monospace" }}>Active</div>
              </div>
            </div>
          </div>

          {/* Energy selector */}
          <div style={{ marginTop: 20, background: "#13131A", borderRadius: 16, padding: "14px 16px", border: "1px solid #1E1E2E" }}>
            <div style={{ fontSize: 11, color: "#6B6B7A", letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "'DM Mono', monospace", marginBottom: 10 }}>Current Energy Level</div>
            <div style={{ display: "flex", gap: 8 }}>
              {ENERGY_LEVELS.map(e => (
                <button key={e} className="energy-btn" onClick={() => setUserEnergy(e)}
                  style={{
                    flex: 1, padding: "10px 6px", borderRadius: 10, border: "none", cursor: "pointer",
                    background: userEnergy === e ? ENERGY_COLORS[e] : "#1C1C28",
                    color: userEnergy === e ? "#0A0A0F" : "#6B6B7A",
                    fontFamily: "'Syne', sans-serif", fontWeight: userEnergy === e ? 700 : 500,
                    fontSize: 13, display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
                    boxShadow: userEnergy === e ? `0 4px 16px ${ENERGY_COLORS[e]}44` : "none",
                  }}>
                  <span style={{ fontSize: 18 }}>{ENERGY_ICONS[e]}</span>
                  {e}
                </button>
              ))}
            </div>
          </div>

          {/* Available time */}
          <div style={{ marginTop: 12, background: "#13131A", borderRadius: 16, padding: "14px 16px", border: "1px solid #1E1E2E" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontSize: 11, color: "#6B6B7A", letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "'DM Mono', monospace" }}>Available Time</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: "#A78BFA" }}>{availableHours}h</div>
            </div>
            <input type="range" min={1} max={12} step={0.5} value={availableHours}
              onChange={e => setAvailableHours(parseFloat(e.target.value))}
              style={{ width: "100%", marginTop: 10, accentColor: "#7657FF", cursor: "pointer" }} />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#3A3A4A", fontFamily: "'DM Mono', monospace", marginTop: 4 }}>
              <span>1h</span><span>6h</span><span>12h</span>
            </div>
          </div>

          {/* Nav */}
          <div style={{ display: "flex", gap: 0, marginTop: 20, background: "#13131A", borderRadius: 12, padding: 4, border: "1px solid #1E1E2E" }}>
            {["home", "tasks", "schedule", "insights"].map(v => (
              <button key={v} className="nav-tab" onClick={() => setView(v)}
                style={{
                  flex: 1, padding: "9px 4px", borderRadius: 9, border: "none", cursor: "pointer",
                  background: view === v ? "#7657FF" : "transparent",
                  color: view === v ? "#fff" : "#6B6B7A",
                  fontFamily: "'Syne', sans-serif", fontWeight: 600, fontSize: 12,
                  textTransform: "capitalize", transition: "all 0.2s",
                }}>
                {v === "home" ? "🏠" : v === "tasks" ? "📋" : v === "schedule" ? "⏱" : "📊"}
                <div style={{ fontSize: 9, marginTop: 2 }}>{v}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, padding: "16px 20px 100px" }}>

          {/* HOME VIEW */}
          {view === "home" && (
            <div key="home">
              {/* Stats row */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
                <div className="slide-in stagger-1" style={{ background: "#13131A", borderRadius: 14, padding: "16px", border: "1px solid #1E1E2E" }}>
                  <div style={{ fontSize: 11, color: "#6B6B7A", fontFamily: "'DM Mono', monospace" }}>Total Tasks</div>
                  <div style={{ fontSize: 36, fontWeight: 800, color: "#F0EDE8", lineHeight: 1.1 }}>{totalTasks}</div>
                  <div style={{ fontSize: 11, color: "#63CAB7" }}>{tasks.filter(t=>!t.done).length} pending</div>
                </div>
                <div className="slide-in stagger-2" style={{ background: "#13131A", borderRadius: 14, padding: "16px", border: "1px solid #1E1E2E" }}>
                  <div style={{ fontSize: 11, color: "#6B6B7A", fontFamily: "'DM Mono', monospace" }}>Completed</div>
                  <div style={{ fontSize: 36, fontWeight: 800, color: "#F0EDE8", lineHeight: 1.1 }}>{completedCount}</div>
                  <div style={{ fontSize: 11, color: "#7657FF" }}>{productivityPct}% done</div>
                </div>
              </div>

              {/* Progress bar */}
              <div className="slide-in stagger-3" style={{ background: "#13131A", borderRadius: 14, padding: "16px", border: "1px solid #1E1E2E", marginBottom: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>Daily Progress</span>
                  <span style={{ fontSize: 13, color: "#7657FF", fontFamily: "'DM Mono', monospace", fontWeight: 700 }}>{productivityPct}%</span>
                </div>
                <div style={{ height: 8, borderRadius: 4, background: "#1E1E2E", overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${productivityPct}%`, background: "linear-gradient(90deg, #7657FF, #A78BFA)", borderRadius: 4, transition: "width 0.6s ease" }} />
                </div>
              </div>

              {/* Schedule preview */}
              <div className="slide-in stagger-4" style={{ background: "#13131A", borderRadius: 14, padding: "16px", border: "1px solid #1E1E2E", marginBottom: 16 }}>
                <div style={{ fontSize: 11, color: "#6B6B7A", fontFamily: "'DM Mono', monospace", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.1em" }}>Today's Smart Schedule</div>
                {schedule.slice(0,3).map((t, i) => (
                  <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: i < 2 ? "1px solid #1E1E2E" : "none" }}>
                    <div style={{ width: 28, height: 28, borderRadius: 8, background: PRIORITY_COLORS[t.priority] + "22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, flexShrink: 0 }}>
                      {ENERGY_ICONS[t.energy]}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{t.title}</div>
                      <div style={{ fontSize: 10, color: "#6B6B7A", fontFamily: "'DM Mono', monospace" }}>{t.duration}min · {t.priority}</div>
                    </div>
                    <div style={{ width: 6, height: 6, borderRadius: "50%", background: PRIORITY_COLORS[t.priority] }} />
                  </div>
                ))}
                {schedule.length === 0 && <div style={{ fontSize: 13, color: "#3A3A4A", textAlign: "center", padding: "16px 0" }}>No tasks scheduled</div>}
              </div>

              {/* Generate button */}
              <button className="glow-btn pulse-ring" onClick={handleGenerate}
                style={{
                  width: "100%", padding: "18px", borderRadius: 16, border: "none", cursor: "pointer",
                  background: "linear-gradient(135deg, #7657FF, #9B74FF)",
                  color: "#fff", fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 16,
                  letterSpacing: "0.02em",
                }}>
                ⚡ Generate Optimized Schedule
              </button>
            </div>
          )}

          {/* TASKS VIEW */}
          {view === "tasks" && (
            <div key="tasks">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <h2 style={{ fontSize: 20, fontWeight: 800 }}>Task Manager</h2>
                <button onClick={() => setShowForm(f => !f)}
                  style={{ padding: "8px 16px", borderRadius: 10, border: "none", cursor: "pointer", background: showForm ? "#2D1F4A" : "#7657FF", color: "#fff", fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 13 }}>
                  {showForm ? "✕ Cancel" : "+ Add Task"}
                </button>
              </div>

              {/* Add task form */}
              {showForm && (
                <div className="slide-in" style={{ background: "#13131A", borderRadius: 16, padding: "16px", border: "1px solid #7657FF44", marginBottom: 14 }}>
                  <input placeholder="Task title..." value={newTask.title} onChange={e => setNewTask(p => ({ ...p, title: e.target.value }))}
                    style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid #2D2D3A", background: "#0A0A0F", color: "#F0EDE8", fontFamily: "'Syne', sans-serif", fontSize: 14, marginBottom: 10 }} />
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 10 }}>
                    <select value={newTask.priority} onChange={e => setNewTask(p => ({ ...p, priority: e.target.value }))}
                      style={{ padding: "9px 10px", borderRadius: 10, border: "1px solid #2D2D3A", background: "#0A0A0F", color: "#F0EDE8", fontFamily: "'Syne', sans-serif", fontSize: 13 }}>
                      {PRIORITIES.map(p => <option key={p}>{p}</option>)}
                    </select>
                    <select value={newTask.energy} onChange={e => setNewTask(p => ({ ...p, energy: e.target.value }))}
                      style={{ padding: "9px 10px", borderRadius: 10, border: "1px solid #2D2D3A", background: "#0A0A0F", color: "#F0EDE8", fontFamily: "'Syne', sans-serif", fontSize: 13 }}>
                      {ENERGY_LEVELS.map(e => <option key={e}>{e}</option>)}
                    </select>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 }}>
                    <div>
                      <div style={{ fontSize: 10, color: "#6B6B7A", fontFamily: "'DM Mono', monospace", marginBottom: 4 }}>DURATION (min)</div>
                      <input type="number" min={5} max={480} value={newTask.duration} onChange={e => setNewTask(p => ({ ...p, duration: parseInt(e.target.value) || 30 }))}
                        style={{ width: "100%", padding: "9px 10px", borderRadius: 10, border: "1px solid #2D2D3A", background: "#0A0A0F", color: "#F0EDE8", fontFamily: "'DM Mono', monospace", fontSize: 14 }} />
                    </div>
                    <div>
                      <div style={{ fontSize: 10, color: "#6B6B7A", fontFamily: "'DM Mono', monospace", marginBottom: 4 }}>DEADLINE</div>
                      <input type="datetime-local" value={newTask.deadline} onChange={e => setNewTask(p => ({ ...p, deadline: e.target.value }))}
                        style={{ width: "100%", padding: "9px 8px", borderRadius: 10, border: "1px solid #2D2D3A", background: "#0A0A0F", color: "#F0EDE8", fontFamily: "'DM Mono', monospace", fontSize: 12 }} />
                    </div>
                  </div>
                  <button onClick={addTask} style={{ width: "100%", padding: "12px", borderRadius: 10, border: "none", cursor: "pointer", background: "linear-gradient(135deg, #7657FF, #9B74FF)", color: "#fff", fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 14 }}>
                    Add Task
                  </button>
                </div>
              )}

              {/* Task list */}
              {tasks.map((t, i) => (
                <div key={t.id} className={`task-card slide-in stagger-${Math.min(i+1,5)}`}
                  style={{ background: "#13131A", borderRadius: 14, padding: "14px", border: `1px solid ${t.done ? "#1E1E2E" : "#1E1E2E"}`, marginBottom: 10, opacity: t.done ? 0.5 : 1 }}>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                    <div className="check-box" onClick={() => toggleDone(t.id)}
                      style={{ width: 22, height: 22, borderRadius: 6, border: `2px solid ${t.done ? "#7657FF" : "#2D2D3A"}`, background: t.done ? "#7657FF" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 2 }}>
                      {t.done && <span style={{ fontSize: 12, color: "#fff" }}>✓</span>}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, textDecoration: t.done ? "line-through" : "none", color: t.done ? "#3A3A4A" : "#F0EDE8" }}>{t.title}</div>
                      <div style={{ display: "flex", gap: 8, marginTop: 6, flexWrap: "wrap" }}>
                        <span style={{ fontSize: 10, padding: "3px 8px", borderRadius: 6, background: PRIORITY_COLORS[t.priority] + "22", color: PRIORITY_COLORS[t.priority], fontFamily: "'DM Mono', monospace" }}>{t.priority}</span>
                        <span style={{ fontSize: 10, padding: "3px 8px", borderRadius: 6, background: ENERGY_COLORS[t.energy] + "22", color: ENERGY_COLORS[t.energy], fontFamily: "'DM Mono', monospace" }}>{ENERGY_ICONS[t.energy]} {t.energy}</span>
                        <span style={{ fontSize: 10, padding: "3px 8px", borderRadius: 6, background: "#1C1C28", color: "#6B6B7A", fontFamily: "'DM Mono', monospace" }}>⏱ {t.duration}m</span>
                        {t.deadline && <span style={{ fontSize: 10, padding: "3px 8px", borderRadius: 6, background: "#2D1F1F", color: "#F87171", fontFamily: "'DM Mono', monospace" }}>🗓 {new Date(t.deadline).toLocaleDateString()}</span>}
                      </div>
                    </div>
                    <button className="del-btn" onClick={() => deleteTask(t.id)} style={{ background: "none", border: "none", fontSize: 16, padding: "0 2px" }}>🗑</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* SCHEDULE VIEW */}
          {view === "schedule" && (
            <div key={`schedule-${animKey}`}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <h2 style={{ fontSize: 20, fontWeight: 800 }}>Optimized Schedule</h2>
                <div style={{ fontSize: 10, color: "#7657FF", fontFamily: "'DM Mono', monospace", background: "#2D1F4A", padding: "4px 10px", borderRadius: 20 }}>{userEnergy} Energy</div>
              </div>
              <div style={{ fontSize: 12, color: "#6B6B7A", marginBottom: 16, fontFamily: "'DM Mono', monospace" }}>
                {schedule.length} tasks · {schedule.reduce((a,t)=>a+t.duration,0)}min of {availableHours*60}min available
              </div>

              {/* Timeline */}
              <div style={{ position: "relative", paddingLeft: 40 }}>
                <div style={{ position: "absolute", left: 14, top: 0, bottom: 0, width: 2, background: "linear-gradient(180deg, #7657FF, transparent)" }} />
                {schedule.map((t, i) => {
                  let startMin = schedule.slice(0, i).reduce((a, x) => a + x.duration, 0);
                  let startH = Math.floor(startMin / 60).toString().padStart(2, "0");
                  let startM = (startMin % 60).toString().padStart(2, "0");
                  return (
                    <div key={t.id} className={`slide-in stagger-${Math.min(i+1,5)}`}
                      style={{ marginBottom: 14, position: "relative" }}>
                      <div style={{ position: "absolute", left: -33, top: 12, width: 14, height: 14, borderRadius: "50%", border: "2px solid #7657FF", background: "#0A0A0F", zIndex: 1 }} />
                      <div style={{ fontSize: 10, color: "#7657FF", fontFamily: "'DM Mono', monospace", marginBottom: 4 }}>{startH}:{startM}</div>
                      <div style={{ background: "#13131A", borderRadius: 14, padding: "14px 14px", border: "1px solid #1E1E2E" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: 14, fontWeight: 700 }}>{t.title}</div>
                            <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                              <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 6, background: PRIORITY_COLORS[t.priority] + "22", color: PRIORITY_COLORS[t.priority], fontFamily: "'DM Mono', monospace" }}>{t.priority}</span>
                              <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 6, background: "#1C1C28", color: "#6B6B7A", fontFamily: "'DM Mono', monospace" }}>{ENERGY_ICONS[t.energy]} {t.energy}</span>
                            </div>
                          </div>
                          <div style={{ textAlign: "right" }}>
                            <div style={{ fontSize: 20, fontWeight: 800, color: "#A78BFA", fontFamily: "'DM Mono', monospace" }}>{t.duration}<span style={{ fontSize: 11 }}>m</span></div>
                            <div style={{ fontSize: 10, color: "#6B6B7A", fontFamily: "'DM Mono', monospace", marginTop: 2 }}>score: {Math.round(t.score)}</div>
                          </div>
                        </div>
                        {/* Duration bar */}
                        <div style={{ marginTop: 10, height: 3, borderRadius: 2, background: "#1E1E2E" }}>
                          <div style={{ height: "100%", width: `${Math.min(100, (t.duration / (availableHours*60)) * 100 * 3)}%`, background: `linear-gradient(90deg, ${PRIORITY_COLORS[t.priority]}, ${PRIORITY_COLORS[t.priority]}88)`, borderRadius: 2 }} />
                        </div>
                      </div>
                    </div>
                  );
                })}
                {schedule.length === 0 && (
                  <div style={{ textAlign: "center", padding: "40px 20px", color: "#3A3A4A" }}>
                    <div style={{ fontSize: 36, marginBottom: 12 }}>😴</div>
                    <div style={{ fontSize: 14 }}>No tasks fit the schedule.<br/>Add tasks or increase available time.</div>
                  </div>
                )}
              </div>

              <button className="glow-btn" onClick={handleGenerate}
                style={{ width: "100%", marginTop: 16, padding: "16px", borderRadius: 14, border: "none", cursor: "pointer", background: "linear-gradient(135deg, #7657FF, #9B74FF)", color: "#fff", fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 14 }}>
                ↻ Regenerate Schedule
              </button>
            </div>
          )}

          {/* INSIGHTS VIEW */}
          {view === "insights" && (
            <div key="insights">
              <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 16 }}>Productivity Insights</h2>

              {/* Donut-style chart */}
              <div className="slide-in stagger-1" style={{ background: "#13131A", borderRadius: 16, padding: "20px", border: "1px solid #1E1E2E", marginBottom: 14, textAlign: "center" }}>
                <div style={{ fontSize: 11, color: "#6B6B7A", fontFamily: "'DM Mono', monospace", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 16 }}>Completion Rate</div>
                <div style={{ position: "relative", display: "inline-block" }}>
                  <svg width={120} height={120} viewBox="0 0 120 120">
                    <circle cx={60} cy={60} r={50} fill="none" stroke="#1E1E2E" strokeWidth={12} />
                    <circle cx={60} cy={60} r={50} fill="none" stroke="#7657FF" strokeWidth={12}
                      strokeDasharray={`${2 * Math.PI * 50}`}
                      strokeDashoffset={`${2 * Math.PI * 50 * (1 - productivityPct / 100)}`}
                      strokeLinecap="round"
                      transform="rotate(-90 60 60)"
                      style={{ transition: "stroke-dashoffset 0.8s ease" }}
                    />
                  </svg>
                  <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                    <div style={{ fontSize: 26, fontWeight: 800, color: "#A78BFA" }}>{productivityPct}%</div>
                    <div style={{ fontSize: 9, color: "#6B6B7A", fontFamily: "'DM Mono', monospace" }}>done</div>
                  </div>
                </div>
              </div>

              {/* Priority breakdown */}
              <div className="slide-in stagger-2" style={{ background: "#13131A", borderRadius: 16, padding: "16px", border: "1px solid #1E1E2E", marginBottom: 14 }}>
                <div style={{ fontSize: 11, color: "#6B6B7A", fontFamily: "'DM Mono', monospace", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 14 }}>Priority Breakdown</div>
                {PRIORITIES.map(p => {
                  const count = tasks.filter(t => t.priority === p).length;
                  const pct = totalTasks > 0 ? (count / totalTasks) * 100 : 0;
                  return (
                    <div key={p} style={{ marginBottom: 10 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                        <span style={{ fontSize: 12, color: PRIORITY_COLORS[p], fontWeight: 600 }}>{p}</span>
                        <span style={{ fontSize: 12, fontFamily: "'DM Mono', monospace", color: "#6B6B7A" }}>{count} tasks</span>
                      </div>
                      <div style={{ height: 6, borderRadius: 3, background: "#1E1E2E" }}>
                        <div style={{ height: "100%", width: `${pct}%`, background: PRIORITY_COLORS[p], borderRadius: 3, transition: "width 0.6s ease" }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Energy distribution */}
              <div className="slide-in stagger-3" style={{ background: "#13131A", borderRadius: 16, padding: "16px", border: "1px solid #1E1E2E", marginBottom: 14 }}>
                <div style={{ fontSize: 11, color: "#6B6B7A", fontFamily: "'DM Mono', monospace", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 14 }}>Energy Requirements</div>
                <div style={{ display: "flex", gap: 8 }}>
                  {ENERGY_LEVELS.map(e => {
                    const count = tasks.filter(t => t.energy === e).length;
                    return (
                      <div key={e} style={{ flex: 1, background: ENERGY_COLORS[e] + "11", borderRadius: 12, padding: "14px 10px", textAlign: "center", border: `1px solid ${ENERGY_COLORS[e]}33` }}>
                        <div style={{ fontSize: 20, marginBottom: 4 }}>{ENERGY_ICONS[e]}</div>
                        <div style={{ fontSize: 22, fontWeight: 800, color: ENERGY_COLORS[e] }}>{count}</div>
                        <div style={{ fontSize: 10, color: "#6B6B7A", fontFamily: "'DM Mono', monospace" }}>{e}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Tip */}
              <div className="slide-in stagger-4" style={{ background: "linear-gradient(135deg, #2D1F4A, #1A1A2E)", borderRadius: 16, padding: "16px", border: "1px solid #7657FF44" }}>
                <div style={{ fontSize: 11, color: "#7657FF", fontFamily: "'DM Mono', monospace", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>💡 Smart Tip</div>
                <div style={{ fontSize: 13, color: "#A78BFA", lineHeight: 1.5 }}>
                  {userEnergy === "High"
                    ? "You're at peak energy! Tackle your Critical and High priority tasks now for maximum impact."
                    : userEnergy === "Medium"
                    ? "Good energy window. Focus on Medium-High priority tasks while avoiding cognitive overload."
                    : "Low energy detected. Use this time for email replies, light reviews, or admin tasks."}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom safe area */}
        <div style={{ height: 20 }} />
      </div>
    </div>
  );
}
