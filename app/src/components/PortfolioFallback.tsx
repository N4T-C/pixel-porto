import React from 'react';
import { ExternalLink, FileText, Gamepad2, Mail, ShieldCheck, Sparkles } from 'lucide-react';
import {
  ACHIEVEMENTS,
  EXPERIENCE,
  LEADERSHIP_ROLES,
  PROFILE,
  PROJECTS,
  SKILLS,
} from '../data/portfolio';

const RESUME_URL = 'https://canva.link/aidwr57f9c4yu1g';

interface Props {
  onEnterWorld?: () => void;
  webglError?: string | null;
}

export const PortfolioFallback: React.FC<Props> = ({ onEnterWorld, webglError }) => {
  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-[#233329] text-[#292524] select-text">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        {webglError && (
          <div className="pixel-card p-4 bg-[#fef3c7] border-[#b45309] text-sm font-medium text-[#78350f]">
            Interactive 2D canvas could not initialize ({webglError}). Showing the full accessible
            portfolio view instead.
          </div>
        )}

        {/* Main Parchment Pixel Window */}
        <div className="pixel-window overflow-hidden">
          {/* Wooden Title Header */}
          <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-5 bg-[#3b281a] border-b-4 border-[#1e140c]">
            <div className="flex items-center gap-4">
              <div className="w-16 h-20 shrink-0 bg-[#f5deb3] border-[3px] border-[#facc15] flex items-end justify-center overflow-hidden shadow-inner">
                <img
                  src="/assets/characters/portraits/nat.png"
                  alt="NAT pixel character"
                  className="w-14 h-16 object-contain"
                  style={{ imageRendering: 'pixelated' }}
                />
              </div>
              <div>
                <h1 className="font-pixel text-sm sm:text-lg text-[#fef3c7]">{PROFILE.name}</h1>
                <p className="text-xs sm:text-sm text-[#67e8f9] font-bold mt-1.5">
                  {PROFILE.headline}
                </p>
                <p className="text-[11px] font-mono text-[#fcd34d] mt-1">
                  {PROFILE.subheadline} • CGPA {PROFILE.cgpa}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href={RESUME_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="pixel-btn inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#38bdf8] text-[#0c2d48] font-pixel text-[10px] border-[#facc15] hover:bg-[#7dd3fc]"
                style={{ borderColor: '#facc15' }}
              >
                <FileText className="w-4 h-4" /> OPEN RESUME
              </a>
              {onEnterWorld && (
                <button
                  onClick={onEnterWorld}
                  className="pixel-btn inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#f59e0b] text-[#1e140c] font-pixel text-[10px] hover:bg-[#fbbf24]"
                >
                  <Gamepad2 className="w-4 h-4" /> EXPLORE WORLD
                </button>
              )}
            </div>
          </header>

          <div className="p-5 sm:p-6 space-y-8">
            {/* About & Vision */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="pixel-card p-4">
                <h2 className="font-pixel text-[10px] text-[#9a3412] mb-2">ABOUT</h2>
                <p className="text-sm text-[#292524] leading-relaxed font-medium">{PROFILE.bio}</p>
              </div>
              <div className="pixel-card p-4 bg-[#e6f5f2] border-[#0f766e]">
                <h2 className="font-pixel text-[10px] text-[#0f766e] mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> {PROFILE.vision.title}
                </h2>
                <p className="text-sm text-[#1c1917] leading-relaxed font-medium">
                  {PROFILE.vision.statement}
                </p>
              </div>
            </section>

            {/* Projects */}
            <section className="space-y-3">
              <h2 className="font-pixel text-xs text-[#3b281a]">VERIFIED PROJECTS</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {PROJECTS.map((p) => (
                  <article key={p.id} className="pixel-card p-4 flex flex-col justify-between gap-3">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b-2 border-[#d6c18a]">
                        <h3 className="font-extrabold text-[#1e140c] text-base">{p.title}</h3>
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-[#e7dcc0] text-[#451a03] border border-[#78350f]">
                          {p.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#0f766e] font-bold">{p.subtitle}</p>
                      <p className="text-xs text-[#292524] leading-relaxed font-medium">
                        <strong className="text-[#9a3412]">Problem:</strong> {p.problem}
                      </p>
                      <p className="text-xs text-[#292524] leading-relaxed font-medium">
                        <strong className="text-[#0f766e]">Solution:</strong> {p.solution}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t-2 border-[#d6c18a]">
                      <div className="flex flex-wrap gap-1.5">
                        {p.tech.map((t) => (
                          <span
                            key={t}
                            className="text-[10px] font-mono font-bold px-2 py-0.5 bg-[#2b1d12] text-[#fef3c7]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                      {p.confidential && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#9a3412]">
                          <ShieldCheck className="w-3.5 h-3.5" /> Proprietary
                        </span>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Experience & Achievements */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h2 className="font-pixel text-xs text-[#3b281a]">EXPERIENCE</h2>
                {EXPERIENCE.map((e) => (
                  <div key={`${e.role}-${e.org}`} className="pixel-card p-3.5">
                    <p className="font-extrabold text-[#1e140c] text-sm">{e.role}</p>
                    <p className="text-xs font-bold text-[#0f766e]">
                      {e.org} • {e.period}
                    </p>
                    <p className="text-xs text-[#292524] mt-1.5 leading-relaxed font-medium">
                      {e.summary}
                    </p>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <h2 className="font-pixel text-xs text-[#3b281a]">ACHIEVEMENTS &amp; LEADERSHIP</h2>
                <div className="space-y-2.5">
                  {ACHIEVEMENTS.map((a) => (
                    <div key={a.title} className="pixel-card p-3.5">
                      <p className="font-extrabold text-[#1e140c] text-sm">{a.title}</p>
                      <p className="text-xs text-[#44403c] mt-0.5 font-medium">{a.detail}</p>
                    </div>
                  ))}
                </div>
                <div className="pixel-card p-3.5">
                  <p className="font-pixel text-[9px] text-[#9a3412] mb-2">CAMPUS LEADERSHIP</p>
                  <ul className="space-y-1 text-xs text-[#292524] font-medium">
                    {LEADERSHIP_ROLES.map((r) => (
                      <li key={`${r.role}-${r.org}`}>
                        <strong className="text-[#1e140c]">{r.role}</strong> — {r.org}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            {/* Skills */}
            <section className="space-y-3">
              <h2 className="font-pixel text-xs text-[#3b281a]">SKILLS &amp; EXPERTISE</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {SKILLS.map((s) => (
                  <div key={s.group} className="pixel-card p-3.5">
                    <p className="text-xs font-extrabold text-[#9a3412] mb-2 uppercase">
                      {s.group}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {s.items.map((item) => (
                        <span
                          key={item}
                          className="text-[11px] font-mono font-bold px-2 py-0.5 bg-[#2b1d12] text-[#fef3c7]"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Contact Footer */}
            <footer className="pt-5 border-t-2 border-[#d6c18a] flex flex-wrap items-center justify-between gap-4">
              <div>
                <a
                  href={`mailto:${PROFILE.contact.email}`}
                  className="inline-flex items-center gap-2 text-sm font-extrabold text-[#0f766e] hover:underline"
                >
                  <Mail className="w-4 h-4" /> {PROFILE.contact.email}
                </a>
                <p className="text-[11px] font-mono text-[#57534e] mt-1">
                  Phone omitted for privacy • NATC Industries is a long-term vision.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {PROFILE.contact.socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pixel-btn inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 bg-[#e7dcc0] text-[#1e140c] hover:bg-[#d6c18a]"
                  >
                    {s.label} <ExternalLink className="w-3 h-3" />
                  </a>
                ))}
              </div>
            </footer>
          </div>
        </div>
      </div>
    </div>
  );
};
