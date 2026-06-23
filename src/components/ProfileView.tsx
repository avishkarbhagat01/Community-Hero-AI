/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Award, Mail, Shield, Sparkles, MapPin, Eye, Star, Calendar, Loader2, ThumbsUp, CheckCircle } from 'lucide-react';
import { User, Issue } from '../types';

interface ProfileViewProps {
  currentUser: User | null;
  issues: Issue[];
  onSelectIssue: (id: string) => void;
  setActiveTab: (tab: string) => void;
}

export default function ProfileView({
  currentUser,
  issues,
  onSelectIssue,
  setActiveTab
}: ProfileViewProps) {
  // Filter issues submitted by current user
  const userIssues = React.useMemo(() => {
    if (!currentUser) return [];
    return issues.filter(i => i.reportedBy.userId === currentUser.id);
  }, [issues, currentUser]);

  if (!currentUser) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center text-slate-400 max-w-md mx-auto my-8">
        <Shield className="h-10 w-10 text-emerald-400 mx-auto mb-3" />
        <p className="font-semibold text-sm">Authentication Required</p>
        <p className="text-xs mt-1.5 text-slate-500">Sign in to review your profile milestones and badge progression shelf.</p>
        <button onClick={() => setActiveTab('login')} className="mt-4 text-xs font-bold text-emerald-400 hover:underline">
          Go to Sign In
        </button>
      </div>
    );
  }

  // Level algorithms
  const level = Math.floor(currentUser.points / 200) + 1;
  const nextLevelXP = level * 200;
  const currentLevelXP = (level - 1) * 200;
  const xpInCurrentLevel = currentUser.points - currentLevelXP;
  const xpNeededForNext = nextLevelXP - currentLevelXP;
  const progressPercent = Math.min(100, Math.round((xpInCurrentLevel / xpNeededForNext) * 100));

  const badges = currentUser.badges || [];

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8 space-y-6 text-slate-800 font-sans">
      
      {/* Profile Overview Card */}
      <div className="relative isolate overflow-hidden rounded-2xl border border-slate-205 bg-white p-6 sm:p-8 shadow-sm flex flex-col md:flex-row gap-6 items-center">
        {/* Decorative blur backdrop */}
        <div className="absolute top-0 right-0 -z-10 aspect-video w-32 bg-blue-100/20 blur-2xl rounded-full" />
        <div className="absolute bottom-0 left-0 -z-10 aspect-video w-32 bg-emerald-100/20 blur-2xl rounded-full" />

        {/* Huge Profile Avatar */}
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-600 to-emerald-600 p-0.5 shadow shrink-0">
          <div className="flex h-full w-full items-center justify-center rounded-[14px] bg-slate-50 font-sans font-black text-slate-800 text-2xl">
            {currentUser.fullName.charAt(0)}
          </div>
        </div>

        {/* Credentials info */}
        <div className="flex-1 space-y-3 w-full">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
            <div>
              <h3 className="text-xl font-extrabold text-slate-900">{currentUser.fullName}</h3>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5 font-bold">
                <Mail className="h-3.5 w-3.5 text-slate-400" /> {currentUser.email}
                <span>•</span>
                <span className="font-semibold text-emerald-700 font-mono text-[10px] uppercase bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">{currentUser.role}</span>
              </div>
            </div>

            <div className="bg-slate-50 px-4 py-2 rounded-xl border border-slate-150 text-right shrink-0 shadow-mini">
              <span className="text-[9px] font-mono text-slate-400 block uppercase tracking-wider font-bold">Total Contribution</span>
              <div className="flex items-center justify-end gap-1 font-mono text-base font-bold text-amber-600 mt-0.5 animate-pulse">
                <Award className="h-4 w-4" /> {currentUser.points} <span className="text-xs text-slate-450 font-normal">XP</span>
              </div>
            </div>
          </div>

          {/* XP Progress Bar */}
          <div className="space-y-1.5 font-mono">
            <div className="flex justify-between items-center text-xs text-slate-500 font-bold">
              <span className="text-slate-650 font-bold uppercase">Hero Rank: Level {level}</span>
              <span className="text-slate-605 font-bold">{currentUser.points} / {nextLevelXP} XP ({progressPercent}%)</span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-150 p-0.5">
              <div className="h-full bg-gradient-to-r from-blue-600 to-emerald-600 rounded-full" style={{ width: `${progressPercent}%` }} />
            </div>
            <span className="text-[10px] text-slate-400 block text-right font-bold tracking-wider">Accumulate {nextLevelXP - currentUser.points} XP for Level {level + 1}</span>
          </div>

        </div>
      </div>

      {/* Grid: Left column Badges shelf closet, Right column Reports History */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: BADGE CLOSET SHELF */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-205 bg-white p-5 shadow-sm space-y-4 min-h-[380px]">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">
              🏆 Badge Cabinet Shelf ({badges.length})
            </span>

            {badges.length === 0 ? (
              <div className="text-xs italic text-slate-400 text-center py-10 border border-slate-200 border-dashed rounded-xl bg-slate-50/50">
                Cabinet empty. Submit a report to claim introductory keys.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2">
                {badges.map((b) => (
                  <div key={b.id} className="bg-slate-50/70 p-3 rounded-xl border border-slate-105 flex items-start gap-3 shadow-mini">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 shrink-0 border border-amber-200 shadow-sm">
                      {b.icon === 'Shield' && <Shield className="h-4.5 w-4.5" />}
                      {b.icon === 'CheckCheck' && <CheckCircle className="h-4.5 w-4.5" />}
                      {b.icon === 'Merge' && <Sparkles className="h-4.5 w-4.5 text-blue-500 animate-pulse" />}
                      {b.icon === 'AlertCircle' && <Star className="h-4.5 w-4.5" />}
                      {b.icon === 'ThumbsUp' && <ThumbsUp className="h-4.5 w-4.5 text-teal-600" />}
                      {b.icon === 'Sparkles' && <Sparkles className="h-4.5 w-4.5 animate-spin" />}
                      {b.icon === 'Eye' && <Eye className="h-4.5 w-4.5" />}
                    </div>
                    <div>
                      <span className="font-sans font-bold text-xs text-slate-800">{b.name}</span>
                      <p className="text-[10px] text-slate-500 leading-tight mt-0.5">{b.description}</p>
                      <span className="text-[8.5px] font-mono text-slate-405 uppercase mt-1.5 block font-bold">Earned: {new Date(b.earnedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: RECENT REPORTS BY USER */}
        <div className="md:col-span-2 space-y-4">
          
          <div className="bg-white border border-slate-205 rounded-2xl shadow-sm overflow-hidden min-h-[380px] flex flex-col justify-between">
            <div>
              <div className="bg-slate-50 p-4 border-b border-slate-150 px-6 flex justify-between items-center">
                <span className="text-[10px] font-mono text-slate-550 uppercase tracking-widest font-bold">My Filed Complaints ({userIssues.length})</span>
                <span className="text-xs text-slate-400 font-mono font-bold">Registry Records</span>
              </div>

              {/* Reports list */}
              <div className="divide-y divide-slate-100 max-h-[320px] overflow-y-auto font-sans">
                {userIssues.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 flex flex-col items-center justify-center pt-16">
                    <MapPin className="h-8 w-8 text-slate-300 mb-2" />
                    <p className="text-xs italic font-semibold">No active reports filed by your account profile.</p>
                    <button
                      onClick={() => setActiveTab('report')}
                      className="mt-3 rounded-lg bg-blue-50 border border-blue-200 border-dashed text-xs py-1 px-3 text-blue-700 hover:bg-blue-100/50 font-bold transition-colors cursor-pointer"
                    >
                      File first report
                    </button>
                  </div>
                ) : (
                  userIssues.map((issueItem) => {
                    const statusColors = {
                      'Reported': 'bg-slate-100 text-slate-650 border-slate-200',
                      'Under Review': 'bg-blue-50 text-blue-700 border-blue-200',
                      'Assigned': 'bg-indigo-50 text-indigo-700 border-indigo-200',
                      'In Progress': 'bg-amber-50 text-amber-700 border-amber-205',
                      'Resolved': 'bg-emerald-50 text-emerald-700 border-emerald-250',
                      'Closed': 'bg-slate-100 text-slate-500 border-slate-200'
                    };

                    return (
                      <div
                        key={issueItem.id}
                        onClick={() => onSelectIssue(issueItem.id)}
                        className="p-4 px-6 hover:bg-slate-50/85 cursor-pointer flex items-center justify-between gap-4 transition-colors"
                      >
                        <div className="space-y-1 truncate max-w-[260px] sm:max-w-xs">
                          <h4 className="text-xs font-extrabold text-slate-800 truncate">
                            {issueItem.title}
                          </h4>
                          <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono shrink-0 font-bold">
                            <span>{issueItem.location}</span>
                            <span>•</span>
                            <span>{new Date(issueItem.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className={`rounded px-2 py-0.5 text-[8.5px] font-mono leading-none font-bold uppercase border ${statusColors[issueItem.status] || 'bg-slate-50 border-slate-200 text-slate-600'}`}>
                            {issueItem.status}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Submitter motivation line footer */}
            <div className="p-4 bg-slate-50/80 text-center text-[10px] font-mono text-slate-500 border-t border-slate-150">
              Community Hero logs verify physical repairs directly onto active smart databases.
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
