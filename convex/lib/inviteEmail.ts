import { emailButton, emailLayout, emailParagraph, escapeHtml } from './emailLayout';

/**
 * Pure builder for the manager-invite email. Content is English (like the
 * receipt/shift emails). When signInUrl is null (SITE_URL unset) the link line
 * is omitted and the recipient is told to sign in at the app with this email.
 */
export function buildInviteEmail({
  businessName,
  signInUrl,
  logoUrl,
}: {
  businessName: string;
  signInUrl: string | null;
  logoUrl?: string | undefined;
}): { subject: string; html: string; text: string } {
  const subject = `You have been invited to manage ${businessName} on kodapos`;
  const linkText = signInUrl
    ? `Sign in to accept: ${signInUrl}`
    : 'Sign in to kodapos with this email address to accept.';
  const name = escapeHtml(businessName);
  const html = emailLayout({
    title: `Help manage ${name}`,
    logoUrl,
    body: [
      emailParagraph(`You have been invited to help manage <strong>${name}</strong> on kodapos.`),
      signInUrl
        ? emailButton('Sign in to accept', signInUrl)
        : emailParagraph('Sign in to kodapos with this email address to accept.'),
      emailParagraph('If you did not expect this, you can ignore this email.'),
    ].join(''),
  });
  const text = `You have been invited to help manage ${businessName} on kodapos.\n\n${linkText}\n\nIf you did not expect this, you can ignore this email.`;
  return { subject, html, text };
}
