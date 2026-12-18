import React, { useEffect, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import html2canvas from 'html2canvas';
import { supabase } from '../config';
import { Lang } from '../types';
import { RegistryPanel } from './RegistryPanel';

interface DossierTabProps {
  user: User | null;
  lang: Lang;
  onLogin: () => Promise<void>;
  onLogout: () => Promise<void>;
  authLoading: boolean;
}

interface PeakDayData {
  date?: string;
  count?: number;
}

interface ReplyPersonData {
  name?: string;
  count?: number;
}

interface TopPostData {
  url?: string;
  reactions?: number;
  text?: string;
  content?: string;
}

interface MemeHitsData {
  uma_horses?: number;
  zov_goida?: number;
  pod_struyu?: number;
  ai_slop?: number;
  numbers_67_550?: number;
}

interface AchievementData {
  id?: string;
  title?: string;
  desc?: string;
}

interface WrappedDossierData {
  last_seen_name?: string;
  threat_level?: string;
  meta?: {
    active_days?: number;
  };
  volume?: {
    rank?: number;
    percentile?: number;
    total_msgs?: number;
    peak_day?: PeakDayData;
  };
  time_vibe?: {
    peak_hour?: number | string;
    night_owl_msgs?: number;
    night_owl_pct?: number;
  };
  social?: {
    top_reply_to?: ReplyPersonData | null;
    top_replied_by?: ReplyPersonData | null;
    reactions_received?: number;
    top_post?: TopPostData | null;
  };
  lexicon_and_lore?: {
    swear_pct?: number;
    caps_pct?: number;
    top_words?: string[];
    meme_hits?: MemeHitsData;
    signature_quote?: string;
  };
  achievements?: AchievementData[];
}

const THREAT_LEVEL_EN: Record<string, string> = {
  'ОСОБО ОПАСНЫЙ ФЛУДЕР': 'HIGH-RISK SPAMMER',
  'КРИТИЧЕСКИЙ ЭЛЕМЕНТ КОНЮШНИ': 'CRITICAL STABLE THREAT',
  'КРИТИЧЕСКАЯ УГРОЗА': 'CRITICAL THREAT',
  'ВЫСОКАЯ УГРОЗА': 'HIGH THREAT',
  'СРЕДНЯЯ УГРОЗА': 'MODERATE THREAT',
  'МИНИМАЛЬНАЯ УГРОЗА': 'LOW THREAT',
  'ШТАТНЫЙ ОПЕРАТИВНИК': 'STAFF OPERATIVE',
  'ПОДОЗРИТЕЛЬНАЯ АКТИВНОСТЬ': 'SUSPICIOUS ACTIVITY',
  'АКТИВНЫЙ РЕЗИДЕНТ': 'ACTIVE RESIDENT',
  'ВЕТЕРАН КОНЮШНИ': 'STABLE VETERAN',
  'НОЧНОЙ НАБЛЮДАТЕЛЬ': 'NIGHT OBSERVER',
  'ТИХИЙ НАБЛЮДАТЕЛЬ': 'SILENT OBSERVER',
  'РЯДОВОЙ УЧАСТНИК': 'REGULAR MEMBER',
  'ДЕЖУРНЫЙ ПО ЧАТУ': 'CHAT DUTY OFFICER',
  'МЕСТНЫЙ ЛЕГЕНДАРНЫЙ ЭЛЕМЕНТ': 'LOCAL LEGENDARY SUBJECT',
  'НЕОПОЗНАННЫЙ АГЕНТ': 'UNIDENTIFIED AGENT',
  'СПЯЩИЙ АГЕНТ': 'SLEEPER AGENT',
};

const ACHIEVEMENT_EN_BY_ID: Record<string, { title: string; desc: string }> = {
  top_1_pct: {
    title: 'ARTICLE: TOP 1% OF THE STABLE',
    desc: 'Outposted 99% of the server across 2026.',
  },
  night_owl: {
    title: 'ARTICLE: NIGHT SHIFT RESIDENT',
    desc: 'Heavy chat activity logged during the 02:00–05:59 graveyard shift.',
  },
  ivangpt: {
    title: 'ARTICLE: IVAN / WALL OF TEXT',
    desc: 'Known for writing massive multi-paragraph manifestos.',
  },
  sailor: {
    title: 'ARTICLE: SAILOR MOUTH',
    desc: 'Elevated profanity ratio recorded across 2026 messages.',
  },
  horse_lord: {
    title: 'ARTICLE: HORSE LORD',
    desc: 'High frequency of Umamusume / horse-girl lore mentions.',
  },
  goida_enjoyer: {
    title: 'ARTICLE: GOYDA / ZOV ENJOYER',
    desc: 'Frequent Goyda and ZOV terminology logged in chat.',
  },
  polyglot: {
    title: 'ARTICLE: INTERNATIONAL POLYGLOT',
    desc: 'Active cross-language communication across server channels.',
  },
  memer: {
    title: 'ARTICLE: CHRONIC MEMER',
    desc: 'High concentration of meme references and reactions.',
  },
  ninja: {
    title: 'ARTICLE: SILENT NINJA',
    desc: 'Minimal public output; operates primarily from the shadows.',
  },
};

function translateThreatLevel(level: string | undefined, lang: Lang): string {
  if (!level) {
    return lang === 'en' ? 'FILE ACTIVE' : 'ДЕЛО АКТИВНО';
  }
  if (lang === 'ru') return level;
  const normalized = level.trim().toUpperCase();
  if (THREAT_LEVEL_EN[normalized]) return THREAT_LEVEL_EN[normalized];
  if (normalized.includes('ФЛУДЕР')) return 'HIGH-RISK SPAMMER';
  if (normalized.includes('КРИТИЧЕСК')) return 'CRITICAL STABLE THREAT';
  if (normalized.includes('ОПАСН')) return 'HIGH THREAT';
  if (normalized.includes('ВЕТЕРАН')) return 'STABLE VETERAN';
  if (normalized.includes('НАБЛЮДАТЕЛЬ')) return 'OBSERVER';
  return level;
}

function normalizeWrappedPayload(raw: unknown): WrappedDossierData | null {
  if (!raw) return null;
  let parsed: unknown = raw;
  if (typeof parsed === 'string') {
    try {
      parsed = JSON.parse(parsed);
    } catch {
      return null;
    }
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return null;
  }
  const obj = parsed as Record<string, unknown>;
  if (
    !obj.volume &&
    !obj.meta &&
    !obj.time_vibe &&
    !obj.social &&
    !obj.lexicon_and_lore &&
    obj.data &&
    typeof obj.data === 'object' &&
    !Array.isArray(obj.data)
  ) {
    return obj.data as WrappedDossierData;
  }
  return obj as WrappedDossierData;
}

function fmtNum(val: number | undefined | null, lang: Lang): string {
  if (typeof val !== 'number' || !Number.isFinite(val)) return '—';
  return val.toLocaleString(lang === 'en' ? 'en-US' : 'ru-RU');
}

function fmtPct(val: number | undefined | null): string {
  if (typeof val !== 'number' || !Number.isFinite(val)) return '—';
  return Number.isInteger(val) ? `${val}%` : `${val.toFixed(1)}%`;
}

function fmtHour(val: number | string | undefined | null): string {
  if (val === undefined || val === null || val === '') return '—';
  if (typeof val === 'number' && Number.isFinite(val)) {
    return `${String(val).padStart(2, '0')}:00`;
  }
  const str = String(val).trim();
  if (/^\d{1,2}$/.test(str)) {
    return `${str.padStart(2, '0')}:00`;
  }
  return str;
}

function fmtPerson(person: ReplyPersonData | null | undefined, lang: Lang): string {
  if (!person || !person.name) return '—';
  if (typeof person.count === 'number') {
    return `${person.name} (${person.count.toLocaleString(lang === 'en' ? 'en-US' : 'ru-RU')})`;
  }
  return person.name;
}

export const DossierTab: React.FC<DossierTabProps> = ({
  user,
  lang,
  onLogin,
  onLogout,
  authLoading,
}) => {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [wrappedData, setWrappedData] = useState<WrappedDossierData | null>(null);
  const [fetchedForId, setFetchedForId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [showLookup, setShowLookup] = useState(false);
  const [lookupInput, setLookupInput] = useState('');
  const [lookupValidation, setLookupValidation] = useState<string | null>(null);
  const [targetDiscordId, setTargetDiscordId] = useState<string | null>(null);
  const dossierCardRef = useRef<HTMLDivElement>(null);

  // CRITICAL: Use Discord provider_id or identities[0].id — NEVER user.id (Supabase UUID)
  const discordId =
    (user?.user_metadata?.provider_id as string | undefined) ||
    user?.identities?.[0]?.id ||
    null;

  const activeDiscordId = user ? targetDiscordId || discordId : null;
  const isViewingOther = Boolean(user && targetDiscordId && targetDiscordId !== discordId);

  const fallbackName = isViewingOther
    ? lang === 'en'
      ? `SUBJECT ${activeDiscordId}`
      : `ФИГУРАНТ ${activeDiscordId}`
    : (user?.user_metadata?.full_name as string | undefined) ||
      (user?.user_metadata?.name as string | undefined) ||
      (user?.user_metadata?.preferred_username as string | undefined) ||
      (lang === 'en' ? 'STABLE AGENT' : 'АГЕНТ КОНЮШНИ');

  const avatarUrl = isViewingOther
    ? ''
    : (user?.user_metadata?.avatar_url as string | undefined) || '';

  useEffect(() => {
    if (!user) {
      setTargetDiscordId(null);
      setShowLookup(false);
      setLookupInput('');
      setLookupValidation(null);
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    async function loadWrapped() {
      if (!user || !activeDiscordId) {
        setWrappedData(null);
        setFetchedForId(null);
        return;
      }
      setLoading(true);
      setErrorMsg(null);

      try {
        const { data, error } = await supabase
          .from('user_wrapped')
          .select('data')
          .eq('discord_id', String(activeDiscordId))
          .maybeSingle();

        if (!active) return;

        if (error) {
          setErrorMsg(error.message);
          setWrappedData(null);
        } else {
          setWrappedData(normalizeWrappedPayload(data?.data));
          setFetchedForId(String(activeDiscordId));
        }
      } catch (err) {
        if (!active) return;
        setErrorMsg(
          err instanceof Error
            ? err.message
            : lang === 'en'
              ? 'Database query failed'
              : 'Ошибка запроса к базе данных'
        );
        setWrappedData(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadWrapped();
    return () => {
      active = false;
    };
  }, [user, activeDiscordId, lang]);

  const handleLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const cleaned = lookupInput.trim();
    if (!cleaned) {
      setLookupValidation(
        lang === 'en' ? 'Enter a Discord ID to search.' : 'Введите Discord ID для поиска.'
      );
      return;
    }
    if (!/^\d{5,25}$/.test(cleaned)) {
      setLookupValidation(
        lang === 'en'
          ? 'Discord ID must contain only digits (5–25 characters).'
          : 'Discord ID должен состоять только из цифр (от 5 до 25 символов).'
      );
      return;
    }
    setLookupValidation(null);
    setTargetDiscordId(cleaned === discordId ? null : cleaned);
  };

  const handleResetToSelf = () => {
    setTargetDiscordId(null);
    setLookupValidation(null);
  };

  const handleDownloadPng = async () => {
    if (!dossierCardRef.current) return;
    setExporting(true);
    try {
      const canvas = await html2canvas(dossierCardRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
      });
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `wgnr-dossier-${activeDiscordId || '0000'}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? `${lang === 'en' ? 'PNG export error:' : 'Ошибка экспорта PNG:'} ${err.message}`
          : lang === 'en'
            ? 'Failed to generate PNG'
            : 'Не удалось сформировать PNG'
      );
    } finally {
      setExporting(false);
    }
  };

  if (!user) {
    return (
      <RegistryPanel
        title={lang === 'en' ? 'PERSONAL FILE // AUTHENTICATION' : 'ЛИЧНОЕ ДЕЛО // АВТОРИЗАЦИЯ'}
        rightLabel="DISCORD OAUTH2"
      >
        <div className="border border-[#0b5da7] bg-[#f8fafc] p-5 text-center space-y-3">
          <div className="inline-block border-2 border-[#d90000] text-[#d90000] px-3 py-1.5 font-registry-mono text-[12px] font-bold uppercase leading-[1.3]">
            {lang === 'en' ? 'RESTRICTED ACCESS' : 'ДОСТУП ОГРАНИЧЕН'}
          </div>
          <h3 className="text-[15px] font-bold text-[#00205b]">
            {lang === 'en'
              ? 'DISCORD IDENTIFICATION REQUIRED'
              : 'ТРЕБУЕТСЯ ИДЕНТИФИКАЦИЯ ЧЕРЕЗ DISCORD'}
          </h3>
          <p className="text-[12.5px] text-[#374151] max-w-lg mx-auto">
            {lang === 'en'
              ? 'Sign in with your Discord account (scope: identify) so the registry can extract your real Discord ID and retrieve your 2026 personal file from the WGNR archive.'
              : 'Войдите через свой аккаунт Discord (scope: identify), чтобы система извлекла ваш реальный Discord ID и подняла персональное личное дело из архива WGNR за 2026 год.'}
          </p>
          <div>
            <button
              type="button"
              disabled={authLoading}
              onClick={onLogin}
              className="px-5 py-2.5 bg-[#00205b] hover:bg-[#0b5da7] text-[#ffd100] font-bold uppercase text-[12px] border border-[#00205b] cursor-pointer disabled:opacity-60 leading-[1.3]"
            >
              {authLoading
                ? lang === 'en'
                  ? 'REDIRECTING...'
                  : 'ПЕРЕАДРЕСАЦИЯ...'
                : lang === 'en'
                  ? '[ SIGN IN WITH DISCORD ]'
                  : '[ ВОЙТИ ЧЕРЕЗ DISCORD ]'}
            </button>
          </div>
        </div>
      </RegistryPanel>
    );
  }

  const isSleeper = !loading && fetchedForId && wrappedData === null && !errorMsg;
  const d = wrappedData;

  const subjectName = d?.last_seen_name || fallbackName;
  const headerStampText = isSleeper
    ? lang === 'en'
      ? 'FILE #0000'
      : 'ДЕЛО №0000'
    : translateThreatLevel(d?.threat_level, lang);

  const msgUnit = lang === 'en' ? 'msgs' : 'соо';

  const peakDayStr = d?.volume?.peak_day?.date
    ? `${d.volume.peak_day.date}${
        typeof d.volume.peak_day.count === 'number'
          ? ` (${d.volume.peak_day.count.toLocaleString(lang === 'en' ? 'en-US' : 'ru-RU')} ${msgUnit})`
          : ''
      }`
    : '—';

  const nightShiftStr =
    typeof d?.time_vibe?.night_owl_msgs === 'number'
      ? `${d.time_vibe.night_owl_msgs.toLocaleString(lang === 'en' ? 'en-US' : 'ru-RU')} ${msgUnit}${
          typeof d.time_vibe.night_owl_pct === 'number'
            ? ` (${fmtPct(d.time_vibe.night_owl_pct)})`
            : ''
        }`
      : typeof d?.time_vibe?.night_owl_pct === 'number'
        ? fmtPct(d.time_vibe.night_owl_pct)
        : '—';

  const memeHits = d?.lexicon_and_lore?.meme_hits;
  const memeCounters: Array<{ label: string; value: number }> = [
    { label: lang === 'en' ? 'Uma / Horses' : 'Ума/лошади', value: memeHits?.uma_horses ?? 0 },
    { label: lang === 'en' ? 'Goyda / ZOV' : 'Гойда/ZOV', value: memeHits?.zov_goida ?? 0 },
    { label: lang === 'en' ? 'Pod Struyu' : 'Под струю', value: memeHits?.pod_struyu ?? 0 },
    { label: lang === 'en' ? 'AI Slop' : 'Нейрослоп', value: memeHits?.ai_slop ?? 0 },
    { label: '67/550', value: memeHits?.numbers_67_550 ?? 0 },
  ];

  const topWords = Array.isArray(d?.lexicon_and_lore?.top_words)
    ? d.lexicon_and_lore.top_words
    : [];

  const achievements = Array.isArray(d?.achievements)
    ? d.achievements
        .filter((a) => a && (a.title || a.desc || a.id))
        .map((a) => {
          if (lang === 'en' && a.id && ACHIEVEMENT_EN_BY_ID[a.id]) {
            return {
              title: ACHIEVEMENT_EN_BY_ID[a.id].title,
              desc: ACHIEVEMENT_EN_BY_ID[a.id].desc,
            };
          }
          return {
            title: a.title || (lang === 'en' ? 'ARTICLE' : 'СТАТЬЯ'),
            desc: a.desc || '',
          };
        })
    : [];

  const topPost = d?.social?.top_post;
  const topPostPreview = topPost?.text || topPost?.content;

  return (
    <div className="space-y-4">
      <RegistryPanel
        title={lang === 'en' ? 'PERSONAL FILE // DB RECORD' : 'ЛИЧНОЕ ДЕЛО ФИГУРАНТА // ВЫПИСКА ИЗ БД'}
        rightLabel={activeDiscordId ? `ID: ${activeDiscordId}` : 'NO PROVIDER ID'}
      >
        {/* Action Bar */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2 pb-3 mb-3 border-b border-[#d1dbe6]">
          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2">
            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={loading || exporting}
              className="w-full sm:w-auto px-3 py-2 sm:py-1.5 bg-[#0b5da7] hover:bg-[#00205b] text-white font-bold uppercase text-[11.5px] border border-[#00205b] cursor-pointer disabled:opacity-60 leading-[1.3]"
            >
              {exporting
                ? lang === 'en'
                  ? 'EXPORTING PNG...'
                  : 'ГЕНЕРАЦИЯ PNG...'
                : lang === 'en'
                  ? 'DOWNLOAD DOSSIER (PNG)'
                  : 'Скачать досье (PNG)'}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowLookup((prev) => !prev);
                setLookupValidation(null);
              }}
              className={`w-full sm:w-auto px-3 py-2 sm:py-1.5 font-bold uppercase text-[11.5px] border border-[#00205b] cursor-pointer leading-[1.3] ${
                showLookup
                  ? 'bg-[#00205b] text-[#ffd100]'
                  : 'bg-[#eef3f8] hover:bg-[#0b5da7] hover:text-white text-[#00205b]'
              }`}
            >
              {lang === 'en' ? 'FIND ANOTHER USER' : 'Найти другого пользователя'}
            </button>
            {isViewingOther && (
              <button
                type="button"
                onClick={handleResetToSelf}
                className="w-full sm:w-auto px-3 py-2 sm:py-1.5 bg-[#ffd100] hover:bg-[#e5bc00] text-[#00205b] font-bold uppercase text-[11.5px] border border-[#00205b] cursor-pointer leading-[1.3]"
              >
                {lang === 'en' ? 'MY DOSSIER' : 'Моё дело'}
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="w-full sm:w-auto px-3 py-2 sm:py-1.5 bg-[#f4f6f9] hover:bg-[#d90000] hover:text-white text-[#00205b] font-bold uppercase text-[11px] border border-[#0b5da7] cursor-pointer leading-[1.3]"
          >
            {lang === 'en' ? '[ SIGN OUT ]' : '[ ВЫЙТИ ИЗ СИСТЕМЫ ]'}
          </button>
        </div>

        {/* Lookup User by Discord ID Form */}
        {showLookup && (
          <div className="mb-3 border border-[#0b5da7] bg-[#eef3f8] p-3 space-y-2">
            <div className="font-registry-mono text-[11px] font-bold uppercase text-[#00205b]">
              {lang === 'en'
                ? 'DATABASE LOOKUP // ENTER TARGET DISCORD ID'
                : 'ЗАПРОС ПО БАЗЕ // ВВЕДИТЕ DISCORD ID ФИГУРАНТА'}
            </div>
            <form onSubmit={handleLookupSubmit} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                inputMode="numeric"
                value={lookupInput}
                onChange={(e) => {
                  setLookupInput(e.target.value);
                  if (lookupValidation) setLookupValidation(null);
                }}
                placeholder={
                  lang === 'en'
                    ? 'Discord ID (e.g. 123456789012345678)...'
                    : 'Discord ID (например: 123456789012345678)...'
                }
                className="flex-1 min-w-0 border border-[#0b5da7] bg-white px-2.5 py-1.5 font-registry-mono text-[12px] text-[#111827] focus:outline-none focus:border-[#00205b]"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 sm:flex-initial px-3.5 py-1.5 bg-[#00205b] hover:bg-[#0b5da7] text-[#ffd100] font-bold uppercase text-[11px] border border-[#00205b] cursor-pointer disabled:opacity-60"
                >
                  {lang === 'en' ? 'LOOKUP BY ID' : 'Найти по ID'}
                </button>
                {isViewingOther && (
                  <button
                    type="button"
                    onClick={handleResetToSelf}
                    className="px-3 py-1.5 bg-white hover:bg-[#f4f6f9] text-[#00205b] font-bold uppercase text-[11px] border border-[#0b5da7] cursor-pointer"
                  >
                    {lang === 'en' ? 'RESET' : 'Сброс'}
                  </button>
                )}
              </div>
            </form>
            {lookupValidation && (
              <div className="font-registry-mono text-[11px] font-bold text-[#d90000]">
                {lookupValidation}
              </div>
            )}
          </div>
        )}

        {/* Active Target Banner when viewing another user */}
        {isViewingOther && (
          <div className="mb-3 border-2 border-[#0b5da7] bg-[#fffbe6] px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
            <span className="font-registry-mono font-bold text-[#00205b]">
              {lang === 'en'
                ? `VIEWING EXTERNAL FILE // DISCORD_ID: ${activeDiscordId}`
                : `ПРОСМОТР ЧУЖОГО ДОСЬЕ // DISCORD_ID: ${activeDiscordId}`}
            </span>
            <button
              type="button"
              onClick={handleResetToSelf}
              className="px-2.5 py-1 border border-[#00205b] bg-white text-[10.5px] font-bold uppercase text-[#00205b] hover:bg-[#00205b] hover:text-[#ffd100] cursor-pointer"
            >
              {lang === 'en' ? 'RETURN TO MY FILE' : 'Вернуться к моему делу'}
            </button>
          </div>
        )}

        {loading && (
          <div className="border border-[#0b5da7] bg-[#f8fafc] p-4 font-registry-mono text-[12px] text-[#00205b]">
            {lang === 'en'
              ? 'QUERYING TABLE user_wrapped... PLEASE WAIT...'
              : 'ЗАПРОС К ТАБЛИЦЕ user_wrapped... ПОДОЖДИТЕ...'}
          </div>
        )}

        {errorMsg && (
          <div className="border-2 border-[#d90000] bg-[#fff5f5] p-3 text-[12px] text-[#d90000] font-bold mb-3">
            {lang === 'en' ? 'REGISTRY ERROR:' : 'ОШИБКА РЕЕСТРА:'} {errorMsg}
          </div>
        )}

        {/* Exportable Dossier Card — block/table-friendly CSS for flawless html2canvas PNG export */}
        {!loading && (
          <div
            ref={dossierCardRef}
            className="border-2 border-[#00205b] bg-white p-2.5 sm:p-4 space-y-3.5"
          >
            {/* Dossier Header */}
            <div className="bg-[#00205b] text-white p-3 border-b-2 border-[#ffd100]">
              <div className="flex flex-wrap justify-between items-start gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={subjectName}
                      crossOrigin="anonymous"
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 border-2 border-[#ffd100] object-cover bg-[#111827] shrink-0 block"
                    />
                  ) : (
                    <div className="w-16 h-16 border-2 border-[#ffd100] bg-[#0b5da7] text-center pt-5 font-registry-mono text-[11px] font-bold text-[#ffd100] shrink-0">
                      NO IMG
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="font-registry-mono text-[10.5px] text-[#ffd100] uppercase leading-[1.3]">
                      {lang === 'en'
                        ? 'WGNR REGISTRY CARD // 2026 ARCHIVE'
                        : 'УЧЁТНАЯ КАРТОЧКА WGNR // АРХИВ 2026'}
                    </div>
                    <div className="text-[17px] font-bold text-white leading-[1.3] mt-0.5 break-words">
                      {subjectName}
                    </div>
                    <div className="font-registry-mono text-[11px] text-[#d1dbe6] mt-0.5 leading-[1.3]">
                      DISCORD_ID: {activeDiscordId || 'UNKNOWN'}
                    </div>
                  </div>
                </div>

                <div className="inline-block border-2 border-[#d90000] bg-white text-[#d90000] px-3 py-1.5 font-registry-mono text-[12.5px] font-bold uppercase tracking-wide leading-[1.3] shrink-0">
                  {headerStampText}
                </div>
              </div>
            </div>

            {/* Sleeper Agent Card */}
            {isSleeper && (
              <div className="border-2 border-[#d90000] bg-[#fff5f5] p-4 space-y-2.5">
                <div className="font-registry-mono text-[14px] font-bold text-[#d90000] uppercase leading-[1.3]">
                  {lang === 'en'
                    ? 'FILE #0000: SLEEPER AGENT / STABLE GHOST'
                    : 'ДЕЛО №0000: СПЯЩИЙ АГЕНТ / ПРИЗРАК КОНЮШНИ'}
                </div>
                <p className="text-[12.5px] text-[#111827] leading-[1.45]">
                  {lang === 'en'
                    ? '0 messages in 2026, suspiciously clean. No record found in user_wrapped for this Discord ID. Subject may have lurked in read-only or operated under a deep-cover alt.'
                    : '0 сообщений в 2026, подозрительно чист. В базе данных user_wrapped запись для данного Discord ID не обнаружена. Возможно, фигурант отсиживался в ридонли, использовал твинк или был снесён !подструю до начала индексации.'}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 font-registry-mono text-[11px]">
                  <div className="border border-[#d90000] bg-white px-3 py-2">
                    <div className="text-[#4b5563] leading-[1.3]">
                      {lang === 'en' ? 'MESSAGES' : 'СООБЩЕНИЯ'}
                    </div>
                    <div className="text-[15px] font-bold text-[#d90000] leading-[1.3] mt-0.5">
                      0
                    </div>
                  </div>
                  <div className="border border-[#d90000] bg-white px-3 py-2">
                    <div className="text-[#4b5563] leading-[1.3]">
                      {lang === 'en' ? 'WARNS' : 'ВАРНЫ'}
                    </div>
                    <div className="text-[15px] font-bold text-[#00205b] leading-[1.3] mt-0.5">
                      0
                    </div>
                  </div>
                  <div className="border border-[#d90000] bg-white px-3 py-2">
                    <div className="text-[#4b5563] leading-[1.3]">
                      {lang === 'en' ? 'STATUS' : 'СТАТУС'}
                    </div>
                    <div className="text-[12px] font-bold text-[#d90000] leading-[1.3] mt-0.5">
                      {lang === 'en' ? 'SLEEPER' : 'СПЯЩИЙ'}
                    </div>
                  </div>
                  <div className="border border-[#d90000] bg-white px-3 py-2">
                    <div className="text-[#4b5563] leading-[1.3]">
                      {lang === 'en' ? 'CLEARANCE' : 'ДОПУСК'}
                    </div>
                    <div className="text-[12px] font-bold text-[#00205b] leading-[1.3] mt-0.5">
                      {lang === 'en' ? 'OBSERVER' : 'НАБЛЮДАТЕЛЬ'}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Structured Dossier View */}
            {!isSleeper && d && (
              <div className="space-y-3.5">
                {/* 1. Key Metrics Grid */}
                <div className="border border-[#0b5da7] bg-[#f8fafc]">
                  <div className="block bg-[#0b5da7] text-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide leading-[1.3]">
                    {lang === 'en' ? 'OPERATIONAL STATS 2026' : 'ОПЕРАТИВНЫЕ ПОКАЗАТЕЛИ 2026'}
                  </div>
                  <div className="p-2.5 grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div className="border border-[#9fb9d3] bg-white px-2.5 py-2">
                      <div className="text-[10px] font-bold uppercase text-[#4b5563] leading-[1.3]">
                        {lang === 'en' ? 'RANK' : 'Ранг'}
                      </div>
                      <div className="font-registry-mono text-[17px] font-bold text-[#d90000] mt-1 leading-[1.3] tabular-nums">
                        {typeof d.volume?.rank === 'number'
                          ? `#${fmtNum(d.volume.rank, lang)}`
                          : '—'}
                      </div>
                    </div>

                    <div className="border border-[#9fb9d3] bg-white px-2.5 py-2">
                      <div className="text-[10px] font-bold uppercase text-[#4b5563] leading-[1.3]">
                        {lang === 'en' ? 'BETTER THAN %' : 'Активнее % сервера'}
                      </div>
                      <div className="font-registry-mono text-[17px] font-bold text-[#00205b] mt-1 leading-[1.3] tabular-nums">
                        {fmtPct(d.volume?.percentile)}
                      </div>
                    </div>

                    <div className="border border-[#9fb9d3] bg-white px-2.5 py-2">
                      <div className="text-[10px] font-bold uppercase text-[#4b5563] leading-[1.3]">
                        {lang === 'en' ? 'TOTAL MESSAGES' : 'Всего сообщений'}
                      </div>
                      <div className="font-registry-mono text-[17px] font-bold text-[#00205b] mt-1 leading-[1.3] tabular-nums">
                        {fmtNum(d.volume?.total_msgs, lang)}
                      </div>
                    </div>

                    <div className="border border-[#9fb9d3] bg-white px-2.5 py-2">
                      <div className="text-[10px] font-bold uppercase text-[#4b5563] leading-[1.3]">
                        {lang === 'en' ? 'ACTIVE DAYS' : 'Активных дней'}
                      </div>
                      <div className="font-registry-mono text-[17px] font-bold text-[#00205b] mt-1 leading-[1.3] tabular-nums">
                        {fmtNum(d.meta?.active_days, lang)}
                      </div>
                    </div>

                    <div className="border border-[#9fb9d3] bg-white px-2.5 py-2 col-span-2">
                      <div className="text-[10px] font-bold uppercase text-[#4b5563] leading-[1.3]">
                        {lang === 'en' ? 'PEAK DAY' : 'Пиковый день'}
                      </div>
                      <div className="font-registry-mono text-[13px] font-bold text-[#00205b] mt-1 leading-[1.3] tabular-nums">
                        {peakDayStr}
                      </div>
                    </div>

                    <div className="border border-[#9fb9d3] bg-white px-2.5 py-2">
                      <div className="text-[10px] font-bold uppercase text-[#4b5563] leading-[1.3]">
                        {lang === 'en' ? 'PEAK HOUR' : 'Пиковый час'}
                      </div>
                      <div className="font-registry-mono text-[15px] font-bold text-[#00205b] mt-1 leading-[1.3] tabular-nums">
                        {fmtHour(d.time_vibe?.peak_hour)}
                      </div>
                    </div>

                    <div className="border border-[#9fb9d3] bg-white px-2.5 py-2">
                      <div className="text-[10px] font-bold uppercase text-[#4b5563] leading-[1.3]">
                        {lang === 'en' ? 'NIGHT SHIFT' : 'Ночная смена'}
                      </div>
                      <div className="font-registry-mono text-[13px] font-bold text-[#00205b] mt-1 leading-[1.3] tabular-nums">
                        {nightShiftStr}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Connections Block */}
                <div className="border border-[#0b5da7] bg-[#f8fafc]">
                  <div className="block bg-[#0b5da7] text-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide leading-[1.3]">
                    {lang === 'en' ? 'CONNECTIONS' : 'СВЯЗИ И ВЗАИМОДЕЙСТВИЯ'}
                  </div>
                  <div className="p-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="border border-[#9fb9d3] bg-white px-3 py-2 sm:col-span-2">
                      <div className="text-[10px] font-bold uppercase text-[#4b5563] leading-[1.3] mb-2">
                        {lang === 'en' ? 'MAIN ACCOMPLICE' : 'Главный подельник'}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[12px]">
                        <div className="bg-[#f4f6f9] border border-[#d1dbe6] px-2.5 py-1.5">
                          <span className="text-[10px] uppercase text-[#4b5563] block leading-[1.3]">
                            {lang === 'en' ? 'REPLIED TO:' : 'Кому отвечал:'}
                          </span>
                          <span className="font-registry-mono font-bold text-[#00205b] block mt-0.5 leading-[1.3]">
                            {fmtPerson(d.social?.top_reply_to, lang)}
                          </span>
                        </div>
                        <div className="bg-[#f4f6f9] border border-[#d1dbe6] px-2.5 py-1.5">
                          <span className="text-[10px] uppercase text-[#4b5563] block leading-[1.3]">
                            {lang === 'en' ? 'REPLIED BY:' : 'Кто отвечал:'}
                          </span>
                          <span className="font-registry-mono font-bold text-[#00205b] block mt-0.5 leading-[1.3]">
                            {fmtPerson(d.social?.top_replied_by, lang)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="border border-[#9fb9d3] bg-white px-3 py-2">
                      <div className="text-[10px] font-bold uppercase text-[#4b5563] leading-[1.3]">
                        {lang === 'en' ? 'TOTAL REACTIONS' : 'Всего реакций'}
                      </div>
                      <div className="font-registry-mono text-[18px] font-bold text-[#d90000] mt-1 leading-[1.3] tabular-nums">
                        {fmtNum(d.social?.reactions_received, lang)}
                      </div>

                      {topPost?.url && (
                        <div className="mt-2.5">
                          <a
                            href={topPost.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block w-full text-center px-3 py-1.5 bg-[#00205b] hover:bg-[#0b5da7] text-[#ffd100] font-bold uppercase text-[11px] border border-[#00205b] leading-[1.3]"
                          >
                            {lang === 'en' ? 'OPEN TOP POST' : 'Открыть лучший пост'}
                            {typeof topPost.reactions === 'number'
                              ? ` (${fmtNum(topPost.reactions, lang)})`
                              : ''}
                          </a>
                        </div>
                      )}
                    </div>

                    {topPostPreview && (
                      <div className="sm:col-span-3 border border-[#9fb9d3] bg-white px-3 py-2 text-[11.5px] font-registry-mono text-[#111827] leading-[1.35] break-words">
                        <span className="text-[#0b5da7] font-bold uppercase text-[10px] mr-1.5">
                          {lang === 'en' ? 'TOP POST:' : 'Лучший пост:'}
                        </span>
                        «{topPostPreview}»
                      </div>
                    )}
                  </div>
                </div>

                {/* 3. Lexicon & Lore Block */}
                <div className="border border-[#0b5da7] bg-[#f8fafc]">
                  <div className="block bg-[#0b5da7] text-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide leading-[1.3]">
                    {lang === 'en' ? 'LEXICON & LORE' : 'ЛЕКСИКА И ЛОР'}
                  </div>
                  <div className="p-2.5 space-y-2.5">
                    {/* Swear & Caps + Top Words */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div className="border border-[#9fb9d3] bg-white px-2.5 py-2 grid grid-cols-2 gap-2">
                        <div>
                          <div className="text-[10px] font-bold uppercase text-[#4b5563] leading-[1.3]">
                            {lang === 'en' ? 'SWEAR %' : 'Процент мата'}
                          </div>
                          <div className="font-registry-mono text-[15px] font-bold text-[#d90000] mt-1 leading-[1.3] tabular-nums">
                            {fmtPct(d.lexicon_and_lore?.swear_pct)}
                          </div>
                        </div>
                        <div className="border-l border-[#d1dbe6] pl-2">
                          <div className="text-[10px] font-bold uppercase text-[#4b5563] leading-[1.3]">
                            {lang === 'en' ? 'CAPS %' : 'Процент капса'}
                          </div>
                          <div className="font-registry-mono text-[15px] font-bold text-[#00205b] mt-1 leading-[1.3] tabular-nums">
                            {fmtPct(d.lexicon_and_lore?.caps_pct)}
                          </div>
                        </div>
                      </div>

                      <div className="sm:col-span-2 border border-[#9fb9d3] bg-white px-3 py-2">
                        <div className="text-[10px] font-bold uppercase text-[#4b5563] leading-[1.3] mb-2">
                          {lang === 'en' ? 'TOP WORDS' : 'Любимые слова'}
                        </div>
                        {topWords.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {topWords.map((word, idx) => (
                              <span
                                key={idx}
                                className="inline-block border border-[#0b5da7] bg-[#eef3f8] px-2.5 py-1 font-registry-mono text-[11px] font-bold text-[#00205b] leading-[1.3]"
                              >
                                {word}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="font-registry-mono text-[11.5px] text-[#4b5563] leading-[1.3]">
                            —
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Meme Hits */}
                    <div className="border border-[#9fb9d3] bg-white px-3 py-2">
                      <div className="text-[10px] font-bold uppercase text-[#4b5563] leading-[1.3] mb-2">
                        {lang === 'en' ? 'MEME COUNTERS' : 'Счётчики мемов'}
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                        {memeCounters.map((m) => (
                          <div
                            key={m.label}
                            className="border border-[#0b5da7] bg-[#f4f6f9] px-2.5 py-1.5"
                          >
                            <div className="text-[10px] font-bold text-[#00205b] leading-[1.3]">
                              {m.label}
                            </div>
                            <div className="font-registry-mono text-[13px] font-bold text-[#d90000] leading-[1.3] mt-0.5 tabular-nums">
                              {m.value.toLocaleString(lang === 'en' ? 'en-US' : 'ru-RU')}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Signature Quote */}
                    {d.lexicon_and_lore?.signature_quote && (
                      <div className="border-2 border-[#00205b] bg-[#fffbe6] px-3 py-2.5">
                        <div className="mb-2">
                          <span className="inline-block bg-[#d90000] text-white px-3 py-1.5 font-registry-mono text-[10px] font-bold uppercase leading-[1.3]">
                            {lang === 'en'
                              ? 'EVIDENCE / QUOTE OF THE YEAR'
                              : 'УЛИКА / ЦИТАТА ГОДА'}
                          </span>
                        </div>
                        <p className="font-registry-mono text-[12px] sm:text-[12.5px] font-bold text-[#111827] leading-[1.4] break-words">
                          «{d.lexicon_and_lore.signature_quote}»
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* 4. Achievements / Filed Articles */}
                {achievements.length > 0 && (
                  <div className="border border-[#0b5da7] bg-[#f8fafc]">
                    <div className="block bg-[#0b5da7] text-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide leading-[1.3]">
                      {lang === 'en' ? 'FILED ARTICLES' : 'ИНКРИМИНИРУЕМЫЕ СТАТЬИ'} (
                      <span className="font-registry-mono text-[#ffd100]">
                        {achievements.length}
                      </span>
                      )
                    </div>
                    <div className="p-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {achievements.map((ach, idx) => (
                        <div
                          key={idx}
                          className="border border-[#0b5da7] bg-white"
                        >
                          <div className="block bg-[#d90000] text-white px-3 py-1.5 font-registry-mono text-[11px] font-bold uppercase border-b border-[#0b5da7] leading-[1.3]">
                            {ach.title}
                          </div>
                          {ach.desc && (
                            <div className="px-3 py-2 text-[11.5px] text-[#111827] leading-[1.35]">
                              {ach.desc}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Footer Stamp on PNG */}
            <div className="border-t border-[#0b5da7] pt-2 font-registry-mono text-[10px] text-[#4b5563] leading-[1.3] flex flex-wrap justify-between gap-2">
              <span>
                {lang === 'en'
                  ? 'WGNR REGISTRY // OPERATIONAL ARCHIVE 2026'
                  : 'РЕЕСТР WGNR // ОПЕРАТИВНЫЙ АРХИВ 2026'}
              </span>
              <span>TOLYATTI / AVTOVAZ HQ // CONFIRMED BY SUPABASE</span>
            </div>
          </div>
        )}
      </RegistryPanel>
    </div>
  );
};
