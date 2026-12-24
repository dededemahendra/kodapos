import { useAuthActions } from '@convex-dev/auth/react';
import { msg } from '@lingui/core/macro';
import { Trans, useLingui } from '@lingui/react/macro';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { AuthCard } from '~/components/auth/auth-card';
import { AuthFlow } from '~/components/auth/auth-flow';
import { RedirectWhenAuthenticated } from '~/components/auth/redirect-when-authenticated';
import { Spinner } from '~/components/ui/spinner';
import { rememberAuthMethod } from '~/lib/analytics/auth-method';
import { track } from '~/lib/analytics/track';
import { seo } from '~/lib/seo';
import { headTitle, usePageTitle } from '~/lib/use-page-title';

// `email`/`code` no longer live in the query string: the magic link now carries
// them in the URL FRAGMENT (#) so they never reach a server log / Referer. Only
// `reset` remains a search param (it routes the card into reset mode).
type SigninSearch = { reset?: string };

const TITLE = msg`Masuk`;

export const Route = createFileRoute('/_public/signin')({
  head: () => seo({ title: headTitle(TITLE), path: '/signin', noindex: true }),
  validateSearch: (s: Record<string, unknown>): SigninSearch => ({
    ...(typeof s.reset === 'string' ? { reset: s.reset } : {}),
  }),
  component: SigninPage,
});

/**
 * Parse a magic-link fragment of the form `#email=<enc>&code=<token>`.
 * Returns null when either part is missing. A fragment is never sent to the
 * server (Finding 3), so the code does not leak via logs / Referer.
 */
function parseMagicLinkHash(hash: string): { email: string; code: string } | null {
  const raw = hash.startsWith('#') ? hash.slice(1) : hash;
  if (!raw) return null;
  const params = new URLSearchParams(raw);
  const email = params.get('email');
  const code = params.get('code');
  if (!email || !code) return null;
  return { email, code };
}

function SigninPage() {
  usePageTitle(TITLE);
  const search = Route.useSearch();
  // Magic link: email + code arrive in the URL fragment (never the query).
  const magic = typeof window !== 'undefined' ? parseMagicLinkHash(window.location.hash) : null;
  if (magic) {
    return <MagicLinkHandler email={magic.email} code={magic.code} />;
  }
  // The page opens on a choice of method; `?reset` goes straight to the password
  // reset. An already signed-in visitor is bounced to the dashboard.
  return (
    <>
      <RedirectWhenAuthenticated />
      <AuthFlow intent="signin" initialMode={search.reset !== undefined ? 'reset' : 'choose'} />
    </>
  );
}

/**
 * When the URL carries ?email=&code= (the magic link in the sign-in email),
 * auto-submit it. On success navigate into the app; on failure fall back to the
 * normal signin card with an error.
 */
function MagicLinkHandler({ email, code }: { email: string; code: string }) {
  const { signIn } = useAuthActions();
  const navigate = useNavigate();
  const { t } = useLingui();
  const [failed, setFailed] = useState(false);
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    void (async () => {
      try {
        // The magic link lands here as `#email=&code=`, and that fragment
        // then sits in window.location.href (and browser/session history)
        // for the life of the page, live one-time code included. Clear it
        // before doing anything else, independent of the posthog fix above:
        // this is a real code, not just an analytics leak. This looks
        // removable; it is load-bearing.
        window.history.replaceState(null, '', '/signin');
        rememberAuthMethod('otp');
        await signIn('resend-otp', { email, code });
        navigate({ to: '/dashboard' });
      } catch {
        setFailed(true);
        // Expired or already-used magic links are a real drop-off cause and
        // previously emitted nothing at all, making them invisible in the
        // funnel.
        track('auth_failed', { method: 'otp', reason: 'invalid_code' });
      }
    })();
  }, [email, code, signIn, navigate]);

  if (failed) {
    return (
      <AuthFlow
        intent="signin"
        initialMode="otp"
        initialError={t`Tautan masuk tidak valid atau sudah kedaluwarsa. Silakan coba lagi.`}
        prefillEmail={email}
      />
    );
  }

  return (
    <AuthCard>
      <div className="flex flex-col items-center gap-4 py-6 text-center">
        <Spinner className="size-6" />
        <p className="text-sm text-muted-foreground">
          <Trans>Memproses tautan masuk...</Trans>
        </p>
      </div>
    </AuthCard>
  );
}
