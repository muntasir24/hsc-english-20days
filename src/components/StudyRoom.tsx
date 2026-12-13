'use client';

import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Lock,
  Unlock,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Youtube,
  BookMarked,
} from 'lucide-react';
import type { DayPlan, Lang, StudentProgress } from '@/lib/types';

interface StudyRoomProps {
  day: DayPlan;
  lang: Lang;
  progress: StudentProgress;
  onToggleTopic: (topicId: string) => void;
  onUnlockAndStartExam: (dayNum: number) => void;
  onBack: () => void;
}

export function StudyRoom({
  day,
  lang,
  progress,
  onToggleTopic,
  onUnlockAndStartExam,
  onBack,
}: StudyRoomProps) {
  const initialSeconds = (day.studyMinutes || 45) * 60;
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [running, setRunning] = useState(false);
  const [expandedId, setExpandedId] = useState<string>(day.topics[0]?.id || '');

  useEffect(() => {
    setSecondsLeft((day.studyMinutes || 45) * 60);
    setRunning(false);
    setExpandedId(day.topics[0]?.id || '');
  }, [day]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedTime = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const completedCount = day.topics.filter((t) => progress.completedTopics[t.id]).length;
  const allTopicsDone = day.topics.length > 0 && completedCount === day.topics.length;
  const isExamUnlocked = allTopicsDone || Boolean(progress.unlockedDays[day.day]);

  return (
    <div className="space-y-4 pb-16">
      <div className="flex items-center justify-between gap-2">
        <button onClick={onBack} className="brutal-btn-secondary !px-3 !py-1.5 !text-xs">
          <ArrowLeft className="w-4 h-4" />
          {lang === 'bn' ? 'রুটিনে ফিরো' : 'Back to Routine'}
        </button>
        <span className="brutal-badge bg-ink text-white">
          {day.dateLabel.split(' ')[1]} {day.dateLabel.split(' ')[0]} ({day.weekday}) • Day {day.day}
        </span>
      </div>

      {/* Friendly 1-line Bangla Guide */}
      <div className="bg-brand-soft border-2 border-ink px-3.5 py-2.5 text-xs sm:text-sm font-bold text-ink">
        {lang === 'bn'
          ? 'কীভাবে পড়বে: (1) টাইমার চালু করো → (2) নিচের পয়েন্টগুলো দেখে বই/ভিডিও থেকে পড়ো → (3) পড়া শেষ হলে সবুজ বাটনে টিক দিলেই পরীক্ষা আনলক হবে!'
          : 'How it works: Start the 45-min timer → Study the checklist points from your book or YouTube → Check off all topics to unlock your 20-min exam.'}
      </div>

      {/* Sticky 45-Min Study Timer Bar */}
      <div className="sticky top-[68px] z-30 brutal-card bg-white p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-brand-dark">
            {lang === 'bn' ? 'ধাপ 1: 45 মিনিট পড়া' : 'Step 1: 45-Min Study Timer'}
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold tabular-nums text-ink">
            {formattedTime}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setRunning((r) => !r)}
            className="brutal-btn-primary !px-3.5 !py-2 !text-xs sm:!text-sm"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {running
              ? lang === 'bn'
                ? 'বিরতি'
                : 'Pause'
              : lang === 'bn'
              ? 'টাইমার চালু করো'
              : 'Start Timer'}
          </button>
          <button
            onClick={() => {
              setRunning(false);
              setSecondsLeft(initialSeconds);
            }}
            className="brutal-btn-secondary !px-2.5 !py-2"
            title="Reset Timer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Day Title Card */}
      <div className="brutal-card p-4 bg-paper">
        <div className="flex flex-wrap items-center gap-2 mb-1.5">
          <span className="brutal-badge bg-amberSoft text-amber-950">
            {day.marksTarget} {lang === 'bn' ? 'নম্বরের প্রস্তুতি' : 'Marks Target'}
          </span>
          <span className="brutal-badge bg-white">
            {completedCount}/{day.topics.length}{' '}
            {lang === 'bn' ? 'টপিক পড়া শেষ' : 'Topics Studied'}
          </span>
        </div>
        <h1 className="text-lg sm:text-xl font-extrabold text-ink">
          {lang === 'bn' ? day.titleBn : day.title}
        </h1>
      </div>

      {/* Topic-by-Topic Guided Cards */}
      <div className="space-y-3">
        {day.topics.map((topic, idx) => {
          const checked = Boolean(progress.completedTopics[topic.id]);
          const isOpen = expandedId === topic.id;
          const ytUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
            topic.youtubeQuery
          )}`;

          return (
            <div
              key={topic.id}
              className={`brutal-card overflow-hidden ${
                checked ? 'bg-brand-soft/30' : 'bg-white'
              }`}
            >
              <div className="p-3.5 sm:p-4 flex items-start justify-between gap-3">
                <button
                  onClick={() => setExpandedId(isOpen ? '' : topic.id)}
                  className="flex-1 text-left space-y-1.5"
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="bg-ink text-white text-[10px] font-extrabold px-2 py-0.5">
                      {lang === 'bn' ? `টপিক ${idx + 1}` : `TOPIC ${idx + 1}`}
                    </span>
                    <span className="brutal-badge bg-amberSoft text-amber-950">
                      {topic.priority === 'MUST COMMON'
                        ? lang === 'bn'
                          ? '★★★ খুবই কমন'
                          : '★★★ MUST COMMON'
                        : topic.priority}
                    </span>
                    <span className="brutal-badge bg-paper">
                      {topic.estimatedMins} মি. • {topic.marks} নম্বর
                    </span>
                  </div>
                  <h2 className="font-extrabold text-sm sm:text-base text-ink leading-snug">
                    {topic.title}
                  </h2>
                  <p className="text-xs font-semibold text-brand-dark leading-relaxed">
                    {lang === 'bn' ? 'সোর্স: ' : 'Source: '}
                    {topic.source}
                  </p>
                </button>

                <button
                  onClick={() => setExpandedId(isOpen ? '' : topic.id)}
                  className="p-1.5 border border-ink bg-white shrink-0"
                  aria-label="Toggle notes"
                >
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>
              </div>

              {isOpen && (
                <div className="px-3.5 sm:px-4 pb-4 pt-1 border-t border-ink/15 space-y-3.5">
                  {/* Why Important (Plain Bangla) */}
                  <div className="text-xs sm:text-sm bg-paper border border-ink/20 px-3 py-2 font-medium text-ink">
                    <span className="font-extrabold text-brand-dark">
                      {lang === 'bn' ? 'কেন গুরুত্বপূর্ণ: ' : 'Why Important: '}
                    </span>
                    {topic.boardNote}
                  </div>

                  {/* Clean Bangla Bullet Checklist of EXACTLY What to Read */}
                  <div className="space-y-2">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-ink flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-brand" />
                      {lang === 'bn'
                        ? 'এই টপিকের যে গুরুত্বপূর্ণ পয়েন্টগুলো পড়বে:'
                        : 'Most Important Points to Study:'}
                    </div>
                    <ul className="space-y-1.5">
                      {topic.whatToRead.map((pt, i) => (
                        <li
                          key={i}
                          className="text-xs sm:text-sm leading-relaxed text-ink bg-paper/70 px-3 py-2 border-l-4 border-brand font-medium"
                        >
                          {pt}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Book + YouTube Study Resource Box */}
                  <div className="bg-blue-50/70 border-2 border-ink p-3 space-y-2">
                    <div className="flex items-start gap-2 text-xs sm:text-sm text-ink">
                      <BookMarked className="w-4 h-4 text-blue-900 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-extrabold text-blue-950">
                          {lang === 'bn' ? 'কোথা থেকে পড়বে (বই/রিসোর্স): ' : 'Book / Resource: '}
                        </span>
                        <span className="font-medium">{topic.resourceBook}</span>
                      </div>
                    </div>

                    <a
                      href={ytUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-extrabold bg-white border-2 border-ink px-3 py-1.5 hover:bg-paper shadow-brutal-sm"
                    >
                      <Youtube className="w-4 h-4 text-red-600" />
                      {lang === 'bn'
                        ? 'YouTube-এ এই টপিকের সহজ ক্লাস দেখো →'
                        : 'Watch Easy YouTube Class on This Topic →'}
                    </a>
                  </div>

                  {/* Clear Bangla Tip */}
                  <div className="bg-amberSoft/80 border-2 border-ink p-3 text-xs sm:text-sm font-semibold text-ink">
                    <div className="flex items-center gap-1.5 font-extrabold text-amber-950 mb-1">
                      <Sparkles className="w-4 h-4" />
                      {lang === 'bn' ? 'মনে রাখার সহজ টিপস' : 'Quick Exam Tip'}
                    </div>
                    {topic.banglaTip}
                  </div>

                  {/* Short Cheat Rule / Writing Template */}
                  {topic.templateOrRule && (
                    <div className="bg-ink text-paper p-3 text-xs font-mono whitespace-pre-wrap leading-relaxed border-2 border-ink">
                      {topic.templateOrRule}
                    </div>
                  )}

                  <button
                    onClick={() => onToggleTopic(topic.id)}
                    className={`w-full ${
                      checked ? 'brutal-btn-secondary bg-brand-soft' : 'brutal-btn-primary'
                    }`}
                  >
                    {checked ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-brand" />
                        {lang === 'bn'
                          ? 'পড়া শেষ ✓ (আবার ক্লিক করলে আনচেক)'
                          : 'Topic Studied ✓ (Click to Undo)'}
                      </>
                    ) : (
                      <>
                        <Circle className="w-4 h-4" />
                        {lang === 'bn'
                          ? 'এই টপিক পড়া শেষ — টিক দাও'
                          : 'Mark This Topic as Studied'}
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Unlock 20-Min Exam Panel */}
      <div className="brutal-card p-4 bg-white space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-brand-dark">
              {lang === 'bn' ? 'ধাপ 2: 20 মিনিটের পরীক্ষা' : 'Step 2: 20-Min Topic Exam'}
            </div>
            <h3 className="font-extrabold text-base text-ink mt-0.5">
              {isExamUnlocked
                ? lang === 'bn'
                  ? 'দারুণ! পরীক্ষা আনলক হয়েছে — এখন নিজেকে যাচাই করো।'
                  : 'Exam Unlocked! Ready to test what you just studied.'
                : lang === 'bn'
                ? 'পরীক্ষা আনলক করতে উপরের সব টপিকে টিক দাও।'
                : 'Check off all study topics above to unlock today\'s 20-min exam.'}
            </h3>
          </div>
          {isExamUnlocked ? (
            <Unlock className="w-6 h-6 text-brand shrink-0" />
          ) : (
            <Lock className="w-6 h-6 text-gray-500 shrink-0" />
          )}
        </div>

        <button
          onClick={() => onUnlockAndStartExam(day.day)}
          disabled={!isExamUnlocked}
          className="brutal-btn-primary w-full !py-3 !text-base"
        >
          <Unlock className="w-4 h-4" />
          {lang === 'bn'
            ? '20 মিনিটের পরীক্ষা শুরু করো →'
            : 'Click to Start 20-Min Exam →'}
        </button>

        {!isExamUnlocked && (
          <button
            onClick={() => onUnlockAndStartExam(day.day)}
            className="w-full text-center text-xs font-bold text-gray-600 underline hover:text-ink py-1"
          >
            {lang === 'bn'
              ? 'আমি বই থেকে পড়ে নিয়েছি — সরাসরি পরীক্ষা আনলক করো'
              : 'I already studied from my textbook — Unlock Exam Anyway'}
          </button>
        )}
      </div>
    </div>
  );
}
