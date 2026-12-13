'use client';

import React, { useEffect, useState } from 'react';
import {
  FileText,
  Play,
  Pause,
  RotateCcw,
  Save,
  Edit3,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import type { CustomModelTest, Lang } from '@/lib/types';

interface ModelTestHubProps {
  modelTests: CustomModelTest[];
  initialSelected?: 'model-test-1' | 'model-test-2';
  lang: Lang;
  onSaveModelTest: (test: CustomModelTest) => Promise<void>;
}

export function ModelTestHub({
  modelTests,
  initialSelected = 'model-test-1',
  lang,
  onSaveModelTest,
}: ModelTestHubProps) {
  const [selectedKey, setSelectedKey] = useState<'model-test-1' | 'model-test-2'>(
    initialSelected
  );
  const current =
    modelTests.find((m) => m.testKey === selectedKey) || modelTests[0];

  const [editing, setEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(current.title);
  const [draftInstructions, setDraftInstructions] = useState(current.instructions);
  const [draftQuestions, setDraftQuestions] = useState(current.questionsMarkdown);
  const [sectionScores, setSectionScores] = useState<Record<string, number>>(
    current.sectionScores
  );
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  // 3-Hour Board Timer (180 minutes)
  const [secondsLeft, setSecondsLeft] = useState(180 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    setSelectedKey(initialSelected);
  }, [initialSelected]);

  useEffect(() => {
    setDraftTitle(current.title);
    setDraftInstructions(current.instructions);
    setDraftQuestions(current.questionsMarkdown);
    setSectionScores(current.sectionScores);
    setEditing(false);
    setSavedMsg(false);
  }, [current]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const hrs = Math.floor(secondsLeft / 3600);
  const mins = Math.floor((secondsLeft % 3600) / 60);
  const secs = secondsLeft % 60;
  const formatted = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(
    2,
    '0'
  )}:${String(secs).padStart(2, '0')}`;

  const totalScore = Object.values(sectionScores).reduce(
    (sum, v) => sum + (Number.isFinite(v) ? v : 0),
    0
  );

  const handleSave = async (markCompleted?: boolean) => {
    setSaving(true);
    await onSaveModelTest({
      ...current,
      title: draftTitle,
      instructions: draftInstructions,
      questionsMarkdown: draftQuestions,
      sectionScores,
      totalScore,
      completed: markCompleted ?? current.completed,
      updatedAt: new Date().toISOString(),
    });
    setSaving(false);
    setEditing(false);
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2500);
  };

  return (
    <section className="space-y-4 pb-16">
      <div className="space-y-1">
        <h2 className="text-lg sm:text-xl font-extrabold">
          {lang === 'bn'
            ? 'শেষ ২ দিন: ফুল মডেল টেস্ট ১ ও ২ (৩১ ডিসে – ১ জানু)'
            : 'Final 2 Days: Full Model Tests 1 & 2 (Dec 31 – Jan 1)'}
        </h2>
        <p className="text-xs sm:text-sm text-gray-600">
          {lang === 'bn'
            ? 'তুমি যেকোনো সময় তোমার নিজের তৈরি করা প্রশ্নপত্র এখানে পেস্ট ও সেভ করতে পারবে (Neon DB / Local-এ সেভ থাকবে)।'
            : 'Paste or edit your own full 100-mark Model Test 1 & 2 question papers anytime — saved automatically.'}
        </p>
      </div>

      {/* Selector Tabs */}
      <div className="grid grid-cols-2 gap-2.5">
        {modelTests.map((mt) => (
          <button
            key={mt.testKey}
            onClick={() => setSelectedKey(mt.testKey)}
            className={`p-3 text-left border-2 border-ink transition-all ${
              selectedKey === mt.testKey
                ? 'bg-brand text-white shadow-brutal'
                : 'bg-white text-ink hover:bg-paper'
            }`}
          >
            <div className="text-[11px] font-extrabold uppercase opacity-90">
              {mt.examDate}
            </div>
            <div className="font-extrabold text-sm sm:text-base leading-tight mt-0.5">
              {mt.testKey === 'model-test-1'
                ? lang === 'bn'
                  ? 'মডেল টেস্ট ১ (১ম পত্র)'
                  : 'Model Test 1 (1st Paper)'
                : lang === 'bn'
                ? 'মডেল টেস্ট ২ (২য় পত্র)'
                : 'Model Test 2 (2nd Paper)'}
            </div>
            <div className="text-xs font-bold mt-1">
              Score: {mt.totalScore}/100 {mt.completed ? '✓' : ''}
            </div>
          </button>
        ))}
      </div>

      {/* 3-Hour Board Exam Timer */}
      <div className="brutal-card p-4 bg-white flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-brand-dark flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            {lang === 'bn' ? '৩ ঘণ্টার বোর্ড এক্সাম টাইমার' : '3-Hour Full Board Exam Timer'}
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold tabular-nums text-ink">
            {formatted}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setRunning((r) => !r)}
            className="brutal-btn-primary !px-3.5 !py-2 !text-xs"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {running ? 'Pause' : 'Start 3h Timer'}
          </button>
          <button
            onClick={() => {
              setRunning(false);
              setSecondsLeft(180 * 60);
            }}
            className="brutal-btn-secondary !px-2.5 !py-2"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Question Paper Card (View / Edit Custom Questions) */}
      <div className="brutal-card p-4 bg-white space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/15 pb-3">
          <div>
            <h3 className="font-extrabold text-base text-ink flex items-center gap-2">
              <FileText className="w-4 h-4 text-brand" />
              {draftTitle}
            </h3>
            <p className="text-xs text-gray-600 mt-0.5">{draftInstructions}</p>
          </div>
          <button
            onClick={() => setEditing((e) => !e)}
            className="brutal-btn-secondary !px-3 !py-1.5 !text-xs"
          >
            <Edit3 className="w-3.5 h-3.5" />
            {editing
              ? lang === 'bn'
                ? 'প্রিভিউ দেখুন'
                : 'Cancel Edit'
              : lang === 'bn'
              ? 'প্রশ্নপত্র এডিট / যোগ করুন'
              : 'Add / Edit Question Paper'}
          </button>
        </div>

        {editing ? (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-extrabold mb-1">Test Title</label>
              <input
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                className="w-full p-2.5 text-sm border-2 border-ink bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-extrabold mb-1">
                Instructions / Notes
              </label>
              <input
                value={draftInstructions}
                onChange={(e) => setDraftInstructions(e.target.value)}
                className="w-full p-2.5 text-sm border-2 border-ink bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-extrabold mb-1">
                Full Question Paper (Paste your Model Test questions here)
              </label>
              <textarea
                rows={12}
                value={draftQuestions}
                onChange={(e) => setDraftQuestions(e.target.value)}
                className="w-full p-3 text-sm font-mono border-2 border-ink bg-paper"
              />
            </div>
            <button
              onClick={() => handleSave()}
              disabled={saving}
              className="brutal-btn-primary w-full"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Custom Question Paper'}
            </button>
          </div>
        ) : (
          <div className="bg-paper border border-ink/20 p-3.5 text-xs sm:text-sm whitespace-pre-wrap leading-relaxed font-medium text-ink">
            {draftQuestions}
          </div>
        )}
      </div>

      {/* 100-Mark Section Score Sheet */}
      <div className="brutal-card p-4 bg-white space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-extrabold text-sm sm:text-base text-ink">
            {lang === 'bn' ? '১০০ নম্বরের মার্কশিট এন্ট্রি' : '100-Mark Score Entry Sheet'}
          </h3>
          <span className="bg-ink text-white font-extrabold px-3 py-1 text-sm">
            {totalScore} / 100
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {Object.entries(sectionScores).map(([label, val]) => (
            <div
              key={label}
              className="flex items-center justify-between gap-2 bg-paper border border-ink/20 px-3 py-2"
            >
              <span className="text-xs font-bold text-ink">{label}</span>
              <input
                type="number"
                min={0}
                max={100}
                value={val}
                onChange={(e) =>
                  setSectionScores((prev) => ({
                    ...prev,
                    [label]: Number(e.target.value) || 0,
                  }))
                }
                className="w-16 text-right font-extrabold text-sm px-2 py-1 border-2 border-ink bg-white"
              />
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            onClick={() => handleSave(true)}
            disabled={saving}
            className="brutal-btn-primary flex-1"
          >
            <CheckCircle2 className="w-4 h-4" />
            {saving
              ? 'Saving...'
              : lang === 'bn'
              ? 'নম্বর সেভ ও সম্পন্ন চিহ্নিত করুন'
              : 'Save Score & Mark Completed'}
          </button>
        </div>

        {savedMsg && (
          <p className="text-xs font-extrabold text-brand-dark text-center">
            ✓ Saved successfully!
          </p>
        )}
      </div>
    </section>
  );
}
