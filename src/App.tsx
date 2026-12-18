import React, { useEffect, useMemo, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import rawContent from './data/content.json';
import { supabase } from './config';
import { ContentData, Lang, TabId } from './types';
import { RegistryPanel } from './components/RegistryPanel';
import { SummaryTab } from './components/SummaryTab';
import { SuspectsTab } from './components/SuspectsTab';
import { EvidenceTab } from './components/EvidenceTab';
import { GlossaryTab } from './components/GlossaryTab';
import { DossierTab } from './components/DossierTab';

const content = rawContent as ContentData;

const RU_MARQUEE_ITEMS = [
  'ВНИМАНИЕ: СНЮСМАНН ОПЯТЬ ОТЛОЖИЛ ОБНОВУ НА ЗАВТРА В 3...',
  '11 МАЯ ЗАФИКСИРОВАН РЕКОРД: 3 260 СООБЩЕНИЙ ЗА СУТКИ...',
  'IVAN ПОТРАТИЛ 27 СИМВОЛОВ ДО ЛИМИТА 4K...',
  'КРОКОДИЛДО СНОВА ВЫШЕЛ ИЗ-ПОД КОНТРОЛЯ...',
  '09.12.2026: СНЮСМАНН СКИНУЛ ПРАВА НА СЕРВЕР IVAN...',
  'КВАСНОЙ ДЖИХАД 06.06: КГБ ЧЕЧНИ ЛИВНУЛ ЗА КВАС...',
];

const EN_MARQUEE_ITEMS = [
  'ALERT: TOMORROW AT 3 HAPPENED AGAIN ON #ADMIN-DAILY...',
  'MAY 11 RECORD CONFIRMED: 3,260 MESSAGES IN 24 HOURS...',
  'KYS MEANS KISS IN DANISH — CHECK LOGS FROM JUNE 28...',
  'KGB CHECHNI BIBIS DIPLOMACY ACTIVE IN #CHAT-OF-LARPERS...',
  'NOV 30 INCIDENT: TACTICAL PHISHED FOR GAME — NOOO MY GIFS...',
  'PRO2006BOT & !ПОДСТРУЮ ENFORCEMENT REMAINS IN EFFECT...',
];

const TABS: Array<{ id: TabId; ru: string; en: string }> = [
  { id: 'summary', ru: 'ОПЕРАТИВНАЯ СВОДКА', en: 'OPERATIONAL BRIEFING' },
  { id: 'suspects', ru: 'КАРТОТЕКА ФИГУРАНТОВ', en: 'SUBJECT FILES' },
  { id: 'evidence', ru: 'ВЕЩДОКИ И ИНЦИДЕНТЫ', en: 'EVIDENCE & INCIDENTS' },
  { id: 'glossary', ru: 'СЛОВАРЬ И СТЭТХЭМ', en: 'GLOSSARY & QUOTES' },
  { id: 'dossier', ru: 'ЛИЧНОЕ ДЕЛО', en: 'PERSONAL DOSSIER' },
];

export default function App() {
  const [lang, setLang] = useState<Lang>('ru');
  const [activeTab, setActiveTab] = useState<TabId>(() => {
    const hash = window.location.hash;
    const search = window.location.search;
    if (hash.includes('access_token') || search.includes('code=')) {
      return 'dossier';
    }
    return 'summary';
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [glossaryInitialFilter, setGlossaryInitialFilter] = useState('');
  const [quoteIdx, setQuoteIdx] = useState(0);

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setUser(data.session?.user ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      setUser(session?.user ?? null);
      if (event === 'SIGNED_IN') {
        setActiveTab('dossier');
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const activeQuotes = useMemo(
    () => (lang === 'ru' ? content.ru.quotes : content.en.quotes),
    [lang]
  );

  const currentQuote = activeQuotes[quoteIdx % activeQuotes.length] || activeQuotes[0];

  const handleRandomQuote = () => {
    if (activeQuotes.length <= 1) return;
    let next = Math.floor(Math.random() * activeQuotes.length);
    if (next === quoteIdx % activeQuotes.length) {
      next = (next + 1) % activeQuotes.length;
    }
    setQuoteIdx(next);
  };

  const handleSearchInput = (value: string) => {
    setSearchQuery(value);
    if (value.trim() !== '' && activeTab !== 'suspects') {
      setActiveTab('suspects');
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveTab('suspects');
  };

  const handleDivisionClick = (division: 'vestnik' | 'taktikul' | 'krokodildo') => {
    if (division === 'vestnik') {
      setActiveTab('summary');
    } else if (division === 'taktikul') {
      setSearchQuery('');
      setCategoryFilter('opinion');
      setActiveTab('suspects');
    } else if (division === 'krokodildo') {
      setGlossaryInitialFilter('Крокодилдо');
      setActiveTab('glossary');
    }
  };

  const handleLogin = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'discord',
        options: {
          scopes: 'identify',
          redirectTo: window.location.origin,
        },
      });
      if (error) {
        setAuthError(error.message);
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Ошибка Discord OAuth2');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  const marqueeText = (lang === 'ru' ? RU_MARQUEE_ITEMS : EN_MARQUEE_ITEMS).join('   //   ');

  const userDisplayName =
    (user?.user_metadata?.full_name as string | undefined) ||
    (user?.user_metadata?.name as string | undefined) ||
    (user?.user_metadata?.preferred_username as string | undefined) ||
    null;

  return (
    <div className="min-h-screen bg-[#f4f6f9] text-[#111827] flex flex-col">
      {/* Top Dark Blue Header */}
      <header className="bg-[#00205b] text-white border-b-4 border-[#ffd100]">
        <div className="max-w-[1440px] mx-auto px-2.5 sm:px-3 py-2 sm:py-2.5 flex items-center justify-between gap-2.5 sm:gap-3">
          {/* Left: Attached Logo */}
          <div className="flex items-center gap-2.5 shrink-0">
            <img
              src="/logo.png"
              alt="Герб WGNR"
              referrerPolicy="no-referrer"
              onError={(e) => {
                const img = e.currentTarget;
                if (!img.dataset.fallback) {
                  img.dataset.fallback = '1';
                  img.src = '/assets/aistudio/image_40abdf72.png';
                }
              }}
              className="h-11 sm:h-14 w-auto max-w-[84px] sm:max-w-[112px] object-contain border border-[#ffd100] bg-black logo-smooth"
            />
          </div>

          {/* Center: Title & Ironic Subtitle */}
          <div className="text-left md:text-center px-1 sm:px-2 min-w-0 flex-1">
            <h1 className="text-[14px] sm:text-[22px] font-bold tracking-wide uppercase text-white leading-tight break-words">
              РЕЕСТР WGNR // ОПЕРАТИВНЫЙ АРХИВ 2026
            </h1>
            <p className="text-[10px] sm:text-[11.5px] text-[#ffd100] mt-0.5 font-registry-mono leading-snug">
              {lang === 'ru'
                ? 'База учёта сообщений, переобуваний и ночных смен «WGNR | Русская Гвардия»'
                : 'Centralized Registry of Logs, Flip-Flops & Night Shifts — #chat-of-larpers'}
            </p>
          </div>

          {/* Mobile Quick Language Toggle (visible on < lg) */}
          <div className="lg:hidden shrink-0 border border-[#ffd100] grid grid-cols-2">
            <button
              type="button"
              onClick={() => setLang('ru')}
              className={`px-2 py-1 text-[10.5px] font-bold uppercase cursor-pointer ${
                lang === 'ru'
                  ? 'bg-[#ffd100] text-[#00205b]'
                  : 'bg-[#00205b] text-white'
              }`}
            >
              RU
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2 py-1 text-[10.5px] font-bold uppercase border-l border-[#ffd100] cursor-pointer ${
                lang === 'en'
                  ? 'bg-[#ffd100] text-[#00205b]'
                  : 'bg-[#00205b] text-white'
              }`}
            >
              EN
            </button>
          </div>

          {/* Right: HQ Location Text (Desktop) */}
          <div className="hidden lg:block text-right font-registry-mono text-[10.5px] text-[#d1dbe6] shrink-0">
            <div className="font-bold text-white">Tolyatti / AvtoVAZ, RF | Konushnya HQ</div>
            <div>PROTO: 2026-ARH // SEC: !ПОДСТРУЮ</div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs Strip */}
      <nav className="bg-[#0b5da7] border-b border-[#00205b]">
        <div className="max-w-[1440px] mx-auto px-0 md:px-3 grid grid-cols-2 md:flex md:flex-wrap items-stretch">
          {TABS.map((tab, idx) => {
            const isActive = activeTab === tab.id;
            const isLast = idx === TABS.length - 1;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  if (tab.id !== 'glossary') setGlossaryInitialFilter('');
                  setActiveTab(tab.id);
                }}
                className={`px-2 md:px-3.5 py-2.5 md:py-2 text-[10.5px] md:text-[11.5px] font-bold uppercase tracking-wide border-b md:border-b-0 border-r border-[#00205b] md:first:border-l cursor-pointer text-center md:whitespace-nowrap transition-colors ${
                  isLast ? 'col-span-2 md:col-span-1 border-b-0' : ''
                } ${
                  isActive
                    ? 'bg-[#ffd100] text-[#00205b]'
                    : 'bg-[#0b5da7] text-white hover:bg-[#00205b]'
                }`}
              >
                {lang === 'ru' ? tab.ru : tab.en}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Marquee Ticker Immediately Below Navigation */}
      <div className="bg-black text-[#ffd100] border-b-2 border-[#0b5da7] overflow-hidden py-1.5 marquee-container">
        <div className="marquee-track font-registry-mono text-[11px] sm:text-[11.5px] font-bold uppercase tracking-wider">
          <span className="pr-12">{marqueeText}</span>
          <span className="pr-12" aria-hidden="true">
            {marqueeText}
          </span>
        </div>
      </div>

      {/* Main 3-Column Layout (20% / 58% / 22% on Desktop) */}
      <main className="max-w-[1440px] w-full mx-auto px-2.5 sm:px-3 py-3 sm:py-4 flex-1">
        {/* Mobile Quick Command Strip (< lg): Counter + Discord Dossier + Inline Search */}
        <div className="lg:hidden mb-3 space-y-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="bg-[#d90000] border-2 border-[#8f0000] text-white px-3 py-2 flex items-center justify-between gap-2">
              <div>
                <div className="font-registry-mono text-[9.5px] uppercase tracking-wider text-[#ffd100]">
                  {lang === 'ru' ? 'РЕЕСТР СООБЩЕНИЙ' : 'MESSAGE COUNTER'}
                </div>
                <div className="font-registry-mono text-[22px] font-bold leading-tight tabular-nums">
                  {content.meta.chat_msgs.toLocaleString('ru-RU')}
                </div>
              </div>
              <div className="text-right font-registry-mono text-[10px] leading-snug">
                <div className="font-bold text-white">
                  {lang === 'ru' ? 'за 2026 год' : 'in 2026'}
                </div>
                <div className="text-[#ffd100]">
                  {lang === 'ru' ? 'Пик:' : 'Peak:'} {content.meta.peak_day}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (user) {
                  setActiveTab('dossier');
                } else {
                  setActiveTab('dossier');
                  handleLogin();
                }
              }}
              disabled={authLoading}
              className="w-full bg-[#00205b] hover:bg-[#0b5da7] text-[#ffd100] border-2 border-[#0b5da7] px-3 py-2.5 text-center font-bold uppercase text-[11.5px] tracking-wide cursor-pointer disabled:opacity-60"
            >
              {user
                ? lang === 'ru'
                  ? `[ МОЁ ДЕЛО: ${userDisplayName} ]`
                  : `[ MY DOSSIER: ${userDisplayName} ]`
                : lang === 'ru'
                  ? '[ ВОЙТИ ЧЕРЕЗ DISCORD / МОЁ ДЕЛО ]'
                  : '[ SIGN IN WITH DISCORD / MY DOSSIER ]'}
            </button>
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="flex items-stretch gap-1.5 bg-white border border-[#0b5da7] p-1.5"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchInput(e.target.value)}
              placeholder={
                lang === 'ru'
                  ? 'Поиск по фигурантам или ключевым словам...'
                  : 'Search subjects or keywords...'
              }
              className="flex-1 min-w-0 border border-[#0b5da7] bg-[#f8fafc] px-2.5 py-1.5 text-[12px] text-[#111827] focus:outline-none focus:border-[#00205b]"
            />
            <button
              type="submit"
              className="bg-[#0b5da7] hover:bg-[#00205b] text-white text-[11px] font-bold uppercase px-3 py-1.5 border border-[#00205b] cursor-pointer shrink-0"
            >
              {lang === 'ru' ? 'Найти' : 'Find'}
            </button>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="bg-[#f4f6f9] hover:bg-[#e1e8f0] text-[#00205b] text-[11px] font-bold uppercase px-2.5 py-1.5 border border-[#0b5da7] cursor-pointer shrink-0"
              >
                X
              </button>
            )}
          </form>

          {authError && (
            <div className="border border-[#d90000] bg-[#fff5f5] p-2 text-[11px] text-[#d90000] font-bold">
              {authError}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[20%_minmax(0,58%)_22%] gap-3 items-start">
          {/* LEFT COLUMN (~20% on Desktop, order-2 on Mobile) */}
          <aside className="space-y-3 order-2 lg:order-1">
            {/* Red Counter Square (Desktop) */}
            <div className="hidden lg:block bg-[#d90000] border-2 border-[#8f0000] text-white p-4 text-center">
              <div className="font-registry-mono text-[10px] uppercase tracking-widest border-b border-white/40 pb-1 mb-2">
                {lang === 'ru' ? 'РЕЕСТР СООБЩЕНИЙ' : 'MESSAGE COUNTER'}
              </div>
              <div className="font-registry-mono text-[32px] xl:text-[36px] font-bold leading-none tabular-nums">
                {content.meta.chat_msgs.toLocaleString('ru-RU')}
              </div>
              <div className="text-[11.5px] font-bold mt-2 leading-snug">
                {lang === 'ru'
                  ? 'живых сообщений зафиксировано за 2026 год'
                  : 'live messages recorded across 2026'}
              </div>
              <div className="mt-2 pt-2 border-t border-white/30 font-registry-mono text-[10.5px] text-[#ffd100]">
                {lang === 'ru' ? 'Пик:' : 'Peak:'} {content.meta.peak_day}
              </div>
            </div>

            {/* Search Box (Desktop) */}
            <div className="hidden lg:block">
              <RegistryPanel title={lang === 'ru' ? 'ПОИСК ПО БАЗЕ' : 'SEARCH REGISTRY'}>
              <form onSubmit={handleSearchSubmit} className="space-y-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearchInput(e.target.value)}
                  placeholder={
                    lang === 'ru'
                      ? 'Ник или ключевое слово...'
                      : 'Nickname or keyword...'
                  }
                  className="w-full border border-[#0b5da7] bg-white px-2 py-1.5 text-[12px] text-[#111827] focus:outline-none focus:border-[#00205b]"
                />
                <div className="flex gap-1.5">
                  <button
                    type="submit"
                    className="flex-1 bg-[#0b5da7] hover:bg-[#00205b] text-white text-[11px] font-bold uppercase py-1.5 px-2 border border-[#00205b] cursor-pointer"
                  >
                    {lang === 'ru' ? 'Найти дело' : 'Find File'}
                  </button>
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="bg-[#f4f6f9] hover:bg-[#e1e8f0] text-[#00205b] text-[11px] font-bold uppercase py-1.5 px-2 border border-[#0b5da7] cursor-pointer"
                    >
                      X
                    </button>
                  )}
                </div>
              </form>
            </RegistryPanel>
            </div>

            {/* Divisions */}
            <RegistryPanel title={lang === 'ru' ? 'НАШИ ПОДРАЗДЕЛЕНИЯ' : 'OUR DIVISIONS'}>
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => handleDivisionClick('vestnik')}
                  className="w-full text-left px-2.5 py-2 bg-[#0b5da7] hover:bg-[#00205b] text-white text-[11.5px] font-bold uppercase border border-[#00205b] cursor-pointer flex items-center justify-between"
                >
                  <span>{lang === 'ru' ? 'Актуальный Вестник' : 'Server Bulletin'}</span>
                  <span className="font-registry-mono text-[#ffd100]">&gt;&gt;</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDivisionClick('taktikul')}
                  className="w-full text-left px-2.5 py-2 bg-[#0b5da7] hover:bg-[#00205b] text-white text-[11.5px] font-bold uppercase border border-[#00205b] cursor-pointer flex items-center justify-between"
                >
                  <span>{lang === 'ru' ? 'ТактикулЪ' : 'Taktikul Dept'}</span>
                  <span className="font-registry-mono text-[#ffd100]">&gt;&gt;</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDivisionClick('krokodildo')}
                  className="w-full text-left px-2.5 py-2 bg-[#0b5da7] hover:bg-[#00205b] text-white text-[11.5px] font-bold uppercase border border-[#00205b] cursor-pointer flex items-center justify-between"
                >
                  <span>{lang === 'ru' ? 'Крокодилдо AI' : 'Krokodildo AI'}</span>
                  <span className="font-registry-mono text-[#ffd100]">&gt;&gt;</span>
                </button>
              </div>
            </RegistryPanel>
          </aside>

          {/* CENTER COLUMN (~58% on Desktop, order-1 on Mobile) */}
          <section className="min-w-0 order-1 lg:order-2">
            {activeTab === 'summary' && <SummaryTab content={content} lang={lang} />}
            {activeTab === 'suspects' && (
              <SuspectsTab
                content={content}
                lang={lang}
                categoryFilter={categoryFilter}
                onCategoryChange={setCategoryFilter}
                searchQuery={searchQuery}
                onClearSearch={() => setSearchQuery('')}
              />
            )}
            {activeTab === 'evidence' && <EvidenceTab content={content} lang={lang} />}
            {activeTab === 'glossary' && (
              <GlossaryTab
                key={glossaryInitialFilter}
                content={content}
                lang={lang}
                initialFilter={glossaryInitialFilter}
              />
            )}
            {activeTab === 'dossier' && (
              <DossierTab
                user={user}
                lang={lang}
                onLogin={handleLogin}
                onLogout={handleLogout}
                authLoading={authLoading}
              />
            )}
          </section>

          {/* RIGHT COLUMN (~22% on Desktop, order-3 on Mobile) */}
          <aside className="space-y-3 order-3">
            {/* Primary Discord Banner Button (Desktop) */}
            <button
              type="button"
              onClick={() => {
                if (user) {
                  setActiveTab('dossier');
                } else {
                  setActiveTab('dossier');
                  handleLogin();
                }
              }}
              disabled={authLoading}
              className="hidden lg:block w-full bg-[#00205b] hover:bg-[#0b5da7] text-[#ffd100] border-2 border-[#0b5da7] px-3 py-3 text-center font-bold uppercase text-[12px] tracking-wide cursor-pointer disabled:opacity-60"
            >
              {user
                ? lang === 'ru'
                  ? `[ МОЁ ДЕЛО: ${userDisplayName} ]`
                  : `[ MY DOSSIER: ${userDisplayName} ]`
                : lang === 'ru'
                  ? '[ ВОЙТИ ЧЕРЕЗ DISCORD / МОЁ ДЕЛО ]'
                  : '[ SIGN IN WITH DISCORD / MY DOSSIER ]'}
            </button>

            {authError && (
              <div className="hidden lg:block border border-[#d90000] bg-[#fff5f5] p-2 text-[11px] text-[#d90000] font-bold">
                {authError}
              </div>
            )}

            {/* Access & Language Block (Desktop) */}
            <div className="hidden lg:block">
            <RegistryPanel title={lang === 'ru' ? 'ДОСТУП И ЯЗЫК' : 'ACCESS & LANGUAGE'}>
              <div className="space-y-2.5">
                <div>
                  <div className="font-registry-mono text-[10.5px] text-[#4b5563] uppercase mb-1">
                    {lang === 'ru' ? 'РЕЖИМ АРХИВА:' : 'ARCHIVE MODE:'}
                  </div>
                  <div className="grid grid-cols-2 border border-[#0b5da7]">
                    <button
                      type="button"
                      onClick={() => setLang('ru')}
                      className={`py-1.5 text-[11px] font-bold uppercase cursor-pointer ${
                        lang === 'ru'
                          ? 'bg-[#00205b] text-[#ffd100]'
                          : 'bg-[#f4f6f9] text-[#00205b] hover:bg-[#e1e8f0]'
                      }`}
                    >
                      RU
                    </button>
                    <button
                      type="button"
                      onClick={() => setLang('en')}
                      className={`py-1.5 text-[11px] font-bold uppercase border-l border-[#0b5da7] cursor-pointer ${
                        lang === 'en'
                          ? 'bg-[#00205b] text-[#ffd100]'
                          : 'bg-[#f4f6f9] text-[#00205b] hover:bg-[#e1e8f0]'
                      }`}
                    >
                      EN (LARPERS)
                    </button>
                  </div>
                </div>

                <div className="border-t border-[#d1dbe6] pt-2 font-registry-mono text-[11px]">
                  <div className="text-[#4b5563] uppercase text-[10px]">
                    {lang === 'ru' ? 'СТАТУС АВТОРИЗАЦИИ:' : 'AUTH STATUS:'}
                  </div>
                  {user ? (
                    <div className="mt-1 space-y-1">
                      <div className="font-bold text-[#0b5da7]">
                        {lang === 'ru' ? 'АВТОРИЗОВАН:' : 'AUTHENTICATED:'} {userDisplayName}
                      </div>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="text-[10.5px] underline text-[#d90000] font-bold uppercase cursor-pointer"
                      >
                        {lang === 'ru' ? 'Завершить сеанс' : 'Sign out'}
                      </button>
                    </div>
                  ) : (
                    <div className="mt-1 font-bold text-[#d90000]">
                      {lang === 'ru' ? 'НЕ АВТОРИЗОВАН' : 'NOT AUTHENTICATED'}
                    </div>
                  )}
                </div>
              </div>
            </RegistryPanel>
            </div>

            {/* Statham Interrogation Widget */}
            <RegistryPanel
              title={lang === 'ru' ? 'ДОПРОС СТЭТХЭМА' : 'STATHAM INTERROGATION'}
              rightLabel={`#${currentQuote.rank}`}
            >
              <div className="space-y-2.5">
                <div className="border border-[#9fb9d3] bg-[#f8fafc] p-2.5">
                  <div className="font-registry-mono text-[10.5px] font-bold text-[#00205b] mb-1 break-words">
                    {currentQuote.author} [{currentQuote.date}]
                  </div>
                  <p className="font-registry-mono text-[11.5px] text-[#111827] leading-relaxed break-words">
                    «{currentQuote.text}»
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleRandomQuote}
                  className="w-full py-2 px-2.5 bg-[#0b5da7] hover:bg-[#00205b] text-white text-[11px] font-bold uppercase border border-[#00205b] cursor-pointer"
                >
                  {lang === 'ru' ? 'Выдать случайную цитату' : 'Issue Random Quote'}
                </button>
              </div>
            </RegistryPanel>
          </aside>
        </div>
      </main>

      {/* Old-school Registry Footer */}
      <footer className="bg-[#00205b] text-[#d1dbe6] border-t-2 border-[#0b5da7] py-2.5 px-3 mt-4">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row flex-wrap items-center justify-between gap-1.5 sm:gap-2 text-center sm:text-left font-registry-mono text-[10.5px]">
          <span>РЕЕСТР WGNR // ОПЕРАТИВНЫЙ АРХИВ 2026</span>
          <span>
            {lang === 'ru'
              ? 'Данные загружены из content.json | Персональные досье через Supabase'
              : 'Data loaded from content.json | Personal dossiers via Supabase'}
          </span>
        </div>
        <div className="max-w-[1440px] mx-auto text-center font-registry-mono text-[9.5px] text-[#d1dbe6]/80 mt-1.5 lowercase">
          сделано солевым вездеходом для лучшего сервера❤️
        </div>
      </footer>
    </div>
  );
}
