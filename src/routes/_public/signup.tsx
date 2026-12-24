import { msg } from '@lingui/core/macro';
import { createFileRoute } from '@tanstack/react-router';
import { AuthFlow } from '~/components/auth/auth-flow';
import { RedirectWhenAuthenticated } from '~/components/auth/redirect-when-authenticated';
import { seo } from '~/lib/seo';
import { headTitle, usePageTitle } from '~/lib/use-page-title';

const TITLE = msg`Daftar`;

export const Route = createFileRoute('/_public/signup')({
  head: () => seo({ title: headTitle(TITLE), path: '/signup', noindex: true }),
  component: SignupPage,
});

function SignupPage() {
  usePageTitle(TITLE);
  return (
    <>
      <RedirectWhenAuthenticated />
      <AuthFlow intent="signup" initialMode="choose" />
    </>
  );
}
