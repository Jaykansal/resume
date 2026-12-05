import React, { useState } from 'react';
import { X, Plus, Trash2, RotateCcw, Download, Upload, Check } from 'lucide-react';

export default function EditResumeDrawer({ open, onClose, resume, onChange, onReset }) {
  const [tab, setTab] = useState('profile'); // 'profile' | 'skills' | 'experience' | 'projects' | 'education'

  if (!open) return null;

  const updateProfile = (field, value) => {
    onChange({
      ...resume,
      profile: {
        ...resume.profile,
        [field]: value,
        initials:
          field === 'name'
            ? value
                .split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((w) => w[0]?.toUpperCase())
                .join('') || 'CV'
            : resume.profile.initials,
      },
    });
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(resume, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${resume.profile.name.replace(/\s+/g, '-').toLowerCase()}-resume.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed.profile && parsed.skills) {
          onChange(parsed);
        }
      } catch {
        // ignore malformed json
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="no-print fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end">
      <div className="w-full max-w-xl bg-slate-950 border-l border-slate-800 h-full flex flex-col text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="font-heading text-lg font-bold text-white">Live Resume Studio Editor</h3>
            <p className="text-xs text-slate-400">Changes update live &amp; auto-save in your browser</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Section Tabs */}
        <div className="px-5 py-2.5 border-b border-slate-800 flex flex-wrap gap-1.5 bg-slate-900/50">
          {[
            ['profile', 'Profile'],
            ['skills', 'Skills'],
            ['experience', 'Experience'],
            ['projects', 'Projects'],
            ['education', 'Education'],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                tab === id
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Editor Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {tab === 'profile' && (
            <div className="space-y-3">
              {[
                ['name', 'Full Name'],
                ['headline', 'Headline / Title'],
                ['availability', 'Availability Status'],
                ['location', 'Location'],
                ['email', 'Email Address'],
                ['phone', 'Phone Number'],
                ['github', 'GitHub URL'],
                ['linkedin', 'LinkedIn URL'],
                ['website', 'Portfolio Website URL'],
              ].map(([field, label]) => (
                <div key={field}>
                  <label className="block text-xs text-slate-400 mb-1">{label}</label>
                  <input
                    type="text"
                    value={resume.profile[field] || ''}
                    onChange={(e) => updateProfile(field, e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:border-cyan-400 outline-none"
                  />
                </div>
              ))}
              <div>
                <label className="block text-xs text-slate-400 mb-1">Executive Summary</label>
                <textarea
                  rows={4}
                  value={resume.profile.summary || ''}
                  onChange={(e) => updateProfile('summary', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:border-cyan-400 outline-none resize-none"
                />
              </div>
            </div>
          )}

          {tab === 'skills' && (
            <div className="space-y-2.5">
              {resume.skills.map((sk, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                  <input
                    type="text"
                    value={sk.name}
                    onChange={(e) => {
                      const next = [...resume.skills];
                      next[idx] = { ...sk, name: e.target.value };
                      onChange({ ...resume, skills: next });
                    }}
                    className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white"
                  />
                  <input
                    type="text"
                    value={sk.category}
                    onChange={(e) => {
                      const next = [...resume.skills];
                      next[idx] = { ...sk, category: e.target.value };
                      onChange({ ...resume, skills: next });
                    }}
                    className="w-24 px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300"
                  />
                  <input
                    type="number"
                    min="40"
                    max="100"
                    value={sk.level}
                    onChange={(e) => {
                      const next = [...resume.skills];
                      next[idx] = { ...sk, level: Number(e.target.value) };
                      onChange({ ...resume, skills: next });
                    }}
                    className="w-16 px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-cyan-300"
                  />
                  <button
                    onClick={() =>
                      onChange({ ...resume, skills: resume.skills.filter((_, i) => i !== idx) })
                    }
                    className="p-1.5 text-rose-400 hover:bg-rose-500/15 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              <button
                onClick={() =>
                  onChange({
                    ...resume,
                    skills: [
                      ...resume.skills,
                      { name: 'New Skill', category: 'Frontend', level: 85, roles: ['fullstack'] },
                    ],
                  })
                }
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-cyan-500/20 text-cyan-200 border border-cyan-400/40 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Skill
              </button>
            </div>
          )}

          {tab === 'experience' && (
            <div className="space-y-4">
              {resume.experience.map((exp, idx) => (
                <div key={exp.id} className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono-code text-cyan-300">Role #{idx + 1}</span>
                    <button
                      onClick={() =>
                        onChange({
                          ...resume,
                          experience: resume.experience.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-rose-400 hover:text-rose-300 text-xs cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                  <input
                    type="text"
                    value={exp.role}
                    onChange={(e) => {
                      const next = [...resume.experience];
                      next[idx] = { ...exp, role: e.target.value };
                      onChange({ ...resume, experience: next });
                    }}
                    placeholder="Role Title"
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={exp.company}
                      onChange={(e) => {
                        const next = [...resume.experience];
                        next[idx] = { ...exp, company: e.target.value };
                        onChange({ ...resume, experience: next });
                      }}
                      placeholder="Company"
                      className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={exp.period}
                      onChange={(e) => {
                        const next = [...resume.experience];
                        next[idx] = { ...exp, period: e.target.value };
                        onChange({ ...resume, experience: next });
                      }}
                      placeholder="Period"
                      className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white"
                    />
                  </div>
                  <textarea
                    rows={3}
                    value={(exp.bullets || []).join('\n')}
                    onChange={(e) => {
                      const next = [...resume.experience];
                      next[idx] = { ...exp, bullets: e.target.value.split('\n').filter(Boolean) };
                      onChange({ ...resume, experience: next });
                    }}
                    placeholder="One bullet per line"
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 resize-none"
                  />
                </div>
              ))}
              <button
                onClick={() =>
                  onChange({
                    ...resume,
                    experience: [
                      ...resume.experience,
                      {
                        id: `exp-${Date.now()}`,
                        role: 'Software Engineer',
                        company: 'Tech Company',
                        period: '2025 – Present',
                        location: 'Remote',
                        impact: 'Delivered high-impact features across the stack.',
                        roles: ['fullstack'],
                        tags: ['React 19', 'Node.js & Express'],
                        bullets: ['Built scalable web interfaces and REST APIs.'],
                      },
                    ],
                  })
                }
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-cyan-500/20 text-cyan-200 border border-cyan-400/40 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Experience
              </button>
            </div>
          )}

          {tab === 'projects' && (
            <div className="space-y-4">
              {resume.projects.map((p, idx) => (
                <div key={p.id} className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono-code text-fuchsia-300">Project #{idx + 1}</span>
                    <button
                      onClick={() =>
                        onChange({
                          ...resume,
                          projects: resume.projects.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-rose-400 text-xs cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                  <input
                    type="text"
                    value={p.title}
                    onChange={(e) => {
                      const next = [...resume.projects];
                      next[idx] = { ...p, title: e.target.value };
                      onChange({ ...resume, projects: next });
                    }}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white"
                  />
                  <input
                    type="text"
                    value={p.tagline}
                    onChange={(e) => {
                      const next = [...resume.projects];
                      next[idx] = { ...p, tagline: e.target.value };
                      onChange({ ...resume, projects: next });
                    }}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300"
                  />
                  <textarea
                    rows={2}
                    value={p.summary}
                    onChange={(e) => {
                      const next = [...resume.projects];
                      next[idx] = { ...p, summary: e.target.value };
                      onChange({ ...resume, projects: next });
                    }}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 resize-none"
                  />
                </div>
              ))}
            </div>
          )}

          {tab === 'education' && (
            <div className="space-y-4">
              {resume.education.map((ed, idx) => (
                <div key={ed.id} className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
                  <input
                    type="text"
                    value={ed.degree}
                    onChange={(e) => {
                      const next = [...resume.education];
                      next[idx] = { ...ed, degree: e.target.value };
                      onChange({ ...resume, education: next });
                    }}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white"
                  />
                  <input
                    type="text"
                    value={ed.institution}
                    onChange={(e) => {
                      const next = [...resume.education];
                      next[idx] = { ...ed, institution: e.target.value };
                      onChange({ ...resume, education: next });
                    }}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={ed.period}
                      onChange={(e) => {
                        const next = [...resume.education];
                        next[idx] = { ...ed, period: e.target.value };
                        onChange({ ...resume, education: next });
                      }}
                      className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white"
                    />
                    <input
                      type="text"
                      value={ed.score}
                      onChange={(e) => {
                        const next = [...resume.education];
                        next[idx] = { ...ed, score: e.target.value };
                        onChange({ ...resume, education: next });
                      }}
                      className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-cyan-300"
                    />
                  </div>
                </div>
              ))}
              <div>
                <label className="block text-xs text-slate-400 mb-1">Certifications (one per line)</label>
                <textarea
                  rows={4}
                  value={(resume.certifications || []).join('\n')}
                  onChange={(e) =>
                    onChange({
                      ...resume,
                      certifications: e.target.value.split('\n').filter(Boolean),
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white resize-none"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 border-t border-slate-800 bg-slate-900/70 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportJSON}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs bg-slate-800 text-slate-200 hover:text-cyan-300 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> JSON
            </button>
            <label className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs bg-slate-800 text-slate-200 hover:text-cyan-300 cursor-pointer">
              <Upload className="w-3.5 h-3.5" /> Import
              <input type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
            </label>
            <button
              onClick={onReset}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs bg-slate-800 text-rose-300 hover:bg-rose-500/15 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-cyan-400 text-slate-950 hover:brightness-110 cursor-pointer"
          >
            <Check className="w-4 h-4" /> Done
          </button>
        </div>
      </div>
    </div>
  );
}
