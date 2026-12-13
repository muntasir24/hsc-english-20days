'use client';

import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Play,
  Pause,
  RotateCcw,
  Trophy,
  Eye,
  EyeOff,
} from 'lucide-react';
import type { DayPlan, ExamResult, Lang } from '@/lib/types';

interface ExamRoomProps {
  day: DayPlan;
  lang: Lang;
  existingResult?: ExamResult;
  onSaveResult: (dayNum: number, result: ExamResult) => void;
  onBackToStudy: () => void;
  onBackToRoutine: () => void;
}

export function ExamRoom({
  day,
  lang,
  existingResult,
  onSaveResult,
  onBackToStudy,
  onBackToRoutine,
}: ExamRoomProps) {
  const initialSeconds = (day.examMinutes || 20) * 60;
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [running, setRunning] = useState(true);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [writingTexts, setWritingTexts] = useState<Record<string, string>>({});
  const [rubricChecks, setRubricChecks] = useState<Record<string, boolean>>({});
  const [showHint, setShowHint] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setSecondsLeft((day.examMinutes || 20) * 60);
    setRunning(true);
    setAnswers({});
    setWritingTexts({});
    setRubricChecks({});
    setShowHint({});
    setSubmitted(false);
  }, [day]);

  useEffect(() => {
    if (!running || submitted) return;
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
  }, [running, submitted]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedTime = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const objectiveMax = day.objectiveQuestions.reduce((acc, q) => acc + q.marks, 0);
  const writingMax = day.writingPrompts.reduce((acc, w) => acc + w.marks, 0);
  const totalMax = objectiveMax + writingMax;

  const calculateScores = () => {
    let objectiveScore = 0;
    for (const q of day.objectiveQuestions) {
      if ((answers[q.id] || '').trim().toLowerCase() === q.answer.trim().toLowerCase()) {
        objectiveScore += q.marks;
      }
    }

    let writingScore = 0;
    for (const w of day.writingPrompts) {
      const checkedCount = w.rubric.filter((_, i) => rubricChecks[`${w.id}-${i}`]).length;
      const ratio = w.rubric.length > 0 ? checkedCount / w.rubric.length : 0;
      writingScore += Math.round(w.marks * ratio * 2) / 2;
    }

    return {
      objectiveScore,
      writingScore,
      total: objectiveScore + writingScore,
    };
  };

  const handleSubmit = () => {
    setRunning(false);
    setSubmitted(true);
    const { objectiveScore, writingScore, total } = calculateScores();
    onSaveResult(day.day, {
      score: total,
      maxScore: totalMax,
      objectiveScore,
      writingScore,
      completedAt: new Date().toISOString(),
    });
  };

  const liveScores = calculateScores();

  return (
    <div className="space-y-4 pb-16">
      {/* Top Back Controls */}
      <div className="flex items-center justify-between gap-2">
        <button onClick={onBackToStudy} className="brutal-btn-secondary !px-3 !py-1.5 !text-xs">
          <ArrowLeft className="w-4 h-4" />
          {lang === 'bn' ? 'স্টাডি নোটে ফিরুন' : 'Back to Study'}
        </button>
        <span className="brutal-badge bg-brand text-white">
          {day.dateLabel.split(' ')[1]} {day.dateLabel.split(' ')[0]} EXAM • {totalMax} MARKS
        </span>
      </div>

      {/* Sticky 20-Min Exam Countdown Bar */}
      <div className="sticky top-[68px] z-30 brutal-card bg-white p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-red-700">
            {lang === 'bn' ? 'লাইভ 20 মিনিট পরীক্ষা চলছে' : 'Live 20-Min Timed Exam'}
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold tabular-nums text-ink">
            {formattedTime}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!submitted && (
            <>
              <button
                onClick={() => setRunning((r) => !r)}
                className="brutal-btn-secondary !px-3 !py-2 !text-xs"
              >
                {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {running ? (lang === 'bn' ? 'বিরতি' : 'Pause') : lang === 'bn' ? 'চালু' : 'Resume'}
              </button>
              <button
                onClick={() => setSecondsLeft(initialSeconds)}
                className="brutal-btn-secondary !px-2.5 !py-2"
                title="Reset Exam Timer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Submitted Score Banner */}
      {submitted && (
        <div className="brutal-card p-4 bg-brand-soft space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-extrabold text-lg text-ink">
              <Trophy className="w-6 h-6 text-brand" />
              {lang === 'bn' ? 'পরীক্ষার ফলাফল সংরক্ষিত হয়েছে!' : 'Exam Score Saved!'}
            </div>
            <span className="bg-ink text-white font-extrabold px-3 py-1 text-base">
              {liveScores.total} / {totalMax}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-800">
            {lang === 'bn'
              ? 'নিচে প্রতিটি প্রশ্নের সঠিক উত্তর ও ব্যাখ্যা দেখে ভুলগুলো ঠিক করে নাও।'
              : 'Review every explanation below to lock in your weak spots before tomorrow.'}
          </p>
          <button onClick={onBackToRoutine} className="brutal-btn-primary !text-xs !py-2">
            {lang === 'bn' ? '20 দিনের রুটিনে ফিরে যান →' : 'Return to 20-Day Routine →'}
          </button>
        </div>
      )}

      {/* Objective / Auto-Graded Section */}
      {day.objectiveQuestions.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-gray-700">
            {lang === 'bn'
              ? `অংশ 1: অবজেক্টিভ / গ্রামার টেস্ট (${objectiveMax} নম্বর)`
              : `Part 1: Objective / Grammar Sprint (${objectiveMax} Marks)`}
          </h2>

          {day.objectiveQuestions.map((q, idx) => {
            const selected = answers[q.id];
            const isCorrect =
              submitted && selected?.trim().toLowerCase() === q.answer.trim().toLowerCase();

            return (
              <div key={q.id} className="brutal-card p-4 space-y-3 bg-white">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-bold text-sm sm:text-base text-ink">
                    <span className="text-brand-dark mr-1.5">Q{idx + 1}.</span>
                    {q.prompt}
                  </p>
                  <span className="brutal-badge bg-paper shrink-0">{q.marks}m</span>
                </div>

                {q.options && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt) => {
                      const active = selected === opt;
                      let optionStyle = 'bg-white text-ink hover:bg-paper';
                      if (submitted) {
                        if (opt === q.answer) {
                          optionStyle = 'bg-brand-soft border-brand text-ink font-extrabold';
                        } else if (active && opt !== q.answer) {
                          optionStyle = 'bg-red-50 border-red-600 text-red-900';
                        }
                      } else if (active) {
                        optionStyle = 'bg-ink text-white';
                      }

                      return (
                        <button
                          key={opt}
                          disabled={submitted}
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                          className={`text-left text-xs sm:text-sm font-semibold px-3 py-2.5 border-2 border-ink transition-colors ${optionStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                )}

                {submitted && (
                  <div
                    className={`p-2.5 text-xs border border-ink flex items-start gap-2 ${
                      isCorrect ? 'bg-brand-soft text-ink' : 'bg-red-50 text-red-950'
                    }`}
                  >
                    {isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-brand shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <span className="font-extrabold">
                        {isCorrect ? 'Correct! ' : `Correct Answer: ${q.answer}. `}
                      </span>
                      {q.explanation}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Guided Writing Section + Examiner Rubric */}
      {day.writingPrompts.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-gray-700">
            {lang === 'bn'
              ? `লিখিত অংশ + এক্সামিনার রুব্রিক (${writingMax} নম্বর)`
              : `Writing Task + Examiner Self-Check Rubric (${writingMax} Marks)`}
          </h2>

          {day.writingPrompts.map((w) => (
            <div key={w.id} className="brutal-card p-4 space-y-3 bg-white">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-extrabold text-sm sm:text-base text-ink">{w.title}</h3>
                <span className="brutal-badge bg-amberSoft">{w.marks} Marks</span>
              </div>

              <p className="text-xs sm:text-sm text-gray-800 bg-paper p-3 border border-ink/20">
                {w.prompt}
              </p>

              <textarea
                rows={6}
                value={writingTexts[w.id] || ''}
                onChange={(e) =>
                  setWritingTexts((prev) => ({ ...prev, [w.id]: e.target.value }))
                }
                placeholder={
                  lang === 'bn'
                    ? 'এখানে টাইপ করো অথবা খাতায় লিখে নিচের চেকলিস্ট দিয়ে নিজেকে মার্ক দাও...'
                    : 'Type your answer here (or write on paper and score honestly using the rubric below)...'
                }
                className="w-full p-3 text-sm bg-white border-2 border-ink focus:outline-none focus:ring-2 focus:ring-brand"
              />

              {/* Examiner Self-Check Rubric */}
              <div className="space-y-1.5 pt-1">
                <div className="text-xs font-extrabold text-ink">
                  {lang === 'bn'
                    ? 'খাতা মিলিয়ে যে শর্তগুলো পূরণ হয়েছে টিক দাও (অটো মার্ক হিসাব হবে):'
                    : 'Tick every examiner criterion you met (auto-calculates writing marks):'}
                </div>
                {w.rubric.map((item, i) => {
                  const key = `${w.id}-${i}`;
                  const checked = Boolean(rubricChecks[key]);
                  return (
                    <label
                      key={key}
                      className="flex items-start gap-2 text-xs sm:text-sm p-2 border border-ink/20 bg-paper cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={submitted}
                        onChange={(e) =>
                          setRubricChecks((prev) => ({ ...prev, [key]: e.target.checked }))
                        }
                        className="mt-1 accent-brand w-4 h-4"
                      />
                      <span>{item}</span>
                    </label>
                  );
                })}
              </div>

              {/* Model Answer Toggle */}
              <div>
                <button
                  onClick={() =>
                    setShowHint((prev) => ({ ...prev, [w.id]: !prev[w.id] }))
                  }
                  className="text-xs font-extrabold text-brand-dark inline-flex items-center gap-1 underline"
                >
                  {showHint[w.id] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {showHint[w.id]
                    ? lang === 'bn'
                      ? 'মডেল উত্তর লুকাও'
                      : 'Hide Model Structure'
                    : lang === 'bn'
                    ? 'মডেল উত্তর দেখো (চেক করার জন্য)'
                    : 'Show Model Answer / Hint'}
                </button>
                {showHint[w.id] && (
                  <div className="mt-2 p-3 text-xs sm:text-sm bg-brand-soft/60 border-2 border-ink leading-relaxed">
                    {w.modelHint}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Submit Action */}
      {!submitted ? (
        <button onClick={handleSubmit} className="brutal-btn-primary w-full !py-3.5 !text-base">
          <Trophy className="w-5 h-5" />
          {lang === 'bn'
            ? `পরীক্ষা জমা দিন ও নম্বর সেভ করুন (${liveScores.total}/${totalMax})`
            : `Submit Exam & Save Score (${liveScores.total}/${totalMax})`}
        </button>
      ) : (
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              setSubmitted(false);
              setSecondsLeft(initialSeconds);
              setRunning(true);
            }}
            className="brutal-btn-secondary flex-1"
          >
            <RotateCcw className="w-4 h-4" />
            {lang === 'bn' ? 'আবার পরীক্ষা দাও' : 'Retake Exam'}
          </button>
          <button onClick={onBackToRoutine} className="brutal-btn-primary flex-1">
            {lang === 'bn' ? 'পরবর্তী দিনে যান →' : 'Back to 20-Day Plan →'}
          </button>
        </div>
      )}

      {existingResult && !submitted && (
        <p className="text-center text-xs font-semibold text-gray-600">
          {lang === 'bn' ? 'আগের সর্বোচ্চ নম্বর: ' : 'Previous saved score: '}
          {existingResult.score}/{existingResult.maxScore}
        </p>
      )}
    </div>
  );
}
