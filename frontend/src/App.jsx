import { useState, useEffect, useRef } from "react";

// ── Change this if your Flask runs on a different port ────────
const BASE = "http://localhost:5000/api";

const apiFetch = (endpoint, options = {}) =>
  fetch(`${BASE}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("hb_token") || ""}`,
    },
    ...options,
  }).then((r) => r.json());

const SUGGESTIONS = [
  "What are symptoms of dengue?",
  "Tell me about COVID-19",
  "How to prevent malaria?",
  "I have fever and cough",
  "What is diabetes?",
  "How to prevent chickenpox?",
];

function formatText(text = "") {
  return text
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/\n/g, "<br/>");
}

// ── Chat bubble ───────────────────────────────────────────────
function Bubble({ msg }) {
  const isBot = msg.role === "bot";
  const time = msg.time
    ? new Date(msg.time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : "";
  return (
    <div style={{
      display: "flex", alignItems: "flex-end", gap: 10,
      flexDirection: isBot ? "row" : "row-reverse",
      animation: "fadeUp .25s ease",
    }}>
      {isBot && (
        <div style={{
          width: 34, height: 34, borderRadius: "50%",
          background: "linear-gradient(135deg,#16a34a,#15803d)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 16, flexShrink: 0, boxShadow: "0 2px 8px rgba(22,163,74,0.3)",
        }}>🩺</div>
      )}
      <div style={{
        maxWidth: "72%", padding: "11px 15px",
        borderRadius: isBot ? "18px 18px 18px 4px" : "18px 18px 4px 18px",
        background: isBot
          ? "rgba(255,255,255,0.07)"
          : "linear-gradient(135deg,#16a34a,#15803d)",
        border: isBot ? "1px solid rgba(255,255,255,0.1)" : "none",
        color: "#f0fdf4", fontSize: 14, lineHeight: 1.65,
        boxShadow: isBot ? "none" : "0 4px 12px rgba(22,163,74,0.25)",
      }}>
        <div dangerouslySetInnerHTML={{ __html: formatText(msg.text) }} />
        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "right", marginTop: 5 }}>{time}</div>
      </div>
    </div>
  );
}

// ── Typing dots ───────────────────────────────────────────────
function TypingDots() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div style={{
        width: 34, height: 34, borderRadius: "50%",
        background: "linear-gradient(135deg,#16a34a,#15803d)",
        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16,
      }}>🩺</div>
      <div style={{
        display: "flex", gap: 5, padding: "12px 16px",
        background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: "18px 18px 18px 4px",
      }}>
        {[0, 0.2, 0.4].map((d, i) => (
          <div key={i} style={{
            width: 7, height: 7, borderRadius: "50%", background: "#22c55e",
            animation: `bounce 1.2s ${d}s infinite`,
          }} />
        ))}
      </div>
    </div>
  );
}

// ── Input field with icon ─────────────────────────────────────
function Field({ icon, type = "text", placeholder, value, onChange, onKeyDown, error }) {
  const [show, setShow] = useState(false);
  const isPass = type === "password";
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      <div style={{ position: "relative" }}>
        <span style={{
          position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)",
          fontSize: 16, opacity: 0.5,
        }}>{icon}</span>
        <input
          type={isPass && show ? "text" : type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onKeyDown={onKeyDown}
          style={{
            width: "100%", background: "rgba(255,255,255,0.07)",
            border: `1px solid ${error ? "rgba(248,113,113,0.6)" : "rgba(255,255,255,0.12)"}`,
            borderRadius: 12, padding: "12px 14px 12px 42px",
            color: "#f0fdf4", fontSize: 14, outline: "none",
            transition: "border .2s", boxSizing: "border-box",
          }}
          onFocus={e => e.target.style.borderColor = "#22c55e"}
          onBlur={e => e.target.style.borderColor = error ? "rgba(248,113,113,0.6)" : "rgba(255,255,255,0.12)"}
        />
        {isPass && (
          <button onClick={() => setShow(s => !s)} style={{
            position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)",
            background: "none", border: "none", cursor: "pointer", fontSize: 14, opacity: 0.5, color: "#fff",
          }}>{show ? "🙈" : "👁️"}</button>
        )}
      </div>
      {error && <div style={{ color: "#f87171", fontSize: 12, paddingLeft: 4 }}>⚠ {error}</div>}
    </div>
  );
}

// ── Login / Register ──────────────────────────────────────────
function LoginScreen({ onLogin }) {
  const [tab, setTab]     = useState("login");
  const [form, setForm]   = useState({ username: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [apiErr, setApiErr] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => { setForm({ ...form, [k]: e.target.value }); setErrors({}); setApiErr(""); };

  const validate = () => {
    const e = {};
    if (!form.username.trim()) e.username = "Username is required";
    else if (form.username.trim().length < 3) e.username = "At least 3 characters";
    if (!form.password) e.password = "Password is required";
    else if (form.password.length < 6) e.password = "At least 6 characters";
    if (tab === "register" && form.password !== form.confirm)
      e.confirm = "Passwords do not match";
    return e;
  };

  const submit = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setApiErr(""); setLoading(true);
    try {
      // For login: send username + password
      // For register: send username + password (backend uses username as identifier)
      const body = tab === "login"
        ? { email: form.username + "@healthbot.local", password: form.password, username: form.username }
        : { username: form.username, email: form.username + "@healthbot.local", password: form.password };

      const endpoint = tab === "login" ? "/auth/login" : "/auth/register";
      const res = await apiFetch(endpoint, { method: "POST", body: JSON.stringify(body) });

      if (res.error) setApiErr(res.error.replace("Email", "Username"));
      else { localStorage.setItem("hb_token", res.token); onLogin(res.user); }
    } catch { setApiErr("Cannot reach server. Make sure Flask is running on port 5000."); }
    finally { setLoading(false); }
  };

  const onKey = (e) => { if (e.key === "Enter") submit(); };

  return (
    <div style={{
      minHeight: "100vh",
      background: "radial-gradient(ellipse at 20% 50%, #052e16 0%, #0a0a0a 50%, #052e16 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'Segoe UI', sans-serif", padding: 20,
      position: "relative", overflow: "hidden",
    }}>
      {/* Background decorations */}
      <div style={{ position: "absolute", width: 400, height: 400, borderRadius: "50%", background: "rgba(34,197,94,0.04)", top: -100, right: -100, pointerEvents: "none" }} />
      <div style={{ position: "absolute", width: 300, height: 300, borderRadius: "50%", background: "rgba(34,197,94,0.04)", bottom: -80, left: -80, pointerEvents: "none" }} />

      <div style={{
        width: "100%", maxWidth: 420,
        background: "rgba(255,255,255,0.05)",
        backdropFilter: "blur(24px)",
        border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: 24, padding: "40px 36px",
        boxShadow: "0 32px 80px rgba(0,0,0,0.5), 0 0 0 1px rgba(34,197,94,0.05)",
      }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{
            width: 64, height: 64, borderRadius: "50%",
            background: "linear-gradient(135deg,#16a34a,#15803d)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 28, margin: "0 auto 14px",
            boxShadow: "0 8px 24px rgba(22,163,74,0.4)",
          }}>🩺</div>
          <div style={{ color: "#f0fdf4", fontSize: 26, fontWeight: 700, letterSpacing: "-0.5px" }}>HealthBot</div>
          <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 13, marginTop: 4 }}>AI-Powered Disease Awareness</div>
        </div>

        {/* Tabs */}
        <div style={{
          display: "flex", background: "rgba(0,0,0,0.3)",
          borderRadius: 14, padding: 4, marginBottom: 28,
          border: "1px solid rgba(255,255,255,0.06)",
        }}>
          {["login", "register"].map(t => (
            <button key={t} onClick={() => { setTab(t); setErrors({}); setApiErr(""); setForm({ username: "", password: "", confirm: "" }); }}
              style={{
                flex: 1, padding: "10px 0", border: "none", borderRadius: 11,
                cursor: "pointer", fontWeight: 600, fontSize: 14, transition: "all .2s",
                background: tab === t ? "linear-gradient(135deg,#16a34a,#15803d)" : "transparent",
                color: tab === t ? "#fff" : "rgba(255,255,255,0.4)",
                boxShadow: tab === t ? "0 4px 12px rgba(22,163,74,0.3)" : "none",
              }}>
              {t === "login" ? "🔑 Login" : "✨ Register"}
            </button>
          ))}
        </div>

        {/* Form */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Field icon="👤" placeholder="Username" value={form.username}
            onChange={set("username")} onKeyDown={onKey} error={errors.username} />
          <Field icon="🔒" type="password" placeholder="Password" value={form.password}
            onChange={set("password")} onKeyDown={onKey} error={errors.password} />
          {tab === "register" && (
            <Field icon="✅" type="password" placeholder="Confirm Password" value={form.confirm}
              onChange={set("confirm")} onKeyDown={onKey} error={errors.confirm} />
          )}

          {apiErr && (
            <div style={{
              color: "#fca5a5", background: "rgba(239,68,68,0.12)",
              border: "1px solid rgba(239,68,68,0.2)",
              borderRadius: 10, padding: "10px 14px", fontSize: 13,
            }}>⚠ {apiErr}</div>
          )}

          <button onClick={submit} disabled={loading} style={{
            background: loading ? "rgba(22,163,74,0.5)" : "linear-gradient(135deg,#16a34a,#15803d)",
            color: "#fff", border: "none", borderRadius: 12,
            padding: "14px", fontSize: 15, fontWeight: 700,
            cursor: loading ? "not-allowed" : "pointer", marginTop: 4,
            boxShadow: loading ? "none" : "0 6px 20px rgba(22,163,74,0.35)",
            transition: "all .2s", letterSpacing: "0.3px",
          }}>
            {loading ? "⏳ Please wait…" : tab === "login" ? "Login →" : "Create Account →"}
          </button>
        </div>

        <div style={{ textAlign: "center", color: "rgba(255,255,255,0.25)", fontSize: 12, marginTop: 24 }}>
          ⚕ For informational purposes only. Always consult a doctor.
        </div>
      </div>
    </div>
  );
}

// ── Chat Page ─────────────────────────────────────────────────
function ChatScreen({ user, onLogout }) {
  const [messages, setMessages]   = useState([]);
  const [input, setInput]         = useState("");
  const [loading, setLoading]     = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const bottomRef = useRef(null);

  useEffect(() => {
    apiFetch("/history").then(res => {
      if (res.history) setMessages(res.history.flatMap(h => [
        { role: "user", text: h.user_msg,  time: h.timestamp },
        { role: "bot",  text: h.bot_reply, time: h.timestamp },
      ]));
    });
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const send = async (text) => {
    const msg = (text || input).trim();
    if (!msg || loading) return;
    setInput("");
    setMessages(p => [...p, { role: "user", text: msg, time: new Date().toISOString() }]);
    setLoading(true);
    try {
      const res = await apiFetch("/chat", { method: "POST", body: JSON.stringify({ message: msg }) });
      setMessages(p => [...p, { role: "bot", text: res.reply || res.error, time: res.timestamp }]);
    } catch {
      setMessages(p => [...p, { role: "bot", text: "⚠ Server error. Is Flask running on port 5000?", time: new Date().toISOString() }]);
    }
    setLoading(false);
  };

  const clearHistory = async () => {
    if (!window.confirm("Clear all chat history?")) return;
    await apiFetch("/history", { method: "DELETE" });
    setMessages([]);
  };

  const displayName = user.username?.replace("@healthbot.local", "") || user.username;

  return (
    <div style={{
      display: "flex", height: "100vh",
      fontFamily: "'Segoe UI', sans-serif",
      background: "#080f08", color: "#f0fdf4",
    }}>
      {/* ── Sidebar ── */}
      {sidebarOpen && (
        <aside style={{
          width: 260, minWidth: 260,
          background: "rgba(255,255,255,0.03)",
          borderRight: "1px solid rgba(255,255,255,0.07)",
          display: "flex", flexDirection: "column", padding: "18px 14px",
          backdropFilter: "blur(12px)",
        }}>
          {/* Logo */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 22, padding: "0 4px" }}>
            <div style={{
              width: 36, height: 36, borderRadius: "50%",
              background: "linear-gradient(135deg,#16a34a,#15803d)",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18,
              boxShadow: "0 4px 12px rgba(22,163,74,0.3)",
            }}>🩺</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15, color: "#f0fdf4" }}>HealthBot</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.35)" }}>Disease Awareness</div>
            </div>
          </div>

          {/* User card */}
          <div style={{
            display: "flex", alignItems: "center", gap: 10,
            background: "rgba(34,197,94,0.08)",
            border: "1px solid rgba(34,197,94,0.15)",
            borderRadius: 12, padding: "10px 12px", marginBottom: 24,
          }}>
            <div style={{
              width: 36, height: 36, borderRadius: "50%",
              background: "linear-gradient(135deg,#16a34a,#15803d)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontWeight: 700, fontSize: 16, flexShrink: 0,
              boxShadow: "0 2px 8px rgba(22,163,74,0.3)",
            }}>{displayName[0]?.toUpperCase()}</div>
            <div style={{ overflow: "hidden" }}>
              <div style={{ fontWeight: 600, fontSize: 14, color: "#f0fdf4", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{displayName}</div>
              <div style={{ fontSize: 11, color: "#22c55e" }}>● Active</div>
            </div>
          </div>

          {/* Quick questions */}
          <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: 1.2, color: "rgba(255,255,255,0.3)", marginBottom: 10, padding: "0 4px" }}>
            Quick Questions
          </div>
          <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 4 }}>
            {SUGGESTIONS.map(s => (
              <button key={s} onClick={() => send(s)} style={{
                textAlign: "left", background: "transparent",
                border: "1px solid transparent", borderRadius: 10,
                padding: "9px 12px", color: "rgba(255,255,255,0.5)",
                fontSize: 13, cursor: "pointer", transition: "all .15s",
              }}
                onMouseEnter={e => { e.currentTarget.style.background = "rgba(34,197,94,0.08)"; e.currentTarget.style.borderColor = "rgba(34,197,94,0.2)"; e.currentTarget.style.color = "#22c55e"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = "transparent"; e.currentTarget.style.color = "rgba(255,255,255,0.5)"; }}>
                {s}
              </button>
            ))}
          </div>

          {/* Bottom buttons */}
          <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: 14, display: "flex", flexDirection: "column", gap: 8 }}>
            <button onClick={clearHistory} style={{
              background: "transparent", border: "1px solid rgba(248,113,113,0.2)",
              color: "rgba(248,113,113,0.7)", borderRadius: 10, padding: "9px 0",
              fontSize: 13, cursor: "pointer", transition: "all .15s",
            }}
              onMouseEnter={e => { e.currentTarget.style.background = "rgba(248,113,113,0.08)"; e.currentTarget.style.color = "#f87171"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "rgba(248,113,113,0.7)"; }}>
              🗑 Clear History
            </button>
            <button onClick={onLogout} style={{
              background: "transparent", border: "1px solid rgba(255,255,255,0.08)",
              color: "rgba(255,255,255,0.4)", borderRadius: 10, padding: "9px 0",
              fontSize: 13, cursor: "pointer", transition: "all .15s",
            }}
              onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.color = "#f0fdf4"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "rgba(255,255,255,0.4)"; }}>
              ← Logout
            </button>
          </div>
        </aside>
      )}

      {/* ── Main chat area ── */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", minWidth: 0 }}>

        {/* Header */}
        <div style={{
          padding: "14px 22px",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          background: "rgba(255,255,255,0.02)",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          backdropFilter: "blur(12px)",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button onClick={() => setSidebarOpen(o => !o)} style={{
              background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 8, width: 32, height: 32, cursor: "pointer",
              color: "rgba(255,255,255,0.6)", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center",
            }}>☰</button>
            <div>
              <div style={{ fontWeight: 600, fontSize: 15, color: "#f0fdf4" }}>Health Assistant</div>
              <div style={{ fontSize: 12, color: "#22c55e" }}>● Online — Ready to help</div>
            </div>
          </div>
          <div style={{
            fontSize: 12, color: "rgba(255,255,255,0.3)",
            background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)",
            borderRadius: 8, padding: "5px 10px",
          }}>⚕ Consult a doctor for medical advice</div>
        </div>

        {/* Messages */}
        <div style={{
          flex: 1, overflowY: "auto", padding: "24px 28px",
          display: "flex", flexDirection: "column", gap: 16,
        }}>
          {messages.length === 0 && !loading && (
            <div style={{ margin: "auto", textAlign: "center", maxWidth: 460, padding: "20px 0" }}>
              <div style={{
                width: 80, height: 80, borderRadius: "50%",
                background: "linear-gradient(135deg,#16a34a,#15803d)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 36, margin: "0 auto 20px",
                boxShadow: "0 12px 32px rgba(22,163,74,0.3)",
              }}>🩺</div>
              <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 10, color: "#f0fdf4" }}>
                Hello, {displayName}! 👋
              </div>
              <div style={{ color: "rgba(255,255,255,0.45)", fontSize: 15, marginBottom: 28, lineHeight: 1.6 }}>
                I'm your personal health awareness assistant.<br />Ask me about symptoms, diseases, or precautions.
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center" }}>
                {SUGGESTIONS.map(s => (
                  <button key={s} onClick={() => send(s)} style={{
                    background: "rgba(34,197,94,0.08)",
                    border: "1px solid rgba(34,197,94,0.2)",
                    color: "#22c55e", borderRadius: 20,
                    padding: "9px 16px", fontSize: 13, cursor: "pointer",
                    transition: "all .15s",
                  }}
                    onMouseEnter={e => { e.currentTarget.style.background = "rgba(34,197,94,0.15)"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "rgba(34,197,94,0.08)"; }}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((m, i) => <Bubble key={i} msg={m} />)}
          {loading && <TypingDots />}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div style={{
          padding: "16px 24px",
          borderTop: "1px solid rgba(255,255,255,0.06)",
          background: "rgba(255,255,255,0.02)",
          backdropFilter: "blur(12px)",
        }}>
          <div style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && !e.shiftKey && send()}
              placeholder="Ask about symptoms, diseases, or precautions…"
              disabled={loading}
              style={{
                flex: 1, background: "rgba(255,255,255,0.07)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 14, padding: "13px 18px",
                color: "#f0fdf4", fontSize: 14, outline: "none",
                transition: "border .2s",
              }}
              onFocus={e => e.target.style.borderColor = "rgba(34,197,94,0.5)"}
              onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.1)"}
            />
            <button
              onClick={() => send()}
              disabled={loading || !input.trim()}
              style={{
                width: 48, height: 48, flexShrink: 0,
                background: (!input.trim() || loading)
                  ? "rgba(255,255,255,0.06)"
                  : "linear-gradient(135deg,#16a34a,#15803d)",
                border: "none", borderRadius: 14,
                color: (!input.trim() || loading) ? "rgba(255,255,255,0.3)" : "#fff",
                fontSize: 18, cursor: (!input.trim() || loading) ? "not-allowed" : "pointer",
                transition: "all .2s",
                boxShadow: (!input.trim() || loading) ? "none" : "0 4px 12px rgba(22,163,74,0.3)",
              }}>➤</button>
          </div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.2)", marginTop: 8, textAlign: "center" }}>
            Press Enter to send · This is an awareness tool only
          </div>
        </div>
      </main>

      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        @keyframes bounce { 0%,60%,100%{transform:translateY(0);opacity:.5} 30%{transform:translateY(-6px);opacity:1} }
        *{box-sizing:border-box;margin:0;padding:0;}
        input::placeholder{color:rgba(255,255,255,0.25);}
        ::-webkit-scrollbar{width:4px;}
        ::-webkit-scrollbar-track{background:transparent;}
        ::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.1);border-radius:2px;}
        body{background:#080f08;}
      `}</style>
    </div>
  );
}

// ── Root ──────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("hb_user")); } catch { return null; }
  });

  const login  = (u) => { setUser(u); localStorage.setItem("hb_user", JSON.stringify(u)); };
  const logout = ()  => {
    setUser(null);
    localStorage.removeItem("hb_user");
    localStorage.removeItem("hb_token");
  };

  return user ? <ChatScreen user={user} onLogout={logout} /> : <LoginScreen onLogin={login} />;
}