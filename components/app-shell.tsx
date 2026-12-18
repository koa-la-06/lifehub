"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Activity, BookOpen, Brain, CalendarDays, Check, ChevronDown, Code2, Command, Dumbbell, GraduationCap, Home, Library, ListTodo, Menu, Moon, NotebookPen, Plus, Search, Settings, Sparkles, Target, Utensils, X } from "lucide-react";
import type { ReactNode } from "react";

const mainNav = [
  { href: "/", label: "Home", icon: Home },
  { href: "/goals", label: "Goals", icon: Target },
  { href: "/diary", label: "Diary", icon: NotebookPen },
  { href: "/schedule", label: "Planner", icon: CalendarDays },
  { href: "/important-dates", label: "Important dates", icon: Sparkles },
];
const goalNav = [
  { href: "/goals/life/reading", label: "Reading", icon: BookOpen },
  { href: "/goals/life/fitness", label: "Fitness", icon: Activity },
  { href: "/goals/academic/college", label: "College", icon: GraduationCap },
  { href: "/goals/academic/ml", label: "ML journey", icon: Brain },
  { href: "/goals/academic/cp", label: "CP journey", icon: Code2 },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [theme, setTheme] = useState("light");
  const [toast, setToast] = useState("");
  useEffect(() => {
    const saved = localStorage.getItem("lifehub-theme") || "light";
    setTheme(saved); document.documentElement.dataset.theme = saved;
  }, []);
  useEffect(() => { setMobileOpen(false); }, [pathname]);
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); setQuickOpen(true); }
      if (event.key === "Escape") { setQuickOpen(false); setMobileOpen(false); }
    };
    window.addEventListener("keydown", handler); return () => window.removeEventListener("keydown", handler);
  }, []);
  const toggleTheme = async () => {
    const next = theme === "light" ? "dark" : "light"; setTheme(next); document.documentElement.dataset.theme = next; localStorage.setItem("lifehub-theme", next);
    await fetch("/api/settings", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ theme: next }) });
  };
  const navLink = ({ href, label, icon: Icon }: typeof mainNav[number], compact = false) => (
    <Link key={href} href={href} className={`nav-link ${pathname === href || (href !== "/" && pathname.startsWith(`${href}/`)) ? "nav-active" : ""}`} onClick={() => setMobileOpen(false)}>
      <Icon size={17} strokeWidth={1.8} /><span>{label}</span>{compact && pathname === href && <span className="nav-dot" />}
    </Link>
  );
  return <div className="app-layout">
    {mobileOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
    <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
      <Link href="/" className="brand"><div className="brand-mark"><span>l</span></div><div><div className="brand-name">little by little</div><div className="brand-caption">YOUR PERSONAL SPACE</div></div></Link>
      <div className="sidebar-scroll"><div className="nav-group-label">YOUR SPACE</div>{mainNav.map((item) => navLink(item, true))}
        <div className="nav-group-label nav-group-spaced">GOALS & GROWTH</div>{goalNav.map((item) => navLink(item))}
      </div>
      <div className="sidebar-bottom"><div className="sidebar-note"><Sparkles size={15} /><span>Make today a little yours.</span></div><Link href="/settings" className={`nav-link ${pathname === "/settings" ? "nav-active" : ""}`}><Settings size={17} /><span>Settings</span></Link><div className="profile-row"><div className="avatar">M</div><div className="profile-copy"><strong>My space</strong><small>Just for you</small></div><button className="icon-btn tiny" onClick={toggleTheme} title="Toggle theme">{theme === "light" ? <Moon size={16} /> : <Sparkles size={16} />}</button></div></div>
    </aside>
    <main className="main-area"><header className="topbar"><button className="icon-btn mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={19} /></button><div className="breadcrumbs"><span>My space</span><span className="crumb-slash">/</span><strong>{pathname === "/" ? "Home" : (pathname.split("/").at(-1)?.replaceAll("-", " ") || "Home")}</strong></div><div className="top-actions"><button className="search-trigger" onClick={() => setQuickOpen(true)}><Search size={15} /><span>Quick add or find...</span><kbd><Command size={11} /> K</kbd></button><button className="icon-btn theme-top" onClick={toggleTheme} aria-label="Toggle theme">{theme === "light" ? <Moon size={17} /> : <Sparkles size={17} />}</button><button className="btn top-add" onClick={() => setQuickOpen(true)}><Plus size={16} /> Quick add</button></div></header>
      <div className="page-wrap">{children}</div>
    </main>
    {quickOpen && <QuickAdd onClose={() => setQuickOpen(false)} onSaved={(message) => { setToast(message); setTimeout(() => setToast(""), 2800); }} />}
    {toast && <div className="toast"><Check size={16} />{toast}</div>}
    <style jsx global>{`
      .app-layout{min-height:100vh;display:flex}.sidebar{width:242px;position:fixed;inset:0 auto 0 0;background:var(--card);border-right:1px solid var(--line);padding:25px 16px 14px;display:flex;flex-direction:column;z-index:20}.brand{display:flex;align-items:center;gap:11px;text-decoration:none;color:var(--ink);padding:0 10px 29px}.brand-mark{width:34px;height:34px;border-radius:12px;background:#dfe8dc;color:#627761;display:grid;place-items:center;font-family:'Fraunces',serif;font-size:26px;font-weight:600}.brand-mark span{transform:translateY(-2px)}.brand-name{font-family:'Fraunces',serif;font-size:17px;font-weight:600;letter-spacing:-.3px}.brand-caption{font-size:9px;letter-spacing:1.55px;color:var(--muted);margin-top:3px}.sidebar-scroll{flex:1;overflow:auto}.nav-group-label{font-size:9px;font-weight:700;letter-spacing:1.35px;color:#a6a99f;padding:0 12px 8px}.nav-group-spaced{margin-top:25px}.nav-link{height:39px;border-radius:10px;display:flex;align-items:center;gap:11px;padding:0 12px;text-decoration:none;color:#767b72;font-size:12px;font-weight:500;position:relative;margin:2px 0}.nav-link:hover{background:var(--paper);color:var(--ink)}.nav-active{background:#edf1e9;color:#566c55;font-weight:600}.nav-dot{width:5px;height:5px;border-radius:50%;background:#7f967a;margin-left:auto}.sidebar-bottom{border-top:1px solid var(--line);padding-top:13px}.sidebar-note{display:flex;align-items:center;gap:8px;color:#92988b;font-family:'Fraunces',serif;font-style:italic;font-size:12px;padding:8px 11px 15px}.profile-row{display:flex;align-items:center;gap:9px;margin-top:8px;padding:10px 7px 3px;border-top:1px solid var(--line)}.avatar{width:31px;height:31px;display:grid;place-items:center;border-radius:50%;background:#eaded3;color:#876b5c;font-family:'Fraunces',serif}.profile-copy{display:grid;gap:2px;flex:1}.profile-copy strong{font-size:11px}.profile-copy small{color:var(--muted);font-size:10px}.icon-btn{display:inline-grid;place-items:center;width:34px;height:34px;border:1px solid var(--line);border-radius:11px;background:var(--card);color:var(--muted)}.icon-btn:hover{color:var(--ink);border-color:var(--sage)}.icon-btn.tiny{width:28px;height:28px;border:0;background:transparent}.main-area{margin-left:242px;width:calc(100% - 242px);min-height:100vh}.topbar{height:67px;border-bottom:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;padding:0 43px;background:color-mix(in srgb,var(--paper) 86%,transparent);position:sticky;top:0;z-index:10;backdrop-filter:blur(16px)}.breadcrumbs{font-size:11px;color:var(--muted);display:flex;gap:10px;align-items:center;text-transform:capitalize}.breadcrumbs strong{font-weight:600;color:var(--ink)}.crumb-slash{color:#c4c6be}.top-actions{display:flex;align-items:center;gap:10px}.search-trigger{height:34px;width:220px;border:1px solid var(--line);border-radius:10px;background:var(--card);display:flex;align-items:center;gap:8px;color:#969b92;padding:0 9px;font-size:10px;text-align:left}.search-trigger span{flex:1}.search-trigger kbd{display:flex;align-items:center;gap:2px;font:10px 'DM Sans';border:1px solid var(--line);padding:2px 4px;border-radius:4px;color:#969b92}.top-add{height:35px;font-size:11px;padding:0 13px}.page-wrap{max-width:1450px;padding:34px 43px 60px;margin:auto}.mobile-menu{display:none}.mobile-scrim{display:none}.toast{position:fixed;bottom:24px;right:24px;padding:12px 16px;background:#445341;color:#fff;border-radius:12px;box-shadow:0 8px 30px #0002;display:flex;align-items:center;gap:8px;z-index:70;font-size:13px}
      @media(max-width:900px){.sidebar{transform:translateX(-100%);transition:transform .22s ease;width:265px;box-shadow:20px 0 60px #0001}.sidebar-open{transform:translateX(0)}.mobile-scrim{display:block;position:fixed;inset:0;border:0;background:#1118;z-index:19}.main-area{margin-left:0;width:100%}.mobile-menu{display:inline-grid}.topbar{padding:0 20px;gap:12px}.page-wrap{padding:28px 20px 45px}.breadcrumbs{margin-right:auto}.theme-top{display:none}}
      @media(max-width:600px){.search-trigger{width:36px;justify-content:center}.search-trigger span,.search-trigger kbd{display:none}.top-add{width:36px;padding:0;font-size:0}.topbar{height:60px;padding:0 14px}.page-wrap{padding:24px 14px 40px}.breadcrumbs{font-size:10px;gap:6px}}
    `}</style>
  </div>;
}

function QuickAdd({ onClose, onSaved }: { onClose: () => void; onSaved: (message: string) => void }) {
  const [kind, setKind] = useState("tasks"); const [title, setTitle] = useState(""); const [saving, setSaving] = useState(false);
  const choices = [{ key: "tasks", label: "Task", icon: ListTodo }, { key: "diary", label: "Diary note", icon: NotebookPen }, { key: "weight", label: "Weight", icon: Activity }, { key: "books", label: "Book", icon: BookOpen }, { key: "meals", label: "Meal", icon: Utensils }, { key: "goals", label: "Goal", icon: Target }];
  const save = async () => { if (!title.trim()) return; setSaving(true); const date = new Date().toISOString().slice(0, 10); const res = kind === "tasks" ? await fetch("/api/planner/tasks", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ title: title.trim(), date, status: "To do" }) }) : await fetch("/api/records", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ collection: kind, title: title.trim(), recordDate: date }) }); setSaving(false); if (res.ok) { onSaved("Added to your space"); onClose(); } };
  return <div className="quick-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}><div className="quick-modal animate-rise"><div className="quick-head"><div><div className="quick-kicker">A LITTLE SOMETHING</div><h2 className="serif">What would you like to add?</h2></div><button className="icon-btn" onClick={onClose}><X size={17} /></button></div><div className="quick-options">{choices.map(({ key, label, icon: Icon }) => <button key={key} className={`quick-choice ${kind === key ? "quick-choice-active" : ""}`} onClick={() => setKind(key)}><Icon size={16} />{label}</button>)}</div><input autoFocus className="input" value={title} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === "Enter" && void save()} placeholder={kind === "weight" ? "Today's weight (kg)…" : "Give it a name…"} /><div className="quick-foot"><span className="muted">A small step is still a step.</span><button className="btn" onClick={() => void save()} disabled={saving || !title.trim()}><Plus size={15} />{saving ? "Saving…" : "Add"}</button></div></div><style jsx>{`.quick-overlay{position:fixed;inset:0;background:#2228;display:grid;place-items:center;padding:20px;z-index:60}.quick-modal{width:min(490px,100%);border-radius:22px;background:var(--card);border:1px solid var(--line);padding:25px;box-shadow:0 25px 90px #0003}.quick-head{display:flex;align-items:flex-start;justify-content:space-between}.quick-kicker{font-size:9px;letter-spacing:1.7px;color:var(--sage-dark);font-weight:700}.quick-head h2{font-size:25px;font-weight:500;margin:6px 0 22px}.quick-options{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:16px}.quick-choice{border:1px solid var(--line);background:var(--paper);color:var(--muted);border-radius:10px;padding:10px 6px;display:flex;align-items:center;justify-content:center;gap:6px;font-size:11px}.quick-choice-active{color:#576c56;border-color:var(--sage);background:#eef2e9}.quick-foot{display:flex;align-items:center;justify-content:space-between;margin-top:18px;font-size:11px}`}</style></div>;
}
