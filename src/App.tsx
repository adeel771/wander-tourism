import { useCallback, useEffect, useState } from 'react';
import { AppRoute, Season } from './types/travel';
import { getDestinationBySlug } from './data';
import { getCurrentMonth } from './utils/season';
import { hasSeenIntro, setIntroPreference } from './hooks/usePreferences';
import { PakistanIntro3D } from './components/PakistanIntro3D';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { PakistanPage } from './pages/PakistanPage';
import { InternationalPage } from './pages/InternationalPage';
import { FilmsPage } from './pages/FilmsPage';
import { AtlasPage } from './pages/AtlasPage';
import { DestinationDetailPage } from './pages/DestinationDetailPage';

function parseHashRoute(hash: string): AppRoute {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (!cleaned) return { page: 'home' };

  const [pathPart, queryPart] = cleaned.split('?');
  const segments = pathPart.split('/').filter(Boolean);

  if (segments[0] === 'pakistan') return { page: 'pakistan' };
  if (segments[0] === 'international') return { page: 'international' };
  if (segments[0] === 'films') return { page: 'films' };
  if (segments[0] === 'atlas') return { page: 'atlas' };

  if (segments[0] === 'destination' && segments[1]) {
    const slug = decodeURIComponent(segments[1]);
    if (getDestinationBySlug(slug)) {
      const params = new URLSearchParams(queryPart ?? '');
      const s = params.get('season');
      const initialSeason: Season | undefined =
        s === 'summer' || s === 'winter' ? s : undefined;
      return { page: 'destination', slug, initialSeason };
    }
  }

  return { page: 'home' };
}

function routeToHash(route: AppRoute): string {
  switch (route.page) {
    case 'home':
      return '#/';
    case 'pakistan':
      return '#/pakistan';
    case 'international':
      return '#/international';
    case 'films':
      return '#/films';
    case 'atlas':
      return '#/atlas';
    case 'destination':
      return route.initialSeason
        ? `#/destination/${route.slug}?season=${route.initialSeason}`
        : `#/destination/${route.slug}`;
  }
}

function getDefaultGlobalSeason(): Season {
  const m = getCurrentMonth();
  return m === 11 || m === 12 || m === 1 || m === 2 ? 'winter' : 'summer';
}

export function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined' ? parseHashRoute(window.location.hash) : { page: 'home' }
  );
  const [globalSeason, setGlobalSeason] = useState<Season>(getDefaultGlobalSeason);
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const initial = parseHashRoute(window.location.hash);
    // Only auto-show the 3D Pakistan intro on the root entry when not previously skipped
    return initial.page === 'home' && !hasSeenIntro();
  });
  const [pageFading, setPageFading] = useState(false);

  // Sync with browser back/forward buttons
  useEffect(() => {
    const syncRoute = () => {
      const next = parseHashRoute(window.location.hash);
      setRoute(next);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  // Prevent background scrolling while 3D intro overlay is open
  useEffect(() => {
    if (!showIntro) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [showIntro]);

  // Update document title dynamically
  useEffect(() => {
    if (route.page === 'destination') {
      const d = getDestinationBySlug(route.slug);
      document.title = d ? `${d.name} — WANDER` : 'WANDER — Pakistan Is Calling';
    } else if (route.page === 'pakistan') {
      document.title = 'Pakistan Destinations (16) — WANDER';
    } else if (route.page === 'international') {
      document.title = 'International Tours From Pakistan — WANDER';
    } else if (route.page === 'films') {
      document.title = 'Cinematic Travel Films — WANDER';
    } else if (route.page === 'atlas') {
      document.title = 'Interactive Atlas — WANDER';
    } else {
      document.title = 'WANDER — Pakistan Is Calling | Cinematic Travel Experiences';
    }
  }, [route]);

  const navigate = useCallback((next: AppRoute) => {
    const nextHash = routeToHash(next);
    setPageFading(true);
    window.setTimeout(() => {
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, '', nextHash);
      }
      setRoute(next);
      window.scrollTo({ top: 0, behavior: 'auto' });
      window.setTimeout(() => setPageFading(false), 40);
    }, 140);
  }, []);

  const handleCloseIntro = (rememberSkip: boolean, target?: AppRoute) => {
    setIntroPreference(rememberSkip);
    setShowIntro(false);
    if (target && target.page !== route.page) {
      navigate(target);
    }
  };

  return (
    <div className="min-h-screen bg-[#101820] text-white">
      {showIntro && (
        <PakistanIntro3D
          onExplorePakistan={(remember) => handleCloseIntro(remember, { page: 'home' })}
          onExploreInternational={(remember) =>
            handleCloseIntro(remember, { page: 'international' })
          }
          onSkip={(remember) => handleCloseIntro(remember)}
        />
      )}

      <Navbar
        route={route}
        onNavigate={navigate}
        onReplayIntro={() => setShowIntro(true)}
      />

      <main
        className={`transition-opacity duration-300 ${
          pageFading ? 'opacity-25' : 'opacity-100'
        }`}
      >
        {route.page === 'home' && (
          <HomePage
            onNavigate={navigate}
            globalSeason={globalSeason}
            onSeasonChange={setGlobalSeason}
          />
        )}
        {route.page === 'pakistan' && <PakistanPage onNavigate={navigate} />}
        {route.page === 'international' && <InternationalPage onNavigate={navigate} />}
        {route.page === 'films' && <FilmsPage onNavigate={navigate} />}
        {route.page === 'atlas' && (
          <AtlasPage onNavigate={navigate} globalSeason={globalSeason} />
        )}
        {route.page === 'destination' && (
          <DestinationDetailPage
            slug={route.slug}
            initialSeason={route.initialSeason}
            onNavigate={navigate}
          />
        )}
      </main>

      <Footer
        onNavigate={navigate}
        onReplayIntro={() => setShowIntro(true)}
      />
    </div>
  );
}

export default App;
