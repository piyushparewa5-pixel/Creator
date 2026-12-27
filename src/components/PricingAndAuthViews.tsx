import { User } from 'firebase/auth';
import {
  Check,
  Crown,
  Lock,
  LogIn,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useState } from 'react';
import {
  FREE_MEMBER_DAILY_LIMIT,
  GUEST_DAILY_LIMIT,
} from '../hooks/useAccountQuota';
import { BillingCycle, PlanTier } from '../types/creator';

// ---------------------------------------------------------------------------
// PRICING & SUBSCRIPTION MANAGEMENT VIEW
// ---------------------------------------------------------------------------

interface PricingViewProps {
  user: User | null;
  planTier: PlanTier;
  billingCycle: BillingCycle;
  usedToday: number;
  dailyLimit: number;
  authBusy: boolean;
  onSignIn: () => Promise<boolean>;
  onSelectProPlan: (cycle: BillingCycle) => Promise<boolean | undefined>;
  onCancelProPlan: () => Promise<boolean | undefined>;
  onNotify: (msg: string) => void;
}

export function PricingView({
  user,
  planTier,
  billingCycle,
  usedToday,
  dailyLimit,
  authBusy,
  onSignIn,
  onSelectProPlan,
  onCancelProPlan,
  onNotify,
}: PricingViewProps) {
  const [selectedCycle, setSelectedCycle] = useState<BillingCycle>(billingCycle);
  const [updatingPlan, setUpdatingPlan] = useState(false);

  const handleActivatePro = async () => {
    if (!user) {
      const ok = await onSignIn();
      if (!ok) {
        onNotify('Sign in with Google first to activate a subscription.');
        return;
      }
    }
    setUpdatingPlan(true);
    try {
      await onSelectProPlan(selectedCycle);
      onNotify(`Pro Creator (${selectedCycle}) plan activated.`);
    } finally {
      setUpdatingPlan(false);
    }
  };

  const handleDowngrade = async () => {
    setUpdatingPlan(true);
    try {
      await onCancelProPlan();
      onNotify('Subscription canceled. Your account is now on the Free Creator plan.');
    } finally {
      setUpdatingPlan(false);
    }
  };

  const proPrice = selectedCycle === 'annual' ? '$6.50' : '$9';
  const proNote =
    selectedCycle === 'annual'
      ? 'Billed $78/year · Save 27%'
      : 'Billed monthly · Cancel anytime';

  return (
    <div className="space-y-8 animate-enter">
      {/* Header + Billing Cycle Switch */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
            Plans, Usage Limits &amp; Subscriptions
          </p>
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white">
            Start Free. Upgrade When You Scale.
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            Try every generator immediately as a guest, sign in with Google to triple your daily limit and sync projects to the cloud, or unlock unlimited daily generations with Pro Creator.
          </p>
        </div>

        <div
          role="group"
          aria-label="Billing cycle"
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.09] w-fit shrink-0"
        >
          <button
            type="button"
            onClick={() => setSelectedCycle('monthly')}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
              selectedCycle === 'monthly'
                ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setSelectedCycle('annual')}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
              selectedCycle === 'annual'
                ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Annual (Save 27%)
          </button>
        </div>
      </div>

      {/* Active Account Usage Banner */}
      <div className="rounded-2xl p-5 studio-glass border border-slate-200 dark:border-white/[0.09] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
            Current Status ·{' '}
            {planTier === 'pro'
              ? 'Pro Creator Active'
              : planTier === 'free'
                ? 'Free Member (Signed In)'
                : 'Guest Session'}
          </p>
          <p className="text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
            {dailyLimit === Infinity
              ? `Unlimited generations enabled (${usedToday} generated today)`
              : `${usedToday} of ${dailyLimit} daily free generations used today`}
          </p>
        </div>

        {!user ? (
          <button
            type="button"
            disabled={authBusy}
            onClick={async () => {
              const ok = await onSignIn();
              if (ok) onNotify('Signed in with Google.');
            }}
            className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 whitespace-nowrap"
          >
            <LogIn className="w-4 h-4" />
            {authBusy ? 'Signing in...' : 'Sign In with Google'}
          </button>
        ) : (
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
            Signed in as <span className="font-medium text-slate-900 dark:text-white">{user.email}</span>
          </p>
        )}
      </div>

      {/* 3-Tier Plan Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {/* Tier 1: Guest */}
        <article className="rounded-2xl p-6 studio-glass border border-slate-200 dark:border-white/[0.09] flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                For quick one-off tests
              </p>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-1">
                Guest Free Access
              </h2>
            </div>

            <div>
              <p className="font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                $0
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                No sign-in required · Resets daily
              </p>
            </div>

            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300 pt-2">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                <span>{GUEST_DAILY_LIMIT} free generations per day</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                <span>Access to all 11 creative tools</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                <span>Copy &amp; TXT download exports</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                <span>Browser-local history &amp; preferences</span>
              </li>
            </ul>
          </div>

          <div className="h-10 px-4 rounded-xl border border-slate-200 dark:border-white/10 flex items-center justify-center text-xs font-medium text-slate-500 dark:text-slate-400">
            {planTier === 'guest' ? 'Current Tier' : 'Included Automatically'}
          </div>
        </article>

        {/* Tier 2: Free Member (Google Login) */}
        <article className="rounded-2xl p-6 studio-glass border border-slate-200 dark:border-white/[0.09] flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div>
              <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                For consistent solo creators
              </p>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-1">
                Free Creator Account
              </h2>
            </div>

            <div>
              <p className="font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                $0
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Free forever with Google Sign-In
              </p>
            </div>

            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300 pt-2">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                <span>{FREE_MEMBER_DAILY_LIMIT} free generations per day</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                <span>Cloud-synced Saved Projects across devices</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                <span>All 11 generators + 6-language YouTube scripts</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                <span>JSON workspace backup &amp; restore</span>
              </li>
            </ul>
          </div>

          {!user ? (
            <button
              type="button"
              disabled={authBusy}
              onClick={async () => {
                const ok = await onSignIn();
                if (ok) onNotify('Welcome! Your 10/day Free Creator quota is active.');
              }}
              className="h-11 px-4 rounded-xl text-sm font-semibold border border-indigo-500/40 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/10 transition-colors"
            >
              {authBusy ? 'Signing in...' : 'Sign In Free with Google'}
            </button>
          ) : planTier === 'free' ? (
            <div className="h-11 px-4 rounded-xl bg-slate-100 dark:bg-white/[0.06] flex items-center justify-center text-xs font-semibold text-slate-700 dark:text-slate-200">
              Your Active Free Plan
            </div>
          ) : (
            <button
              type="button"
              disabled={updatingPlan}
              onClick={handleDowngrade}
              className="h-11 px-4 rounded-xl text-xs font-medium border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
            >
              Switch Back to Free Plan
            </button>
          )}
        </article>

        {/* Tier 3: Pro Creator Subscription */}
        <article className="rounded-2xl p-6 studio-glass border border-indigo-500/45 bg-gradient-to-b from-indigo-600/[0.07] to-blue-600/[0.03] flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-indigo-600 dark:text-indigo-300">
                  For daily channels &amp; agencies
                </p>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-1">
                  Pro Creator
                </h2>
              </div>
              <Crown className="w-5 h-5 text-indigo-500 shrink-0" />
            </div>

            <div>
              <div className="flex items-baseline gap-1.5">
                <p className="font-display text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                  {proPrice}
                </p>
                <span className="text-xs text-slate-500 dark:text-slate-400">/ month</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {proNote}
              </p>
            </div>

            <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-200 pt-2">
              <li className="flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                <span>Unlimited daily generations across all 11 tools</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                <span>Unlimited cloud-synced Saved Projects</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                <span>Priority access to new generators &amp; story packs</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                <span>Full commercial usage rights</span>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            {planTier === 'pro' ? (
              <button
                type="button"
                disabled={updatingPlan}
                onClick={handleDowngrade}
                className="w-full h-11 px-4 rounded-xl text-sm font-medium border border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:bg-white/10 transition-colors"
              >
                {updatingPlan ? 'Updating...' : 'Cancel Pro Subscription'}
              </button>
            ) : (
              <button
                type="button"
                disabled={updatingPlan || authBusy}
                onClick={handleActivatePro}
                className="w-full h-11 px-5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 shadow-md transition-all"
              >
                {updatingPlan
                  ? 'Activating Pro...'
                  : user
                    ? 'Activate Pro Creator'
                    : 'Sign In & Activate Pro'}
              </button>
            )}
            <p className="text-[11px] text-center text-slate-500 dark:text-slate-400 leading-snug">
              Instant subscription state saved to your account. No card details collected in preview mode.
            </p>
          </div>
        </article>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// AUTH & UPGRADE MODAL
// ---------------------------------------------------------------------------

interface AuthModalProps {
  open: boolean;
  reason?: 'login' | 'quota';
  user: User | null;
  authBusy: boolean;
  onClose: () => void;
  onSignIn: () => Promise<boolean>;
  onOpenPricing: () => void;
}

export function AuthModal({
  open,
  reason = 'login',
  user,
  authBusy,
  onClose,
  onSignIn,
  onOpenPricing,
}: AuthModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-enter"
    >
      <div className="relative w-full max-w-md rounded-2xl p-6 studio-glass border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0D101B] shadow-2xl space-y-5">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sign in dialog"
          className="absolute top-4 right-4 h-8 w-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="space-y-2 pr-6">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-indigo-600 dark:text-indigo-400">
            {reason === 'quota' ? (
              <Lock className="w-4 h-4" />
            ) : (
              <ShieldCheck className="w-4 h-4" />
            )}
            <span>
              {reason === 'quota' ? 'Daily Free Limit Reached' : 'Creator Account Sign-In'}
            </span>
          </div>

          <h2
            id="auth-modal-title"
            className="font-display text-xl font-bold text-slate-900 dark:text-white"
          >
            {reason === 'quota'
              ? user
                ? 'Upgrade to Pro for Unlimited Generations'
                : 'Sign In Free for 10 Daily Generations'
              : 'Sign In to Sync Your Studio'}
          </h2>

          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {reason === 'quota'
              ? user
                ? `You have used all ${FREE_MEMBER_DAILY_LIMIT} free generations for today. Upgrade to Pro Creator for unlimited daily scripts, stories, and titles.`
                : `Guest sessions include ${GUEST_DAILY_LIMIT} free generations per day. Sign in free with Google to unlock ${FREE_MEMBER_DAILY_LIMIT}/day and cloud project syncing.`
              : 'Sign in with Google to raise your daily free quota from 3 to 10 generations/day, sync Saved Projects across devices, or manage a Pro subscription.'}
          </p>
        </div>

        <div className="space-y-3">
          {!user && (
            <button
              type="button"
              disabled={authBusy}
              onClick={async () => {
                const ok = await onSignIn();
                if (ok) onClose();
              }}
              className="w-full h-11 px-5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              {authBusy ? 'Connecting to Google...' : 'Continue with Google'}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenPricing();
            }}
            className="w-full h-11 px-5 rounded-xl text-sm font-medium border border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] flex items-center justify-center gap-2"
          >
            <Crown className="w-4 h-4 text-indigo-500" />
            View Free &amp; Pro Subscription Plans
          </button>
        </div>
      </div>
    </div>
  );
}
