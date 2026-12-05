import React, { useState, useRef, useEffect } from 'react';
import { Terminal, X, Sparkles } from 'lucide-react';

export default function InteractiveTerminal({
  open,
  onClose,
  resume,
  onSelectTheme,
  onSelectRoleFit,
  onPrintPDF,
}) {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([
    { type: 'sys', text: 'AetherResume CLI v2.0 — Type "help" to explore interactively.' },
  ]);
  const [cmdHistory, setCmdHistory] = useState([]);
  const [histIdx, setHistIdx] = useState(-1);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  if (!open) return null;

  const pushLines = (lines) => {
    setHistory((prev) => [...prev, ...lines]);
  };

  const handleCommand = (raw) => {
    const cmd = raw.trim();
    if (!cmd) return;
    setCmdHistory((prev) => [cmd, ...prev]);
    setHistIdx(-1);

    const lower = cmd.toLowerCase();
    const lines = [{ type: 'cmd', text: `$ ${cmd}` }];

    if (lower === 'help') {
      lines.push(
        { type: 'out', text: 'Available commands:' },
        { type: 'out', text: '  whoami        — Candidate summary & availability' },
        { type: 'out', text: '  skills        — List technical stack & proficiency' },
        { type: 'out', text: '  projects      — Show featured engineering projects' },
        { type: 'out', text: '  experience    — Display work & studio timeline' },
        { type: 'out', text: '  contact       — Print email, phone, GitHub & LinkedIn' },
        { type: 'out', text: '  theme <name>  — Switch theme: obsidian | swiss | cyber' },
        { type: 'out', text: '  fit <role>    — Filter role fit: all | fullstack | frontend | backend | ai' },
        { type: 'out', text: '  pdf           — Open ATS-ready Print / Save PDF dialog' },
        { type: 'out', text: '  clear         — Clear terminal output' }
      );
    } else if (lower === 'whoami') {
      lines.push(
        { type: 'accent', text: `${resume.profile.name} — ${resume.profile.headline}` },
        { type: 'out', text: `Status: ${resume.profile.availability} (${resume.profile.location})` },
        { type: 'out', text: resume.profile.summary }
      );
    } else if (lower === 'skills') {
      resume.skills.forEach((s) => {
        const bars = '█'.repeat(Math.round(s.level / 10)) + '░'.repeat(10 - Math.round(s.level / 10));
        lines.push({ type: 'out', text: `  ${s.name.padEnd(24, ' ')} [${bars}] ${s.level}% (${s.category})` });
      });
    } else if (lower === 'projects') {
      resume.projects.forEach((p, i) => {
        lines.push(
          { type: 'accent', text: `${i + 1}. ${p.title} (${p.period})` },
          { type: 'out', text: `   ${p.summary}` }
        );
      });
    } else if (lower === 'experience') {
      resume.experience.forEach((e) => {
        lines.push(
          { type: 'accent', text: `• ${e.role} @ ${e.company} (${e.period})` },
          { type: 'out', text: `  ${e.impact}` }
        );
      });
    } else if (lower === 'contact') {
      lines.push(
        { type: 'out', text: `Email:    ${resume.profile.email}` },
        { type: 'out', text: `Phone:    ${resume.profile.phone}` },
        { type: 'out', text: `GitHub:   ${resume.profile.github}` },
        { type: 'out', text: `LinkedIn: ${resume.profile.linkedin}` }
      );
    } else if (lower.startsWith('theme ')) {
      const t = lower.replace('theme ', '').trim();
      if (['obsidian', 'swiss', 'cyber'].includes(t)) {
        onSelectTheme(t);
        lines.push({ type: 'accent', text: `Switched visual theme to "${t}".` });
      } else {
        lines.push({ type: 'err', text: 'Unknown theme. Try: obsidian, swiss, or cyber.' });
      }
    } else if (lower.startsWith('fit ')) {
      const r = lower.replace('fit ', '').trim();
      if (['all', 'fullstack', 'frontend', 'backend', 'ai'].includes(r)) {
        onSelectRoleFit(r);
        lines.push({ type: 'accent', text: `Role-Fit Analyzer set to "${r}".` });
      } else {
        lines.push({ type: 'err', text: 'Try: all, fullstack, frontend, backend, or ai.' });
      }
    } else if (lower === 'pdf') {
      lines.push({ type: 'accent', text: 'Launching ATS-ready PDF Print Exporter...' });
      setTimeout(() => onPrintPDF(), 200);
    } else if (lower === 'clear') {
      setHistory([]);
      return;
    } else {
      lines.push({ type: 'err', text: `Command not found: "${cmd}". Type "help".` });
    }

    pushLines(lines);
  };

  return (
    <div className="no-print fixed bottom-5 right-5 z-50 w-[92vw] max-w-xl rounded-2xl overflow-hidden border border-cyan-400/40 bg-slate-950/95 shadow-2xl shadow-cyan-500/20 glass-panel">
      <div className="px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-cyan-400" />
          <span className="font-mono-code text-xs font-semibold text-cyan-200">
            recruiter-cli — {resume.profile.name.toLowerCase().replace(/\s+/g, '-')}
          </span>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 h-72 overflow-y-auto font-mono-code text-xs space-y-1.5">
        {history.map((item, idx) => (
          <div
            key={idx}
            className={
              item.type === 'cmd'
                ? 'text-emerald-400 font-semibold'
                : item.type === 'accent'
                ? 'text-cyan-300 font-semibold'
                : item.type === 'err'
                ? 'text-rose-400'
                : item.type === 'sys'
                ? 'text-amber-300'
                : 'text-slate-300 whitespace-pre-wrap'
            }
          >
            {item.text}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleCommand(input);
          setInput('');
        }}
        className="px-4 py-2.5 bg-slate-900/70 border-t border-slate-800 flex items-center gap-2"
      >
        <Sparkles className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp' && cmdHistory.length > 0) {
              e.preventDefault();
              const next = Math.min(cmdHistory.length - 1, histIdx + 1);
              setHistIdx(next);
              setInput(cmdHistory[next]);
            } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              if (histIdx <= 0) {
                setHistIdx(-1);
                setInput('');
              } else {
                const next = histIdx - 1;
                setHistIdx(next);
                setInput(cmdHistory[next]);
              }
            }
          }}
          placeholder='Type a command (try "skills", "projects", "pdf")...'
          className="flex-1 bg-transparent text-xs font-mono-code text-white placeholder:text-slate-500 outline-none"
        />
      </form>
    </div>
  );
}
