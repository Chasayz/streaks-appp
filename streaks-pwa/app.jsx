// React is loaded via CDN in index.html — destructure from global
const { useState, useEffect, useRef } = React;

// ─── Constants ────────────────────────────────────────────────────────────────

const CATEGORIES = {
  workout:  { emoji: "🏋️", label: "Workout",   color: "#FF5733", light: "#FFF0EC" },
  run:      { emoji: "🏃", label: "Run",        color: "#FF8C00", light: "#FFF4E5" },
  study:    { emoji: "📚", label: "Study",      color: "#4F8EF7", light: "#EBF1FF" },
  meditate: { emoji: "🧘", label: "Meditate",   color: "#9B5DE5", light: "#F3EBFF" },
  read:     { emoji: "📖", label: "Read",       color: "#06B6D4", light: "#E5F9FD" },
  code:     { emoji: "💻", label: "Code",       color: "#10B981", light: "#E5FFF5" },
  journal:  { emoji: "✍️", label: "Journal",    color: "#EF476F", light: "#FFEBF0" },
  sleep:    { emoji: "😴", label: "Sleep",      color: "#6366F1", light: "#EDEFFF" },
  custom:   { emoji: "⚡", label: "Custom",     color: "#F59E0B", light: "#FFFBEB" },
};

const MILESTONES = [3, 7, 14, 21, 30, 50, 75, 100, 200, 365];

const MILESTONE_META = {
  3:   { emoji: "🌱", title: "Roots Down",      msg: "3 days in. A habit is taking shape." },
  7:   { emoji: "🔥", title: "On Fire",         msg: "One week straight. Your brain is rewiring." },
  14:  { emoji: "⚡", title: "Electric",         msg: "Two weeks. Dopamine is yours to keep." },
  21:  { emoji: "🧠", title: "Neural Lock",      msg: "21 days. The science says it's sticking." },
  30:  { emoji: "💎", title: "Diamond Month",    msg: "30 days. You are someone who does this." },
  50:  { emoji: "🚀", title: "Orbit",            msg: "50 days. Most people quit at 3." },
  75:  { emoji: "🏆", title: "Champion",         msg: "75 days. This is identity now." },
  100: { emoji: "👑", title: "Legendary",        msg: "100 days. This is who you are." },
  200: { emoji: "🌌", title: "Transcendent",     msg: "200 days. Rare air." },
  365: { emoji: "💫", title: "Year One",         msg: "365 days. A full year. Unreal." },
};

const MOOD_OPTIONS = [
  { value: 5, emoji: "🤩", label: "Crushing it" },
  { value: 4, emoji: "😄", label: "Solid" },
  { value: 3, emoji: "😐", label: "Got it done" },
  { value: 2, emoji: "😓", label: "Struggled" },
  { value: 1, emoji: "😤", label: "Forced it" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const todayKey = () => new Date().toISOString().split("T")[0];
const yesterdayKey = () => { const d = new Date(); d.setDate(d.getDate()-1); return d.toISOString().split("T")[0]; };

function getStreakBadge(n) {
  if (n >= 100) return { emoji: "👑", label: "Legendary" };
  if (n >= 50)  return { emoji: "🚀", label: "Orbit" };
  if (n >= 30)  return { emoji: "💎", label: "Diamond" };
  if (n >= 21)  return { emoji: "🧠", label: "Neural Lock" };
  if (n >= 14)  return { emoji: "⚡", label: "Electric" };
  if (n >= 7)   return { emoji: "🔥", label: "On Fire" };
  if (n >= 3)   return { emoji: "🌱", label: "Growing" };
  return { emoji: "💤", label: "Getting started" };
}

function isMilestone(n) { return MILESTONES.includes(n); }

const DEFAULT_HABITS = [
  {
    id: "h1", name: "Morning Workout", category: "workout",
    identity: "I am someone who moves their body every day",
    when: "6:30am at the gym", stackTrigger: "After I wake up",
    minVersion: "10 push-ups", streak: 5, bestStreak: 5,
    lastChecked: yesterdayKey(), history: [], totalCompletions: 5,
  },
  {
    id: "h2", name: "Study Session", category: "study",
    identity: "I am a person who sharpens their mind daily",
    when: "8pm at my desk", stackTrigger: "After dinner",
    minVersion: "Read 2 pages", streak: 12, bestStreak: 12,
    lastChecked: yesterdayKey(), history: [], totalCompletions: 12,
  },
  {
    id: "h3", name: "5-min Meditation", category: "meditate",
    identity: "I am someone who controls their mind",
    when: "7am in my bedroom", stackTrigger: "After brushing teeth",
    minVersion: "3 deep breaths", streak: 3, bestStreak: 3,
    lastChecked: todayKey(), history: [], totalCompletions: 3,
  },
];

// ─── Storage hook ─────────────────────────────────────────────────────────────

function useHabits() {
  const [habits, setHabits] = useState(() => {
    try { const s = localStorage.getItem("streaks_v2"); return s ? JSON.parse(s) : DEFAULT_HABITS; }
    catch { return DEFAULT_HABITS; }
  });

  useEffect(() => {
    try { localStorage.setItem("streaks_v2", JSON.stringify(habits)); } catch {}
  }, [habits]);

  const checkIn = (id, mood) => {
    let milestone = null;
    setHabits(prev => prev.map(h => {
      if (h.id !== id) return h;
      const today = todayKey();
      if (h.lastChecked === today) return h;
      const newStreak = (h.lastChecked === yesterdayKey() || h.streak === 0) ? h.streak + 1 : 1;
      if (isMilestone(newStreak)) milestone = { streak: newStreak, ...MILESTONE_META[newStreak] };
      return {
        ...h, streak: newStreak,
        bestStreak: Math.max(h.bestStreak || 0, newStreak),
        lastChecked: today,
        totalCompletions: (h.totalCompletions || 0) + 1,
        history: [...(h.history || []), { date: today, mood }],
      };
    }));
    return milestone;
  };

  const addHabit = (data) => {
    setHabits(prev => [...prev, {
      id: Date.now().toString(), streak: 0, bestStreak: 0,
      lastChecked: null, history: [], totalCompletions: 0, ...data,
    }]);
  };

  const deleteHabit = (id) => setHabits(prev => prev.filter(h => h.id !== id));

  return { habits, checkIn, addHabit, deleteHabit };
}

// ─── Milestone Celebration ────────────────────────────────────────────────────

function MilestoneCelebration({ milestone, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 5000);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div onClick={onClose} style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 999, backdropFilter: "blur(6px)",
    }}>
      <div style={{
        background: "#111", border: "1px solid #333",
        borderRadius: 28, padding: "44px 36px", textAlign: "center",
        maxWidth: 320, animation: "celebPop 0.45s cubic-bezier(0.175,0.885,0.32,1.275)",
      }}>
        <div style={{ fontSize: 72, marginBottom: 12, animation: "float 2s ease-in-out infinite" }}>
          {milestone.emoji}
        </div>
        <div style={{ fontSize: 13, color: "#888", fontWeight: 700, letterSpacing: 3, textTransform: "uppercase", marginBottom: 8 }}>
          Milestone Unlocked
        </div>
        <div style={{ fontSize: 28, fontWeight: 900, color: "#fff", marginBottom: 8 }}>
          {milestone.title}
        </div>
        <div style={{ fontSize: 15, color: "#aaa", lineHeight: 1.6, marginBottom: 20 }}>
          {milestone.msg}
        </div>
        <div style={{
          display: "inline-block", background: "#1a1a1a",
          border: "1px solid #333", borderRadius: 12,
          padding: "8px 20px", color: "#666", fontSize: 13,
        }}>
          Tap anywhere to continue
        </div>
      </div>
    </div>
  );
}

// ─── Mood Check-in Modal ──────────────────────────────────────────────────────

function MoodModal({ habitName, onSubmit }) {
  const [selected, setSelected] = useState(null);

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)",
      display: "flex", alignItems: "flex-end", justifyContent: "center",
      zIndex: 200, backdropFilter: "blur(4px)",
    }}>
      <div style={{
        background: "#111", borderRadius: "24px 24px 0 0",
        padding: "28px 24px 48px", width: "100%", maxWidth: 480,
        animation: "slideUp 0.25s ease",
      }}>
        <div style={{ fontSize: 13, color: "#666", fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", marginBottom: 6 }}>
          Just checked in
        </div>
        <div style={{ fontSize: 20, fontWeight: 800, color: "#fff", marginBottom: 20 }}>
          How did {habitName} feel?
        </div>
        <div style={{ display: "flex", gap: 10, marginBottom: 24, flexWrap: "wrap" }}>
          {MOOD_OPTIONS.map(m => (
            <button key={m.value} onClick={() => setSelected(m.value)} style={{
              flex: "1 1 80px", padding: "14px 8px", borderRadius: 16,
              background: selected === m.value ? "#fff" : "#1a1a1a",
              border: selected === m.value ? "none" : "1px solid #2a2a2a",
              cursor: "pointer", display: "flex", flexDirection: "column",
              alignItems: "center", gap: 6, transition: "all 0.15s",
            }}>
              <span style={{ fontSize: 28 }}>{m.emoji}</span>
              <span style={{ fontSize: 11, fontWeight: 700, color: selected === m.value ? "#111" : "#555" }}>
                {m.label}
              </span>
            </button>
          ))}
        </div>
        <button onClick={() => onSubmit(selected)} style={{
          width: "100%", padding: 16, borderRadius: 16,
          background: selected ? "#fff" : "#1a1a1a",
          color: selected ? "#111" : "#444",
          border: selected ? "none" : "1px solid #2a2a2a",
          fontWeight: 800, fontSize: 16, cursor: "pointer",
          transition: "all 0.2s", fontFamily: "inherit",
        }}>
          {selected ? "Lock it in →" : "Skip"}
        </button>
      </div>
    </div>
  );
}

// ─── Add Habit Modal ──────────────────────────────────────────────────────────

function AddHabitModal({ onAdd, onClose }) {
  const [step, setStep] = useState(0); // 0=basics 1=science
  const [form, setForm] = useState({
    name: "", category: "workout",
    identity: "", when: "", stackTrigger: "", minVersion: "",
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const cat = CATEGORIES[form.category];

  const handleAdd = () => {
    if (!form.name.trim()) return;
    onAdd(form);
    onClose();
  };

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)",
      display: "flex", alignItems: "flex-end", justifyContent: "center",
      zIndex: 100, backdropFilter: "blur(6px)",
    }} onClick={onClose}>
      <div style={{
        background: "#111", borderRadius: "24px 24px 0 0",
        padding: "28px 24px 48px", width: "100%", maxWidth: 480,
        animation: "slideUp 0.25s ease", maxHeight: "90vh", overflowY: "auto",
      }} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div>
            <div style={{ fontSize: 12, color: "#555", fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", marginBottom: 4 }}>
              {step === 0 ? "Step 1 of 2" : "Step 2 of 2"}
            </div>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 900, color: "#fff" }}>
              {step === 0 ? "Name your habit" : "Make it stick"}
            </h2>
          </div>
          <button onClick={onClose} style={{
            background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: 10,
            padding: "6px 14px", cursor: "pointer", fontSize: 13, color: "#555", fontFamily: "inherit",
          }}>Cancel</button>
        </div>

        {step === 0 ? (
          <>
            {/* Name */}
            <label style={labelStyle}>Habit name</label>
            <input autoFocus value={form.name} onChange={e => set("name", e.target.value)}
              placeholder="e.g. Morning Run, Deep Work, Cold Shower"
              onKeyDown={e => e.key === "Enter" && form.name.trim() && setStep(1)}
              style={inputStyle} onFocus={e => e.target.style.borderColor = "#fff"}
              onBlur={e => e.target.style.borderColor = "#2a2a2a"} />

            {/* Category */}
            <label style={{ ...labelStyle, marginTop: 20 }}>Category</label>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 28 }}>
              {Object.entries(CATEGORIES).map(([key, c]) => {
                const sel = form.category === key;
                return (
                  <button key={key} onClick={() => set("category", key)} style={{
                    background: sel ? c.light : "#1a1a1a",
                    border: sel ? `2px solid ${c.color}` : "1px solid #2a2a2a",
                    borderRadius: 14, padding: "12px 8px",
                    cursor: "pointer", display: "flex", flexDirection: "column",
                    alignItems: "center", gap: 5, transition: "all 0.15s",
                  }}>
                    <span style={{ fontSize: 22 }}>{c.emoji}</span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: sel ? c.color : "#555" }}>{c.label}</span>
                  </button>
                );
              })}
            </div>

            <button onClick={() => form.name.trim() && setStep(1)} disabled={!form.name.trim()} style={{
              ...ctaStyle, background: form.name.trim() ? "#fff" : "#1a1a1a",
              color: form.name.trim() ? "#111" : "#333",
              border: form.name.trim() ? "none" : "1px solid #2a2a2a",
            }}>
              Next: Make it stick →
            </button>
          </>
        ) : (
          <>
            {/* Science fields */}
            <div style={{
              background: "#0a0a0a", border: "1px solid #1e1e1e",
              borderRadius: 16, padding: "14px 16px", marginBottom: 20,
              display: "flex", alignItems: "center", gap: 12,
            }}>
              <span style={{ fontSize: 28 }}>{cat.emoji}</span>
              <div>
                <div style={{ color: "#fff", fontWeight: 700, fontSize: 15 }}>{form.name}</div>
                <div style={{ color: "#555", fontSize: 12 }}>{cat.label}</div>
              </div>
            </div>

            {[
              {
                key: "identity", label: "🧠 Identity statement",
                placeholder: "I am someone who...",
                hint: "2–3× more likely to stick when tied to identity",
              },
              {
                key: "when", label: "📍 When & where",
                placeholder: "e.g. 7am at the gym",
                hint: "Specific plans = 2–3× follow-through rate",
              },
              {
                key: "stackTrigger", label: "🔗 Habit stack trigger",
                placeholder: "After I...",
                hint: "Link to an existing habit so it fires automatically",
              },
              {
                key: "minVersion", label: "⚡ Minimum version (bad days)",
                placeholder: "e.g. 10 push-ups, 1 page",
                hint: "Keeps the streak alive even when life gets hard",
              },
            ].map(f => (
              <div key={f.key} style={{ marginBottom: 18 }}>
                <label style={labelStyle}>{f.label}</label>
                <div style={{ fontSize: 11, color: "#555", marginBottom: 6, fontWeight: 500 }}>{f.hint}</div>
                <input value={form[f.key]} onChange={e => set(f.key, e.target.value)}
                  placeholder={f.placeholder} style={inputStyle}
                  onFocus={e => e.target.style.borderColor = cat.color}
                  onBlur={e => e.target.style.borderColor = "#2a2a2a"} />
              </div>
            ))}

            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setStep(0)} style={{
                flex: 1, padding: 16, borderRadius: 16,
                background: "#1a1a1a", border: "1px solid #2a2a2a",
                color: "#555", fontWeight: 700, fontSize: 15, cursor: "pointer", fontFamily: "inherit",
              }}>← Back</button>
              <button onClick={handleAdd} style={{
                flex: 2, ...ctaStyle, background: "#fff", color: "#111", border: "none",
              }}>Start Streak 🔥</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Habit Card ───────────────────────────────────────────────────────────────

function HabitCard({ habit, onCheckIn, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  const today = todayKey();
  const checked = habit.lastChecked === today;
  const atRisk = !checked && habit.lastChecked === yesterdayKey() && habit.streak > 0;
  const cat = CATEGORIES[habit.category] || CATEGORIES.custom;
  const badge = getStreakBadge(habit.streak);
  const nextMilestone = MILESTONES.find(m => m > habit.streak);
  const pct = nextMilestone ? ((habit.streak / nextMilestone) * 100) : 100;

  // Recent mood average
  const recentMoods = (habit.history || []).slice(-7).filter(h => h.mood).map(h => h.mood);
  const avgMood = recentMoods.length ? (recentMoods.reduce((a, b) => a + b, 0) / recentMoods.length).toFixed(1) : null;

  return (
    <div style={{
      background: checked ? "#0d0d0d" : "#111",
      border: checked ? `1.5px solid ${cat.color}44` : atRisk ? "1.5px solid #F59E0B44" : "1.5px solid #1e1e1e",
      borderRadius: 20, overflow: "hidden",
      boxShadow: checked ? `0 0 20px ${cat.color}15` : "none",
      transition: "all 0.3s ease",
    }}>
      {/* Progress bar */}
      <div style={{ height: 3, background: "#1a1a1a" }}>
        <div style={{
          height: "100%", width: `${pct}%`,
          background: `linear-gradient(90deg, ${cat.color}88, ${cat.color})`,
          transition: "width 0.6s ease",
        }} />
      </div>

      {/* Main row */}
      <div style={{ padding: "16px 18px", display: "flex", alignItems: "center", gap: 14 }}
        onClick={() => setExpanded(e => !e)}>

        {/* Icon */}
        <div style={{
          width: 48, height: 48, borderRadius: 14, flexShrink: 0,
          background: checked ? cat.color : "#1a1a1a",
          border: checked ? "none" : `1.5px solid #2a2a2a`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 22, transition: "all 0.3s",
        }}>
          {checked ? "✅" : cat.emoji}
        </div>

        {/* Info */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
            <span style={{ fontWeight: 800, fontSize: 15, color: "#fff" }}>{habit.name}</span>
            {atRisk && (
              <span style={{
                fontSize: 10, background: "#F59E0B22", color: "#F59E0B",
                border: "1px solid #F59E0B44",
                borderRadius: 6, padding: "2px 7px", fontWeight: 700, flexShrink: 0,
              }}>AT RISK</span>
            )}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 12, color: "#555", fontWeight: 600 }}>
              {badge.emoji} {habit.streak}d · {badge.label}
            </span>
            {nextMilestone && (
              <span style={{ fontSize: 11, color: "#333", fontWeight: 600 }}>
                → {nextMilestone - habit.streak}d to {MILESTONE_META[nextMilestone]?.emoji}
              </span>
            )}
          </div>
        </div>

        {/* CTA */}
        <div style={{ flexShrink: 0 }}>
          {checked ? (
            <div style={{
              fontSize: 11, color: cat.color, fontWeight: 700,
              background: `${cat.color}15`, borderRadius: 10, padding: "5px 10px",
            }}>Done ✓</div>
          ) : (
            <button onClick={e => { e.stopPropagation(); onCheckIn(); }} style={{
              background: cat.color, color: "#fff", border: "none",
              borderRadius: 12, padding: "8px 14px",
              fontWeight: 800, fontSize: 13, cursor: "pointer",
              transition: "opacity 0.15s, transform 0.1s", fontFamily: "inherit",
            }}
              onMouseEnter={e => { e.target.style.opacity="0.85"; e.target.style.transform="scale(1.05)"; }}
              onMouseLeave={e => { e.target.style.opacity="1"; e.target.style.transform="scale(1)"; }}
            >
              Done
            </button>
          )}
        </div>

        <button onClick={e => { e.stopPropagation(); setExpanded(x => !x); }} style={{
          background: "none", border: "none", color: "#333", cursor: "pointer",
          fontSize: 14, padding: "4px", transition: "transform 0.2s",
          transform: expanded ? "rotate(180deg)" : "rotate(0deg)",
        }}>▾</button>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div style={{
          borderTop: "1px solid #1a1a1a", padding: "16px 18px",
          display: "flex", flexDirection: "column", gap: 12,
          animation: "fadeIn 0.2s ease",
        }}>
          {habit.identity && (
            <div style={detailRow}>
              <span style={detailLabel}>🧠 Identity</span>
              <span style={detailVal}>"{habit.identity}"</span>
            </div>
          )}
          {habit.when && (
            <div style={detailRow}>
              <span style={detailLabel}>📍 When & where</span>
              <span style={detailVal}>{habit.when}</span>
            </div>
          )}
          {habit.stackTrigger && (
            <div style={detailRow}>
              <span style={detailLabel}>🔗 Stack trigger</span>
              <span style={detailVal}>{habit.stackTrigger} → {habit.name}</span>
            </div>
          )}
          {habit.minVersion && (
            <div style={detailRow}>
              <span style={detailLabel}>⚡ Minimum version</span>
              <span style={detailVal}>{habit.minVersion}</span>
            </div>
          )}

          {/* Stats row */}
          <div style={{
            display: "flex", gap: 8, paddingTop: 4,
          }}>
            {[
              { label: "Current", value: `${habit.streak}d` },
              { label: "Best", value: `${habit.bestStreak || habit.streak}d` },
              { label: "Total", value: `${habit.totalCompletions || habit.streak}×` },
              ...(avgMood ? [{ label: "Avg mood", value: `${avgMood}/5` }] : []),
            ].map(s => (
              <div key={s.label} style={{
                flex: 1, background: "#0a0a0a", borderRadius: 10, padding: "10px 8px", textAlign: "center",
              }}>
                <div style={{ fontSize: 16, fontWeight: 900, color: cat.color }}>{s.value}</div>
                <div style={{ fontSize: 10, color: "#444", fontWeight: 600, marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </div>

          <button onClick={() => onDelete(habit.id)} style={{
            background: "none", border: "1px solid #2a2a2a", borderRadius: 10,
            padding: "8px", color: "#444", fontSize: 12, cursor: "pointer",
            fontWeight: 600, fontFamily: "inherit", transition: "all 0.15s",
          }}
            onMouseEnter={e => { e.target.style.borderColor="#FF5733"; e.target.style.color="#FF5733"; }}
            onMouseLeave={e => { e.target.style.borderColor="#2a2a2a"; e.target.style.color="#444"; }}
          >
            Remove habit
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Stats Overview ───────────────────────────────────────────────────────────

function StatsView({ habits, onBack }) {
  const today = todayKey();
  const doneToday = habits.filter(h => h.lastChecked === today).length;
  const totalStreakDays = habits.reduce((a, h) => a + h.streak, 0);
  const bestEver = Math.max(0, ...habits.map(h => h.bestStreak || h.streak));
  const totalCheckins = habits.reduce((a, h) => a + (h.totalCompletions || 0), 0);

  // Build last 7 days completion chart
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const key = d.toISOString().split("T")[0];
    const label = d.toLocaleDateString("en-US", { weekday: "short" });
    const count = habits.filter(h => (h.history || []).some(e => (e.date || e) === key)).length;
    return { key, label, count };
  });
  const maxCount = Math.max(1, ...last7.map(d => d.count));

  return (
    <div style={{ paddingBottom: 40 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
        <button onClick={onBack} style={{
          background: "#1a1a1a", border: "1px solid #2a2a2a", borderRadius: 10,
          padding: "8px 14px", color: "#aaa", cursor: "pointer", fontSize: 14, fontFamily: "inherit",
        }}>← Back</button>
        <h2 style={{ margin: 0, fontSize: 22, fontWeight: 900, color: "#fff" }}>Your Stats</h2>
      </div>

      {/* Big numbers */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 24 }}>
        {[
          { v: `${doneToday}/${habits.length}`, l: "Done today", color: "#10B981" },
          { v: bestEver + "d", l: "Best streak ever", color: "#F59E0B" },
          { v: totalStreakDays + "d", l: "Active streak days", color: "#4F8EF7" },
          { v: totalCheckins, l: "Total check-ins", color: "#9B5DE5" },
        ].map(s => (
          <div key={s.l} style={{
            background: "#111", border: "1px solid #1e1e1e", borderRadius: 18,
            padding: "20px 18px",
          }}>
            <div style={{ fontSize: 32, fontWeight: 900, color: s.color, lineHeight: 1 }}>{s.v}</div>
            <div style={{ fontSize: 12, color: "#555", marginTop: 6, fontWeight: 600 }}>{s.l}</div>
          </div>
        ))}
      </div>

      {/* 7-day bar chart */}
      <div style={{
        background: "#111", border: "1px solid #1e1e1e", borderRadius: 18, padding: "20px 18px", marginBottom: 20,
      }}>
        <div style={{ fontSize: 12, color: "#555", fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", marginBottom: 16 }}>
          Last 7 days
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "flex-end", height: 80 }}>
          {last7.map(d => {
            const h = d.count === 0 ? 4 : Math.max(12, (d.count / maxCount) * 80);
            const isToday = d.key === today;
            return (
              <div key={d.key} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                <div style={{
                  width: "100%", height: h, borderRadius: 6,
                  background: isToday ? "#4F8EF7" : d.count > 0 ? "#2a3a2a" : "#1a1a1a",
                  border: isToday ? "none" : d.count > 0 ? "1px solid #10B98144" : "1px solid #1e1e1e",
                  transition: "height 0.5s ease",
                }} />
                <div style={{ fontSize: 10, color: isToday ? "#4F8EF7" : "#444", fontWeight: 700 }}>{d.label}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Habit breakdown */}
      <div style={{ fontSize: 12, color: "#555", fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", marginBottom: 12 }}>
        Habit breakdown
      </div>
      {habits.map(h => {
        const cat = CATEGORIES[h.category] || CATEGORIES.custom;
        const badge = getStreakBadge(h.streak);
        return (
          <div key={h.id} style={{
            background: "#111", border: "1px solid #1e1e1e", borderRadius: 16,
            padding: "14px 16px", marginBottom: 8,
            display: "flex", alignItems: "center", gap: 12,
          }}>
            <span style={{ fontSize: 24 }}>{cat.emoji}</span>
            <div style={{ flex: 1 }}>
              <div style={{ color: "#fff", fontWeight: 700, fontSize: 14 }}>{h.name}</div>
              <div style={{ color: "#555", fontSize: 12, marginTop: 2 }}>
                {badge.emoji} {h.streak}d streak · {h.totalCompletions || 0} total check-ins
              </div>
            </div>
            <div style={{
              fontSize: 13, fontWeight: 900, color: cat.color,
              background: `${cat.color}15`, borderRadius: 10, padding: "6px 12px",
            }}>
              {h.bestStreak || h.streak}d best
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Shared styles ────────────────────────────────────────────────────────────

const labelStyle = {
  display: "block", fontWeight: 700, color: "#666",
  marginBottom: 8, fontSize: 13, letterSpacing: 0.3,
};
const inputStyle = {
  width: "100%", boxSizing: "border-box",
  padding: "13px 16px", borderRadius: 14,
  border: "1px solid #2a2a2a", background: "#0a0a0a",
  fontSize: 14, outline: "none", color: "#fff",
  fontFamily: "inherit", transition: "border-color 0.2s",
};
const ctaStyle = {
  width: "100%", padding: 16, borderRadius: 16,
  fontWeight: 800, fontSize: 16, cursor: "pointer",
  transition: "all 0.2s", fontFamily: "inherit",
};
const detailRow = {
  display: "flex", flexDirection: "column", gap: 3,
};
const detailLabel = {
  fontSize: 11, color: "#444", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1,
};
const detailVal = {
  fontSize: 13, color: "#888", fontWeight: 500, lineHeight: 1.5,
};

// ─── Main App ─────────────────────────────────────────────────────────────────

function App() {
  const { habits, checkIn, addHabit, deleteHabit } = useHabits();
  const [showAdd, setShowAdd] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [moodPending, setMoodPending] = useState(null); // { habitId, habitName }
  const [milestone, setMilestone] = useState(null);
  const today = todayKey();

  const handleCheckIn = (habit) => {
    if (habit.lastChecked === today) return;
    setMoodPending({ habitId: habit.id, habitName: habit.name });
  };

  const handleMoodSubmit = (mood) => {
    const result = checkIn(moodPending.habitId, mood);
    setMoodPending(null);
    if (result) setTimeout(() => setMilestone(result), 300);
  };

  const doneCount = habits.filter(h => h.lastChecked === today).length;
  const atRiskCount = habits.filter(h => h.lastChecked === yesterdayKey() && h.streak > 0).length;

  const sorted = [...habits].sort((a, b) => {
    const ac = a.lastChecked === today ? 1 : 0;
    const bc = b.lastChecked === today ? 1 : 0;
    if (ac !== bc) return ac - bc;
    return b.streak - a.streak;
  });

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0a0a0a; font-family: 'Inter', sans-serif; color: #fff; }
        ::-webkit-scrollbar { width: 0; }
        @keyframes slideUp {
          from { transform: translateY(40px); opacity: 0; }
          to   { transform: translateY(0);   opacity: 1; }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes celebPop {
          from { transform: scale(0.7); opacity: 0; }
          to   { transform: scale(1);   opacity: 1; }
        }
        @keyframes float {
          0%,100% { transform: translateY(0); }
          50%      { transform: translateY(-10px); }
        }
        @keyframes pulse {
          0%,100% { opacity: 1; }
          50%      { opacity: 0.5; }
        }
      `}</style>

      <div style={{ minHeight: "100vh", background: "#0a0a0a", paddingBottom: 60 }}>
        <div style={{ maxWidth: 480, margin: "0 auto", padding: "0 16px" }}>

          {showStats ? (
            <div style={{ paddingTop: 52 }}>
              <StatsView habits={habits} onBack={() => setShowStats(false)} />
            </div>
          ) : (
            <>
              {/* Header */}
              <div style={{ paddingTop: 52, paddingBottom: 24 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <h1 style={{
                      fontSize: 32, fontWeight: 900, color: "#fff",
                      letterSpacing: "-1px", lineHeight: 1,
                    }}>
                      Streaks
                    </h1>
                    <p style={{ color: "#444", fontSize: 13, fontWeight: 600, marginTop: 4 }}>
                      {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={() => setShowStats(true)} style={{
                      background: "#1a1a1a", border: "1px solid #2a2a2a",
                      borderRadius: 12, padding: "10px 14px",
                      color: "#aaa", fontSize: 18, cursor: "pointer",
                    }}>📊</button>
                    <button onClick={() => setShowAdd(true)} style={{
                      background: "#fff", color: "#111", border: "none",
                      borderRadius: 12, padding: "10px 16px",
                      fontWeight: 900, fontSize: 20, cursor: "pointer",
                      lineHeight: 1, transition: "opacity 0.15s",
                    }}
                      onMouseEnter={e => e.target.style.opacity = "0.85"}
                      onMouseLeave={e => e.target.style.opacity = "1"}
                    >+</button>
                  </div>
                </div>

                {/* Daily progress ring summary */}
                {habits.length > 0 && (
                  <div style={{
                    marginTop: 20, background: "#111", border: "1px solid #1e1e1e",
                    borderRadius: 18, padding: "16px 18px",
                    display: "flex", alignItems: "center", gap: 16,
                  }}>
                    {/* Ring */}
                    <div style={{ position: "relative", width: 52, height: 52, flexShrink: 0 }}>
                      <svg width={52} height={52} style={{ transform: "rotate(-90deg)" }}>
                        <circle cx={26} cy={26} r={22} fill="none" stroke="#1e1e1e" strokeWidth={5} />
                        <circle cx={26} cy={26} r={22} fill="none"
                          stroke={doneCount === habits.length ? "#10B981" : "#4F8EF7"}
                          strokeWidth={5}
                          strokeDasharray={2 * Math.PI * 22}
                          strokeDashoffset={2 * Math.PI * 22 * (1 - (habits.length ? doneCount / habits.length : 0))}
                          strokeLinecap="round"
                          style={{ transition: "stroke-dashoffset 0.6s ease" }}
                        />
                      </svg>
                      <div style={{
                        position: "absolute", inset: 0, display: "flex",
                        alignItems: "center", justifyContent: "center",
                        fontSize: 12, fontWeight: 900,
                        color: doneCount === habits.length ? "#10B981" : "#4F8EF7",
                      }}>
                        {doneCount}/{habits.length}
                      </div>
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 15, fontWeight: 800, color: "#fff", marginBottom: 3 }}>
                        {doneCount === habits.length
                          ? "All done! 🎉 Chemicals incoming."
                          : doneCount === 0
                          ? "Start your day strong 💪"
                          : `${habits.length - doneCount} habit${habits.length - doneCount > 1 ? "s" : ""} left today`}
                      </div>
                      <div style={{ fontSize: 12, color: "#444", fontWeight: 600 }}>
                        {Math.round((doneCount / habits.length) * 100)}% complete
                      </div>
                    </div>
                  </div>
                )}

                {/* At-risk banner */}
                {atRiskCount > 0 && (
                  <div style={{
                    marginTop: 10, background: "#F59E0B11",
                    border: "1px solid #F59E0B33",
                    borderRadius: 14, padding: "12px 16px",
                    display: "flex", alignItems: "center", gap: 10,
                  }}>
                    <span style={{ fontSize: 18, animation: "pulse 1.5s infinite" }}>⚠️</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "#F59E0B" }}>
                      {atRiskCount} streak{atRiskCount > 1 ? "s" : ""} at risk — check in before midnight
                    </span>
                  </div>
                )}
              </div>

              {/* Habit list */}
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {sorted.map(habit => (
                  <HabitCard
                    key={habit.id}
                    habit={habit}
                    onCheckIn={() => handleCheckIn(habit)}
                    onDelete={deleteHabit}
                  />
                ))}
              </div>

              {/* Empty state */}
              {habits.length === 0 && (
                <div style={{ textAlign: "center", padding: "80px 20px" }}>
                  <div style={{ fontSize: 60, marginBottom: 16 }}>🌱</div>
                  <p style={{ fontWeight: 900, fontSize: 20, color: "#fff", margin: "0 0 8px" }}>
                    No habits yet
                  </p>
                  <p style={{ fontSize: 14, color: "#444", margin: "0 0 24px" }}>
                    Tap + to plant your first streak
                  </p>
                  <button onClick={() => setShowAdd(true)} style={{
                    background: "#fff", color: "#111", border: "none",
                    borderRadius: 14, padding: "14px 28px",
                    fontWeight: 800, fontSize: 15, cursor: "pointer", fontFamily: "inherit",
                  }}>
                    Add first habit →
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Modals */}
      {showAdd && <AddHabitModal onAdd={addHabit} onClose={() => setShowAdd(false)} />}
      {moodPending && <MoodModal habitName={moodPending.habitName} onSubmit={handleMoodSubmit} />}
      {milestone && <MilestoneCelebration milestone={milestone} onClose={() => setMilestone(null)} />}
    </>
  );
}


// Mount the app
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(React.createElement(App));
