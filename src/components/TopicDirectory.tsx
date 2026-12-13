'use client';

import React, { useState } from 'react';
import { CheckCircle2, Circle, Search, ArrowUpRight, Star } from 'lucide-react';
import { ALL_TOPICS } from '@/lib/curriculum';
import type { Lang, StudentProgress } from '@/lib/types';

interface TopicDirectoryProps {
  lang: Lang;
  progress: StudentProgress;
  onJumpToDay: (day: number) => void;
}

export function TopicDirectory({
  lang,
  progress,
  onJumpToDay,
}: TopicDirectoryProps) {
  const [query, setQuery] = useState('');
  const [paperFilter, setPaperFilter] = useState<'ALL' | '1st Paper' | '2nd Paper' | 'Both Papers'>('ALL');

  const filtered = ALL_TOPICS.filter((t) => {
    const matchesPaper = paperFilter === 'ALL' || t.paper === paperFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.titleBn.toLowerCase().includes(q) ||
      t.source.toLowerCase().includes(q) ||
      t.boardNote.toLowerCase().includes(q);
    return matchesPaper && matchesQuery;
  });

  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-lg sm:text-xl font-extrabold">
          {lang === 'bn'
            ? 'সব টপিক, সোর্স এবং বোর্ড গুরুত্ব (এক নজরে)'
            : 'Master Topic List, Sources & Board Importance'}
        </h2>
        <p className="text-xs sm:text-sm text-gray-600">
          {lang === 'bn'
            ? 'কোন টপিক বইয়ের কোন ইউনিট, কলেজের কোন পরীক্ষা এবং কোন বোর্ড থেকে এসেছে তা সরাসরি দেখো।'
            : 'Every topic shows its exact EFT unit, college exam overlap, 2022–2026 board priority, and marks.'}
        </p>
      </div>

      {/* Search + Filter */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              lang === 'bn'
                ? 'টপিক, ইউনিট বা বোর্ড খুঁজুন...'
                : 'Search topic, EFT unit, or board...'
            }
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border-2 border-ink focus:outline-none focus:ring-2 focus:ring-brand"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['ALL', '1st Paper', '2nd Paper', 'Both Papers'] as const).map((pf) => (
            <button
              key={pf}
              onClick={() => setPaperFilter(pf)}
              className={`px-3 py-2 text-xs font-bold border-2 border-ink ${
                paperFilter === pf ? 'bg-ink text-white' : 'bg-white text-ink'
              }`}
            >
              {pf}
            </button>
          ))}
        </div>
      </div>

      {/* Topic Cards (Mobile-First) */}
      <div className="space-y-3">
        {filtered.map((topic) => {
          const isDone = Boolean(progress.completedTopics[topic.id]);
          return (
            <div
              key={topic.id}
              className={`brutal-card p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isDone ? 'bg-brand-soft/40' : 'bg-white'
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="bg-ink text-white text-[11px] font-extrabold px-2 py-0.5">
                    Day {topic.day} • {topic.dateLabel}
                  </span>
                  <span className="brutal-badge bg-paper">{topic.paper}</span>
                  <span className="brutal-badge bg-white">{topic.marks} Marks</span>
                  <span
                    className={`brutal-badge ${
                      topic.priority === 'MUST COMMON'
                        ? 'bg-amberSoft text-amber-950'
                        : topic.priority === 'MODEL TEST'
                        ? 'bg-brand text-white'
                        : 'bg-gray-100'
                    }`}
                  >
                    <Star className="w-3 h-3" />
                    {topic.priority}
                  </span>
                </div>

                <div className="flex items-start gap-2">
                  {isDone ? (
                    <CheckCircle2 className="w-4 h-4 text-brand mt-0.5 shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                  )}
                  <div>
                    <h3 className="font-extrabold text-sm sm:text-base text-ink">
                      {lang === 'bn' ? topic.titleBn : topic.title}
                    </h3>
                    <p className="text-xs font-semibold text-brand-dark mt-0.5">
                      {lang === 'bn' ? 'সোর্স: ' : 'Source: '}
                      {topic.source}
                    </p>
                    <p className="text-xs text-gray-600 mt-0.5">{topic.boardNote}</p>
                  </div>
                </div>
              </div>

              <button
                onClick={() => onJumpToDay(topic.day)}
                className="brutal-btn-secondary shrink-0 !text-xs !px-3 !py-2 self-start sm:self-center"
              >
                {lang === 'bn' ? 'দিনটিতে যান' : 'Open Day'}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
