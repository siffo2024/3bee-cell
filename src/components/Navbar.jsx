import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Globe,
  IdCard,
  Link2,
  LogIn,
  LogOut,
  Menu,
  ShieldCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { BioLogo } from './BioLogo';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { getInitials } from '../data/fallbackData';

function LanguageSwitcher({ compact = false }) {
  const { lang, setLang } = useLanguage();
  const items = [
    { code: 'ar', label: 'AR' },
    { code: 'fr', label: 'FR' },
    { code: 'en', label: 'EN' },
  ];

  return (
    <div
      className={`inline-flex items-center rounded-xl border border-slate-200 bg-slate-100/90 p-0.5 ${
        compact ? 'text-[11px]' : 'text-xs'
      }`}
      role="group"
      aria-label="Language switcher"
    >
      {!compact && <Globe className="mx-1.5 h-3.5 w-3.5 text-slate-400" />}
      {items.map((item) => {
        const active = lang === item.code;
        return (
          <button
            key={item.code}
            type="button"
            onClick={() => setLang(item.code)}
            className={`rounded-lg px-2 py-1 font-bold transition-all ${
              active
                ? 'bg-slate-950 text-amber-400 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, profile, isAdmin, isApproved, signOut } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const PUBLIC_NAV = [
    { to: '/', label: t.nav.home, end: true },
    { to: '/cells', label: t.nav.cells, icon: Users },
    { to: '/events', label: t.nav.events, icon: Calendar },
    { to: '/links', label: t.nav.links, icon: Link2 },
  ];

  const handleSignOut = async () => {
    setMobileOpen(false);
    await signOut();
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `px-3 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${
      isActive
        ? 'bg-emerald-500/12 text-emerald-700 ring-1 ring-emerald-500/20'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/88 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        <Link to="/" onClick={() => setMobileOpen(false)} className="shrink-0">
          <BioLogo size="sm" />
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Navigation">
          {PUBLIC_NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={navLinkClass}>
              {item.label}
            </NavLink>
          ))}
          {user && (
            <NavLink to="/portal" className={navLinkClass}>
              <span className="inline-flex items-center gap-1.5">
                <IdCard className="h-4 w-4" />
                {t.nav.portal}
                {isApproved && (
                  <span
                    className="h-2 w-2 rounded-full bg-emerald-500"
                    title={t.nav.approvedTooltip}
                  />
                )}
              </span>
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-amber-600" />
                {t.nav.admin}
              </span>
            </NavLink>
          )}
        </nav>

        {/* Desktop right controls */}
        <div className="hidden lg:flex items-center gap-2.5">
          <LanguageSwitcher />

          {user ? (
            <>
              <Link
                to="/portal"
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/80 py-1.5 ps-1.5 pe-3 text-xs font-semibold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/40 transition-colors"
              >
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={profile.full_name}
                    className="h-7 w-7 rounded-lg object-cover ring-1 ring-slate-200"
                  />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-[11px] font-bold text-amber-400">
                    {getInitials(profile?.full_name || user.email)}
                  </span>
                )}
                <span className="max-w-[115px] truncate">
                  {profile?.full_name || t.nav.myAccount}
                </span>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 transition-colors"
                title={t.nav.logout}
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden xl:inline">{t.nav.logout}</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <LogIn className="h-4 w-4" />
                {t.nav.login}
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700 active:scale-[0.99] transition-all"
              >
                <UserPlus className="h-4 w-4" />
                {t.nav.join}
              </Link>
            </>
          )}
        </div>

        {/* Mobile language switcher + menu button */}
        <div className="flex lg:hidden items-center gap-2">
          <LanguageSwitcher compact />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="Menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pb-5 pt-3 shadow-lg animate-fade-up">
          <div className="flex flex-col gap-1">
            {PUBLIC_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                {item.label}
              </NavLink>
            ))}
            {user && (
              <NavLink
                to="/portal"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                <span className="inline-flex items-center gap-2">
                  <IdCard className="h-4 w-4" />
                  {t.nav.portalFull}
                </span>
              </NavLink>
            )}
            {isAdmin && (
              <NavLink
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-amber-600" />
                  {t.nav.adminFull}
                </span>
              </NavLink>
            )}
          </div>

          <div className="mt-4 border-t border-slate-100 pt-4">
            {user ? (
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">
                    {profile?.full_name || t.nav.myAccount}
                  </p>
                  <p className="truncate text-xs text-slate-500">{user.email}</p>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700"
                >
                  <LogOut className="h-4 w-4" />
                  {t.nav.logout}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700"
                >
                  <LogIn className="h-4 w-4" />
                  {t.nav.login}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm"
                >
                  <UserPlus className="h-4 w-4" />
                  {t.nav.join}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
