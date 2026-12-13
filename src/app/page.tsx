'use client';

import React, { useEffect, useState } from 'react';
import {
  CalendarDays,
  ListChecks,
  FileText,
  ArrowRight,
  CheckCircle2,
  Flame,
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
  const [lang, setLang] = useState<Lang>('en');
  const [dbMode, setDbMode] = useState<'neon' | 'local'>('local');
  const [activeTab, setActiveTab] = useState<'routine' | 'topics' | 'models'>('routine');
  const [viewMode, setViewMode] = useState<'home' | 'study' | 'exam'>('home');
  const [selectedDayNum, setSelectedDayNum] = useState<number>(1);
  const [selectedModelKey, setSelectedModelKey] = useState<'model-test-1' | 'model-test-2'>(
    'model-test-1'
  );

  const [progress, setProgress] = useState<StudentProgress>(EMPTY_PROGRESS);
  const [modelTests, setModelTests] = useState<CustomModelTest[]>(DEFAULT_MODEL_TESTS);

  // Hydrate from LocalStorage first, then sync with Neon DB if configured
  useEffect(() => {
    try {
      const savedP = localStorage.getItem(LS_PROGRESS_KEY);
      if (savedP) setProgress(JSON.parse(savedP));
      const savedM = localStorage.getItem(LS_MODELS_KEY);
      if (savedM) setModelTests(JSON.parse(savedM));
    } catch {
      // ignore storage errors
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

  // Next unfinished study day for the Hero CTA
  const nextStudyDay =
    CURRICULUM_20_DAYS.find(
      (d) => !d.isModelTest && !progress.examScores[d.day]
    )?.day || 1;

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

      <main className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-6 py-6 sm:py-8 pb-24 md:pb-12">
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
          <div className="space-y-8">
            {/* ShobdoAI-inspired Bold Centered Hero */}
            {activeTab === 'routine' && (
              <section className="text-center max-w-2xl mx-auto space-y-4 pt-2">
                <div className="inline-flex items-center gap-1.5 brutal-badge bg-brand-soft text-brand-dark">
                  <Flame className="w-3.5 h-3.5" />
                  {lang === 'bn'
                    ? '১৩ ডিসেম্বর ২০২৬ → ১ জানুয়ারি ২০২৭ • পূর্ণাঙ্গ সিলেবাস'
                    : 'Dec 13, 2026 → Jan 1, 2027 • Full NCTB 2026 Syllabus'}
                </div>

                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-ink leading-[1.12]">
                  {lang === 'bn' ? (
                    <>
                      HSC ইংরেজি <span className="text-brand">২০ দিনের</span>
                      <br />
                      স্মার্ট স্টাডি ও এক্সাম মিশন
                    </>
                  ) : (
                    <>
                      HSC English <span className="text-brand">20-Day</span>
                      <br />
                      Study & Exam Sprint
                    </>
                  )}
                </h1>

                <p className="text-sm sm:text-base font-medium text-gray-700 leading-relaxed">
                  {lang === 'bn'
                    ? 'প্রতিদিন মাত্র ৪৫ মিনিট সবচেয়ে কমন টপিক পড়া → পরীক্ষা আনলক → ২০ মিনিটের টাইমড টেস্ট। শেষ ২ দিন ফুল মডেল টেস্ট ১ ও ২।'
                    : '45 minutes of high-yield guided study → unlock → 20-minute timed topic exam every day. Days 19 & 20 reserved for Full Model Tests 1 & 2.'}
                </p>

                <div className="pt-1 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    onClick={() => openStudyForDay(nextStudyDay)}
                    className="brutal-btn-primary w-full sm:w-auto !px-6 !py-3 !text-base"
                  >
                    {lang === 'bn'
                      ? `Day ${nextStudyDay} পড়া শুরু করুন`
                      : `Start Day ${nextStudyDay} Study`}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setActiveTab('topics')}
                    className="brutal-btn-secondary w-full sm:w-auto !px-5 !py-3 !text-sm"
                  >
                    {lang === 'bn' ? 'সব টপিক ও বোর্ড সোর্স' : 'View All Topics & Sources'}
                  </button>
                </div>

                {/* ShobdoAI-style 3 Bold Minimal Stats */}
                <div className="grid grid-cols-3 gap-3 pt-4 border-t-2 border-ink/10">
                  <div>
                    <div className="text-xl sm:text-2xl font-extrabold text-ink">
                      {completedExamsCount}/18
                    </div>
                    <div className="text-[11px] sm:text-xs font-semibold text-gray-600">
                      {lang === 'bn' ? 'দৈনিক পরীক্ষা সম্পন্ন' : 'Daily Exams Done'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xl sm:text-2xl font-extrabold text-ink">
                      {completedTopicsCount}/{ALL_TOPICS.length}
                    </div>
                    <div className="text-[11px] sm:text-xs font-semibold text-gray-600">
                      {lang === 'bn' ? 'টপিক পড়া শেষ' : 'Topics Studied'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xl sm:text-2xl font-extrabold text-brand">
                      170+
                    </div>
                    <div className="text-[11px] sm:text-xs font-semibold text-gray-600">
                      {lang === 'bn' ? 'টার্গেট মার্কস (২০০-তে)' : 'Target Marks / 200'}
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Main Tab Content */}
            {activeTab === 'routine' && (
              <RoutineGrid
                days={CURRICULUM_20_DAYS}
                lang={lang}
                progress={progress}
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
          </div>
        )}
      </main>

      {/* Mobile-First Sticky Bottom Navigation Bar */}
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
          {lang === 'bn' ? '২০ দিন' : '20 Days'}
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
          {lang === 'bn' ? 'টপিকস' : 'Topics'}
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

      {/* Subtle Desktop Footer */}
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
