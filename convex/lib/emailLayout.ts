/**
 * The shared look of the account emails: a white card on a pale page, one
 * heading, one indigo button. Styles are inline and colours are fixed because
 * email clients resolve neither stylesheets nor CSS variables.
 */
/** Geist, as in the app. Mail apps that refuse web fonts use their own. */
const FONT =
  "'Geist',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const FONT_URL = 'https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&display=swap';

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Mail clients fetch images themselves, so only a public https origin works. */
export function emailLogoUrl(origin: string | undefined): string | undefined {
  return origin?.startsWith('https://') ? `${origin}/email-logo.png` : undefined;
}

export function emailButton(label: string, href: string): string {
  return `<p style="margin:0 0 24px;"><a href="${href}" style="display:inline-block;background:#5e6ad2;color:#ffffff;font-size:14px;line-height:20px;text-decoration:none;padding:12px 24px;border-radius:6px;">${label}</a></p>`;
}

export function emailParagraph(html: string): string {
  return `<p style="margin:0 0 16px;font-size:14px;line-height:24px;color:#3c4149;">${html}</p>`;
}

export function emailCode(code: string): string {
  return `<p style="margin:0;"><span style="display:inline-block;background:#dfe1e4;border-radius:4px;padding:6px 10px;font-family:${FONT};font-variant-numeric:tabular-nums;font-size:21px;font-weight:700;letter-spacing:3px;color:#282a30;">${code}</span></p>`;
}

/** `title` and `body` are HTML: escape anything a person typed before passing it. */
export function emailLayout({
  title,
  body,
  logoUrl,
}: {
  title: string;
  body: string;
  logoUrl?: string | undefined;
}): string {
  const logo = logoUrl
    ? `<img src="${logoUrl}" width="20" height="20" alt="" style="vertical-align:middle;margin-right:8px;border:0;">`
    : '';
  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8">
    <style>@import url('${FONT_URL}');</style>
  </head>
  <body style="margin:0;padding:0;background:#f8f8f8;">
    <div style="padding:32px 16px;font-family:${FONT};">
      <div style="max-width:480px;margin:0 auto;background:#ffffff;border:1px solid #f0f0f0;border-radius:6px;padding:40px 32px;">
        <p style="margin:0 0 40px;font-size:18px;font-weight:600;color:#282a30;">${logo}<span style="vertical-align:middle;">kodapos</span></p>
        <h1 style="margin:0 0 24px;font-size:24px;line-height:32px;font-weight:600;color:#282a30;">${title}</h1>
        ${body}
      </div>
      <p style="max-width:480px;margin:24px auto 0;font-size:13px;color:#8a8f98;">kodapos</p>
    </div>
  </body>
</html>`;
}
