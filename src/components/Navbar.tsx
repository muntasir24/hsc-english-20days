'use client';

import React from 'react';
import { BookOpenCheck, Database, HardDrive } from 'lucide-react';
import type { Lang } from '@/lib/types';

interface NavbarProps {
  lang: Lang;
  setLang: (l: Lang) => void;
  dbMode: 'neon' | 'local';
  activeTab: 'routine' | 'topics' | 'models';
  setActiveTab: (t: 'routine' | 'topics' | 'models') => void;
  onStartToday: () => void;
}

export function Navbar({
  lang,
  setLang,
  dbMode,
  activeTab,
  setActiveTab,
  onStartToday,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 w-full bg-paper/95 backdrop-blur border-b-2 border-ink">
      <div className="max-w-5xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
        {/* Brand Logo (ShobdoAI-style bold wordmark) */}
        <button
          onClick={() => setActiveTab('routine')}
          className="flex items-center gap-2 text-left group"
        >
          <div className="w-9 h-9 bg-brand border-2 border-ink shadow-brutal-sm flex items-center justify-center text-white">
            <BookOpenCheck className="w-5 h-5" />
          </div>
          <div className="leading-tight">
            <div className="font-extrabold text-base sm:text-lg tracking-tight text-ink">
              HSC<span className="text-brand">20</span>Sprint
            </div>
            <div className="text-[10px] sm:text-[11px] font-semibold text-gray-600">
              {lang === 'bn' ? 'ইংরেজি ১ম ও ২য় পত্র • ২০২৬' : 'English 1st & 2nd • 2026'}
            </div>
          </div>
        </button>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-5 text-sm font-bold">
          <button
            onClick={() => setActiveTab('routine')}
            className={`py-1 border-b-2 transition-colors ${
              activeTab === 'routine'
                ? 'border-brand text-brand'
                : 'border-transparent text-ink hover:text-brand'
            }`}
          >
            {lang === 'bn' ? '২০ দিনের রুটিন' : '20-Day Routine'}
          </button>
          <button
            onClick={() => setActiveTab('topics')}
            className={`py-1 border-b-2 transition-colors ${
              activeTab === 'topics'
                ? 'border-brand text-brand'
                : 'border-transparent text-ink hover:text-brand'
            }`}
          >
            {lang === 'bn' ? 'টপিক ও সোর্স' : 'Topics & Sources'}
          </button>
          <button
            onClick={() => setActiveTab('models')}
            className={`py-1 border-b-2 transition-colors ${
              activeTab === 'models'
                ? 'border-brand text-brand'
                : 'border-transparent text-ink hover:text-brand'
            }`}
          >
            {lang === 'bn' ? 'মডেল টেস্ট ১ ও ২' : 'Model Tests 1 & 2'}
          </button>
        </nav>

        {/* Right Controls: DB Badge + EN|বাং Toggle + CTA */}
        <div className="flex items-center gap-2">
          <span
            title={
              dbMode === 'neon'
                ? 'Connected to Neon PostgreSQL'
                : 'Local Browser Mode (Add DATABASE_URL for Neon DB)'
            }
            className={`hidden sm:inline-flex items-center gap-1 px-2 py-1 text-[11px] font-bold border border-ink ${
              dbMode === 'neon' ? 'bg-brand-soft text-brand-dark' : 'bg-white text-gray-700'
            }`}
          >
            {dbMode === 'neon' ? (
              <Database className="w-3 h-3" />
            ) : (
              <HardDrive className="w-3 h-3" />
            )}
            {dbMode === 'neon' ? 'Neon DB' : 'Local'}
          </span>

          {/* ShobdoAI-style EN | বাং Segmented Switch */}
          <div className="inline-flex border-2 border-ink bg-white text-xs font-extrabold overflow-hidden">
            <button
              onClick={() => setLang('en')}
              className={`px-2 py-1 transition-colors ${
                lang === 'en' ? 'bg-ink text-white' : 'bg-white text-ink hover:bg-paper'
              }`}
            >
              EN
            </button>
            <button
              onClick={() => setLang('bn')}
              className={`px-2 py-1 transition-colors ${
                lang === 'bn' ? 'bg-ink text-white' : 'bg-white text-ink hover:bg-paper'
              }`}
            >
              বাং
            </button>
          </div>

          <button
            onClick={onStartToday}
            className="brutal-btn-primary !px-3 !py-1.5 !text-xs sm:!text-sm"
          >
            {lang === 'bn' ? 'পড়া শুরু' : 'Study Now'}
          </button>
        </div>
      </div>
    </header>
  );
}
