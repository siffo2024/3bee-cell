import { Link } from 'react-router-dom';
import { Facebook, Instagram, Mail, MapPin, QrCode, Sparkles, Youtube } from 'lucide-react';
import { BioLogo } from './BioLogo';
import { CLUB_CONFIG } from '../config/clubConfig';
import { useLanguage } from '../context/LanguageContext';

export function Footer() {
  const { lang, t } = useLanguage();

  return (
    <footer className="border-t border-amber-500/20 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5 space-y-4">
            <BioLogo size="md" dark showFullSubtitle />
            <p className="inline-flex items-center gap-2 rounded-xl border border-amber-400/25 bg-amber-500/10 px-3.5 py-2 text-xs font-bold text-amber-300">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              « {CLUB_CONFIG.slogan[lang]} »
            </p>
            <div className="flex items-start gap-2 text-xs text-slate-400">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span>
                {CLUB_CONFIG.university[lang]} — {CLUB_CONFIG.campus[lang]}
              </span>
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
              {t.footer.navTitle}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-emerald-400 transition-colors">
                  {t.footer.homeMission}
                </Link>
              </li>
              <li>
                <Link to="/cells" className="hover:text-emerald-400 transition-colors">
                  {t.footer.cellsDir}
                </Link>
              </li>
              <li>
                <Link to="/events" className="hover:text-emerald-400 transition-colors">
                  {t.footer.events}
                </Link>
              </li>
              <li>
                <Link to="/links" className="hover:text-emerald-400 transition-colors">
                  {t.footer.linksHub}
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-emerald-400 transition-colors">
                  {t.footer.becomeMember}
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
              {t.footer.socialTitle}
            </h3>
            <div className="flex flex-wrap gap-2.5">
              <a
                href={CLUB_CONFIG.links.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-amber-500/40 hover:text-amber-300 transition-colors"
              >
                <Instagram className="h-4 w-4" />
                Instagram
              </a>
              <a
                href={CLUB_CONFIG.links.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-sky-500/40 hover:text-sky-400 transition-colors"
              >
                <Facebook className="h-4 w-4" />
                Facebook
              </a>
              <a
                href={CLUB_CONFIG.links.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-500/40 hover:text-emerald-400 transition-colors"
              >
                <Youtube className="h-4 w-4" />
                YouTube
              </a>
              <a
                href={CLUB_CONFIG.links.email}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-500/40 hover:text-emerald-400 transition-colors"
              >
                <Mail className="h-4 w-4" />
                {t.footer.email}
              </a>
            </div>
            <div className="pt-2">
              <Link
                to="/portal"
                className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400 hover:text-amber-300 transition-colors"
              >
                <QrCode className="h-4 w-4" />
                {t.footer.portalLink}
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-800/80 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {CLUB_CONFIG.name} — {CLUB_CONFIG.academicSeason}.{' '}
            {t.footer.rights}
          </p>
          <p>{t.footer.builtFor}</p>
        </div>
      </div>
    </footer>
  );
}
