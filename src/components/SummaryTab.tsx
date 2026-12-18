import React, { useState } from 'react';
import { ContentData, Lang, SeasonItem } from '../types';
import { RegistryPanel } from './RegistryPanel';

interface SummaryTabProps {
  content: ContentData;
  lang: Lang;
}

const SeasonBlock: React.FC<{ season: SeasonItem; lang: Lang }> = ({ season, lang }) => {
  const [showQuotes, setShowQuotes] = useState(false);

  return (
    <div className="border border-[#0b5da7] bg-white">
      <div className="bg-[#eef3f8] border-b border-[#0b5da7] px-3 py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-baseline gap-2">
          <span className="font-registry-mono text-[11px] font-bold bg-[#00205b] text-[#ffd100] px-1.5 py-0.5">
            {lang === 'ru' ? `СЕЗОН 0${season.id}` : `ACT 0${season.id}`}
          </span>
          <h3 className="text-[13px] font-bold text-[#00205b]">{season.title}</h3>
          <span className="font-registry-mono text-[11px] text-[#4b5563]">
            [{season.period}]
          </span>
        </div>
        <span className="border-2 border-[#d90000] text-[#d90000] px-1.5 py-0.5 font-registry-mono text-[10px] font-bold uppercase whitespace-nowrap">
          {season.stamp}
        </span>
      </div>

      <div className="p-3 space-y-2.5">
        <p className="text-[12.5px] leading-[1.55] text-[#111827]">{season.summary}</p>

        {season.quotes.length > 0 && (
          <div className="pt-1 border-t border-[#d1dbe6]">
            <button
              type="button"
              onClick={() => setShowQuotes((prev) => !prev)}
              className="px-2.5 py-1 text-[11px] font-bold uppercase border border-[#0b5da7] bg-[#f4f6f9] text-[#00205b] hover:bg-[#0b5da7] hover:text-white transition-colors cursor-pointer"
            >
              {showQuotes
                ? lang === 'ru'
                  ? `Скрыть стенограмму цитат (${season.quotes.length})`
                  : `Hide transcript quotes (${season.quotes.length})`
                : lang === 'ru'
                  ? `Раскрыть стенограмму цитат (${season.quotes.length})`
                  : `Expand transcript quotes (${season.quotes.length})`}
            </button>

            {showQuotes && (
              <div className="mt-2.5 space-y-2">
                {season.quotes.map((q, idx) => (
                  <div
                    key={idx}
                    className="border border-[#9fb9d3] bg-[#f8fafc] p-2.5 text-[12px]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1 font-registry-mono text-[11px] text-[#00205b]">
                      <span className="font-bold">{q.author}</span>
                      <span className="text-[#4b5563]">{q.date}</span>
                    </div>
                    <p className="font-registry-mono text-[12px] text-[#111827]">
                      «{q.text}»
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export const SummaryTab: React.FC<SummaryTabProps> = ({ content, lang }) => {
  const formattedMsgs = content.meta.chat_msgs.toLocaleString('ru-RU');
  const formattedMemes = content.meta.prikoly_posts.toLocaleString('ru-RU');

  return (
    <div className="space-y-4">
      {/* Iconic Black & Yellow Poster */}
      <div className="bg-black text-[#ffd100] border-2 border-[#0b5da7] p-3 sm:p-5">
        <div className="border-b border-[#ffd100]/40 pb-2 mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="font-registry-mono text-[10.5px] sm:text-[11px] font-bold uppercase tracking-wider">
            {lang === 'ru'
              ? 'ЭКСТРЕННАЯ СВОДКА РЕЕСТРА // ПРОТОКОЛ №2026-FIN'
              : 'URGENT REGISTRY BULLETIN // PROTOCOL #2026-FIN'}
          </span>
          <span className="font-registry-mono text-[10.5px] sm:text-[11px] bg-[#ffd100] text-black px-1.5 py-0.5 font-bold">
            11.12.2026
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-3 border-b border-[#ffd100]/40 pb-3">
          <div>
            <div className="font-registry-mono text-[24px] sm:text-[32px] font-bold leading-none tabular-nums">
              {formattedMsgs}
            </div>
            <div className="text-[10.5px] sm:text-[11px] uppercase mt-1 text-[#ffe566]">
              {lang === 'ru' ? 'сообщений в реестре' : 'messages logged'}
            </div>
          </div>
          <div>
            <div className="font-registry-mono text-[24px] sm:text-[32px] font-bold leading-none tabular-nums">
              {formattedMemes}
            </div>
            <div className="text-[10.5px] sm:text-[11px] uppercase mt-1 text-[#ffe566]">
              {lang === 'ru' ? 'мемов в #прикольчики' : 'posts in #prikolchiki'}
            </div>
          </div>
          <div className="col-span-2 sm:col-span-1 border-t border-[#ffd100]/25 pt-2 sm:border-t-0 sm:pt-0">
            <div className="font-registry-mono text-[16px] sm:text-[20px] font-bold leading-tight tabular-nums">
              {content.meta.peak_day}
            </div>
            <div className="text-[10.5px] sm:text-[11px] uppercase mt-1 text-[#ffe566]">
              {lang === 'ru' ? 'суточный пик активности' : '24h activity peak'}
            </div>
          </div>
        </div>

        <p className="text-[13px] font-bold leading-snug text-[#ffd100]">
          {lang === 'ru'
            ? `По состоянию на 11.12.2026 в Реестре Конюшни WGNR зафиксировано ${formattedMsgs} сообщений, ${formattedMemes} мемов, десятки переобувшихся, 5 смен режима и 1 передача прав на сервер.`
            : `As of 11.12.2026, the WGNR Stable Registry recorded ${formattedMsgs} messages, ${formattedMemes} memes, dozens of flip-flops, 4 acts of #chat-of-larpers, and 1 !подструю era.`}
        </p>
      </div>

      {/* RU Operational Summary: Intro, Peak Days & Top-10 Active */}
      {lang === 'ru' && (content.ru.intro || content.ru.peak_days || content.ru.top_active) && (
        <RegistryPanel
          title="ОПЕРАТИВНАЯ СВОДКА // СТАТИСТИКА АКТИВНОСТИ"
          rightLabel="239 218 СОО"
        >
          <div className="space-y-3">
            {content.ru.intro && (
              <p className="text-[12.5px] leading-[1.55] text-[#111827] bg-[#f8fafc] border border-[#9fb9d3] p-2.5">
                {content.ru.intro}
              </p>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {content.ru.peak_days && content.ru.peak_days.length > 0 && (
                <div className="border border-[#0b5da7] bg-white">
                  <div className="bg-[#eef3f8] border-b border-[#0b5da7] px-2.5 py-1.5 font-registry-mono text-[11px] font-bold uppercase text-[#00205b]">
                    Пиковые мясные дни года
                  </div>
                  <ul className="p-2.5 space-y-1.5 text-[11.5px] text-[#111827]">
                    {content.ru.peak_days.map((day, idx) => (
                      <li key={idx} className="border-b border-[#e5ebf2] last:border-b-0 pb-1 last:pb-0">
                        {day}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {content.ru.top_active && content.ru.top_active.length > 0 && (
                <div className="border border-[#0b5da7] bg-white">
                  <div className="bg-[#eef3f8] border-b border-[#0b5da7] px-2.5 py-1.5 font-registry-mono text-[11px] font-bold uppercase text-[#00205b]">
                    Топ-10 по активности в #чат
                  </div>
                  <ul className="p-2.5 space-y-1 font-registry-mono text-[11.5px] text-[#111827]">
                    {content.ru.top_active.map((entry, idx) => (
                      <li key={idx} className="border-b border-[#e5ebf2] last:border-b-0 pb-0.5 last:pb-0">
                        {entry}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </RegistryPanel>
      )}

      {/* EN Server Briefing */}
      {lang === 'en' && (
        <RegistryPanel
          title="SERVER BRIEFING // MAIN EVENTS AFFECTING EN CHANNEL"
          rightLabel={`${content.en.server_briefing.length} ITEMS`}
        >
          <div className="space-y-2.5">
            {content.en.server_briefing.map((item, idx) => (
              <div key={idx} className="border border-[#c5d4e4] bg-[#f8fafc] p-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <h3 className="text-[12.5px] font-bold text-[#00205b]">{item.title}</h3>
                  <span className="font-registry-mono text-[11px] text-[#0b5da7] font-bold">
                    {item.date}
                  </span>
                </div>
                <p className="text-[12px] text-[#111827] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </RegistryPanel>
      )}

      {/* Seasons / Operations */}
      <RegistryPanel
        title={
          lang === 'ru'
            ? 'ХРОНИКА ОПЕРАЦИЙ И СЕЗОНОВ 2026 ГОДА'
            : '2026 SEASONS // #CHAT-OF-LARPERS CHRONICLE'
        }
        rightLabel={
          lang === 'ru'
            ? `${content.ru.seasons.length} СЕЗОНОВ`
            : `${content.en.seasons.length} ACTS`
        }
      >
        <div className="space-y-3">
          {(lang === 'ru' ? content.ru.seasons : content.en.seasons).map((season) => (
            <SeasonBlock key={season.id} season={season} lang={lang} />
          ))}
        </div>
      </RegistryPanel>

      {/* RU Games & Hot Topics */}
      {lang === 'ru' && (
        <>
          <RegistryPanel
            title="ДИСЛОКАЦИЯ: ГЛАВНЫЕ ИГРЫ КОНЮШНИ 2026"
            rightLabel={`${content.ru.games.length} ДИСЦИПЛИН`}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {content.ru.games.map((game, idx) => (
                <div key={idx} className="border border-[#0b5da7] bg-[#f8fafc] p-2.5">
                  <div className="flex items-center justify-between gap-2 border-b border-[#d1dbe6] pb-1 mb-1.5">
                    <h3 className="text-[12.5px] font-bold text-[#00205b]">{game.name}</h3>
                    <span className="font-registry-mono text-[10px] font-bold bg-[#00205b] text-[#ffd100] px-1.5 py-0.5 whitespace-nowrap">
                      {game.tag}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#111827] leading-relaxed">{game.desc}</p>
                </div>
              ))}
            </div>
          </RegistryPanel>

          <RegistryPanel
            title="ГОРЯЧИЕ ТЕМЫ И БЫТОВЫЕ БОЛИ ГОДА"
            rightLabel={`${content.ru.hot_topics.length} ТЕМЫ`}
          >
            <div className="space-y-2.5">
              {content.ru.hot_topics.map((topic, idx) => (
                <div key={idx} className="border border-[#0b5da7] bg-[#f8fafc] p-2.5">
                  <h3 className="text-[12.5px] font-bold text-[#00205b] mb-1">
                    {idx + 1}. {topic.title}
                  </h3>
                  <p className="text-[12px] text-[#111827] leading-relaxed">{topic.desc}</p>
                </div>
              ))}
            </div>
          </RegistryPanel>
        </>
      )}
    </div>
  );
};
