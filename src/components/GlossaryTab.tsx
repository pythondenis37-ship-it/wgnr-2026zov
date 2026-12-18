import React, { useMemo, useState } from 'react';
import { ContentData, Lang } from '../types';
import { RegistryPanel } from './RegistryPanel';

interface GlossaryTabProps {
  content: ContentData;
  lang: Lang;
  initialFilter?: string;
}

export const GlossaryTab: React.FC<GlossaryTabProps> = ({
  content,
  lang,
  initialFilter = '',
}) => {
  const [termFilter, setTermFilter] = useState(initialFilter);

  const filteredGlossary = useMemo(() => {
    const q = termFilter.trim().toLowerCase();
    if (!q) return content.ru.glossary;
    return content.ru.glossary.filter(
      (g) =>
        g.term.toLowerCase().includes(q) || g.meaning.toLowerCase().includes(q)
    );
  }, [content.ru.glossary, termFilter]);

  const quotes = lang === 'ru' ? content.ru.quotes : content.en.quotes;

  return (
    <div className="space-y-4">
      {/* Glossary Table */}
      <RegistryPanel
        title={
          lang === 'ru'
            ? 'СЛОВАРЬ ТЕРМИНОВ И ЖАРГОНА КОНЮШНИ'
            : 'SERVER GLOSSARY & LORE TERMINOLOGY (RU ARCHIVE)'
        }
        rightLabel={`${filteredGlossary.length} / ${content.ru.glossary.length}`}
      >
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={termFilter}
            onChange={(e) => setTermFilter(e.target.value)}
            placeholder={
              lang === 'ru'
                ? 'Фильтр по термину (например: Крокодилдо, !подструю, 550)...'
                : 'Filter glossary terms (e.g. Крокодилдо, !подструю)...'
            }
            className="flex-1 min-w-[200px] border border-[#0b5da7] bg-white px-2.5 py-1.5 text-[12px] text-[#111827] focus:outline-none focus:border-[#00205b]"
          />
          {termFilter && (
            <button
              type="button"
              onClick={() => setTermFilter('')}
              className="px-2.5 py-1.5 border border-[#0b5da7] bg-[#f4f6f9] text-[11px] font-bold uppercase text-[#00205b] hover:bg-[#0b5da7] hover:text-white cursor-pointer"
            >
              {lang === 'ru' ? 'Сброс' : 'Clear'}
            </button>
          )}
        </div>

        {/* Mobile Stacked Cards */}
        <div className="sm:hidden space-y-2.5">
          {filteredGlossary.map((item, idx) => (
            <div key={idx} className="border border-[#0b5da7] bg-[#f8fafc]">
              <div className="bg-[#eef3f8] border-b border-[#0b5da7] px-2.5 py-1.5 font-registry-mono text-[12px] font-bold text-[#00205b] break-words">
                {item.term}
              </div>
              <div className="p-2.5 text-[12px] text-[#111827] leading-relaxed break-words">
                {item.meaning}
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full border-collapse border border-[#0b5da7] text-[12px]">
            <thead>
              <tr className="bg-[#00205b] text-white text-left font-registry-mono text-[11px] uppercase">
                <th className="p-2 border border-[#0b5da7] w-1/3">
                  {lang === 'ru' ? 'Термин / Код' : 'Term / Code'}
                </th>
                <th className="p-2 border border-[#0b5da7]">
                  {lang === 'ru' ? 'Определение в реестре' : 'Registry Definition'}
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredGlossary.map((item, idx) => (
                <tr key={idx} className="odd:bg-white even:bg-[#f4f6f9]">
                  <td className="p-2 border border-[#0b5da7] font-bold text-[#00205b] align-top font-registry-mono">
                    {item.term}
                  </td>
                  <td className="p-2 border border-[#0b5da7] text-[#111827] align-top">
                    {item.meaning}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </RegistryPanel>

      {/* Quotes of the Year */}
      <RegistryPanel
        title={
          lang === 'ru'
            ? 'ЗОЛОТОЙ ФОНД СТЭТХЭМА // ЦИТАТЫ 2026 ГОДА'
            : 'QUOTES OF THE YEAR // #CHAT-OF-LARPERS ARCHIVE'
        }
        rightLabel={`${quotes.length} ЦИТАТ`}
      >
        <div className="space-y-2.5">
          {quotes.map((q) => (
            <div key={q.rank} className="border border-[#0b5da7] bg-[#f8fafc] p-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d1dbe6] pb-1.5 mb-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-registry-mono text-[11px] font-bold bg-[#00205b] text-[#ffd100] px-1.5 py-0.5">
                    #{q.rank}
                  </span>
                  <span className="font-bold text-[12.5px] text-[#00205b]">{q.author}</span>
                </div>
                <div className="flex items-center gap-2 font-registry-mono text-[11px]">
                  {typeof q.reactions === 'number' && q.reactions > 0 && (
                    <span className="border border-[#d90000] text-[#d90000] px-1.5 py-0.5 font-bold">
                      {lang === 'ru' ? `РЕАКЦИЙ: ${q.reactions}` : `REACTIONS: ${q.reactions}`}
                    </span>
                  )}
                  <span className="text-[#4b5563]">{q.date}</span>
                </div>
              </div>
              <p className="font-registry-mono text-[12px] sm:text-[12.5px] text-[#111827] leading-relaxed break-words">
                «{q.text}»
              </p>
            </div>
          ))}
        </div>
      </RegistryPanel>
    </div>
  );
};
