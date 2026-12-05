import React from 'react';
import { X, Cpu, ExternalLink, Github, CheckCircle2, Layers } from 'lucide-react';

export default function ProjectDrawerModal({ project, onClose }) {
  if (!project) return null;

  return (
    <div className="no-print fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl rounded-3xl bg-slate-900 border border-cyan-500/35 shadow-2xl overflow-hidden text-slate-100">
        <div className="px-6 py-4 bg-slate-950/80 border-b border-slate-800 flex items-start justify-between gap-4">
          <div>
            <span className="text-[11px] font-mono-code uppercase tracking-wider text-cyan-400">
              Engineering Case Study • {project.period}
            </span>
            <h3 className="font-heading text-xl font-bold text-white mt-0.5">{project.title}</h3>
            <p className="text-xs text-slate-400 mt-0.5">{project.tagline}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          <p className="text-sm text-slate-300 leading-relaxed">{project.summary}</p>

          {project.metrics?.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {project.metrics.map((m) => (
                <span
                  key={m}
                  className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-400/30"
                >
                  ⚡ {m}
                </span>
              ))}
            </div>
          )}

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5 mb-2">
              <CheckCircle2 className="w-4 h-4" /> Key Engineering Highlights
            </h4>
            <ul className="space-y-2">
              {project.highlights?.map((h, i) => (
                <li key={i} className="text-xs sm:text-sm text-slate-300 flex items-start gap-2 leading-relaxed">
                  <span className="text-cyan-400 mt-1">▸</span>
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>

          {project.architecture && (
            <div className="rounded-2xl p-4 bg-slate-950/70 border border-slate-800">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-purple-300 flex items-center gap-1.5 mb-1.5">
                <Cpu className="w-4 h-4" /> System Architecture
              </h4>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{project.architecture}</p>
            </div>
          )}

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-2">
              <Layers className="w-4 h-4" /> Tech Stack
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {project.tags?.map((t) => (
                <span
                  key={t}
                  className="px-2.5 py-1 rounded-lg text-xs bg-slate-800 text-slate-200 border border-slate-700"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="px-6 py-3.5 bg-slate-950/80 border-t border-slate-800 flex items-center justify-end gap-2.5">
          {project.github && project.github !== '#' && (
            <a
              href={project.github}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-200 hover:text-white border border-slate-700"
            >
              <Github className="w-3.5 h-3.5" /> Source Code
            </a>
          )}
          {project.live && project.live !== '#' && (
            <a
              href={project.live}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-cyan-400 to-sky-500 text-slate-950 hover:brightness-110"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Launch Live App
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
