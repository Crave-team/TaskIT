import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Mail, ShieldCheck, FileText, CalendarClock } from 'lucide-react';
import HomeHeader from '../components/home/HomeHeader';
import Reveal from '../components/home/Reveal';
import { LEGAL, LEGAL_UPDATED } from '../data/legalContent';

const ICONS = { shield: ShieldCheck, file: FileText };

/**
 * Dedicated Privacy Policy / Terms of Service page. Same header and look as
 * the homepage (no footer — that lives on the homepage only), a banner, a
 * sticky table of contents that follows the reader, and numbered section cards.
 *
 * @param {{ kind: 'privacy' | 'terms' }} props
 */
export default function LegalPage({ kind }) {
  const doc = LEGAL[kind];
  const Icon = ICONS[doc.icon];
  const [activeId, setActiveId] = useState(doc.sections[0].id);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    document.title = `${doc.title} — TaskIT`;
    return () => { document.title = 'TaskIT — Task Management'; };
  }, [doc.title]);

  // Highlight the table-of-contents entry for the section being read.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: '-90px 0px -60% 0px', threshold: 0 },
    );
    doc.sections.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [doc]);

  const jump = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="min-h-svh flex flex-col bg-transparent dark:bg-surface-dark">
      <HomeHeader />

      <main className="flex-1 pb-16 sm:pb-20">
        {/* banner */}
        <section className="max-w-[1200px] mx-auto px-4 sm:px-8 pt-6 sm:pt-8">
          <div className="relative overflow-hidden rounded-[1.75rem] border border-ink-500/10 dark:border-white/10 bg-surface-card bg-gradient-to-br from-[#F7F2E5] via-[#F1EDDD] to-[#DDEBDD] dark:bg-none dark:bg-surface-darkcard shadow-soft px-6 sm:px-10 lg:px-14 py-10 sm:py-14">
            <div className="pointer-events-none absolute -top-24 -right-20 w-80 h-80 rounded-full bg-brand-500/15 blur-3xl" aria-hidden="true" />
            <div className="pointer-events-none absolute -bottom-28 left-1/3 w-64 h-64 rounded-full bg-amber-500/10 blur-3xl" aria-hidden="true" />
            <div className="relative flex flex-col sm:flex-row sm:items-center gap-6">
              <Reveal from="none">
                <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-brand-700 text-white flex items-center justify-center shadow-elevated shrink-0">
                  <Icon size={34} strokeWidth={1.8} />
                </span>
              </Reveal>
              <div>
                <Reveal delay={60}>
                  <p className="text-fluid-xs font-semibold uppercase tracking-[0.14em] text-brand-600 dark:text-brand-300">{doc.eyebrow}</p>
                </Reveal>
                <Reveal delay={120}>
                  <h1 className="mt-1 font-display font-extrabold text-ink-900 dark:text-white tracking-tight leading-tight text-[clamp(2rem,1.5rem+2.5vw,3.25rem)]">
                    {doc.title}
                  </h1>
                </Reveal>
                <Reveal delay={180}>
                  <p className="mt-3 text-fluid-base text-ink-500 max-w-2xl leading-relaxed">{doc.intro}</p>
                  <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-ink-500/8 dark:bg-white/8 px-3 py-1 text-fluid-xs text-ink-700 dark:text-ink-300">
                    <CalendarClock size={13} /> Last updated {LEGAL_UPDATED}
                  </p>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        {/* body */}
        <section className="max-w-[1200px] mx-auto px-4 sm:px-8 mt-8 grid lg:grid-cols-[250px_minmax(0,1fr)] gap-8 lg:gap-12 items-start">
          {/* table of contents */}
          <nav aria-label="On this page" className="lg:sticky lg:top-24">
            <p className="text-fluid-xs font-semibold uppercase tracking-[0.12em] text-ink-500 mb-3 px-1">On this page</p>
            <ul className="flex lg:flex-col gap-1.5 overflow-x-auto scrollbar-none -mx-1 px-1 pb-1 lg:pb-0">
              {doc.sections.map((s, i) => {
                const on = s.id === activeId;
                return (
                  <li key={s.id} className="shrink-0">
                    <button
                      type="button"
                      onClick={() => jump(s.id)}
                      aria-current={on ? 'true' : undefined}
                      className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-fluid-sm font-medium transition-all duration-300 ease-smooth whitespace-nowrap lg:whitespace-normal ${
                        on
                          ? 'bg-brand-700 text-white shadow-[0_2px_8px_-3px_rgba(10,74,56,0.5)]'
                          : 'text-ink-500 hover:bg-brand-500/10 hover:text-brand-700 dark:hover:text-white'
                      }`}
                    >
                      <span className={`w-5 text-fluid-xs tabular-nums ${on ? 'text-white/80' : 'text-ink-300'}`}>{String(i + 1).padStart(2, '0')}</span>
                      {s.title}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* sections */}
          <div className="space-y-4 min-w-0">
            {doc.sections.map((s, i) => (
              <Reveal key={s.id}>
                <article
                  id={s.id}
                  className="scroll-mt-24 bg-surface-card dark:bg-surface-darkcard border border-ink-500/10 dark:border-white/10 shadow-soft rounded-2xl p-6 sm:p-7"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <span className="w-9 h-9 rounded-xl bg-brand-500/10 text-brand-700 dark:text-brand-300 font-display font-bold text-fluid-sm flex items-center justify-center">
                      {i + 1}
                    </span>
                    <h2 className="font-display font-bold text-fluid-xl text-ink-900 dark:text-white">{s.title}</h2>
                  </div>
                  <div className="space-y-3 text-fluid-base text-ink-700 dark:text-ink-300 leading-relaxed">
                    {s.body.map((p) => <p key={p}>{p}</p>)}
                    {s.list && (
                      <ul className="space-y-2 pt-1">
                        {s.list.map((item) => (
                          <li key={item} className="flex gap-3">
                            <span className="mt-2 w-1.5 h-1.5 rounded-full bg-brand-500 shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              </Reveal>
            ))}

            {/* contact + navigation */}
            <Reveal>
              <div className="rounded-2xl bg-[#10372D] dark:bg-surface-darkcard dark:border dark:border-white/10 p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center gap-5 sm:justify-between">
                <div className="flex items-center gap-4">
                  <span className="w-11 h-11 rounded-xl bg-white/10 text-brand-300 flex items-center justify-center shrink-0"><Mail size={20} /></span>
                  <div>
                    <p className="font-display font-bold text-fluid-lg text-white">Still have questions?</p>
                    <a href="mailto:hello@taskit.app" className="text-fluid-sm text-white/70 hover:text-brand-300 transition-colors">hello@taskit.app</a>
                  </div>
                </div>
                <Link to={doc.other.to} className="inline-flex items-center gap-2 self-start sm:self-auto rounded-full border border-white/15 px-4 py-2 text-fluid-sm font-medium text-white/90 hover:bg-white/10 transition-colors">
                  {doc.other.label} <ArrowRight size={15} />
                </Link>
              </div>
            </Reveal>

            <Link to="/" className="inline-flex items-center gap-2 rounded-full border border-ink-500/15 dark:border-white/10 bg-white dark:bg-surface-darkcard shadow-soft px-4 py-2 text-fluid-sm font-medium text-ink-700 dark:text-ink-300 hover:bg-ink-500/5 transition-colors">
              <ArrowLeft size={15} /> Back to home
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
