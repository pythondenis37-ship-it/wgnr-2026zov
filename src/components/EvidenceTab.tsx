import React from 'react';
import { ContentData, Lang } from '../types';
import { RegistryPanel } from './RegistryPanel';

interface EvidenceTabProps {
  content: ContentData;
  lang: Lang;
}

export const EvidenceTab: React.FC<EvidenceTabProps> = ({ content, lang }) => {
  const beefs = lang === 'ru' ? content.ru.beefs : content.en.beefs;
  const graveyard = lang === 'ru' ? content.ru.graveyard : content.en.graveyard;

  return (
    <div className="space-y-4">
      {/* Major Conflicts / Beefs */}
      <RegistryPanel
        title={
          lang === 'ru'
            ? 'ВЕЩДОКИ: ГЛАВНЫЕ СРАЧИ И ИНЦИДЕНТЫ ГОДА'
            : 'EVIDENCE: MAJOR CONFLICTS & INCIDENTS'
        }
        rightLabel={`${beefs.length} ИНЦИДЕНТОВ`}
      >
        <div className="space-y-3">
          {beefs.map((beef, idx) => (
            <div key={idx} className="border border-[#0b5da7] bg-[#f8fafc]">
              <div className="bg-[#eef3f8] border-b border-[#0b5da7] px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[13px] font-bold text-[#00205b]">
                  #{idx + 1}. {beef.title}
                </h3>
                <span className="font-registry-mono text-[11px] font-bold bg-[#00205b] text-[#ffd100] px-1.5 py-0.5">
                  {beef.date}
                </span>
              </div>

              <div className="p-3 space-y-2 text-[12px]">
                {beef.sides && (
                  <div className="font-registry-mono text-[11px] text-[#0b5da7] font-bold">
                    {lang === 'ru' ? 'СТОРОНЫ:' : 'PARTIES:'} {beef.sides}
                  </div>
                )}
                <p className="text-[#111827] leading-relaxed">{beef.story}</p>
                <div className="border-t border-[#d1dbe6] pt-2 bg-white p-2 border">
                  <span className="font-registry-mono text-[11px] font-bold uppercase text-[#d90000]">
                    {lang === 'ru' ? 'ИТОГ ИНЦИДЕНТА: ' : 'OUTCOME: '}
                  </span>
                  <span className="text-[#111827]">{beef.outcome}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </RegistryPanel>

      {/* RU: #прикольчики Top Posts */}
      {lang === 'ru' && (
        <RegistryPanel
          title="ВЕЩДОКИ #ПРИКОЛЬЧИКИ // ТОП ПОСТОВ ПО РЕАКЦИЯМ"
          rightLabel={`${content.meta.prikoly_posts.toLocaleString('ru-RU')} ПОСТОВ`}
        >
          <p className="text-[12px] text-[#111827] bg-[#f8fafc] border border-[#9fb9d3] p-2.5 mb-3 leading-relaxed">
            {content.ru.memes.summary}
          </p>

          {/* Mobile Stacked Cards */}
          <div className="sm:hidden space-y-2.5">
            {content.ru.memes.top_posts.map((post) => (
              <div key={post.rank} className="border border-[#0b5da7] bg-[#f8fafc]">
                <div className="bg-[#eef3f8] border-b border-[#0b5da7] px-2.5 py-1.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-registry-mono text-[11px] font-bold bg-[#00205b] text-[#ffd100] px-1.5 py-0.5 shrink-0">
                      #{post.rank}
                    </span>
                    <span className="font-bold text-[12px] text-[#00205b] truncate">
                      {post.author}
                    </span>
                  </div>
                  <span className="border border-[#d90000] bg-white text-[#d90000] px-1.5 py-0.5 font-registry-mono text-[10px] font-bold shrink-0">
                    {post.reactions} РЕАКЦ.
                  </span>
                </div>
                <div className="p-2.5 space-y-2 text-[12px]">
                  <div className="font-registry-mono text-[10.5px] text-[#4b5563]">
                    ДАТА: {post.date}
                  </div>
                  <p className="text-[#111827] leading-relaxed break-words">{post.desc}</p>
                  <a
                    href={post.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full text-center px-2.5 py-1.5 border border-[#00205b] bg-[#0b5da7] text-white text-[11px] font-bold uppercase hover:bg-[#00205b]"
                  >
                    Открыть в Discord
                  </a>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full border-collapse border border-[#0b5da7] text-[12px]">
              <thead>
                <tr className="bg-[#00205b] text-white text-left font-registry-mono text-[11px] uppercase">
                  <th className="p-2 border border-[#0b5da7] w-10">#</th>
                  <th className="p-2 border border-[#0b5da7] w-20">Реакции</th>
                  <th className="p-2 border border-[#0b5da7] w-24">Дата</th>
                  <th className="p-2 border border-[#0b5da7]">Автор и описание вещдока</th>
                  <th className="p-2 border border-[#0b5da7] w-24">Ссылка</th>
                </tr>
              </thead>
              <tbody>
                {content.ru.memes.top_posts.map((post) => (
                  <tr key={post.rank} className="odd:bg-white even:bg-[#f4f6f9]">
                    <td className="p-2 border border-[#0b5da7] font-registry-mono font-bold text-center text-[#00205b]">
                      {post.rank}
                    </td>
                    <td className="p-2 border border-[#0b5da7] font-registry-mono font-bold text-center text-[#d90000]">
                      {post.reactions}
                    </td>
                    <td className="p-2 border border-[#0b5da7] font-registry-mono text-[11px] whitespace-nowrap">
                      {post.date}
                    </td>
                    <td className="p-2 border border-[#0b5da7]">
                      <div className="font-bold text-[#00205b]">{post.author}</div>
                      <div className="text-[#111827] mt-0.5">{post.desc}</div>
                    </td>
                    <td className="p-2 border border-[#0b5da7] text-center">
                      <a
                        href={post.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block px-2 py-1 border border-[#0b5da7] bg-[#0b5da7] text-white text-[10.5px] font-bold uppercase hover:bg-[#00205b] whitespace-nowrap"
                      >
                        Discord
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </RegistryPanel>
      )}

      {/* EN: Crossovers / Lost in Translation */}
      {lang === 'en' && (
        <RegistryPanel
          title="CROSSOVERS // LOST IN TRANSLATION"
          rightLabel={`${content.en.crossovers.length} CASES`}
        >
          <div className="space-y-2.5">
            {content.en.crossovers.map((cross, idx) => (
              <div key={idx} className="border border-[#0b5da7] bg-[#f8fafc] p-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <h3 className="text-[12.5px] font-bold text-[#00205b]">{cross.title}</h3>
                  <span className="font-registry-mono text-[11px] font-bold text-[#0b5da7]">
                    {cross.date}
                  </span>
                </div>
                <p className="text-[12px] text-[#111827] leading-relaxed">{cross.story}</p>
              </div>
            ))}
          </div>
        </RegistryPanel>
      )}

      {/* Graveyard of Great Ideas */}
      <RegistryPanel
        title={
          lang === 'ru'
            ? 'КЛАДБИЩЕ ВЕЛИКИХ ИДЕЙ // ЗАМОРОЖЕННЫЕ ПРОЕКТЫ'
            : 'GRAVEYARD OF GREAT IDEAS // ABANDONED PROJECTS'
        }
        rightLabel={`${graveyard.length} ПУНКТОВ`}
      >
        {/* Mobile Stacked Cards */}
        <div className="sm:hidden space-y-2.5">
          {graveyard.map((item, idx) => (
            <div key={idx} className="border border-[#0b5da7] bg-[#f8fafc]">
              <div className="bg-[#eef3f8] border-b border-[#0b5da7] px-2.5 py-1.5 flex items-start justify-between gap-2">
                <div className="font-bold text-[12px] text-[#00205b] break-words min-w-0">
                  {item.idea}
                </div>
                <span className="border-2 border-[#d90000] text-[#d90000] bg-white px-1.5 py-0.5 font-registry-mono text-[9.5px] font-bold uppercase whitespace-nowrap shrink-0">
                  {item.stamp}
                </span>
              </div>
              <div className="p-2.5 text-[12px] text-[#111827] leading-relaxed break-words">
                {item.desc}
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full border-collapse border border-[#0b5da7] text-[12px]">
            <thead>
              <tr className="bg-[#00205b] text-white text-left font-registry-mono text-[11px] uppercase">
                <th className="p-2 border border-[#0b5da7]">
                  {lang === 'ru' ? 'Инициатива / Проект' : 'Initiative / Idea'}
                </th>
                <th className="p-2 border border-[#0b5da7] w-36">
                  {lang === 'ru' ? 'Резолюция' : 'Resolution'}
                </th>
                <th className="p-2 border border-[#0b5da7]">
                  {lang === 'ru' ? 'Обстоятельства провала' : 'Circumstances'}
                </th>
              </tr>
            </thead>
            <tbody>
              {graveyard.map((item, idx) => (
                <tr key={idx} className="odd:bg-white even:bg-[#f4f6f9]">
                  <td className="p-2 border border-[#0b5da7] font-bold text-[#00205b] align-top">
                    {item.idea}
                  </td>
                  <td className="p-2 border border-[#0b5da7] align-top">
                    <span className="inline-block border-2 border-[#d90000] text-[#d90000] px-1.5 py-0.5 font-registry-mono text-[10px] font-bold uppercase whitespace-nowrap">
                      {item.stamp}
                    </span>
                  </td>
                  <td className="p-2 border border-[#0b5da7] text-[#111827] align-top">
                    {item.desc}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </RegistryPanel>
    </div>
  );
};
