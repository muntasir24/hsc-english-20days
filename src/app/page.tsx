'use client';

import React, { useEffect, useState } from 'react';
import {
  CalendarDays,
  ListChecks,
  FileText,
  ArrowRight,
  CheckCircle2,
  Flame,
  BookOpen,
  Unlock,
  Trophy,
  RotateCcw,
  AlertTriangle,
} from 'lucide-react';
import { CURRICULUM_20_DAYS, DEFAULT_MODEL_TESTS, ALL_TOPICS } from '@/lib/curriculum';
import type {
  CustomModelTest,
  ExamResult,
  Lang,
  StudentProgress,
} from '@/lib/types';
import { Navbar } from '@/components/Navbar';
import { RoutineGrid } from '@/components/RoutineGrid';
import { TopicDirectory } from '@/components/TopicDirectory';
import { StudyRoom } from '@/components/StudyRoom';
import { ExamRoom } from '@/components/ExamRoom';
import { ModelTestHub } from '@/components/ModelTestHub';

const LS_PROGRESS_KEY = 'hsc_english_20d_progress_v1';
const LS_MODELS_KEY = 'hsc_english_20d_models_v1';

const EMPTY_PROGRESS: StudentProgress = {
  completedTopics: {},
  unlockedDays: {},
  examScores: {},
  studyMinutes: {},
};

export default function HomePage() {
  const [lang, setLang] = useState<Lang>('bn');
  const [dbMode, setDbMode] = useState<'neon' | 'local'>('local');
  const [activeTab, setActiveTab] = useState<'routine' | 'topics' | 'models'>('routine');
  const [viewMode, setViewMode] = useState<'home' | 'study' | 'exam'>('home');
  const [selectedDayNum, setSelectedDayNum] = useState<number>(1);
  const [selectedModelKey, setSelectedModelKey] = useState<'model-test-1' | 'model-test-2'>(
    'model-test-1'
  );

  const [progress, setProgress] = useState<StudentProgress>(EMPTY_PROGRESS);
  const [modelTests, setModelTests] = useState<CustomModelTest[]>(DEFAULT_MODEL_TESTS);

  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetDoneMsg, setResetDoneMsg] = useState(false);

  useEffect(() => {
    try {
      const savedP = localStorage.getItem(LS_PROGRESS_KEY);
      if (savedP) setProgress(JSON.parse(savedP));
      const savedM = localStorage.getItem(LS_MODELS_KEY);
      if (savedM) setModelTests(JSON.parse(savedM));
    } catch {
      // ignore
    }

    (async () => {
      try {
        const healthRes = await fetch('/api/health');
        const health = await healthRes.json();
        if (health?.mode === 'neon') {
          setDbMode('neon');

          const [pRes, mRes] = await Promise.all([
            fetch('/api/progress'),
            fetch('/api/model-tests'),
          ]);
          const pJson = await pRes.json();
          if (pJson?.data) {
            setProgress(pJson.data);
            localStorage.setItem(LS_PROGRESS_KEY, JSON.stringify(pJson.data));
          }
          const mJson = await mRes.json();
          if (Array.isArray(mJson?.data) && mJson.data.length > 0) {
            const merged = DEFAULT_MODEL_TESTS.map((def) => {
              const found = mJson.data.find(
                (item: CustomModelTest) => item.testKey === def.testKey
              );
              return found || def;
            });
            setModelTests(merged);
            localStorage.setItem(LS_MODELS_KEY, JSON.stringify(merged));
          }
        }
      } catch {
        setDbMode('local');
      }
    })();
  }, []);

  const persistProgress = (next: StudentProgress) => {
    setProgress(next);
    try {
      localStorage.setItem(LS_PROGRESS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    fetch('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(next),
    }).catch(() => {});
  };

  const handleToggleTopic = (topicId: string) => {
    const next: StudentProgress = {
      ...progress,
      completedTopics: {
        ...progress.completedTopics,
        [topicId]: !progress.completedTopics[topicId],
      },
      updatedAt: new Date().toISOString(),
    };
    persistProgress(next);
  };

  const handleUnlockAndStartExam = (dayNum: number) => {
    const next: StudentProgress = {
      ...progress,
      unlockedDays: {
        ...progress.unlockedDays,
        [dayNum]: true,
      },
      updatedAt: new Date().toISOString(),
    };
    persistProgress(next);
    setSelectedDayNum(dayNum);
    setViewMode('exam');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveExamResult = (dayNum: number, result: ExamResult) => {
    const next: StudentProgress = {
      ...progress,
      unlockedDays: { ...progress.unlockedDays, [dayNum]: true },
      examScores: { ...progress.examScores, [dayNum]: result },
      updatedAt: new Date().toISOString(),
    };
    persistProgress(next);
  };

  const handleSaveModelTest = async (updated: CustomModelTest) => {
    const nextList = modelTests.map((m) =>
      m.testKey === updated.testKey ? updated : m
    );
    setModelTests(nextList);
    try {
      localStorage.setItem(LS_MODELS_KEY, JSON.stringify(nextList));
    } catch {
      // ignore
    }
    await fetch('/api/model-tests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated),
    }).catch(() => {});
  };

  const handleResetEverything = async () => {
    setResetting(true);
    try {
      localStorage.removeItem(LS_PROGRESS_KEY);
      localStorage.removeItem(LS_MODELS_KEY);
    } catch {
      // ignore
    }

    await Promise.all([
      fetch('/api/progress', { method: 'DELETE' }).catch(() => {}),
      fetch('/api/model-tests', { method: 'DELETE' }).catch(() => {}),
    ]);

    setProgress(EMPTY_PROGRESS);
    setModelTests(DEFAULT_MODEL_TESTS);
    setSelectedDayNum(1);
    setViewMode('home');
    setActiveTab('routine');
    setConfirmReset(false);
    setResetting(false);
    setResetDoneMsg(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => setResetDoneMsg(false), 3500);
  };

  const openStudyForDay = (dayNum: number) => {
    const target = CURRICULUM_20_DAYS.find((d) => d.day === dayNum);
    if (target?.isModelTest) {
      setSelectedModelKey(dayNum === 19 ? 'model-test-1' : 'model-test-2');
      setViewMode('home');
      setActiveTab('models');
      return;
    }
    setSelectedDayNum(dayNum);
    setViewMode('study');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openExamForDay = (dayNum: number) => {
    const dayObj = CURRICULUM_20_DAYS.find((d) => d.day === dayNum);
    if (!dayObj || dayObj.isModelTest) return;
    const allStudied = dayObj.topics.every((t) => progress.completedTopics[t.id]);
    const isUnlocked = allStudied || Boolean(progress.unlockedDays[dayNum]);
    setSelectedDayNum(dayNum);
    setViewMode(isUnlocked ? 'exam' : 'study');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const nextStudyDay =
    CURRICULUM_20_DAYS.find(
      (d) => !d.isModelTest && !progress.examScores[d.day]
    )?.day || 1;
  const todayPlan =
    CURRICULUM_20_DAYS.find((d) => d.day === nextStudyDay) || CURRICULUM_20_DAYS[0];

  const completedTopicsCount = Object.values(progress.completedTopics).filter(Boolean).length;
  const completedExamsCount = Object.keys(progress.examScores).length;
  const selectedDay =
    CURRICULUM_20_DAYS.find((d) => d.day === selectedDayNum) || CURRICULUM_20_DAYS[0];

  return (
    <div className="min-h-screen flex flex-col bg-paper">
      <Navbar
        lang={lang}
        setLang={setLang}
        dbMode={dbMode}
        activeTab={activeTab}
        setActiveTab={(t) => {
          setActiveTab(t);
          setViewMode('home');
        }}
        onStartToday={() => openStudyForDay(nextStudyDay)}
      />

      <main className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-6 py-5 sm:py-8 pb-24 md:pb-12">
        {resetDoneMsg && (
          <div className="mb-4 brutal-card bg-brand-soft px-4 py-3 text-xs sm:text-sm font-extrabold text-brand-dark flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {lang === 'bn'
              ? 'সব প্রোগ্রেস, স্কোর ও মডেল টেস্ট সফলভাবে রিসেট করা হয়েছে (Local + Neon DB)!'
              : 'All progress, exam scores, unlocks & custom model tests have been reset (Local + Neon DB)!'}
          </div>
        )}

        {viewMode === 'study' ? (
          <StudyRoom
            day={selectedDay}
            lang={lang}
            progress={progress}
            onToggleTopic={handleToggleTopic}
            onUnlockAndStartExam={handleUnlockAndStartExam}
            onBack={() => setViewMode('home')}
          />
        ) : viewMode === 'exam' ? (
          <ExamRoom
            day={selectedDay}
            lang={lang}
            existingResult={progress.examScores[selectedDay.day]}
            onSaveResult={handleSaveExamResult}
            onBackToStudy={() => setViewMode('study')}
            onBackToRoutine={() => setViewMode('home')}
          />
        ) : (
          <div className="space-y-7">
            {activeTab === 'routine' && (
              <>
                <section className="text-center max-w-2xl mx-auto space-y-3.5 pt-1">
                  <div className="inline-flex items-center gap-1.5 brutal-badge bg-brand-soft text-brand-dark">
                    <Flame className="w-3.5 h-3.5" />
                    {lang === 'bn'
                      ? '13 ডিসে 2026 → 1 জানু 2027 • Test Exam মিশন'
                      : 'Dec 13, 2026 → Jan 1, 2027 • HSC Test Exam Sprint'}
                  </div>

                  <h1 className="text-2xl sm:text-5xl font-extrabold tracking-tight text-ink leading-[1.15]">
                    {lang === 'bn' ? (
                      <>
                        HSC ইংরেজি <span className="text-brand">20 দিনের</span>
                        <br />
                        স্মার্ট পড়া ও পরীক্ষা
                      </>
                    ) : (
                      <>
                        HSC English <span className="text-brand">20-Day</span>
                        <br />
                        Study & Exam Sprint
                      </>
                    )}
                  </h1>

                  <p className="text-xs sm:text-base font-medium text-gray-700 leading-relaxed">
                    {lang === 'bn'
                      ? 'কোনো চাপ নেই! প্রতিদিন মাত্র 1 ঘণ্টা — 45 মিনিট সবচেয়ে কমন টপিক পড়বে, তারপর 20 মিনিটের ছোট্ট পরীক্ষা দেবে।'
                      : 'No stress: just 1 hour/day — 45 mins focused study of the top common topics, then a 20-min exam.'}
                  </p>

                  <div className="grid grid-cols-3 gap-2 text-left pt-1">
                    <div className="bg-white border-2 border-ink p-2.5 text-center">
                      <BookOpen className="w-4 h-4 text-brand mx-auto mb-1" />
                      <div className="text-[11px] sm:text-xs font-extrabold">
                        {lang === 'bn' ? '1. 45 মি. পড়ো' : '1. 45m Study'}
                      </div>
                    </div>
                    <div className="bg-white border-2 border-ink p-2.5 text-center">
                      <Unlock className="w-4 h-4 text-amber-700 mx-auto mb-1" />
                      <div className="text-[11px] sm:text-xs font-extrabold">
                        {lang === 'bn' ? '2. আনলক করো' : '2. Unlock'}
                      </div>
                    </div>
                    <div className="bg-white border-2 border-ink p-2.5 text-center">
                      <Trophy className="w-4 h-4 text-brand mx-auto mb-1" />
                      <div className="text-[11px] sm:text-xs font-extrabold">
                        {lang === 'bn' ? '3. 20 মি. পরীক্ষা' : '3. 20m Exam'}
                      </div>
                    </div>
                  </div>
                </section>

                {/* Today's Mission Spotlight Card */}
                <section className="brutal-card bg-brand-soft/60 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="bg-ink text-white text-[11px] font-extrabold px-2.5 py-0.5">
                        {lang === 'bn'
                          ? `আজকের মিশন • ${todayPlan.dateLabel.split(' ')[1]} ${todayPlan.dateLabel.split(' ')[0]}`
                          : `TODAY • ${todayPlan.dateLabel.split(' ')[1]} ${todayPlan.dateLabel.split(' ')[0]}`}
                      </span>
                      <span className="text-xs font-bold text-gray-700">
                        ({todayPlan.weekday}) • Day {todayPlan.day}
                      </span>
                    </div>
                    <h2 className="text-base sm:text-xl font-extrabold text-ink">
                      {lang === 'bn' ? todayPlan.titleBn : todayPlan.title}
                    </h2>
                    <p className="text-xs sm:text-sm font-semibold text-gray-700">
                      {lang === 'bn'
                        ? `টপিক: ${todayPlan.topics.map((t) => t.title).join(' + ')}`
                        : `Topics: ${todayPlan.topics.map((t) => t.title).join(' + ')}`}
                    </p>
                  </div>

                  <button
                    onClick={() => openStudyForDay(todayPlan.day)}
                    className="brutal-btn-primary w-full sm:w-auto !px-5 !py-3 !text-sm sm:!text-base shrink-0"
                  >
                    {lang === 'bn'
                      ? `${todayPlan.dateLabel.split(' ')[1]} ${todayPlan.dateLabel.split(' ')[0]} শুরু করো`
                      : `Start ${todayPlan.dateLabel.split(' ')[1]} ${todayPlan.dateLabel.split(' ')[0]}`}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </section>

                {/* 3-Stat Bar */}
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="brutal-card p-3 bg-white">
                    <div className="text-lg sm:text-2xl font-extrabold text-ink">
                      {completedExamsCount}/18
                    </div>
                    <div className="text-[11px] font-bold text-gray-600">
                      {lang === 'bn' ? 'পরীক্ষা শেষ' : 'Exams Done'}
                    </div>
                  </div>
                  <div className="brutal-card p-3 bg-white">
                    <div className="text-lg sm:text-2xl font-extrabold text-ink">
                      {completedTopicsCount}/{ALL_TOPICS.length}
                    </div>
                    <div className="text-[11px] font-bold text-gray-600">
                      {lang === 'bn' ? 'টপিক পড়া শেষ' : 'Topics Studied'}
                    </div>
                  </div>
                  <div className="brutal-card p-3 bg-white">
                    <div className="text-lg sm:text-2xl font-extrabold text-brand">
                      170+
                    </div>
                    <div className="text-[11px] font-bold text-gray-600">
                      {lang === 'bn' ? 'টার্গেট (200-তে)' : 'Target / 200'}
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'routine' && (
              <RoutineGrid
                days={CURRICULUM_20_DAYS}
                lang={lang}
                progress={progress}
                nextStudyDay={nextStudyDay}
                onOpenStudy={openStudyForDay}
                onOpenExam={openExamForDay}
                onOpenModelTest={(key) => {
                  setSelectedModelKey(key);
                  setActiveTab('models');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {activeTab === 'topics' && (
              <TopicDirectory
                lang={lang}
                progress={progress}
                onJumpToDay={(dayNum) => openStudyForDay(dayNum)}
              />
            )}

            {activeTab === 'models' && (
              <ModelTestHub
                modelTests={modelTests}
                initialSelected={selectedModelKey}
                lang={lang}
                onSaveModelTest={handleSaveModelTest}
              />
            )}

            {/* Safe 2-Step Reset Everything Panel (Clears Local + Neon DB) */}
            <section className="brutal-card p-4 bg-white border-dashed">
              {!confirmReset ? (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-extrabold uppercase tracking-wider text-gray-700">
                      {lang === 'bn' ? 'টেস্টিং / রিসেট জোন' : 'Testing & Reset Controls'}
                    </div>
                    <p className="text-xs text-gray-600 mt-0.5">
                      {lang === 'bn'
                        ? 'সব টেস্ট শেষে নতুন করে শুরু করতে চাইলে সব প্রোগ্রেস, স্কোর ও মডেল টেস্ট রিসেট করতে পারবে।'
                        : 'Wipe all checkboxes, exam scores, unlocks & custom model tests (Local + Neon DB) to start fresh.'}
                    </p>
                  </div>
                  <button
                    onClick={() => setConfirmReset(true)}
                    className="brutal-btn bg-red-50 text-red-800 hover:bg-red-100 !text-xs shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {lang === 'bn' ? 'সবকিছু রিসেট করো' : 'Reset Everything'}
                  </button>
                </div>
              ) : (
                <div className="bg-red-50 border-2 border-red-700 p-3.5 space-y-3">
                  <div className="flex items-start gap-2 text-xs sm:text-sm font-bold text-red-950">
                    <AlertTriangle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                    <span>
                      {lang === 'bn'
                        ? 'নিশ্চিত তো? এতে LocalStorage এবং Neon DB থেকে সব টিক, পরীক্ষার নম্বর এবং কাস্টম মডেল টেস্ট মুছে যাবে!'
                        : 'Are you sure? This permanently wipes all progress, exam scores, unlocks, and custom model tests from both LocalStorage and Neon DB.'}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={handleResetEverything}
                      disabled={resetting}
                      className="brutal-btn bg-red-600 text-white hover:bg-red-700 !text-xs"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      {resetting
                        ? lang === 'bn'
                          ? 'রিসেট হচ্ছে...'
                          : 'Resetting...'
                        : lang === 'bn'
                        ? 'হ্যাঁ, সবকিছু রিসেট করো'
                        : 'Yes, Reset Everything'}
                    </button>
                    <button
                      onClick={() => setConfirmReset(false)}
                      disabled={resetting}
                      className="brutal-btn-secondary !text-xs"
                    >
                      {lang === 'bn' ? 'বাতিল করো' : 'Cancel'}
                    </button>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      {/* Mobile-First Sticky Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t-2 border-ink grid grid-cols-3">
        <button
          onClick={() => {
            setActiveTab('routine');
            setViewMode('home');
          }}
          className={`py-2.5 flex flex-col items-center gap-0.5 text-[11px] font-extrabold ${
            activeTab === 'routine' && viewMode === 'home'
              ? 'bg-brand-soft text-brand-dark'
              : 'text-ink'
          }`}
        >
          <CalendarDays className="w-4 h-4" />
          {lang === 'bn' ? '20 দিন' : '20 Days'}
        </button>

        <button
          onClick={() => {
            setActiveTab('topics');
            setViewMode('home');
          }}
          className={`py-2.5 flex flex-col items-center gap-0.5 text-[11px] font-extrabold border-x-2 border-ink ${
            activeTab === 'topics' && viewMode === 'home'
              ? 'bg-brand-soft text-brand-dark'
              : 'text-ink'
          }`}
        >
          <ListChecks className="w-4 h-4" />
          {lang === 'bn' ? 'সব টপিক' : 'Topics'}
        </button>

        <button
          onClick={() => {
            setActiveTab('models');
            setViewMode('home');
          }}
          className={`py-2.5 flex flex-col items-center gap-0.5 text-[11px] font-extrabold ${
            activeTab === 'models' && viewMode === 'home'
              ? 'bg-brand-soft text-brand-dark'
              : 'text-ink'
          }`}
        >
          <FileText className="w-4 h-4" />
          {lang === 'bn' ? 'মডেল টেস্ট' : 'Models'}
        </button>
      </nav>

      <footer className="hidden md:block border-t-2 border-ink bg-white py-4">
        <div className="max-w-5xl mx-auto px-6 flex items-center justify-between text-xs font-bold text-gray-600">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-brand" />
            HSC English 1st & 2nd Paper (Codes 107 & 108) • 2026 Full Syllabus
          </span>
          <span>45m Study + 20m Exam × 18 Days + 2 Full Model Tests</span>
        </div>
      </footer>
    </div>
  );
}
