/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Award, Trophy, Shield, Sparkles, Star, Loader2, ArrowRight } from 'lucide-react';
import { User } from '../types';

interface LeaderboardViewProps {
  currentUser: User | null;
  onExploreActive: () => void;
}

export default function LeaderboardView({
  currentUser,
  onExploreActive
}: LeaderboardViewProps) {
  const [users, setUsers] = React.useState<User[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    async function loadLeaderboard() {
      try {
        const res = await fetch('/api/users/leaderboard');
        if (res.ok) {
          const data = await res.json();
          setUsers(data);
        }
      } catch (err) {
        console.error('Failed to load user records leaderboard points:', err);
      } finally {
        setLoading(false);
      }
    }
    loadLeaderboard();
  }, [currentUser]);

  // Translate points to Levels
  const getLevel = (points: number) => {
    return Math.floor(points / 200) + 1;
  };

  const getLevelTitle = (level: number) => {
    if (level >= 6) return 'Hero Commander';
    if (level >= 4) return 'Master Defender';
    if (level >= 3) return 'Patrol Veteran';
    if (level >= 2) return 'Hero Officer';
    return 'Civic Initiate';
  };

  if (loading) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-2.5 text-slate-400">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
        <span className="text-xs font-mono">Retrieving active leaderboards...</span>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8 space-y-6 text-slate-800">
      
      {/* Overview Intro */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
        <div>
          <div className="flex items-center gap-1.5 mb-1 bg-gradient-to-r from-blue-700 to-emerald-600 bg-clip-text text-transparent font-bold">
            <Trophy className="h-5 w-5 text-amber-500" />
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
              Community Hero Rankings
            </h2>
          </div>
          <p className="text-slate-500 text-xs">Citizen level tracking board. Report local problems and verify active hazards to gain reputation points.</p>
        </div>
        <button
          id="btn-lead-explore"
          onClick={onExploreActive}
          className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2.5 text-xs text-slate-705 font-bold self-start sm:self-center cursor-pointer transition-colors shadow-sm"
        >
          Check Active Hazards
        </button>
      </div>

      {/* Grid: Left Top ranking, Right Core Leaderboards list */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: CIVIC BADGES CLOSET OVERVIEW */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col justify-between shadow-sm min-h-[360px]">
            <div className="space-y-4">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">
                🏆 Hero XP Accruals
              </span>
              
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-205 space-y-2">
                <span className="text-[10px] text-slate-500 font-mono text-center uppercase block font-bold">Submission Points Structure</span>
                <div className="space-y-1.5 text-xs font-mono font-medium">
                  <div className="flex justify-between items-center text-slate-600">
                    <span>Create Report</span>
                    <span className="text-emerald-700 font-bold">+50 Pts</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-600">
                    <span>Field Verification</span>
                    <span className="text-emerald-700 font-bold">+20 Pts</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-600">
                    <span>Report Support upvote</span>
                    <span className="text-emerald-700 font-bold">+10 Pts</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-600">
                    <span>Issue Gets Resolved!</span>
                    <span className="text-amber-700 font-bold">+150 Pts</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 mt-4">
              <span className="text-[10px] font-mono text-slate-400 block uppercase mb-1.5 font-bold">Latest Milestone Unlocks</span>
              <div className="space-y-2 text-xs">
                <div className="flex items-start gap-2 bg-slate-50 p-2 rounded border border-slate-100 shadow-mini">
                  <Star className="h-4 w-4 text-amber-500 fill-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-extrabold text-slate-850">Truth Seeker</span>
                    <p className="text-[10px] text-slate-500 mt-0.5 leading-normal">Confirm 1 active civic hazard in the field.</p>
                  </div>
                </div>
                <div className="flex items-start gap-2 bg-slate-50 p-2 rounded border border-slate-100 shadow-mini">
                  <Award className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-extrabold text-slate-850">Urban Catalyst</span>
                    <p className="text-[10px] text-slate-500 mt-0.5 leading-normal">Your reported problem gets successfully resolved by construction crews.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: CORE LEADERBOARD LIST */}
        <div className="md:col-span-2 space-y-4">
          
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="bg-slate-50 p-4 border-b border-slate-150 flex justify-between items-center px-6">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-bold">Hero Registry Standings</span>
              <span className="text-xs text-slate-450 font-mono font-bold tracking-brand">Live Updates</span>
            </div>

            {/* User row lists */}
            <div className="divide-y divide-slate-100 font-sans">
              {users.map((userItem, index) => {
                const itemLvl = getLevel(userItem.points);
                const isFirst = index === 0;
                const isSecond = index === 1;
                const isThird = index === 2;
                
                const isMe = currentUser && currentUser.id === userItem.id;

                return (
                  <div
                    key={userItem.id}
                    className={`flex items-center justify-between px-6 py-4 transition-colors ${
                      isMe ? 'bg-gradient-to-r from-blue-50/40 via-white to-emerald-50/30 border-l-4 border-emerald-500' : 'hover:bg-slate-50/60'
                    }`}
                  >
                    
                    {/* Position and Name */}
                    <div className="flex items-center gap-4">
                      
                      {/* Place Medal badges */}
                      <div className="w-6 text-center font-mono text-xs font-extrabold text-slate-400 flex items-center justify-center">
                        {isFirst ? (
                          <Trophy className="h-5 w-5 text-yellow-500 fill-yellow-500/10" />
                        ) : isSecond ? (
                          <Trophy className="h-4.5 w-4.5 text-slate-400 fill-slate-400/10" />
                        ) : isThird ? (
                          <Trophy className="h-4 w-4 text-amber-600 fill-amber-600/10" />
                        ) : (
                          <span>{index + 1}</span>
                        )}
                      </div>

                      {/* Avatar initials */}
                      <div className="relative font-bold">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 font-sans text-xs font-bold text-slate-705 border border-slate-200">
                          {userItem.fullName.charAt(0)}
                        </div>
                        {isMe && (
                          <span className="absolute -top-1 -right-1 h-3.5 w-3.5 rounded-full bg-emerald-505 border border-white flex items-center justify-center text-[8px] font-bold text-white">*</span>
                        )}
                      </div>

                      {/* Info lines */}
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-sans font-bold ${isMe ? 'text-emerald-700 font-extrabold' : 'text-slate-800'}`}>
                            {userItem.fullName}
                          </span>
                          {isMe && (
                            <span className="rounded bg-emerald-50 text-emerald-700 px-1.5 py-0.5 text-[8.5px] font-mono leading-none border border-emerald-200 font-bold uppercase animate-pulse">Me</span>
                          )}
                        </div>
                        
                        <div className="flex flex-wrap items-center gap-x-2 text-[10px] text-slate-500 font-mono font-bold">
                          <span className="text-slate-650 leading-none">Lvl {itemLvl} {getLevelTitle(itemLvl)}</span>
                          <span>•</span>
                          <span>{userItem.role}</span>
                        </div>
                      </div>

                    </div>

                    {/* Points capsule right */}
                    <div className="text-right space-y-1">
                      <div className="flex items-center gap-1 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-250 font-mono text-xs text-amber-700 font-bold w-fit ml-auto shadow-mini">
                        <Award className="h-3.5 w-3.5" />
                        <span>{userItem.points}</span>
                      </div>
                      <span className="text-[9px] font-mono text-slate-400 block uppercase font-bold">{userItem.reportsCount || 0} reports submitted</span>
                    </div>

                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
