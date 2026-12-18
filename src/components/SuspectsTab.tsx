import React, { useMemo, useState } from 'react';
import { ContentData, FlipFlopItem, Lang } from '../types';
import { RegistryPanel } from './RegistryPanel';

interface SuspectsTabProps {
  content: ContentData;
  lang: Lang;
  categoryFilter: string;
  onCategoryChange: (cat: string) => void;
  searchQuery: string;
  onClearSearch: () => void;
}

const RU_CATEGORIES: Array<{ id: string; label: string }> = [
  { id: 'all', label: 'Все' },
  { id: 'politician', label: 'Политики' },
  { id: 'opinion', label: 'Лидеры мнений' },
  { id: 'larper', label: 'Ларперы' },
  { id: 'newcomer', label: 'Новички' },
  { id: 'talent', label: 'Таланты' },
  { id: 'admin', label: 'Админы' },
  { id: 'night', label: 'Ночная смена' },
];

const EN_CATEGORIES: Array<{ id: string; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'fumbler', label: 'Fumblers' },
  { id: 'regular', label: 'Regulars' },
  { id: 'politician', label: 'Politicians' },
  { id: 'larper', label: 'Larpers' },
  { id: 'opinion', label: 'Opinion Leaders' },
  { id: 'talent', label: 'Talents' },
  { id: 'night', label: 'Night Owls' },
];

const FlipFlopCard: React.FC<{ item: FlipFlopItem; lang: Lang }> = ({ item, lang }) => {
  const [mode, setMode] = useState<'before' | 'after' | 'both'>('before');

  return (
    <div className="border border-[#0b5da7] bg-white">
      <div className="bg-[#eef3f8] border-b border-[#0b5da7] px-3 py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="font-bold text-[12.5px] text-[#00205b]">{item.name}</div>
        <div className="flex items-center gap-2">
          <span className="border-2 border-[#d90000] text-[#d90000] px-1.5 py-0.5 font-registry-mono text-[10px] font-bold uppercase">
            {item.verdict}
          </span>
        </div>
      </div>

      <div className="p-3 space-y-2.5">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => setMode('before')}
            className={`px-2.5 py-1 text-[11px] font-bold uppercase border border-[#0b5da7] cursor-pointer ${
              mode === 'before'
                ? 'bg-[#00205b] text-[#ffd100]'
                : 'bg-[#f4f6f9] text-[#00205b] hover:bg-[#e1e8f0]'
            }`}
          >
            {lang === 'ru' ? 'ДО' : 'BEFORE'}
          </button>
          <button
            type="button"
            onClick={() => setMode('after')}
            className={`px-2.5 py-1 text-[11px] font-bold uppercase border border-[#0b5da7] cursor-pointer ${
              mode === 'after'
                ? 'bg-[#d90000] text-white border-[#d90000]'
                : 'bg-[#f4f6f9] text-[#00205b] hover:bg-[#e1e8f0]'
            }`}
          >
            {lang === 'ru' ? 'ПОСЛЕ' : 'AFTER'}
          </button>
          <button
            type="button"
            onClick={() => setMode('both')}
            className={`px-2.5 py-1 text-[11px] font-bold uppercase border border-[#0b5da7] cursor-pointer ${
              mode === 'both'
                ? 'bg-[#0b5da7] text-white'
                : 'bg-[#f4f6f9] text-[#00205b] hover:bg-[#e1e8f0]'
            }`}
          >
            {lang === 'ru' ? 'СРАВНЕНИЕ' : 'COMPARE'}
          </button>
        </div>

        {(mode === 'before' || mode === 'both') && (
          <div className="border border-[#9fb9d3] bg-[#f8fafc] p-2.5">
            <div className="font-registry-mono text-[11px] font-bold text-[#0b5da7] mb-1">
              {lang === 'ru' ? 'ПОКАЗАНИЯ ДО:' : 'STATEMENT BEFORE:'} [{item.before_date}]
            </div>
            <p className="font-registry-mono text-[12px] text-[#111827]">
              «{item.before_quote}»
            </p>
          </div>
        )}

        {(mode === 'after' || mode === 'both') && (
          <div className="border border-[#d90000] bg-[#fff5f5] p-2.5">
            <div className="font-registry-mono text-[11px] font-bold text-[#d90000] mb-1">
              {lang === 'ru' ? 'ПОКАЗАНИЯ ПОСЛЕ:' : 'STATEMENT AFTER:'} [{item.after_date}]
            </div>
            <p className="font-registry-mono text-[12px] text-[#111827]">
              «{item.after_quote}»
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export const SuspectsTab: React.FC<SuspectsTabProps> = ({
  content,
  lang,
  categoryFilter,
  onCategoryChange,
  searchQuery,
  onClearSearch,
}) => {
  const categories = lang === 'ru' ? RU_CATEGORIES : EN_CATEGORIES;
  const suspects = lang === 'ru' ? content.ru.suspects : content.en.suspects;
  const flipFlops = lang === 'ru' ? content.ru.flip_flops : content.en.flip_flops;

  const normalizedCategory = useMemo(() => {
    const exists = categories.some((c) => c.id === categoryFilter);
    return exists ? categoryFilter : 'all';
  }, [categories, categoryFilter]);

  const filteredSuspects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return suspects.filter((s) => {
      const catMatch = normalizedCategory === 'all' || s.category === normalizedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      const haystack = `${s.name} ${s.aliases || ''} ${s.stamp} ${s.dossier} ${s.quote}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [suspects, normalizedCategory, searchQuery]);

  const filteredFlipFlops = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return flipFlops;
    return flipFlops.filter((f) => {
      const haystack = `${f.name} ${f.before_quote} ${f.after_quote} ${f.verdict}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [flipFlops, searchQuery]);

  const getCategoryLabel = (catId: string) => {
    return categories.find((c) => c.id === catId)?.label || catId;
  };

  return (
    <div className="space-y-4">
      <RegistryPanel
        title={lang === 'ru' ? 'КАРТОТЕКА ФИГУРАНТОВ 2026' : 'SUBJECT DOSSIERS 2026'}
        rightLabel={`${filteredSuspects.length} / ${suspects.length}`}
      >
        {/* Category Filter Buttons */}
        <div className="flex flex-wrap gap-1.5 mb-3 pb-2.5 border-b border-[#d1dbe6]">
          {categories.map((cat) => {
            const active = normalizedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onCategoryChange(cat.id)}
                className={`px-2.5 py-1.5 sm:py-1 text-[11px] font-bold uppercase border border-[#0b5da7] cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#00205b] text-[#ffd100]'
                    : 'bg-[#f4f6f9] text-[#00205b] hover:bg-[#e1e8f0]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Active Search Banner */}
        {searchQuery.trim() !== '' && (
          <div className="mb-3 border border-[#0b5da7] bg-[#fffbe6] px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[12px]">
            <span>
              {lang === 'ru' ? 'Активный фильтр по запросу:' : 'Active search filter:'}{' '}
              <strong className="font-registry-mono text-[#00205b]">"{searchQuery}"</strong>
            </span>
            <button
              type="button"
              onClick={onClearSearch}
              className="px-2 py-0.5 border border-[#00205b] bg-white text-[11px] font-bold uppercase text-[#00205b] hover:bg-[#00205b] hover:text-white cursor-pointer"
            >
              {lang === 'ru' ? 'Сбросить поиск' : 'Clear search'}
            </button>
          </div>
        )}

        {/* Suspects Grid */}
        {filteredSuspects.length === 0 ? (
          <div className="border border-[#9fb9d3] bg-[#f8fafc] p-4 text-center text-[12.5px] text-[#4b5563]">
            {lang === 'ru'
              ? 'Фигуранты по заданным критериям не найдены в картотеке.'
              : 'No subjects matched the current filter criteria.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredSuspects.map((s, idx) => (
              <article
                key={idx}
                className="border border-[#0b5da7] bg-[#f8fafc] flex flex-col justify-between"
              >
                <div>
                  <div className="bg-[#eef3f8] border-b border-[#0b5da7] px-3 py-2 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-[13px] font-bold text-[#00205b] break-words">
                        {s.name}
                      </h3>
                      <div className="font-registry-mono text-[10.5px] text-[#4b5563] mt-0.5">
                        {getCategoryLabel(s.category)}
                        {s.aliases ? ` // ${s.aliases}` : ''}
                      </div>
                    </div>
                    <span className="border-2 border-[#d90000] text-[#d90000] bg-white px-1.5 py-0.5 font-registry-mono text-[10px] font-bold uppercase shrink-0">
                      {s.stamp}
                    </span>
                  </div>

                  <div className="p-3 text-[12px] text-[#111827] leading-relaxed break-words">
                    {s.dossier}
                  </div>
                </div>

                {s.quote && (
                  <div className="px-3 pb-3 pt-2 border-t border-[#d1dbe6] bg-white">
                    <div className="font-registry-mono text-[10px] font-bold uppercase text-[#0b5da7] mb-0.5">
                      {lang === 'ru' ? 'ХАРАКТЕРНАЯ ЦИТАТА:' : 'NOTABLE QUOTE:'}
                    </div>
                    <p className="font-registry-mono text-[11.5px] text-[#111827] break-words">
                      «{s.quote}»
                    </p>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </RegistryPanel>

      {/* Flip-Flops Section */}
      <RegistryPanel
        title={
          lang === 'ru'
            ? 'СРАВНЕНИЕ ПОКАЗАНИЙ // РЕЕСТР ПЕРЕОБУВАНИЙ'
            : 'TESTIMONY COMPARISON // FLIP-FLOP LOG'
        }
        rightLabel={`${filteredFlipFlops.length} ДЕЛ`}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredFlipFlops.map((item, idx) => (
            <FlipFlopCard key={idx} item={item} lang={lang} />
          ))}
        </div>
      </RegistryPanel>
    </div>
  );
};

