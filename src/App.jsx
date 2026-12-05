import React, { useState, useEffect, useMemo } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Github,
  Globe,
  Copy,
  Check,
  Printer,
  Edit3,
  Terminal,
  Sparkles,
  Award,
  Briefcase,
  Code2,
  GraduationCap,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Layers,
  Target,
} from 'lucide-react';
import { DEFAULT_RESUME } from './data/defaultResume.js';
import InteractiveTerminal from './components/InteractiveTerminal.jsx';
import ProjectDrawerModal from './components/ProjectDrawerModal.jsx';
import EditResumeDrawer from './components/EditResumeDrawer.jsx';

const THEMES = {
  obsidian: {
    name: 'Obsidian Pro',
    pageBg: 'bg-[#060913] text-slate-100',
    card: 'bg-slate-900/75 border-slate-800/90 text-slate-100',
    subCard: 'bg-slate-950/70 border-slate-800/80',
    accentText: 'text-cyan-400',
    accentBadge: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30',
    mutedText: 'text-slate-400',
    headingText: 'text-white',
    pill: 'bg-slate-800/90 text-slate-200 border-slate-700/80',
  },
  swiss: {
    name: 'Swiss Editorial',
    pageBg: 'bg-slate-100 text-slate-900',
    card: 'bg-white border-slate-200 text-slate-900 shadow-sm',
    subCard: 'bg-slate-50 border-slate-200',
    accentText: 'text-blue-600',
    accentBadge: 'bg-blue-50 text-blue-700 border-blue-200',
    mutedText: 'text-slate-500',
    headingText: 'text-slate-950',
    pill: 'bg-slate-100 text-slate-800 border-slate-200',
  },
  cyber: {
    name: 'Cyber Glass',
    pageBg: 'bg-[#090418] text-slate-100',
    card: 'bg-[#120b29]/80 border-fuchsia-500/25 text-slate-100 glass-panel',
    subCard: 'bg-[#0b061d]/80 border-purple-500/20',
    accentText: 'text-fuchsia-400',
    accentBadge: 'bg-fuchsia-500/15 text-fuchsia-200 border-fuchsia-400/35',
    mutedText: 'text-slate-300',
    headingText: 'text-white',
    pill: 'bg-purple-950/70 text-purple-100 border-purple-500/30',
  },
};

const ROLE_FILTERS = [
  { id: 'all', label: 'All Capabilities' },
  { id: 'fullstack', label: 'Full-Stack MERN' },
  { id: 'frontend', label: 'Frontend / UI' },
  { id: 'backend', label: 'Backend / Real-Time' },
  { id: 'ai', label: 'AI & Computer Vision' },
];

export default function App() {
  const [resume, setResume] = useState(() => {
    try {
      const saved = localStorage.getItem('aether_interactive_resume_v1');
      if (!saved) return DEFAULT_RESUME;

      const loadedResume = JSON.parse(saved);
      if (loadedResume.profile) {
        const profile = { ...loadedResume.profile };
        delete profile.linkedin;
        if (profile.website === 'https://your-portfolio.dev') profile.website = '';
        const projects = Array.isArray(loadedResume.projects)
          ? loadedResume.projects.map((project) => ({
              ...project,
              github: project.github?.includes('github.com/your-username/') ? '#' : project.github,
              live: project.live?.startsWith('http://localhost:') ? '#' : project.live,
            }))
          : loadedResume.projects;
        return { ...loadedResume, profile, projects };
      }
      return loadedResume;
    } catch {
      return DEFAULT_RESUME;
    }
  });

  const [themeKey, setThemeKey] = useState('obsidian');
  const [roleFit, setRoleFit] = useState('all');
  const [activeSkill, setActiveSkill] = useState(null);
  const [skillCategory, setSkillCategory] = useState('All');
  const [expandedExp, setExpandedExp] = useState(() => ({ 'exp-1': true, 'exp-2': true }));
  const [selectedProject, setSelectedProject] = useState(null);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [copiedField, setCopiedField] = useState(null);
  const [roleIdx, setRoleIdx] = useState(0);

  useEffect(() => {
    try {
      localStorage.setItem('aether_interactive_resume_v1', JSON.stringify(resume));
    } catch {
      // ignore storage errors
    }
  }, [resume]);

  // Animated typewriter cycling across roles
  useEffect(() => {
    const roles = resume.profile.roles || [resume.profile.headline];
    const timer = setInterval(() => {
      setRoleIdx((i) => (i + 1) % roles.length);
    }, 2600);
    return () => clearInterval(timer);
  }, [resume.profile.roles, resume.profile.headline]);

  // Keyboard shortcut Cmd/Ctrl + K for CLI Terminal
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setTerminalOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const revealItems = document.querySelectorAll('.reveal-on-scroll');
    if (!('IntersectionObserver' in window)) {
      revealItems.forEach((item) => item.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -5% 0px' }
    );

    revealItems.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  const t = THEMES[themeKey] || THEMES.obsidian;

  const copyText = (field, text) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1600);
  };

  const skillCategories = useMemo(() => {
    const cats = new Set(resume.skills.map((s) => s.category));
    return ['All', ...Array.from(cats)];
  }, [resume.skills]);

  const filteredSkills = useMemo(() => {
    return resume.skills.filter((s) => {
      if (skillCategory !== 'All' && s.category !== skillCategory) return false;
      return true;
    });
  }, [resume.skills, skillCategory]);

  const matchScore = useMemo(() => {
    if (roleFit === 'all') return 100;
    const matching = resume.skills.filter((s) => s.roles?.includes(roleFit)).length;
    return Math.min(99, Math.max(78, Math.round((matching / Math.max(1, resume.skills.length)) * 100) + 32));
  }, [resume.skills, roleFit]);

  const isHighlightedItem = (item) => {
    if (activeSkill) {
      return (item.tags || []).some((tg) => tg.toLowerCase().includes(activeSkill.toLowerCase()));
    }
    if (roleFit !== 'all') {
      return (item.roles || []).includes(roleFit);
    }
    return false;
  };

  return (
    <div className={`portfolio-shell theme-${themeKey} min-h-screen transition-colors duration-300 ${t.pageBg}`}>
      <div className="particle-field" aria-hidden="true">
        {Array.from({ length: 9 }, (_, index) => (
          <span
            key={index}
            className="ambient-particle"
            style={{
              left: `${(index * 37 + 9) % 100}%`,
              top: `${(index * 29 + 12) % 100}%`,
              animationDelay: `${index * -1.6}s`,
              animationDuration: `${13 + (index % 5) * 2}s`,
            }}
          />
        ))}
      </div>
      {/* Sticky Top Control Bar (hidden when printing PDF) */}
      <header className="portfolio-header no-print sticky top-0 z-40 border-b border-slate-800/40 backdrop-blur-xl bg-slate-950/75 text-slate-100">
        <div className="max-w-6xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-heading font-bold text-sm tracking-tight">Interactive Resume Studio</span>
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono-code bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">
              <Target className="w-3 h-3" /> {matchScore}% Role Fit
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Theme Switcher */}
            <div className="flex items-center bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs">
              {Object.entries(THEMES).map(([k, v]) => (
                <button
                  key={k}
                  onClick={() => setThemeKey(k)}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                    themeKey === k ? 'bg-cyan-500/25 text-cyan-200' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {v.name}
                </button>
              ))}
            </div>

            <button
              onClick={() => setTerminalOpen((o) => !o)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-900 border border-slate-700 text-slate-200 hover:border-cyan-400/50 cursor-pointer"
              title="Open Interactive Recruiter CLI (Cmd/Ctrl + K)"
            >
              <Terminal className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">CLI</span>
            </button>

            <button
              onClick={() => setEditorOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-900 border border-slate-700 text-slate-200 hover:border-fuchsia-400/50 cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5 text-fuchsia-400" />
              <span>Edit Info</span>
            </button>

            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-cyan-400 to-sky-500 text-slate-950 hover:brightness-110 shadow cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Resume Sheet */}
      <main className="portfolio-main relative z-10 max-w-6xl mx-auto px-4 py-7 sm:py-10 space-y-7">
        {/* Role-Fit Filter Bar */}
        <div className="focus-bar reveal-on-scroll no-print flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`text-xs font-medium mr-1 ${t.mutedText}`}>Recruiter Focus:</span>
            {ROLE_FILTERS.map((rf) => (
              <button
                key={rf.id}
                onClick={() => {
                  setRoleFit(rf.id);
                  setActiveSkill(null);
                }}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                  roleFit === rf.id
                    ? `${t.accentBadge}`
                    : `${t.pill} opacity-75 hover:opacity-100`
                }`}
              >
                {rf.label}
              </button>
            ))}
          </div>
          {activeSkill && (
            <button
              onClick={() => setActiveSkill(null)}
              className="text-xs text-rose-400 hover:underline cursor-pointer"
            >
              Clear skill filter: {activeSkill} ✕
            </button>
          )}
        </div>

        {/* HERO IDENTITY SECTION */}
        <section className={`hero-card portfolio-card reveal-on-scroll rounded-3xl border p-6 sm:p-9 print-reset print-break-inside-avoid ${t.card}`}>
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="flex items-start gap-4 sm:gap-5">
              <div className="hero-avatar-shell shrink-0" aria-hidden="true">
                <span className="hero-avatar-orbit hero-avatar-orbit-one" />
                <span className="hero-avatar-orbit hero-avatar-orbit-two" />
                <div className="hero-avatar rounded-2xl flex items-center justify-center text-white font-heading font-extrabold text-2xl sm:text-3xl">
                  {resume.profile.initials}
                </div>
              </div>
              <div className="hero-copy min-w-0">
                <p className="hero-eyebrow">
                  <span className="signal-dot" />
                  DIGITAL PRODUCT ENGINEER
                  <span className="hero-edition">PORTFOLIO / 2026</span>
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className={`hero-title font-heading text-2xl sm:text-4xl font-extrabold tracking-tight print-text-dark ${t.headingText}`}>
                    {resume.profile.name}
                  </h1>
                  <span className={`availability-badge no-print inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${t.accentBadge}`}>
                    <span className="signal-dot" />
                    {resume.profile.availability}
                  </span>
                </div>

                <p className={`role-line font-heading font-semibold text-base sm:text-lg mt-1 ${t.accentText}`}>
                  {(resume.profile.roles && resume.profile.roles[roleIdx]) || resume.profile.headline}
                </p>

                <p className={`text-xs sm:text-sm mt-2.5 max-w-3xl leading-relaxed print-text-muted ${t.mutedText}`}>
                  {resume.profile.summary}
                </p>
              </div>
            </div>

            {/* Contact Actions */}
            <div className="contact-panel flex flex-col gap-2 text-xs shrink-0 min-w-[230px]">
              <button
                onClick={() => copyText('email', resume.profile.email)}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-left transition-all cursor-pointer print-reset ${t.subCard}`}
                title="Click to copy email"
              >
                <span className="flex items-center gap-2 truncate">
                  <Mail className={`w-3.5 h-3.5 shrink-0 ${t.accentText}`} />
                  <span className="truncate">{resume.profile.email}</span>
                </span>
                {copiedField === 'email' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400 no-print" />
                ) : (
                  <Copy className="w-3 h-3 opacity-50 no-print" />
                )}
              </button>

              <button
                onClick={() => copyText('phone', resume.profile.phone)}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-left transition-all cursor-pointer print-reset ${t.subCard}`}
                title="Click to copy phone"
              >
                <span className="flex items-center gap-2">
                  <Phone className={`w-3.5 h-3.5 shrink-0 ${t.accentText}`} />
                  <span>{resume.profile.phone}</span>
                </span>
                {copiedField === 'phone' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400 no-print" />
                ) : (
                  <Copy className="w-3 h-3 opacity-50 no-print" />
                )}
              </button>

              <div className={`flex items-center gap-2 px-3 py-1.5 text-xs ${t.mutedText}`}>
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span>{resume.profile.location}</span>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <a
                  href={resume.profile.github}
                  target="_blank"
                  rel="noreferrer"
                  className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-xl border text-xs font-medium hover:opacity-80 print-reset ${t.pill}`}
                >
                  <Github className="w-3.5 h-3.5" /> GitHub
                </a>
                {resume.profile.website && resume.profile.website !== '#' && (
                  <a
                    href={resume.profile.website}
                    target="_blank"
                    rel="noreferrer"
                    className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-xl border text-xs font-medium hover:opacity-80 print-reset ${t.pill}`}
                  >
                    <Globe className="w-3.5 h-3.5" /> Web
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* 4 Impact Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-7 pt-6 border-t border-slate-500/20">
            {resume.metrics.map((m) => (
              <div key={m.label} className={`metric-card rounded-2xl p-4 border print-reset ${t.subCard}`}>
                <div className={`font-heading text-xl sm:text-2xl font-extrabold ${t.accentText}`}>
                  {m.value}
                </div>
                <div className={`text-xs font-semibold mt-0.5 print-text-dark ${t.headingText}`}>{m.label}</div>
                <div className={`text-[11px] mt-0.5 print-text-muted ${t.mutedText}`}>{m.detail}</div>
              </div>
            ))}
          </div>
        </section>

        <div className="tech-marquee no-print" aria-hidden="true">
          <div className="tech-marquee-track">
            {[...Array(2)].flatMap((_, repeat) =>
              ['REACT', 'NODE.JS', 'REAL-TIME SYSTEMS', 'COMPUTER VISION', 'SOCKET.IO', 'CREATIVE CODE'].map(
                (technology, index) => (
                  <span className="tech-marquee-item" key={`${repeat}-${index}`}>
                    <span className="marquee-spark">✳</span> {technology}
                  </span>
                )
              )
            )}
          </div>
        </div>

        {/* INTERACTIVE SKILLS MATRIX */}
        <section className={`portfolio-card portfolio-section reveal-on-scroll rounded-3xl border p-6 sm:p-7 print-reset print-break-inside-avoid ${t.card}`}>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <Code2 className={`w-5 h-5 ${t.accentText}`} />
              <h2 className={`font-heading text-lg font-bold print-text-dark ${t.headingText}`}>
                Technical Skills Matrix
              </h2>
              <span className={`no-print text-xs ${t.mutedText}`}>(Click any skill to highlight matching work)</span>
            </div>

            <div className="no-print flex flex-wrap gap-1.5">
              {skillCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSkillCategory(cat)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium border cursor-pointer ${
                    skillCategory === cat ? t.accentBadge : t.pill
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {filteredSkills.map((sk) => {
              const isSelected = activeSkill === sk.name;
              const matchesRole = roleFit !== 'all' && sk.roles?.includes(roleFit);
              return (
                <button
                  key={sk.name}
                  onClick={() => setActiveSkill((prev) => (prev === sk.name ? null : sk.name))}
                  className={`skill-card text-left p-3 rounded-2xl border transition-all cursor-pointer print-reset ${
                    isSelected
                      ? `${t.accentBadge} ring-2 ring-cyan-400/60`
                      : matchesRole
                      ? `${t.subCard} border-cyan-400/50`
                      : t.subCard
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className={`font-semibold print-text-dark ${t.headingText}`}>{sk.name}</span>
                    <span className={`font-mono-code text-[11px] ${t.accentText}`}>{sk.level}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-700/35 overflow-hidden">
                    <div
                      className="skill-fill h-full rounded-full bg-gradient-to-r from-cyan-400 to-fuchsia-500 transition-all duration-500"
                      style={{ width: `${sk.level}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* EXPERIENCE & PROJECTS 2-COLUMN / STACK */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Experience Timeline */}
          <section className={`portfolio-card portfolio-section reveal-on-scroll lg:col-span-6 rounded-3xl border p-6 sm:p-7 print-reset ${t.card}`}>
            <div className="flex items-center gap-2 mb-4">
              <Briefcase className={`w-5 h-5 ${t.accentText}`} />
              <h2 className={`font-heading text-lg font-bold print-text-dark ${t.headingText}`}>
                Experience &amp; Engineering Impact
              </h2>
            </div>

            <div className="space-y-4">
              {resume.experience.map((exp) => {
                const isOpen = expandedExp[exp.id] !== false;
                const highlighted = isHighlightedItem(exp);
                return (
                  <div
                    key={exp.id}
                    className={`experience-card rounded-2xl border p-4 transition-all print-reset print-break-inside-avoid ${
                      highlighted ? `${t.subCard} ring-2 ring-cyan-400/60` : t.subCard
                    }`}
                  >
                    <div
                      onClick={() =>
                        setExpandedExp((prev) => ({ ...prev, [exp.id]: !isOpen }))
                      }
                      className="flex items-start justify-between gap-2 cursor-pointer"
                    >
                      <div>
                        <h3 className={`font-heading font-bold text-sm sm:text-base print-text-dark ${t.headingText}`}>
                          {exp.role}
                        </h3>
                        <p className={`text-xs font-medium ${t.accentText}`}>
                          {exp.company} • {exp.period}
                        </p>
                      </div>
                      <span className={`no-print p-1 ${t.mutedText}`}>
                        {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </span>
                    </div>

                    <p className={`text-xs mt-1.5 italic print-text-muted ${t.mutedText}`}>{exp.impact}</p>

                    {isOpen && (
                      <ul className="mt-3 space-y-1.5">
                        {exp.bullets.map((b, i) => (
                          <li
                            key={i}
                            className={`text-xs leading-relaxed flex items-start gap-2 print-text-dark ${
                              themeKey === 'swiss' ? 'text-slate-700' : 'text-slate-300'
                            }`}
                          >
                            <span className={`mt-0.5 ${t.accentText}`}>▸</span>
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {(exp.tags || []).map((tag) => (
                        <span
                          key={tag}
                          className={`px-2 py-0.5 rounded-md text-[10px] border print-reset ${t.pill}`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Featured Interactive Projects */}
          <section className={`portfolio-card portfolio-section reveal-on-scroll lg:col-span-6 rounded-3xl border p-6 sm:p-7 print-reset ${t.card}`}>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <Layers className={`w-5 h-5 ${t.accentText}`} />
                <h2 className={`font-heading text-lg font-bold print-text-dark ${t.headingText}`}>
                  Featured Projects
                </h2>
              </div>
              <span className={`no-print text-xs ${t.mutedText}`}>Click card for architecture</span>
            </div>

            <div className="space-y-4">
              {resume.projects.map((proj) => {
                const highlighted = isHighlightedItem(proj);
                return (
                  <div
                    key={proj.id}
                    onClick={() => setSelectedProject(proj)}
                    className={`project-card group rounded-2xl border p-4 transition-all cursor-pointer print-reset print-break-inside-avoid ${
                      highlighted
                        ? `${t.subCard} ring-2 ring-cyan-400/60`
                        : `${t.subCard} hover:border-cyan-400/50`
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className={`font-heading font-bold text-sm sm:text-base flex items-center gap-1.5 print-text-dark ${t.headingText}`}>
                          {proj.title}
                          <ExternalLink className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity no-print text-cyan-400" />
                        </h3>
                        <p className={`text-[11px] font-medium ${t.accentText}`}>{proj.tagline}</p>
                      </div>
                      <span className={`text-[11px] font-mono-code ${t.mutedText}`}>{proj.period}</span>
                    </div>

                    <p
                      className={`text-xs mt-2 leading-relaxed print-text-muted ${
                        themeKey === 'swiss' ? 'text-slate-700' : 'text-slate-300'
                      }`}
                    >
                      {proj.summary}
                    </p>

                    <div className="flex flex-wrap gap-1.5 mt-2.5">
                      {(proj.metrics || []).map((m) => (
                        <span
                          key={m}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border print-reset ${t.accentBadge}`}
                        >
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* EDUCATION & CERTIFICATIONS */}
        <section className={`portfolio-card portfolio-section reveal-on-scroll rounded-3xl border p-6 sm:p-7 print-reset print-break-inside-avoid ${t.card}`}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <GraduationCap className={`w-5 h-5 ${t.accentText}`} />
                <h2 className={`font-heading text-lg font-bold print-text-dark ${t.headingText}`}>Education</h2>
              </div>
              <div className="space-y-3">
                {resume.education.map((ed) => (
                  <div key={ed.id} className={`rounded-2xl p-4 border print-reset ${t.subCard}`}>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className={`font-heading font-bold text-sm print-text-dark ${t.headingText}`}>
                        {ed.degree}
                      </h3>
                      <span className={`text-xs font-mono-code ${t.accentText}`}>{ed.period}</span>
                    </div>
                    <p className={`text-xs mt-0.5 print-text-muted ${t.mutedText}`}>{ed.institution}</p>
                    <p className={`text-xs font-semibold mt-1.5 ${t.accentText}`}>{ed.score}</p>
                    {ed.coursework && (
                      <p className={`text-[11px] mt-1 print-text-muted ${t.mutedText}`}>
                        Coursework: {ed.coursework}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-3">
                <Award className={`w-5 h-5 ${t.accentText}`} />
                <h2 className={`font-heading text-lg font-bold print-text-dark ${t.headingText}`}>
                  Achievements &amp; Certifications
                </h2>
              </div>
              <div className={`rounded-2xl p-4 border space-y-2.5 print-reset ${t.subCard}`}>
                {resume.certifications.map((c, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs">
                    <Sparkles className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${t.accentText}`} />
                    <span className={themeKey === 'swiss' ? 'text-slate-700' : 'text-slate-200'}>{c}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Modals & Interactive Terminal */}
      <ProjectDrawerModal project={selectedProject} onClose={() => setSelectedProject(null)} />
      <InteractiveTerminal
        open={terminalOpen}
        onClose={() => setTerminalOpen(false)}
        resume={resume}
        onSelectTheme={setThemeKey}
        onSelectRoleFit={setRoleFit}
        onPrintPDF={() => window.print()}
      />
      <EditResumeDrawer
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        resume={resume}
        onChange={setResume}
        onReset={() => setResume(DEFAULT_RESUME)}
      />
    </div>
  );
}
