import { useAuthActions } from '@convex-dev/auth/react';
import type { MessageDescriptor } from '@lingui/core';
import { Trans, useLingui } from '@lingui/react/macro';
import { Link, useNavigate } from '@tanstack/react-router';
import { Eye, EyeOff } from 'lucide-react';
import { type ChangeEvent, type FocusEvent, type FormEvent, useEffect, useState } from 'react';
import {
  AuthCard,
  authButtonClass,
  authFieldClass,
  authInlineLinkClass,
  authLinkClass,
  authNoteClass,
} from '~/components/auth/auth-card';
import { CODE_LENGTH, CodeField } from '~/components/auth/code-field';
import { Button } from '~/components/ui/button';
import { Field, FieldGroup, FieldLabel } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import { Spinner } from '~/components/ui/spinner';
import { rememberAuthMethod } from '~/lib/analytics/auth-method';
import { track } from '~/lib/analytics/track';
import { sendResetOrSigninCode } from '~/lib/auth-reset';
import {
  validateEmail,
  validatePasswordRequired,
  validatePasswordSignup,
  validateWhileEditing,
} from '~/lib/auth-validation';
import { useErrorToast } from '~/lib/form-errors';
import { cn } from '~/lib/utils';

type FieldState = { value: string; touched: boolean; error: MessageDescriptor | null };
const initialField: FieldState = { value: '', touched: false, error: null };

export type Mode = 'choose' | 'password' | 'otp' | 'reset';
const RESEND_COOLDOWN_SECONDS = 30;

/**
 * Sign-in and sign-up share one flow: pick a method, then a narrow step per
 * method. An emailed code creates the account on first use, so sign-up only
 * offers that.
 */
export function AuthFlow({
  intent,
  initialMode,
  initialError,
  prefillEmail,
}: {
  intent: 'signin' | 'signup';
  initialMode: Mode;
  initialError?: string;
  prefillEmail?: string;
}) {
  const { signIn } = useAuthActions();
  const navigate = useNavigate();
  const { t, i18n } = useLingui();

  const [mode, setMode] = useState<Mode>(initialMode);
  const [email, setEmail] = useState<FieldState>(
    prefillEmail ? { value: prefillEmail, touched: false, error: null } : initialField
  );
  const [password, setPassword] = useState<FieldState>(initialField);
  const [newPassword, setNewPassword] = useState<FieldState>(initialField);
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(initialError ?? null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  // Whether a code has been emailed (otp + reset modes share this gate).
  const [codeSent, setCodeSent] = useState(false);
  const [resetCode, setResetCode] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [cooldown, setCooldown] = useState(0);

  // Resend cooldown ticker.
  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  const showError = useErrorToast();
  // Cleared before every attempt, so the same failure is reported again.
  useEffect(() => {
    showError(authError);
  }, [authError, showError]);

  function switchMode(next: Mode): void {
    setMode(next);
    setAuthError(null);
    setInfo(null);
    setCodeSent(false);
    setResetCode('');
    setOtpCode('');
    setCooldown(0);
    setPassword(initialField);
    setNewPassword(initialField);
  }

  // field handlers
  function handleEmailBlur(_: FocusEvent<HTMLInputElement>): void {
    setEmail((prev) => ({
      ...prev,
      touched: true,
      error: validateWhileEditing(prev.value, validateEmail),
    }));
  }
  function handleEmailChange(e: ChangeEvent<HTMLInputElement>): void {
    const value = e.target.value;
    setEmail((prev) => ({
      ...prev,
      value,
      error: prev.touched ? validateWhileEditing(value, validateEmail) : prev.error,
    }));
  }
  function handlePasswordBlur(_: FocusEvent<HTMLInputElement>): void {
    setPassword((prev) => ({
      ...prev,
      touched: true,
      error: validateWhileEditing(prev.value, validatePasswordRequired),
    }));
  }
  function handlePasswordChange(e: ChangeEvent<HTMLInputElement>): void {
    const value = e.target.value;
    setPassword((prev) => ({
      ...prev,
      value,
      error: prev.touched ? validateWhileEditing(value, validatePasswordRequired) : prev.error,
    }));
  }
  function handleNewPasswordBlur(_: FocusEvent<HTMLInputElement>): void {
    setNewPassword((prev) => ({
      ...prev,
      touched: true,
      error: validateWhileEditing(prev.value, validatePasswordSignup),
    }));
  }
  function handleNewPasswordChange(e: ChangeEvent<HTMLInputElement>): void {
    const value = e.target.value;
    setNewPassword((prev) => ({
      ...prev,
      value,
      error: prev.touched ? validateWhileEditing(value, validatePasswordSignup) : prev.error,
    }));
  }

  // password sign-in

  async function onPasswordSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    const emailErr = validateEmail(email.value);
    const passwordErr = validatePasswordRequired(password.value);
    setEmail((prev) => ({ ...prev, touched: true, error: emailErr }));
    setPassword((prev) => ({ ...prev, touched: true, error: passwordErr }));
    const fieldErr = emailErr ?? passwordErr;
    if (fieldErr !== null) {
      showError(i18n._(fieldErr));
      return;
    }
    rememberAuthMethod('password');
    track('auth_started', { method: 'password' });
    setSubmitting(true);
    setAuthError(null);
    try {
      await signIn('password', {
        flow: 'signIn',
        email: email.value.trim(),
        password: password.value,
      });
      navigate({ to: '/dashboard' });
    } catch {
      // Convex masks auth errors to a generic "Server Error"; show a friendly message.
      setAuthError(t`Email atau password salah.`);
      track('auth_failed', { method: 'password', reason: 'invalid_password' });
    } finally {
      setSubmitting(false);
    }
  }

  // send a code (otp or reset)
  async function onSendCode(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    const emailErr = validateEmail(email.value);
    setEmail((prev) => ({ ...prev, touched: true, error: emailErr }));
    if (emailErr !== null) {
      showError(i18n._(emailErr));
      return;
    }
    const addr = email.value.trim();
    rememberAuthMethod('otp');
    // This handler also serves the password-reset flow (mode === 'reset'),
    // which has no AuthMethod of its own, so a reset send is knowingly
    // counted as 'otp' here. Fixing that means widening AuthMethod, which we
    // are deliberately not doing yet.
    track('auth_started', { method: 'otp' });
    setSubmitting(true);
    setAuthError(null);
    setInfo(null);
    try {
      if (mode === 'otp') {
        await signIn('resend-otp', { email: addr });
        setCodeSent(true);
        setCooldown(RESEND_COOLDOWN_SECONDS);
      } else {
        // Passwordless-first: most accounts have no password to reset, so the
        // reset send throws before any email goes out. Fall back to a sign-in
        // code (and switch to that flow) instead of a misleading email error.
        const outcome = await sendResetOrSigninCode({
          sendReset: () => signIn('password', { flow: 'reset', email: addr }),
          sendSigninCode: () => signIn('resend-otp', { email: addr }),
        });
        setCodeSent(true);
        setCooldown(RESEND_COOLDOWN_SECONDS);
        if (outcome === 'fallback') {
          setMode('otp');
          setInfo(
            t`Akun ini menggunakan kode masuk, bukan sandi. Kami mengirim kode ke email Anda.`
          );
        } else {
          setInfo(t`Kode reset dikirim ke email Anda.`);
        }
      }
      // Both branches reach here only when a code (or reset code) actually
      // went out. The `else` branch sends a real code too (that is the whole
      // point of the passwordless fallback), so this must not live inside
      // the `if (mode === 'otp')` block: doing so made the fallback path
      // emit auth_started then nothing then auth_completed, showing a false
      // drop-off in the funnel for a user who genuinely got a code and
      // signed in.
      track('auth_code_sent', {});
    } catch {
      // Both the reset and the sign-in code send failed: a genuine email outage.
      setAuthError(
        t`Tidak dapat mengirim kode. Email mungkin belum dikonfigurasi. Coba masuk dengan sandi.`
      );
      track('auth_failed', { method: 'otp', reason: 'send_failed' });
    } finally {
      setSubmitting(false);
    }
  }

  async function onResend(): Promise<void> {
    if (cooldown > 0 || submitting) return;
    setSubmitting(true);
    setAuthError(null);
    try {
      if (mode === 'otp') {
        await signIn('resend-otp', { email: email.value.trim() });
      } else {
        await signIn('password', { flow: 'reset', email: email.value.trim() });
      }
      setCooldown(RESEND_COOLDOWN_SECONDS);
      setInfo(t`Kode dikirim ulang.`);
    } catch {
      setAuthError(t`Tidak dapat mengirim ulang kode.`);
    } finally {
      setSubmitting(false);
    }
  }

  // verify passwordless code
  async function onOtpComplete(code: string): Promise<void> {
    setSubmitting(true);
    setAuthError(null);
    try {
      await signIn('resend-otp', { email: email.value.trim(), code });
      navigate({ to: '/dashboard' });
    } catch {
      setAuthError(t`Kode salah atau sudah kedaluwarsa.`);
      track('auth_failed', { method: 'otp', reason: 'invalid_code' });
    } finally {
      setSubmitting(false);
    }
  }

  // complete password reset
  async function onResetSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    const newPwErr = validatePasswordSignup(newPassword.value);
    setNewPassword((prev) => ({ ...prev, touched: true, error: newPwErr }));
    if (newPwErr !== null) {
      showError(i18n._(newPwErr));
      return;
    }
    if (resetCode.length !== 8) {
      setAuthError(t`Masukkan kode 8 digit.`);
      return;
    }
    setSubmitting(true);
    setAuthError(null);
    try {
      await signIn('password', {
        flow: 'reset-verification',
        email: email.value.trim(),
        code: resetCode,
        newPassword: newPassword.value,
      });
      navigate({ to: '/dashboard' });
    } catch {
      setAuthError(t`Kode salah atau sudah kedaluwarsa.`);
    } finally {
      setSubmitting(false);
    }
  }

  const emailField = (autoFocus?: boolean) => (
    <Field>
      <FieldLabel htmlFor="email" className="sr-only">
        Email
      </FieldLabel>
      <div className="relative">
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          // biome-ignore lint/a11y/noAutofocus: focusing the first field on a single-purpose auth card aids the keyboard flow
          autoFocus={autoFocus}
          placeholder={t`Masukkan email Anda`}
          className={cn(authFieldClass, email.error && 'border-destructive')}
          value={email.value}
          onBlur={handleEmailBlur}
          onChange={handleEmailChange}
          aria-invalid={email.error !== null}
        />
      </div>
    </Field>
  );

  const title =
    mode === 'reset' ? (
      <Trans>Atur ulang sandi</Trans>
    ) : mode === 'choose' ? (
      intent === 'signup' ? (
        <Trans>Buat akun kodapos</Trans>
      ) : (
        <Trans>Masuk ke kodapos</Trans>
      )
    ) : mode === 'password' ? (
      <Trans>Masuk dengan sandi</Trans>
    ) : codeSent ? (
      <Trans>Cek email Anda</Trans>
    ) : (
      <Trans>Apa alamat email Anda?</Trans>
    );

  const sentTo = email.value.trim();

  function onCodeSubmit(e: FormEvent<HTMLFormElement>): void {
    e.preventDefault();
    if (otpCode.length === CODE_LENGTH) {
      void onOtpComplete(otpCode);
      return;
    }
    showError(null);
    showError(t`Masukkan kode 8 digit.`);
  }

  const backLink = (to: Mode) => (
    <div className="mt-4 text-center">
      <Button type="button" variant="link" className={authLinkClass} onClick={() => switchMode(to)}>
        {to !== 'choose' ? (
          <Trans>Kembali</Trans>
        ) : intent === 'signup' ? (
          <Trans>Kembali ke halaman daftar</Trans>
        ) : (
          <Trans>Kembali ke halaman masuk</Trans>
        )}
      </Button>
    </div>
  );

  return (
    <AuthCard title={title}>
      {mode === 'choose' && (
        <>
          <div className="flex flex-col gap-4">
            <Button type="button" className={authButtonClass} onClick={() => switchMode('otp')}>
              <Trans>Lanjutkan dengan email</Trans>
            </Button>
            {intent === 'signin' && (
              <Button
                type="button"
                variant="secondary"
                className={authButtonClass}
                onClick={() => switchMode('password')}
              >
                <Trans>Lanjutkan dengan sandi</Trans>
              </Button>
            )}
          </div>
          {intent === 'signup' ? (
            <>
              <p className={cn(authNoteClass, 'mt-4')}>
                <Trans>
                  Dengan mendaftar, Anda menyetujui{' '}
                  <Link to="/terms" className={authInlineLinkClass}>
                    Ketentuan Layanan
                  </Link>{' '}
                  dan{' '}
                  <Link to="/privacy" className={authInlineLinkClass}>
                    Kebijakan Privasi
                  </Link>{' '}
                  kami.
                </Trans>
              </p>
              <p className={cn(authNoteClass, 'mt-6')}>
                <Trans>
                  Sudah punya akun?{' '}
                  <Link to="/signin" className={authInlineLinkClass}>
                    Masuk
                  </Link>
                </Trans>
              </p>
            </>
          ) : (
            <p className={cn(authNoteClass, 'mt-8')}>
              <Trans>
                Belum punya akun?{' '}
                <Link to="/signup" className={authInlineLinkClass}>
                  Daftar
                </Link>
              </Trans>
            </p>
          )}
        </>
      )}
      {info && <p className="-mt-3 mb-6 text-center text-sm text-muted-foreground">{info}</p>}

      {/* PASSWORD MODE */}
      {mode === 'password' && (
        <>
          <form onSubmit={onPasswordSubmit}>
            <FieldGroup className="gap-4">
              {emailField()}
              <Field>
                <FieldLabel htmlFor="password" className="sr-only">
                  Password
                </FieldLabel>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder={t`Masukkan sandi`}
                    className={cn(authFieldClass, 'pr-10', password.error && 'border-destructive')}
                    value={password.value}
                    onBlur={handlePasswordBlur}
                    onChange={handlePasswordChange}
                    aria-invalid={password.error !== null}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label={showPassword ? t`Sembunyikan password` : t`Tampilkan password`}
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </Field>

              <Button type="submit" className={authButtonClass} disabled={submitting}>
                {submitting && <Spinner data-icon="inline-start" />}
                {submitting ? <Trans>Memproses…</Trans> : <Trans>Masuk</Trans>}
              </Button>
            </FieldGroup>
          </form>

          <div className="mt-6 text-center">
            <Button
              type="button"
              variant="link"
              className={authLinkClass}
              onClick={() => switchMode('reset')}
            >
              <Trans>Lupa sandi?</Trans>
            </Button>
          </div>
          {backLink('choose')}
        </>
      )}

      {/* OTP MODE (passwordless) */}
      {mode === 'otp' && (
        <>
          {!codeSent ? (
            <form onSubmit={onSendCode}>
              <FieldGroup className="gap-4">
                {emailField(true)}
                <Button
                  type="submit"
                  variant="secondary"
                  className={authButtonClass}
                  disabled={submitting}
                >
                  {submitting && <Spinner data-icon="inline-start" />}
                  <Trans>Lanjutkan dengan email</Trans>
                </Button>
              </FieldGroup>
            </form>
          ) : (
            <div className="flex flex-col gap-4">
              {mode === 'otp' && (
                <p className="-mt-3 mb-2 text-balance text-center text-[13px] leading-[19px] text-muted-foreground">
                  <Trans>
                    Kami mengirim email ke <span className="text-foreground">{sentTo}</span>. Buka
                    tautannya, atau masukkan kodenya di sini.
                  </Trans>
                </p>
              )}
              <form onSubmit={onCodeSubmit} className="flex flex-col gap-4">
                <CodeField
                  onChange={(code) => {
                    setOtpCode(code);
                    if (code.length === CODE_LENGTH) void onOtpComplete(code);
                  }}
                  invalid={authError !== null}
                  disabled={submitting}
                />
                <Button
                  type="submit"
                  variant="secondary"
                  className={authButtonClass}
                  disabled={submitting}
                >
                  {submitting && <Spinner data-icon="inline-start" />}
                  <Trans>Lanjutkan dengan kode</Trans>
                </Button>
              </form>
              <div className="text-center">
                <Button
                  type="button"
                  variant="link"
                  className={authLinkClass}
                  onClick={() => void onResend()}
                  disabled={cooldown > 0 || submitting}
                >
                  {cooldown > 0 ? (
                    <Trans>Kirim ulang kode ({cooldown}s)</Trans>
                  ) : (
                    <Trans>Kirim ulang kode</Trans>
                  )}
                </Button>
              </div>
            </div>
          )}

          {backLink('choose')}
        </>
      )}

      {/* RESET MODE */}
      {mode === 'reset' && (
        <>
          {!codeSent ? (
            <form onSubmit={onSendCode}>
              <FieldGroup className="gap-4">
                {emailField(true)}
                <Button
                  type="submit"
                  className={authButtonClass}
                  disabled={submitting || email.value.length === 0}
                >
                  {submitting && <Spinner data-icon="inline-start" />}
                  <Trans>Kirim kode reset</Trans>
                </Button>
              </FieldGroup>
            </form>
          ) : (
            <form onSubmit={onResetSubmit}>
              <FieldGroup className="gap-4">
                <div className="space-y-2">
                  <p className="text-center text-sm text-muted-foreground">
                    <Trans>Masukkan kode</Trans>
                  </p>
                  <CodeField onChange={setResetCode} disabled={submitting} />
                </div>
                <Field>
                  <FieldLabel htmlFor="new-password">
                    <Trans>Sandi baru</Trans>
                  </FieldLabel>
                  <div className="relative">
                    <Input
                      id="new-password"
                      name="new-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder={t`Minimal 8 karakter`}
                      className={cn(
                        authFieldClass,
                        'pr-10',
                        newPassword.error && 'border-destructive'
                      )}
                      value={newPassword.value}
                      onBlur={handleNewPasswordBlur}
                      onChange={handleNewPasswordChange}
                      aria-invalid={newPassword.error !== null}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      aria-label={showPassword ? t`Sembunyikan password` : t`Tampilkan password`}
                    >
                      {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </Field>
                <Button type="submit" className={authButtonClass} disabled={submitting}>
                  {submitting && <Spinner data-icon="inline-start" />}
                  <Trans>Atur ulang sandi</Trans>
                </Button>
                <div className="text-center">
                  <Button
                    type="button"
                    variant="link"
                    className={authLinkClass}
                    onClick={() => void onResend()}
                    disabled={cooldown > 0 || submitting}
                  >
                    {cooldown > 0 ? (
                      <Trans>Kirim ulang kode ({cooldown}s)</Trans>
                    ) : (
                      <Trans>Kirim ulang kode</Trans>
                    )}
                  </Button>
                </div>
              </FieldGroup>
            </form>
          )}

          {backLink('password')}
        </>
      )}
    </AuthCard>
  );
}
