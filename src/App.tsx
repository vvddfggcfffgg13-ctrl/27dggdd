import { useCallback, useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { AboutPage } from './components/platform/AboutPage';
import { AccountPage } from './components/platform/AccountPage';
import { AdminPage } from './components/platform/AdminPage';
import { AuthPage, type AuthMode } from './components/platform/AuthPage';
import { DashboardPage } from './components/platform/DashboardPage';
import { GiftTreeEditorPage } from './components/platform/GiftTreeEditorPage';
import { GreetingEditorPage } from './components/platform/GreetingEditorPage';
import { PlatformHome } from './components/platform/PlatformHome';
import { PublicGreetingView } from './components/platform/PublicGreetingView';
import { AUTH_RETURN_URL_KEY, AuthProvider } from './contexts/AuthContext';
import { PreferencesProvider } from './contexts/PreferencesContext';
import type { OccasionId } from './data/occasions';
import type { TemplateId } from './types/platform';

type RouteState =
  | { page: 'home'; scrollToExplore?: boolean }
  | { page: 'about' }
  | { page: 'experience' }
  | { page: 'dashboard' }
  | { page: 'account' }
  | { page: 'admin' }
  | { page: 'auth'; mode: AuthMode; returnTo?: RouteState; notice?: string }
  | {
      page: 'create';
      editId?: string | null;
      templateId?: TemplateId;
      occasionId?: OccasionId;
      recipientName?: string;
    }
  | { page: 'tree_editor'; editId?: string | null; initialTab?: 'appearance' | 'boxes' | 'wishes' }
  | { page: 'greeting'; id: string; preview?: boolean };

function routeToUrl(r: RouteState): string {
  switch (r.page) {
    case 'about':
      return '/about';
    case 'experience':
      return '/experience';
    case 'dashboard':
      return '/dashboard';
    case 'account':
      return '/account';
    case 'admin':
      return '/admin';
    case 'auth':
      return r.mode === 'signup'
        ? '/signup'
        : r.mode === 'forgot'
          ? '/forgot-password'
          : '/login';
    case 'create': {
      const params = new URLSearchParams();
      if (r.editId) params.set('edit', r.editId);
      if (r.recipientName) params.set('to', r.recipientName);
      const qs = params.toString();
      return qs ? `/create?${qs}` : '/create';
    }
    case 'tree_editor':
      return r.editId ? `/tree?edit=${encodeURIComponent(r.editId)}` : '/tree';
    case 'greeting':
      return r.preview ? `/g/${r.id}?preview=1` : `/g/${r.id}`;
    case 'home':
      return r.scrollToExplore ? '/explore' : '/';
    default:
      return '/';
  }
}

function parseLocationFromPath(path: string, searchStr: string): RouteState {
  const search = new URLSearchParams(searchStr);

  const gMatch = path.match(/^\/(?:g|tree)\/([a-zA-Z0-9_-]{3,64})\/?$/);
  if (gMatch) {
    return {
      page: 'greeting',
      id: gMatch[1],
      preview: search.get('preview') === '1',
    };
  }
  if (path === '/tree') {
    return { page: 'tree_editor', editId: search.get('edit') };
  }
  if (path === '/explore') return { page: 'home', scrollToExplore: true };
  if (path === '/about') return { page: 'about' };
  if (path === '/experience') return { page: 'experience' };
  if (path === '/dashboard') return { page: 'dashboard' };
  if (path === '/account') return { page: 'account' };
  if (path === '/admin') return { page: 'admin' };
  if (path === '/login') return { page: 'auth', mode: 'login' };
  if (path === '/signup') return { page: 'auth', mode: 'signup' };
  if (path === '/forgot-password') return { page: 'auth', mode: 'forgot' };
  if (path === '/create') {
    return {
      page: 'create',
      editId: search.get('edit'),
      recipientName: search.get('to') || undefined,
    };
  }
  return { page: 'home' };
}

function parseLocation(): RouteState {
  return parseLocationFromPath(window.location.pathname, window.location.search);
}

function readStoredReturnRoute(): RouteState | null {
  try {
    const raw = window.sessionStorage.getItem(AUTH_RETURN_URL_KEY);
    if (!raw || !raw.startsWith('/')) return null;
    const [p, qs = ''] = raw.split('?');
    return parseLocationFromPath(p, qs);
  } catch {
    return null;
  }
}

function PlatformRouter() {
  const [route, setRoute] = useState<RouteState>(() => parseLocation());

  const navigate = useCallback((next: RouteState) => {
    if (next.page === 'auth' && next.returnTo) {
      try {
        window.sessionStorage.setItem(AUTH_RETURN_URL_KEY, routeToUrl(next.returnTo));
      } catch {
        // ignore
      }
    }
    const url = routeToUrl(next);
    if (window.location.pathname + window.location.search !== url) {
      window.history.pushState({}, '', url);
    }
    setRoute(next);
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    const onPop = () => setRoute(parseLocation());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  if (route.page === 'experience') {
    return (
      <AppShell
        topBanner={
          <div className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 sm:bottom-6 sm:left-auto sm:right-6 sm:translate-x-0">
            <button
              type="button"
              onClick={() => navigate({ page: 'home' })}
              className="ios-glass-subtle inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-4 text-xs text-[#d5dce8]/85 hover:text-white"
            >
              <span>العودة للمنصة</span>
            </button>
          </div>
        }
      />
    );
  }

  if (route.page === 'admin') {
    return (
      <AdminPage
        onBackHome={() => navigate({ page: 'home' })}
        onOpenLogin={() =>
          navigate({ page: 'auth', mode: 'login', returnTo: { page: 'admin' } })
        }
      />
    );
  }

  if (route.page === 'auth') {
    const target = route.returnTo ?? readStoredReturnRoute() ?? { page: 'dashboard' };
    return (
      <AuthPage
        initialMode={route.mode}
        redirectNotice={route.notice}
        onModeChange={(nextMode) => {
          const nextUrl =
            nextMode === 'signup'
              ? '/signup'
              : nextMode === 'forgot'
                ? '/forgot-password'
                : '/login';
          if (window.location.pathname !== nextUrl) {
            window.history.replaceState({}, '', nextUrl);
          }
        }}
        onSuccess={() => {
          try {
            window.sessionStorage.removeItem(AUTH_RETURN_URL_KEY);
          } catch {
            // ignore
          }
          navigate(target);
        }}
        onBack={() => {
          try {
            window.sessionStorage.removeItem(AUTH_RETURN_URL_KEY);
          } catch {
            // ignore
          }
          navigate(route.returnTo ?? { page: 'home' });
        }}
      />
    );
  }

  if (route.page === 'about') {
    return (
      <AboutPage
        onBackHome={() => navigate({ page: 'home' })}
        onCreateNew={() => navigate({ page: 'create' })}
        onCreateTree={() => navigate({ page: 'tree_editor' })}
        onOpenDashboard={() => navigate({ page: 'dashboard' })}
        onOpenAccount={() => navigate({ page: 'account' })}
      />
    );
  }

  if (route.page === 'account') {
    return (
      <AccountPage
        onBackHome={() => navigate({ page: 'home' })}
        onOpenDashboard={() => navigate({ page: 'dashboard' })}
        onCreateNew={() => navigate({ page: 'create' })}
        onOpenAdmin={() => navigate({ page: 'admin' })}
        onOpenAbout={() => navigate({ page: 'about' })}
        onOpenLogin={() =>
          navigate({ page: 'auth', mode: 'login', returnTo: { page: 'account' } })
        }
      />
    );
  }

  if (route.page === 'dashboard') {
    return (
      <DashboardPage
        onBackHome={() => navigate({ page: 'home' })}
        onCreateNew={() => navigate({ page: 'create' })}
        onCreateTree={() => navigate({ page: 'tree_editor' })}
        onOpenAccount={() => navigate({ page: 'account' })}
        onOpenAbout={() => navigate({ page: 'about' })}
        onOpenLogin={() =>
          navigate({ page: 'auth', mode: 'login', returnTo: { page: 'dashboard' } })
        }
        onEditGreeting={(id) => navigate({ page: 'create', editId: id })}
        onEditTree={(id) => navigate({ page: 'tree_editor', editId: id })}
        onPreviewGreeting={(id) => navigate({ page: 'greeting', id, preview: true })}
        onOpenPublicLink={(id) => navigate({ page: 'greeting', id, preview: false })}
      />
    );
  }

  if (route.page === 'tree_editor') {
    return (
      <GiftTreeEditorPage
        editId={route.editId}
        initialTab={route.initialTab}
        onBackHome={() => navigate({ page: 'home' })}
        onOpenDashboard={() => navigate({ page: 'dashboard' })}
        onRequireAuth={(reason) =>
          navigate({
            page: 'auth',
            mode: 'login',
            returnTo: { page: 'tree_editor', editId: route.editId },
            notice:
              reason ||
              'جميع تعديلات شجرة الهدايا محفوظة محلياً ولن تُفقد بعد تسجيل الدخول.',
          })
        }
        onOpenPublicLink={(id) => navigate({ page: 'greeting', id, preview: false })}
      />
    );
  }

  if (route.page === 'create') {
    return (
      <GreetingEditorPage
        editId={route.editId}
        initialTemplate={route.templateId}
        initialOccasion={route.occasionId}
        initialRecipient={route.recipientName}
        onBackHome={() => navigate({ page: 'home' })}
        onOpenDashboard={() => navigate({ page: 'dashboard' })}
        onOpenAccount={() => navigate({ page: 'account' })}
        onRequireAuth={(reason) =>
          navigate({
            page: 'auth',
            mode: 'login',
            returnTo: {
              page: 'create',
              editId: route.editId,
              templateId: route.templateId,
              occasionId: route.occasionId,
              recipientName: route.recipientName,
            },
            notice:
              reason ||
              'جميع تعديلاتك داخل المحرر محفوظة تلقائياً ولن تُفقد بعد تسجيل الدخول.',
          })
        }
        onOpenPublicLink={(id) => navigate({ page: 'greeting', id, preview: false })}
      />
    );
  }

  if (route.page === 'greeting') {
    return (
      <PublicGreetingView
        greetingId={route.id}
        forceOwnerPreview={route.preview}
        onBackHome={() =>
          route.preview ? navigate({ page: 'dashboard' }) : navigate({ page: 'home' })
        }
        onEditTree={(id) => navigate({ page: 'tree_editor', editId: id })}
        onSendGiftToOwner={(ownerName) =>
          navigate({ page: 'create', recipientName: ownerName })
        }
      />
    );
  }

  return (
    <PlatformHome
      scrollToExplore={route.page === 'home' ? route.scrollToExplore : false}
      onCreateNew={(templateId, occasionId) =>
        navigate({ page: 'create', templateId, occasionId })
      }
      onCreateTree={(initialTab) => navigate({ page: 'tree_editor', initialTab })}
      onExploreDemo={() => navigate({ page: 'experience' })}
      onOpenDashboard={() => navigate({ page: 'dashboard' })}
      onOpenAccount={() => navigate({ page: 'account' })}
      onOpenAbout={() => navigate({ page: 'about' })}
      onEditGreeting={(id) => navigate({ page: 'create', editId: id })}
      onEditTree={(id) => navigate({ page: 'tree_editor', editId: id })}
      onOpenAdmin={() => navigate({ page: 'admin' })}
      onOpenLogin={() =>
        navigate({ page: 'auth', mode: 'login', returnTo: { page: 'dashboard' } })
      }
    />
  );
}

export default function App() {
  return (
    <PreferencesProvider>
      <AuthProvider>
        <PlatformRouter />
      </AuthProvider>
    </PreferencesProvider>
  );
}
