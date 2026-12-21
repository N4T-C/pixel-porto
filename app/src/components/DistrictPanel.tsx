import React, { useEffect, useState } from 'react';
import {
  X,
  ExternalLink,
  ShieldCheck,
  Sparkles,
  Trophy,
  Cpu,
  Mail,
  Briefcase,
  Wrench,
  Video,
  Home,
} from 'lucide-react';
import {
  ACHIEVEMENTS,
  DISTRICTS,
  DistrictId,
  EXPERIENCE,
  HARDWARE_NOTE,
  LEADERSHIP_ROLES,
  PROFILE,
  PROJECTS,
  ProjectItem,
  SKILLS,
} from '../data/portfolio';

interface Props {
  district: DistrictId;
  initialProjectId?: string;
  onClose: () => void;
}

function ProjectCard({ project }: { project: ProjectItem }) {
  return (
    <div className="pixel-card p-4 space-y-3 text-[#292524]">
      <div className="flex flex-wrap items-start justify-between gap-2 pb-2 border-b-2 border-[#d6c18a]">
        <div>
          <h4 className="font-pixel text-xs sm:text-sm text-[#1e140c] flex flex-wrap items-center gap-2">
            {project.title}
            {project.highlight && (
              <span className="font-sans text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-[#f59e0b] text-[#1e140c] border-2 border-[#78350f]">
                {project.highlight}
              </span>
            )}
          </h4>
          <p className="text-xs text-[#0f766e] font-bold mt-1">{project.subtitle}</p>
        </div>
        <span className="text-[10px] font-mono font-bold px-2 py-1 bg-[#e7dcc0] text-[#451a03] border-2 border-[#78350f]">
          {project.status}
        </span>
      </div>

      {project.screenshots && project.screenshots.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          {project.screenshots.map((shot) => (
            <figure
              key={shot.src}
              className={`overflow-hidden border-[3px] border-[#3f2e21] bg-[#1e1b18] ${
                shot.isMobile ? '' : 'sm:col-span-3'
              }`}
            >
              <img
                src={shot.src}
                alt={shot.caption}
                className={`w-full object-cover ${shot.isMobile ? 'max-h-72 object-top' : 'max-h-64'}`}
                loading="lazy"
              />
              <figcaption className="px-2.5 py-1.5 text-[10px] font-mono text-[#fef3c7] bg-[#2b1d12] border-t-2 border-[#5c3d22]">
                {shot.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
        <div className="bg-[#f7edd2] p-3 border-2 border-[#b45309]">
          <p className="font-pixel text-[9px] text-[#9a3412] mb-1.5">PROBLEM</p>
          <p className="text-[#292524] leading-relaxed font-medium">{project.problem}</p>
        </div>
        <div className="bg-[#e6f5f2] p-3 border-2 border-[#0f766e]">
          <p className="font-pixel text-[9px] text-[#0f766e] mb-1.5">SOLUTION</p>
          <p className="text-[#1c1917] leading-relaxed font-medium">{project.solution}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t-2 border-[#d6c18a]">
        <div className="flex flex-wrap gap-1.5">
          {project.tech.map((t) => (
            <span
              key={t}
              className="text-[11px] font-mono font-bold px-2 py-0.5 bg-[#2b1d12] text-[#fef3c7] border border-[#5c3d22]"
            >
              {t}
            </span>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {project.confidential && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#9a3412]">
              <ShieldCheck className="w-3.5 h-3.5" /> Proprietary Software
            </span>
          )}
          {project.links?.map((l) => (
            <a
              key={l.label}
              href={l.url}
              target="_blank"
              rel="noopener noreferrer"
              className="pixel-btn inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 bg-[#0d9488] text-white hover:bg-[#0f766e]"
            >
              {l.label} <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

const iconFor = (id: DistrictId) => {
  switch (id) {
    case 'home': return <Home className="w-5 h-5" />;
    case 'ai-lab': return <Cpu className="w-5 h-5" />;
    case 'projects': return <Briefcase className="w-5 h-5" />;
    case 'hardware': return <Wrench className="w-5 h-5" />;
    case 'media': return <Video className="w-5 h-5" />;
    case 'achievements': return <Trophy className="w-5 h-5" />;
    case 'contact': return <Mail className="w-5 h-5" />;
  }
};

export const DistrictPanel: React.FC<Props> = ({ district, initialProjectId, onClose }) => {
  const [selectedProject, setSelectedProject] = useState<string | null>(initialProjectId ?? null);
  const info = DISTRICTS.find((d) => d.id === district) ?? DISTRICTS[0];

  useEffect(() => {
    setSelectedProject(initialProjectId ?? null);
  }, [district, initialProjectId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const filterProjects = () => {
    if (selectedProject) return PROJECTS.filter((p) => p.id === selectedProject);
    if (district === 'ai-lab') return PROJECTS.filter((p) => p.category === 'ai');
    if (district === 'projects') return PROJECTS;
    return [];
  };

  const renderedProjects = filterProjects();

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={info.name}
      onClick={onClose}
    >
      <div
        className="pixel-window w-full max-w-4xl max-h-[88vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Wooden RPG Title Banner */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 bg-[#3b281a] border-b-4 border-[#1e140c]">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 flex items-center justify-center text-[#1e140c] font-bold border-[3px] border-[#1e140c] shadow-[inset_0_2px_0_rgba(255,255,255,0.45)]"
              style={{ backgroundColor: info.color }}
            >
              {iconFor(district)}
            </div>
            <div>
              <h3 className="font-pixel text-xs sm:text-sm text-[#fef3c7] tracking-wide">
                {info.name}
              </h3>
              <p className="text-[11px] font-mono text-[#fcd34d] mt-1">{info.tagline}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close panel"
            className="pixel-btn p-2 bg-[#b91c1c] text-white hover:bg-[#991b1b]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Parchment Body */}
        <div className="overflow-y-auto p-4 sm:p-5 space-y-4 text-[#292524] select-text">
          {district === 'home' && (
            <div className="space-y-4">
              <div className="pixel-card p-4 flex flex-col sm:flex-row gap-4 items-start">
                <div className="shrink-0 w-20 h-24 bg-[#e7dcc0] border-[3px] border-[#5c3d22] flex items-end justify-center overflow-hidden">
                  <img
                    src="/assets/characters/portraits/nat.png"
                    alt="NAT"
                    className="w-16 h-20 object-contain"
                    style={{ imageRendering: 'pixelated' }}
                  />
                </div>
                <div className="space-y-1.5">
                  <p className="font-mono text-[11px] font-bold text-[#9a3412] uppercase">
                    {PROFILE.subheadline} • CGPA {PROFILE.cgpa}
                  </p>
                  <h4 className="font-pixel text-sm sm:text-base text-[#1e140c]">{PROFILE.name}</h4>
                  <p className="text-xs font-bold text-[#0f766e]">{PROFILE.headline}</p>
                  <p className="text-xs sm:text-sm text-[#292524] pt-1 leading-relaxed font-medium">
                    {PROFILE.bio}
                  </p>
                </div>
              </div>

              <div className="bg-[#e6f5f2] border-[3px] border-[#0f766e] p-4 shadow-[0_3px_0_rgba(15,118,110,0.28)]">
                <div className="flex items-center gap-2 text-[#0f766e] font-pixel text-[9px] mb-2">
                  <Sparkles className="w-3.5 h-3.5" /> {PROFILE.vision.badge.toUpperCase()}
                </div>
                <h4 className="text-sm font-extrabold text-[#134e4a]">{PROFILE.vision.title}</h4>
                <p className="text-xs sm:text-sm text-[#1c1917] mt-1 leading-relaxed font-medium">
                  {PROFILE.vision.statement}
                </p>
              </div>

              <div>
                <h4 className="font-pixel text-[10px] text-[#3b281a] mb-3">
                  SKILLS &amp; EXPERTISE
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {SKILLS.map((s) => (
                    <div key={s.group} className="pixel-card p-3">
                      <p className="text-xs font-extrabold text-[#9a3412] mb-2 uppercase tracking-wide">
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
              </div>
            </div>
          )}

          {(district === 'ai-lab' || district === 'projects') && (
            <div className="space-y-4">
              {selectedProject && (
                <button
                  onClick={() => setSelectedProject(null)}
                  className="pixel-btn text-xs font-bold px-3 py-1.5 bg-[#e7dcc0] text-[#1e140c] hover:bg-[#d6c18a]"
                >
                  ← Show all {district === 'ai-lab' ? 'AI Lab' : 'Project District'} builds
                </button>
              )}
              {renderedProjects.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          )}

          {district === 'hardware' && (
            <div className="pixel-card p-5 space-y-2 border-[#3f6212] bg-[#f4fce3]">
              <span className="font-pixel text-[9px] text-[#3f6212] uppercase">
                {HARDWARE_NOTE.status}
              </span>
              <h4 className="text-base font-extrabold text-[#1a2e05]">{HARDWARE_NOTE.title}</h4>
              <p className="text-sm text-[#292524] leading-relaxed font-medium">
                {HARDWARE_NOTE.message}
              </p>
            </div>
          )}

          {district === 'media' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="pixel-card p-4 bg-[#fdf4ff] border-[#86198f]">
                  <p className="font-pixel text-lg text-[#86198f]">247K</p>
                  <p className="text-xs font-bold text-[#4a044e] mt-1.5">Instagram Reel Views</p>
                </div>
                <div className="pixel-card p-4 bg-[#fdf4ff] border-[#86198f]">
                  <p className="font-pixel text-lg text-[#86198f]">~4.1K</p>
                  <p className="text-xs font-bold text-[#4a044e] mt-1.5">Peak Top Vids Subs</p>
                </div>
                <div className="pixel-card p-4 bg-[#fdf4ff] border-[#86198f]">
                  <p className="font-pixel text-lg text-[#86198f]">~780</p>
                  <p className="text-xs font-bold text-[#4a044e] mt-1.5">Separate YouTube Subs</p>
                </div>
              </div>
              <div className="pixel-card p-4 space-y-2">
                <h4 className="font-bold text-[#1e140c]">Creator &amp; Automation Leadership</h4>
                <p className="text-sm text-[#292524] leading-relaxed font-medium">
                  Experimented with content strategy, scripting, on-camera presentation, and
                  audience engagement. Led a 3-member creator team at Peak Top Vids automating
                  ranking-style Shorts production and publishing.
                </p>
                <a
                  href="https://www.instagram.com/thenatrants/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pixel-btn inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 bg-[#a21caf] text-white hover:bg-[#86198f] mt-2"
                >
                  Visit @thenatrants <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}

          {district === 'achievements' && (
            <div className="space-y-4">
              <div>
                <h4 className="font-pixel text-[10px] text-[#92400e] mb-3">KEY ACHIEVEMENTS</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {ACHIEVEMENTS.map((a) => (
                    <div key={a.title} className="pixel-card p-3.5">
                      <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 bg-[#f59e0b] text-[#1e140c] border border-[#78350f]">
                        {a.badge}
                      </span>
                      <p className="font-extrabold text-[#1e140c] mt-2 text-sm">{a.title}</p>
                      <p className="text-xs text-[#44403c] mt-1 leading-relaxed font-medium">
                        {a.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-pixel text-[10px] text-[#0f766e] mb-3">
                  EXPERIENCE &amp; ROLES
                </h4>
                <div className="space-y-2.5">
                  {EXPERIENCE.map((e) => (
                    <div key={`${e.role}-${e.org}`} className="pixel-card p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-extrabold text-[#1e140c] text-sm">{e.role}</p>
                          <p className="text-xs font-bold text-[#0f766e]">{e.org}</p>
                        </div>
                        <span className="text-[11px] font-mono font-bold text-[#78350f] bg-[#f7edd2] px-2 py-0.5 border border-[#d6b272]">
                          {e.period}
                        </span>
                      </div>
                      <p className="text-xs text-[#292524] mt-2 leading-relaxed font-medium">
                        {e.summary}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-pixel text-[10px] text-[#3b281a] mb-3">
                  CAMPUS LEADERSHIP
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {LEADERSHIP_ROLES.map((r) => (
                    <div key={`${r.role}-${r.org}`} className="pixel-card px-3 py-2 text-xs">
                      <p className="font-extrabold text-[#1e140c]">{r.role}</p>
                      <p className="text-[#57534e] font-medium">{r.org}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {district === 'contact' && (
            <div className="space-y-4">
              <div className="pixel-card p-4 bg-[#e6f5f2] border-[#0f766e]">
                <h4 className="font-pixel text-xs text-[#134e4a]">LET&apos;S CONNECT</h4>
                <p className="text-sm text-[#1c1917] mt-2 font-medium">
                  Open to conversations on product management, AI automation, engineering
                  collaborations, and entrepreneurship.
                </p>
                <a
                  href={`mailto:${PROFILE.contact.email}`}
                  className="pixel-btn inline-flex items-center gap-2 mt-3 px-4 py-2 bg-[#0d9488] text-white font-bold text-sm hover:bg-[#0f766e]"
                >
                  <Mail className="w-4 h-4" /> {PROFILE.contact.email}
                </a>
                <p className="text-[11px] font-mono text-[#44403c] mt-2">
                  Personal phone number intentionally kept private.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PROFILE.contact.socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pixel-card p-3.5 flex items-center justify-between hover:bg-[#fde68a] transition"
                  >
                    <div>
                      <p className="font-extrabold text-[#1e140c] text-sm">{s.label}</p>
                      <p className="text-xs font-mono text-[#57534e]">{s.handle}</p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-[#0f766e]" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
