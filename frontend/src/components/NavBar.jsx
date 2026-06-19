import { useEffect, useRef } from "react";

const TAB_ICONS = {
  "Overview":       "◈",
  "Alert Queue":    "◉",
  "SHAP Analytics": "◎",
  "Model Health":   "◇",
  "System Logs":    "≡",
};

function SunIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
      <circle cx="10" cy="10" r="4" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 2v2M10 16v2M2 10h2M16 10h2M4.22 4.22l1.42 1.42M14.36 14.36l1.42 1.42M4.22 15.78l1.42-1.42M14.36 5.64l1.42-1.42"
        stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
      <path d="M17.5 12A7.5 7.5 0 118 2.5a5.5 5.5 0 009.5 9.5z"
        stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export default function NavBar({ activeTab, onTabChange, isDark, onToggleTheme }) {
  const tabs = ["Overview", "Alert Queue", "SHAP Analytics", "Model Health", "System Logs"];
  const searchRef = useRef(null);

  useEffect(() => {
    const h = (e) => {
      const notEditing = document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA";
      if (e.key === "/" && notEditing) {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === "Escape" && document.activeElement === searchRef.current) {
        searchRef.current?.blur();
      }
      if (notEditing && /^[1-5]$/.test(e.key)) {
        const idx = parseInt(e.key, 10) - 1;
        if (idx < tabs.length) onTabChange(tabs[idx]);
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onTabChange]);

  return (
    <nav style={s.nav}>
      {/* Brand */}
      <div style={s.brand}>
        <div style={s.logoMark}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <polygon points="10,2 18,7 18,13 10,18 2,13 2,7" stroke="#E74C3C" strokeWidth="1.5" fill="rgba(231,76,60,0.1)" />
            <polygon points="10,5 15,8 15,12 10,15 5,12 5,8" stroke="#E74C3C" strokeWidth="1" fill="rgba(231,76,60,0.15)" />
            <circle cx="10" cy="10" r="2" fill="#E74C3C" />
          </svg>
        </div>
        <span style={s.brandName}>FraudGuard</span>
        <span style={s.brandTag}>AI</span>
      </div>

      {/* Search */}
      <div style={s.searchWrap}>
        <svg style={s.searchIcon} width="13" height="13" viewBox="0 0 20 20" fill="none">
          <circle cx="8.5" cy="8.5" r="5.5" stroke="var(--text-dim)" strokeWidth="1.5" />
          <path d="M14 14l4 4" stroke="var(--text-dim)" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <input
          ref={searchRef}
          style={s.search}
          placeholder="Search transaction ID, card, or account…"
          onFocus={(e) => { e.target.parentElement.style.borderColor = "#3498DB"; }}
          onBlur={(e) => { e.target.parentElement.style.borderColor = "var(--border)"; }}
        />
        <span style={s.searchShortcut}>/</span>
      </div>

      {/* Tabs */}
      <div style={s.tabs}>
        {tabs.map((t) => {
          const active = activeTab === t;
          return (
            <button
              key={t}
              onClick={() => onTabChange(t)}
              title={`${t} (press ${tabs.indexOf(t) + 1})`}
              style={{
                ...s.tab,
                color: active ? "var(--text)" : "var(--text-muted)",
                background: active ? "rgba(231,76,60,0.1)" : "transparent",
                border: active ? "1px solid rgba(231,76,60,0.25)" : "1px solid transparent",
              }}
            >
              <span style={{ fontSize: 10, opacity: active ? 1 : 0.5 }}>{TAB_ICONS[t]}</span>
              {t}
              <span style={{
                fontSize: 8, fontFamily: "var(--mono)",
                color: active ? "rgba(231,76,60,0.6)" : "var(--border-soft)",
                marginLeft: 2,
              }}>
                {tabs.indexOf(t) + 1}
              </span>
            </button>
          );
        })}
      </div>

      {/* User + theme toggle */}
      <div style={s.user}>
        {/* Theme toggle */}
        <button
          onClick={onToggleTheme}
          title={isDark ? "Switch to light mode" : "Switch to dark mode"}
          style={s.themeBtn}
        >
          {isDark ? <SunIcon /> : <MoonIcon />}
        </button>

        <div style={s.bell} title="4,602 alerts in queue">
          <svg width="15" height="15" viewBox="0 0 20 20" fill="none">
            <path d="M10 2a6 6 0 016 6v3l1.5 2.5H2.5L4 11V8a6 6 0 016-6z" stroke="var(--text-muted)" strokeWidth="1.5" />
            <path d="M8 16.5a2 2 0 004 0" stroke="var(--text-muted)" strokeWidth="1.5" />
          </svg>
          <span style={s.bellBadge}>4.6K</span>
        </div>
        <div style={s.divider} />
        <div style={s.avatar}>HB</div>
        <div>
          <div style={s.userName}>Hassen B.</div>
          <div style={s.userRole}>Lead Analyst · Tier 3</div>
        </div>
      </div>
    </nav>
  );
}

const s = {
  nav: {
    height: 52,
    background: "var(--surface)",
    borderBottom: "1px solid var(--border)",
    display: "flex",
    alignItems: "center",
    padding: "0 16px",
    gap: 16,
    flexShrink: 0,
    zIndex: 100,
    transition: "background 0.2s, border-color 0.2s",
  },
  brand: { display: "flex", alignItems: "center", gap: 8, flexShrink: 0 },
  logoMark: { display: "flex" },
  brandName: { fontWeight: 700, fontSize: 14, letterSpacing: "-0.02em", color: "var(--text)" },
  brandTag: {
    fontSize: 9, fontWeight: 700, background: "#E74C3C",
    color: "#FFF", borderRadius: 3, padding: "1px 5px", letterSpacing: "0.06em",
  },
  searchWrap: {
    flex: 1,
    maxWidth: 380,
    background: "var(--surface-2)",
    border: "1px solid var(--border)",
    borderRadius: 6,
    display: "flex",
    alignItems: "center",
    padding: "0 10px",
    gap: 8,
    transition: "border-color 0.15s",
  },
  searchIcon: { flexShrink: 0 },
  search: {
    background: "none",
    border: "none",
    color: "var(--text-muted)",
    fontSize: 12,
    flex: 1,
    padding: "7px 0",
    outline: "none",
  },
  searchShortcut: {
    fontSize: 10, color: "var(--text-dim)", background: "var(--surface-3)",
    padding: "1px 5px", borderRadius: 3, flexShrink: 0,
    border: "1px solid var(--border)",
  },
  tabs: { display: "flex", gap: 3, flex: 1, justifyContent: "center" },
  tab: {
    padding: "0 12px", height: 32, fontSize: 12, fontWeight: 500,
    cursor: "pointer", whiteSpace: "nowrap", transition: "all 0.15s ease",
    letterSpacing: "0.01em", borderRadius: 6,
    display: "flex", alignItems: "center", gap: 5,
  },
  user: { display: "flex", alignItems: "center", gap: 10, flexShrink: 0 },
  themeBtn: {
    width: 30, height: 30, borderRadius: 6, display: "flex", alignItems: "center",
    justifyContent: "center", background: "var(--surface-2)", border: "1px solid var(--border)",
    color: "var(--text-muted)", cursor: "pointer", transition: "all 0.15s",
    flexShrink: 0,
  },
  bell: { position: "relative", cursor: "pointer", opacity: 0.8 },
  bellBadge: {
    position: "absolute", top: -6, right: -16,
    fontSize: 8, fontWeight: 700, color: "#FFF",
    background: "#E74C3C", borderRadius: 8,
    padding: "1px 4px", border: "1px solid var(--surface)",
    fontFamily: "var(--mono)", letterSpacing: "-0.03em",
    lineHeight: 1.4,
  },
  divider: { width: 1, height: 20, background: "var(--border)" },
  avatar: {
    width: 28, height: 28, borderRadius: "50%",
    background: "linear-gradient(135deg,#E74C3C,#9B59B6)",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: 10, fontWeight: 700, color: "#FFF", flexShrink: 0,
  },
  userName: { fontSize: 12, fontWeight: 600, color: "var(--text)", lineHeight: 1.2 },
  userRole: { fontSize: 9, color: "var(--text-muted)" },
};
