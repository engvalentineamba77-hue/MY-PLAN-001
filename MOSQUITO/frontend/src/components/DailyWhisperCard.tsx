import React, { useState, useEffect } from 'react';
import axios from '../services/api';

interface Story {
  id: number;
  title: string;
  body: string;
  insight: string;
  category: string;
  created_at: string;
}

export const DailyWhisperCard: React.FC = () => {
  const [story, setStory] = useState<Story | null>(null);
  const [loading, setLoading] = useState(true);
  const [showInsight, setShowInsight] = useState(false);

  useEffect(() => {
    const fetchDailyWhisper = async () => {
      try {
        const response = await axios.get('/stories/daily/whisper');
        setStory(response.data);
      } catch (error) {
        console.error('Failed to load daily whisper', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDailyWhisper();
  }, []);

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-8 shadow-2xl border border-slate-700 animate-pulse">
        <div className="h-6 bg-slate-700 rounded w-3/4 mb-4"></div>
        <div className="h-4 bg-slate-700 rounded w-full mb-2"></div>
        <div className="h-4 bg-slate-700 rounded w-5/6 mb-2"></div>
        <div className="h-4 bg-slate-700 rounded w-4/6"></div>
      </div>
    );
  }

  if (!story) {
    return null;
  }

  const categoryColors = {
    wisdom: 'from-amber-500 to-orange-600',
    warning: 'from-red-500 to-rose-600',
    survival: 'from-emerald-500 to-teal-600',
    love: 'from-pink-500 to-purple-600',
    mystery: 'from-indigo-500 to-violet-600',
  };

  return (
    <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-8 shadow-2xl border border-slate-700">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${categoryColors[story.category as keyof typeof categoryColors]}`}></div>
          <span className="text-sm font-medium text-slate-400 uppercase tracking-wider">Daily Whisper</span>
        </div>
        <span className="text-xs text-slate-500">{new Date(story.created_at).toLocaleDateString()}</span>
      </div>

      <h2 className="text-2xl font-bold text-white mb-4">{story.title}</h2>
      
      <div className="text-slate-300 leading-relaxed text-lg mb-6 whitespace-pre-line">
        {story.body}
      </div>

      {story.insight && (
        <div className="mt-6">
          <button
            onClick={() => setShowInsight(!showInsight)}
            className="text-sm text-amber-400 hover:text-amber-300 transition-colors flex items-center gap-2"
          >
            {showInsight ? 'Hide Insight' : 'Reveal the Whisper'}
            <svg className={`w-4 h-4 transition-transform ${showInsight ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {showInsight && (
            <div className="mt-4 p-4 bg-slate-800/50 rounded-xl border border-amber-500/20">
              <p className="text-amber-200 italic">
                "{story.insight}"
              </p>
            </div>
          )}
        </div>
      )}

      <div className="mt-8 flex items-center gap-4">
        <button className="flex-1 px-4 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl transition-colors flex items-center justify-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Listen
        </button>
        <button className="flex-1 px-4 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl transition-colors flex items-center justify-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
          Like
        </button>
        <button className="flex-1 px-4 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-xl transition-colors">
          Continue Story
        </button>
      </div>
    </div>
  );
};

export default DailyWhisperCard;