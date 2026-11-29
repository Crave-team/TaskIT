import { useEffect } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import HomeHeader from '../components/home/HomeHeader';
import { scrollToSection } from '../utils/scroll';
import HeroBanner from '../components/home/HeroBanner';
import FeatureShowcase from '../components/home/FeatureShowcase';
import AboutSection from '../components/home/AboutSection';
import Reveal from '../components/home/Reveal';
import Footer from '../components/layout/Footer';
import AuthModal from '../components/auth/AuthModal';
import Button from '../components/common/Button';
import { useAuth } from '../context/AuthContext';

const AUTH_VIEWS = ['login', 'signup', 'admin', 'admin-signup', 'forgot'];
const HIGHLIGHTS = ['Personal & team workspaces', 'Kanban, calendar & team reports', 'Light & dark mode'];

/**
 * Public homepage: header → hero banner → feature showcase → about →
 * closing call-to-action → footer. The footer exists only here.
 */
export default function HomePage() {
  const { currentUser } = useAuth();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  // The log-in / sign-up popup and the view it shows live in the address (`/?auth=login|signup|admin|admin-signup|forgot`),
  // so refreshing the page brings back the same popup. `null` = closed. Opening pushes a history entry; switching view
  // or closing replaces it.
  const authParam = searchParams.get('auth');
  const auth = AUTH_VIEWS.includes(authParam) ? authParam : null;
  const setAuth = (view, { replace = false } = {}) => {
    const next = new URLSearchParams(searchParams);
    if (view) next.set('auth', view);
    else next.delete('auth');
    setSearchParams(next, { replace });
  };

  // Where to go after logging in (e.g. a team invite link the person opened while signed out), kept in the address too so
  // it survives a refresh. Only same-site paths are accepted.
  const next = searchParams.get('next');
  const redirectTo = next && next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard';

  useEffect(() => {
    // Arriving from another page's header (Privacy / Terms) with a section to scroll to.
    const target = location.state?.scrollTo;
    if (target) setTimeout(() => scrollToSection(target), 80);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div id="top" className="min-h-svh flex flex-col bg-transparent dark:bg-surface-dark">
      <HomeHeader onLogin={() => setAuth('login')} onSignup={() => setAuth('signup')} />

      <main className="flex-1 overflow-x-clip">
        {/* hero banner */}
        <section className="max-w-[1200px] mx-auto px-4 sm:px-8 pt-6 sm:pt-8">
          <div className="relative overflow-hidden rounded-[1.75rem] border border-ink-500/10 dark:border-white/10 bg-surface-card bg-gradient-to-br from-[#F7F2E5] via-[#F1EDDD] to-[#DDEBDD] dark:bg-none dark:bg-surface-darkcard shadow-soft px-6 sm:px-10 lg:px-14 py-12 sm:py-16">
            <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-brand-500/15 blur-3xl" aria-hidden="true" />
            <div className="pointer-events-none absolute -bottom-28 left-1/4 w-72 h-72 rounded-full bg-amber-500/10 blur-3xl" aria-hidden="true" />

            <div className="relative grid lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] gap-14 lg:gap-10 items-center">
              <div>
                <Reveal>
                  <span className="inline-flex items-center gap-2 rounded-full bg-brand-500/10 text-brand-700 dark:text-brand-300 px-3 py-1 text-fluid-xs font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-500" /> Task &amp; project management
                  </span>
                </Reveal>
                <Reveal delay={80}>
                  <h1 className="mt-4 font-display font-extrabold text-ink-900 dark:text-white leading-[1.05] tracking-tight text-[clamp(2.2rem,1.6rem+3vw,3.75rem)]">
                    Plan it. Track it.{' '}
                    <span className="text-brand-600 dark:text-brand-300">Get it done.</span>
                  </h1>
                </Reveal>
                <Reveal delay={160}>
                  <p className="mt-5 text-fluid-lg text-ink-500 max-w-lg leading-relaxed">
                    TaskIT brings your tasks, projects, deadlines and teams into one calm workspace — so nothing slips and everyone stays in sync.
                  </p>
                </Reveal>
                <Reveal delay={240}>
                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    {currentUser ? (
                      <Link to="/dashboard"><Button className="!px-6 !py-3">Open dashboard <ArrowRight size={16} /></Button></Link>
                    ) : (
                      <Button className="!px-6 !py-3" onClick={() => setAuth('signup')}>Get started <ArrowRight size={16} /></Button>
                    )}
                    <Button variant="secondary" className="!px-6 !py-3" onClick={() => scrollToSection('features')}>
                      See what it does
                    </Button>
                  </div>
                </Reveal>
                <Reveal delay={320}>
                  <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2">
                    {HIGHLIGHTS.map((h) => (
                      <li key={h} className="flex items-center gap-1.5 text-fluid-xs text-ink-700 dark:text-ink-300">
                        <Check size={14} className="text-brand-600 dark:text-brand-300" /> {h}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </div>

              <Reveal from="right" delay={200}>
                <HeroBanner />
              </Reveal>
            </div>
          </div>
        </section>

        {/* features */}
        <section id="features" className="scroll-mt-20 py-16 sm:py-20">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-8">
            <Reveal className="max-w-2xl mx-auto text-center mb-10 sm:mb-12">
              <p className="text-fluid-xs font-semibold uppercase tracking-[0.14em] text-brand-600 dark:text-brand-300">What TaskIT can do</p>
              <h2 className="mt-2 font-display font-extrabold text-fluid-3xl text-ink-900 dark:text-white leading-tight">
                Everything your work needs, in one place
              </h2>
              <p className="mt-3 text-fluid-base text-ink-500">Pick a feature to see how it looks inside the app.</p>
            </Reveal>
            <Reveal delay={100}>
              <FeatureShowcase />
            </Reveal>
          </div>
        </section>

        <AboutSection />

        {/* closing CTA */}
        <section className="max-w-[1200px] mx-auto px-4 sm:px-8 pb-16 sm:pb-20">
          <Reveal>
            <div className="relative overflow-hidden rounded-[1.75rem] bg-[#10372D] dark:bg-surface-darkcard dark:border dark:border-white/10 px-6 sm:px-12 py-10 sm:py-12 text-center">
              <div className="pointer-events-none absolute -top-20 -left-16 w-64 h-64 rounded-full bg-brand-500/20 blur-3xl" aria-hidden="true" />
              <div className="pointer-events-none absolute -bottom-24 -right-10 w-64 h-64 rounded-full bg-amber-500/15 blur-3xl" aria-hidden="true" />
              <h2 className="relative font-display font-extrabold text-fluid-3xl text-white leading-tight">Ready to get organised?</h2>
              <p className="relative mt-3 text-fluid-base text-white/70 max-w-md mx-auto">
                Create a free member account and set up your first project in minutes.
              </p>
              <div className="relative mt-6 flex flex-wrap justify-center gap-3">
                {currentUser ? (
                  <Link to="/dashboard">
                    <Button className="!bg-white !text-[#10372D] hover:!bg-brand-100 !px-6 !py-3">Open dashboard <ArrowRight size={16} /></Button>
                  </Link>
                ) : (
                  <Button className="!bg-white !text-[#10372D] hover:!bg-brand-100 !px-6 !py-3" onClick={() => setAuth('signup')}>
                    Create an account <ArrowRight size={16} />
                  </Button>
                )}
                {!currentUser && (
                  <Button variant="ghost" className="!text-white hover:!bg-white/10 !px-6 !py-3" onClick={() => setAuth('login')}>
                    Log in
                  </Button>
                )}
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <Footer onLogin={() => setAuth('login')} onSignup={() => setAuth('signup')} onAdmin={() => setAuth('admin')} />
      <AuthModal open={auth !== null} view={auth || 'login'} onViewChange={(view) => setAuth(view, { replace: true })} redirectTo={redirectTo} onClose={() => setAuth(null, { replace: true })} />
    </div>
  );
}
