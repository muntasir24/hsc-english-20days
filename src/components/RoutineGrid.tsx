'use client';

import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Lock,
  Unlock,
  Trophy,
  ArrowRight,
  FileText,
} from 'lucide-react';
import type { DayPlan, Lang, StudentProgress } from '@/lib/types';

interface RoutineGridProps {
  days: DayPlan[];
  lang: Lang;
  progress: StudentProgress;
  onOpenStudy: (day: number) => void;
  onOpenExam: (day: number) => void;
  onOpenModelTest: (testKey: 'model-test-1' | 'model-test-2') => void;
}

export function RoutineGrid({
  days,
  lang,
  progress,
  onOpenStudy,
  onOpenExam,
  onOpenModelTest,
}: RoutineGridProps) {
  const [filter, setFilter] = useState<'all' | '1st' | '2nd' | 'model'>('all');

  const filteredDays = days.filter((d) => {
    if (filter === 'all') return true;
    if (filter === '1st') return d.paper === '1st' || d.paper === 'both';
    if (filter === '2nd') return d.paper === '2nd' || d.paper === 'both';
    return Boolean(d.isModelTest);
  });

  const paperBadgeStyle = (paper: DayPlan['paper']) => {
    switch (paper) {
      case '1st':
        return 'bg-blue-50 text-blue-900 border-ink';
      case '2nd':
        return 'bg-purple-50 text-purple-900 border-ink';
      case 'both':
        return 'bg-amberSoft text-amber-950 border-ink';
      default:
        return 'bg-brand text-white border-ink';
    }
  };

  const paperLabel = (paper: DayPlan['paper']) => {
    if (paper === '1st') return lang === 'bn' ? '১ম পত্র' : '1st Paper';
    if (paper === '2nd') return lang === 'bn' ? '২য় পত্র' : '2nd Paper';
    if (paper === 'both') return lang === 'bn' ? '১ম + ২য় পত্র' : '1st + 2nd';
    if (paper === 'model-1') return lang === 'bn' ? 'মডেল টেস্ট ১' : 'Model Test 1';
    return lang === 'bn' ? 'মডেল টেস্ট ২' : 'Model Test 2';
  };

  return (
    <section className="space-y-4">
      {/* Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg sm:text-xl font-extrabold tracking-tight">
          {lang === 'bn'
            ? '২০ দিনের পূর্ণাঙ্গ রুটিন (১৩ ডিসে – ১ জানু)'
            : 'Complete 20-Day Routine (Dec 13 – Jan 1)'}
        </h2>
        <div className="flex flex-wrap gap-2">
          {(
            [
              ['all', lang === 'bn' ? 'সব (২০)' : 'All (20)'],
              ['1st', lang === 'bn' ? '১ম পত্র' : '1st Paper'],
              ['2nd', lang === 'bn' ? '২য় পত্র' : '2nd Paper'],
              ['model', lang === 'bn' ? 'মডেল টেস্ট' : 'Model Tests'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`px-3 py-1.5 text-xs font-bold border-2 border-ink transition-all ${
                filter === key
                  ? 'bg-ink text-white shadow-brutal-sm'
                  : 'bg-white text-ink hover:bg-paper'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Responsive Mobile-First Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredDays.map((day) => {
          const totalTopics = day.topics.length;
          const doneTopics = day.topics.filter(
            (t) => progress.completedTopics[t.id]
          ).length;
          const allStudied = totalTopics > 0 && doneTopics === totalTopics;
          const isUnlocked = allStudied || Boolean(progress.unlockedDays[day.day]);
          const examResult = progress.examScores[day.day];

          return (
            <div
              key={day.day}
              className={`brutal-card p-4 flex flex-col justify-between gap-3 ${
                examResult ? 'bg-brand-soft/40' : 'bg-white'
              }`}
            >
              {/* Top Meta Row */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="bg-ink text-white text-xs font-extrabold px-2.5 py-1">
                      DAY {day.day}
                    </span>
                    <span className="text-xs font-bold text-gray-600">
                      {day.dateLabel} ({day.weekday})
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={`brutal-badge ${paperBadgeStyle(day.paper)}`}>
                      {paperLabel(day.paper)}
                    </span>
                    <span className="brutal-badge bg-paper text-ink">
                      {day.marksTarget}m
                    </span>
                  </div>
                </div>

                {/* Title */}
                <h3 className="font-extrabold text-base leading-snug text-ink">
                  {lang === 'bn' ? day.titleBn : day.title}
                </h3>

                {/* Visible Topic List Preview with Source & Priority */}
                <ul className="space-y-1.5 pt-1">
                  {day.topics.map((t) => {
                    const checked = Boolean(progress.completedTopics[t.id]);
                    return (
                      <li
                        key={t.id}
                        className="text-xs bg-paper border border-ink/20 px-2.5 py-2 flex items-start justify-between gap-2"
                      >
                        <div className="space-y-0.5">
                          <div className="font-bold text-ink flex items-center gap-1.5">
                            {checked ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-brand shrink-0" />
                            ) : (
                              <BookOpen className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                            )}
                            <span>{lang === 'bn' ? t.titleBn : t.title}</span>
                          </div>
                          <div className="text-[11px] text-gray-600 pl-5">
                            {t.source}
                          </div>
                        </div>
                        <span
                          className={`shrink-0 text-[10px] font-extrabold px-1.5 py-0.5 border border-ink ${
                            t.priority === 'MUST COMMON'
                              ? 'bg-amberSoft text-amber-950'
                              : t.priority === 'MODEL TEST'
                              ? 'bg-brand text-white'
                              : 'bg-white text-ink'
                          }`}
                        >
                          {t.priority === 'MUST COMMON' ? '★★★' : t.priority === 'MODEL TEST' ? '100M' : '★★'}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Footer Action Bar */}
              <div className="pt-2 border-t border-ink/15 flex items-center justify-between gap-2 flex-wrap">
                {day.isModelTest ? (
                  <button
                    onClick={() =>
                      onOpenModelTest(
                        day.day === 19 ? 'model-test-1' : 'model-test-2'
                      )
                    }
                    className="brutal-btn-primary w-full"
                  >
                    <FileText className="w-4 h-4" />
                    {lang === 'bn'
                      ? `মডেল টেস্ট ${day.day === 19 ? '১' : '২'} খুলুন (৩ ঘণ্টা)`
                      : `Open Model Test ${day.day === 19 ? '1' : '2'} (3h)`}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <>
                    <div className="flex items-center gap-2 text-xs font-bold text-gray-700">
                      <Clock className="w-3.5 h-3.5 text-brand" />
                      <span>
                        {day.studyMinutes}m + {day.examMinutes}m
                      </span>
                      {examResult && (
                        <span className="inline-flex items-center gap-1 bg-brand-soft text-brand-dark border border-ink px-1.5 py-0.5">
                          <Trophy className="w-3 h-3" />
                          {examResult.score}/{examResult.maxScore}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <button
                        onClick={() => onOpenStudy(day.day)}
                        className="brutal-btn-secondary flex-1 sm:flex-initial !px-3 !py-1.5 !text-xs"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        {lang === 'bn'
                          ? `পড়ুন (${doneTopics}/${totalTopics})`
                          : `Study (${doneTopics}/${totalTopics})`}
                      </button>

                      <button
                        onClick={() => onOpenExam(day.day)}
                        className={`flex-1 sm:flex-initial !px-3 !py-1.5 !text-xs ${
                          isUnlocked
                            ? 'brutal-btn-primary'
                            : 'brutal-btn bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {isUnlocked ? (
                          <Unlock className="w-3.5 h-3.5" />
                        ) : (
                          <Lock className="w-3.5 h-3.5" />
                        )}
                        {examResult
                          ? lang === 'bn'
                            ? 'আবার পরীক্ষা'
                            : 'Retake'
                          : isUnlocked
                          ? lang === 'bn'
                            ? 'পরীক্ষা দিন'
                            : 'Start Exam'
                          : lang === 'bn'
                          ? 'লক করা'
                          : 'Locked'}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
