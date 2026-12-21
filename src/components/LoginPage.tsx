import React, { useState } from 'react';
import { Eye, EyeOff, KeyRound, Lock, ArrowRight, CheckCircle2, X } from 'lucide-react';

interface LoginPageProps {
  onSignIn: (payload: { email: string; remember: boolean; method: 'password' | 'sso' }) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onSignIn }) => {
  const [email, setEmail] = useState('analyst@meridian-sec.io');
  const [password, setPassword] = useState('••••••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberWorkstation, setRememberWorkstation] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('analyst@meridian-sec.io');
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim()) {
      setError('Enter your authorised email or analyst username.');
      return;
    }
    if (!password.trim()) {
      setError('Enter your workspace passphrase.');
      return;
    }

    setIsSubmitting(true);
    window.setTimeout(() => {
      setIsSubmitting(false);
      onSignIn({ email: email.trim(), remember: rememberWorkstation, method: 'password' });
    }, 320);
  };

  const handleSsoSignIn = () => {
    setError(null);
    setIsSubmitting(true);
    window.setTimeout(() => {
      setIsSubmitting(false);
      onSignIn({ email: email.trim() || 'analyst@meridian-sec.io', remember: rememberWorkstation, method: 'sso' });
    }, 320);
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;
    setResetSent(true);
  };

  return (
    <div className="relative min-h-screen w-full bg-[#0b0f19] text-on-surface flex flex-col items-center justify-center p-lg overflow-hidden">
      {/* Subtle dark grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(31, 41, 55, 0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(31, 41, 55, 0.35) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
          maskImage: 'radial-gradient(ellipse 70% 65% at 50% 50%, black 25%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 70% 65% at 50% 50%, black 25%, transparent 100%)',
        }}
      />

      {/* Faint network-node geometric pattern */}
      <svg
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 w-full h-full opacity-[0.14]"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <g stroke="#334155" strokeWidth="1">
          <line x1="140" y1="180" x2="340" y2="270" />
          <line x1="340" y1="270" x2="290" y2="510" />
          <line x1="290" y1="510" x2="480" y2="690" />
          <line x1="140" y1="180" x2="490" y2="110" />
          <line x1="1300" y1="210" x2="1080" y2="300" />
          <line x1="1080" y1="300" x2="1160" y2="560" />
          <line x1="1160" y1="560" x2="960" y2="730" />
          <line x1="1300" y1="210" x2="980" y2="130" />
          <line x1="340" y1="270" x2="490" y2="110" strokeDasharray="4 6" />
          <line x1="1080" y1="300" x2="980" y2="130" strokeDasharray="4 6" />
        </g>
        <g fill="#06b6d4">
          <circle cx="140" cy="180" r="3" />
          <circle cx="340" cy="270" r="3.5" />
          <circle cx="290" cy="510" r="2.5" />
          <circle cx="480" cy="690" r="3" />
          <circle cx="490" cy="110" r="2.5" />
          <circle cx="1300" cy="210" r="3" />
          <circle cx="1080" cy="300" r="3.5" />
          <circle cx="1160" cy="560" r="2.5" />
          <circle cx="960" cy="730" r="3" />
          <circle cx="980" cy="130" r="2.5" />
        </g>
      </svg>

      {/* Main Centered Auth Card */}
      <main className="relative z-10 w-full max-w-[420px] flex flex-col items-center gap-lg tf-page-enter">
        <section
          aria-label="Workspace authentication"
          className="w-full bg-[#111827] border border-[#1f2937] rounded-lg shadow-2xl shadow-black/40 p-xl flex flex-col gap-lg"
        >
          {/* Logo Mark & Subtitle */}
          <header className="flex flex-col items-center text-center gap-sm pt-xs">
            <div className="flex items-center gap-md">
              <svg
                width="34"
                height="34"
                viewBox="0 0 28 28"
                fill="none"
                aria-hidden="true"
                className="shrink-0"
              >
                <rect
                  x="2"
                  y="2"
                  width="24"
                  height="24"
                  rx="5"
                  fill="#0b0f19"
                  stroke="#1f2937"
                  strokeWidth="1.2"
                />
                <path
                  d="M14 6.5L20.5 10.25V17.75L14 21.5L7.5 17.75V10.25L14 6.5Z"
                  stroke="#06b6d4"
                  strokeWidth="1.5"
                />
                <circle cx="14" cy="14" r="2.2" fill="#36B8A0" />
                <path
                  d="M14 6.5V11.8M20.5 17.75L15.9 15.1M7.5 17.75L12.1 15.1"
                  stroke="#06b6d4"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </svg>
              <span className="font-headline text-[19px] font-semibold tracking-[0.14em] text-[#f3f4f6]">
                TRACEFUSION
              </span>
            </div>
            <p className="font-mono text-[11px] tracking-[0.16em] text-[#06b6d4]">
              AUTHORIZED ACCESS ONLY
            </p>
            <p className="font-body text-[12px] text-[#9ca3af]">
              Attack Surface Intelligence &amp; Digital Forensics
            </p>
          </header>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-md" noValidate>
            <label className="flex flex-col gap-xs">
              <span className="font-label text-[12px] font-medium text-[#d1d5db]">
                Email / Username
              </span>
              <input
                type="text"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="analyst@meridian-sec.io"
                className="w-full px-md py-[10px] rounded bg-[#0b0f19] border border-[#1f2937] text-[13px] font-mono text-[#f3f4f6] placeholder-[#6b7280] focus:outline-none focus:border-[#06b6d4] focus-visible:ring-1 focus-visible:ring-[#06b6d4] transition-colors"
              />
            </label>

            <label className="flex flex-col gap-xs">
              <span className="font-label text-[12px] font-medium text-[#d1d5db]">
                Password
              </span>
              <div className="relative flex items-center">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full pl-md pr-10 py-[10px] rounded bg-[#0b0f19] border border-[#1f2937] text-[13px] font-mono text-[#f3f4f6] placeholder-[#6b7280] focus:outline-none focus:border-[#06b6d4] focus-visible:ring-1 focus-visible:ring-[#06b6d4] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 p-1 rounded text-[#6b7280] hover:text-[#e5e7eb] transition-colors cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[#06b6d4]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </label>

            {/* Remember + Forgot Password */}
            <div className="flex items-center justify-between gap-sm pt-xs">
              <label className="inline-flex items-center gap-sm text-[12px] text-[#9ca3af] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberWorkstation}
                  onChange={(e) => setRememberWorkstation(e.target.checked)}
                  className="w-3.5 h-3.5 rounded border-[#374151] bg-[#0b0f19] accent-[#06b6d4] cursor-pointer"
                />
                <span>Remember this workstation</span>
              </label>

              <button
                type="button"
                onClick={() => {
                  setResetEmail(email);
                  setResetSent(false);
                  setForgotOpen(true);
                }}
                className="text-[12px] text-[#06b6d4] hover:text-[#22d3ee] hover:underline transition-colors cursor-pointer whitespace-nowrap"
              >
                Forgot password?
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="px-md py-sm rounded bg-[#450a0a]/60 border border-[#ef4444]/40 text-[12px] text-[#fecaca]"
              >
                {error}
              </div>
            )}

            {/* Primary Cyan Sign In CTA */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-xs w-full inline-flex items-center justify-center gap-sm px-lg py-[10px] rounded bg-[#06b6d4] text-[#042f2e] font-label text-[13px] font-semibold hover:bg-[#08c8e8] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#06b6d4] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111827]"
            >
              <span>{isSubmitting ? 'Authenticating...' : 'Sign In to Workspace'}</span>
              {!isSubmitting && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
            </button>
          </form>

          {/* Compact Divider */}
          <div className="flex items-center gap-md">
            <div className="flex-1 h-px bg-[#1f2937]" />
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#6b7280]">
              or
            </span>
            <div className="flex-1 h-px bg-[#1f2937]" />
          </div>

          {/* Single Secondary Option: SSO / Passkey */}
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleSsoSignIn}
            className="w-full inline-flex items-center justify-center gap-sm px-lg py-[10px] rounded bg-[#0b0f19] border border-[#1f2937] text-[13px] font-medium text-[#e5e7eb] hover:bg-[#161e2e] hover:border-[#374151] transition-colors cursor-pointer disabled:opacity-70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#06b6d4]"
          >
            <KeyRound className="w-4 h-4 text-[#06b6d4]" aria-hidden="true" />
            <span>Sign in with SSO / Passkey</span>
          </button>

          {/* Subtle Footer Notice Inside Card */}
          <footer className="pt-md border-t border-[#1f2937] flex items-center justify-center gap-xs text-center">
            <Lock className="w-3.5 h-3.5 text-[#6b7280] shrink-0" aria-hidden="true" />
            <p className="text-[11px] text-[#9ca3af]">
              All session activity is logged for chain-of-custody audit.
            </p>
          </footer>
        </section>

        {/* Tiny System Status Bar Below Card */}
        <div
          role="status"
          aria-label="System collector status"
          className="inline-flex items-center gap-sm font-mono text-[11px] text-[#9ca3af] tabular-nums"
        >
          <span className="inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true" />
            <span>Collectors Online 3/3</span>
          </span>
          <span aria-hidden="true" className="text-[#4b5563]">
            ·
          </span>
          <span className="text-[#6b7280]">v1.0-alpha</span>
        </div>
      </main>

      {/* Forgot Password Modal */}
      {forgotOpen && (
        <div className="fixed inset-0 z-50 bg-[#0b0f19]/85 flex items-center justify-center p-lg">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="forgot-modal-title"
            className="w-full max-w-sm bg-[#111827] border border-[#1f2937] rounded-lg shadow-2xl overflow-hidden"
          >
            <header className="px-lg py-md border-b border-[#1f2937] flex items-center justify-between">
              <h2 id="forgot-modal-title" className="font-headline text-[14px] font-semibold text-[#f3f4f6]">
                Credential Recovery
              </h2>
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                aria-label="Close recovery dialog"
                className="p-1 rounded text-[#9ca3af] hover:text-[#f3f4f6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </header>
            <div className="p-lg">
              {resetSent ? (
                <div className="flex flex-col gap-md">
                  <div className="flex items-start gap-sm text-[13px] text-[#d1d5db]">
                    <CheckCircle2 className="w-4 h-4 text-[#06b6d4] mt-0.5 shrink-0" />
                    <p>
                      A signed recovery link request has been logged for{' '}
                      <span className="font-mono text-[#06b6d4]">{resetEmail}</span>. Verify with your workspace administrator if needed.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setForgotOpen(false)}
                    className="w-full py-sm rounded bg-[#06b6d4] text-[#042f2e] text-[12px] font-semibold hover:bg-[#08c8e8] cursor-pointer"
                  >
                    Return to Sign In
                  </button>
                </div>
              ) : (
                <form onSubmit={handleResetSubmit} className="flex flex-col gap-md">
                  <p className="text-[12px] text-[#9ca3af]">
                    Enter your registered analyst email to initiate a hardware-verified password reset.
                  </p>
                  <input
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="analyst@meridian-sec.io"
                    className="w-full px-md py-sm rounded bg-[#0b0f19] border border-[#1f2937] text-[13px] font-mono text-[#f3f4f6] focus:outline-none focus:border-[#06b6d4]"
                  />
                  <div className="flex items-center justify-end gap-sm pt-xs">
                    <button
                      type="button"
                      onClick={() => setForgotOpen(false)}
                      className="px-md py-sm rounded bg-[#0b0f19] border border-[#1f2937] text-[12px] text-[#d1d5db] hover:bg-[#1f2937] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-md py-sm rounded bg-[#06b6d4] text-[#042f2e] text-[12px] font-semibold hover:bg-[#08c8e8] cursor-pointer"
                    >
                      Request Reset
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
