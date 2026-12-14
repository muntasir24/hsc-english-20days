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
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type { DayPlan, Lang, StudentProgress } from '@/lib/types';

interface RoutineGridProps {
  days: DayPlan[];
  lang: Lang;
  progress: StudentProgress;
  nextStudyDay: number;
  onOpenStudy: (day: number) => void;
  onOpenExam: (day: number) => void;
  onOpenModelTest: (testKey: 'model-test-1' | 'model-test-2') => void;
}

export function RoutineGrid({
  days,
  lang,
  progress,
  nextStudyDay,
  onOpenStudy,
  onOpenExam,
  onOpenModelTest,
}: RoutineGridProps) {
  const [filter, setFilter] = useState<'all' | '1st' | '2nd' | 'model'>('all');
  const [expandedSources, setExpandedSources] = useState<Record<number, boolean>>({});

  const filteredDays = days.filter((d) => {
    if (filter === 'all') return true;
    if (filter === '1st') return d.paper === '1st' || d.paper === 'both' || d.paper === 'model-1';
    if (filter === '2nd') return d.paper === '2nd' || d.paper === 'both' || d.paper === 'model-2';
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
    if (paper === '1st') return lang === 'bn' ? '1ম পত্র' : '1st Paper';
    if (paper === '2nd') return lang === 'bn' ? '2য় পত্র' : '2nd Paper';
    if (paper === 'both') return lang === 'bn' ? '1ম + 2য় পত্র' : '1st + 2nd';
    if (paper === 'model-1') return lang === 'bn' ? 'মডেল টেস্ট 1' : 'Model Test 1';
    return lang === 'bn' ? 'মডেল টেস্ট 2' : 'Model Test 2';
  };

  return (
    <section className="space-y-5">
      {/* Quick 20-Day Tap Strip */}
      <div className="brutal-card p-3.5 bg-white space-y-2.5">
        <div className="flex items-center justify-between text-xs font-extrabold text-ink">
          <span>
            {lang === 'bn'
              ? '20 দিনের প্রোগ্রেস ম্যাপ (যেকোনো দিনে ট্যাপ করো)'
              : '20-Day Quick Map (Tap any day)'}
          </span>
          <span className="text-brand-dark">
            {Object.keys(progress.examScores).length}/18 {lang === 'bn' ? 'সম্পন্ন' : 'Done'}
          </span>
        </div>
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
          {days.map((d) => {
            const isDone = Boolean(progress.examScores[d.day]);
            const isCurrent = d.day === nextStudyDay;
            return (
              <button
                key={d.day}
                onClick={() => onOpenStudy(d.day)}
                className={`py-1.5 px-1 text-center border-2 border-ink text-xs font-extrabold transition-all ${
                  isDone
                    ? 'bg-brand text-white'
                    : isCurrent
                    ? 'bg-amberSoft text-ink shadow-brutal-sm'
                    : d.isModelTest
                    ? 'bg-purple-50 text-purple-950'
                    : 'bg-paper text-ink hover:bg-white'
                }`}
              >
                <div className="text-[11px] leading-tight">
                  {d.dateLabel.split(' ')[1]} {d.dateLabel.split(' ')[0]}
                </div>
                <div className="text-[9px] font-bold opacity-85">
                  {isDone ? '✓' : d.isModelTest ? 'MT' : d.weekday}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg sm:text-xl font-extrabold tracking-tight">
          {lang === 'bn'
            ? 'সব দিনের রুটিন ও টপিক তালিকা'
            : 'Complete 20-Day Routine (Dec 13 – Jan 1)'}
        </h2>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['all', lang === 'bn' ? 'সব (20)' : 'All (20)'],
              ['1st', lang === 'bn' ? '1ম পত্র (10)' : '1st Paper (10)'],
              ['2nd', lang === 'bn' ? '2য় পত্র (10)' : '2nd Paper (10)'],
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

      {/* Clean Mobile-First Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredDays.map((day) => {
          const totalTopics = day.topics.length;
          const doneTopics = day.topics.filter(
            (t) => progress.completedTopics[t.id]
          ).length;
          const allStudied = totalTopics > 0 && doneTopics === totalTopics;
          const isUnlocked = allStudied || Boolean(progress.unlockedDays[day.day]);
          const examResult = progress.examScores[day.day];
          const isCurrent = day.day === nextStudyDay;
          const showSource = Boolean(expandedSources[day.day]);

          return (
            <div
              key={day.day}
              className={`brutal-card p-4 flex flex-col justify-between gap-3 ${
                examResult
                  ? 'bg-brand-soft/40'
                  : isCurrent
                  ? 'bg-amberSoft/25 ring-2 ring-brand'
                  : 'bg-white'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="bg-ink text-white text-xs font-extrabold px-2.5 py-1">
                      {day.dateLabel.split(' ')[1]} {day.dateLabel.split(' ')[0]}
                    </span>
                    <span className="text-xs font-bold text-gray-600">
                      ({day.weekday}) • Day {day.day}
                    </span>
                    {isCurrent && !examResult && (
                      <span className="text-[10px] font-extrabold bg-brand text-white px-2 py-0.5">
                        {lang === 'bn' ? 'আজকের কাজ' : 'TODAY'}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={`brutal-badge ${paperBadgeStyle(day.paper)}`}>
                      {paperLabel(day.paper)}
                    </span>
                    <span className="brutal-badge bg-paper text-ink">
                      {day.marksTarget} {lang === 'bn' ? 'নম্বর' : 'm'}
                    </span>
                  </div>
                </div>

                {/* Clear Title */}
                <h3 className="font-extrabold text-base leading-snug text-ink">
                  {lang === 'bn' ? day.titleBn : day.title}
                </h3>

                {/* Simple Topic Pills (Source collapsible so mobile stays clean!) */}
                <ul className="space-y-1.5">
                  {day.topics.map((t) => {
                    const checked = Boolean(progress.completedTopics[t.id]);
                    return (
                      <li
                        key={t.id}
                        className="text-xs bg-paper border border-ink/20 px-2.5 py-2 space-y-1"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="font-bold text-ink flex items-center gap-1.5">
                            {checked ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-brand shrink-0" />
                            ) : (
                              <BookOpen className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                            )}
                            <span>{t.title}</span>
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
                            {t.priority === 'MUST COMMON'
                              ? lang === 'bn'
                                ? '★★★ কমন'
                                : '★★★'
                              : t.priority === 'MODEL TEST'
                              ? '100M'
                              : '★★'}
                          </span>
                        </div>
                        {showSource && (
                          <div className="text-[11px] text-gray-600 pl-5">
                            {t.source}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>

                <button
                  onClick={() =>
                    setExpandedSources((prev) => ({
                      ...prev,
                      [day.day]: !prev[day.day],
                    }))
                  }
                  className="text-[11px] font-bold text-gray-600 hover:text-ink inline-flex items-center gap-1"
                >
                  {showSource ? (
                    <>
                      <ChevronUp className="w-3 h-3" />
                      {lang === 'bn' ? 'সোর্স লুকাও' : 'Hide sources'}
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-3 h-3" />
                      {lang === 'bn' ? 'বই ও বোর্ড সোর্স দেখো' : 'Show book & board sources'}
                    </>
                  )}
                </button>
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
                      ? `মডেল টেস্ট ${day.day === 19 ? '1' : '2'} খুলুন (3 ঘণ্টা)`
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
                          ? `পড়ো (${doneTopics}/${totalTopics})`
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
                            ? 'আবার দাও'
                            : 'Retake'
                          : isUnlocked
                          ? lang === 'bn'
                            ? 'পরীক্ষা দাও'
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
