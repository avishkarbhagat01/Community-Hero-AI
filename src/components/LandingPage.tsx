/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Sparkles, CheckCircle2, ShieldAlert, Award, ArrowRight, UserCheck, Activity, Brain } from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
  onExploreReports: () => void;
  stats: {
    totalReports: number;
    activeIssues: number;
    resolvedIssues: number;
    communityMembers: number;
  };
}

export default function LandingPage({
  onGetStarted,
  onExploreReports,
  stats
}: LandingPageProps) {
  return (
    <div className="relative isolate overflow-hidden bg-slate-50 font-sans text-slate-900">
      {/* Decorative Blur Backings */}
      <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80">
        <div
          className="relative left-[calc(50%-11rem)] aspect-1155/678 w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-blue-200 to-emerald-200 opacity-40 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]"
          style={{
            clipPath:
              'polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)',
          }}
        />
      </div>

      {/* Hero Section */}
      <div className="mx-auto max-w-7xl px-4 pt-10 pb-16 sm:px-6 lg:px-8 lg:pt-16 lg:pb-24">
        <div className="text-center">
          <div className="mx-auto mb-6 flex max-w-fit items-center gap-2 rounded-full bg-blue-50 border border-blue-100 px-4 py-1.5 text-xs font-mono font-bold tracking-wider text-blue-700 uppercase">
            <Sparkles className="h-4 w-4 animate-pulse text-blue-600" />
            Gemini AI 3.5 Core Civil Intelligence
          </div>
          <h1 className="font-sans text-4xl sm:text-6xl font-black tracking-tight leading-none text-slate-800">
            Empower Your Neighborhood
            <span className="block mt-2 bg-gradient-to-r from-blue-700 via-teal-600 to-emerald-600 bg-clip-text text-transparent italic font-serif">
              Become a Community Hero
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base sm:text-lg leading-relaxed text-slate-600">
            A citizen-led smart-city reporting network. Identify local issues (potholes, debris, electrical exposures, leaks) instantly using computer vision, find duplicates automatically, calculate hazard priorities, and partner with local response crews to fix them.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <button
              id="hero-btn-start"
              onClick={onGetStarted}
              className="flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3.5 text-sm shadow-md shadow-blue-150 active:scale-95 transition-all cursor-pointer"
            >
              Start Reporting <ArrowRight className="h-4 w-4" />
            </button>
            <button
              id="hero-btn-explore"
              onClick={onExploreReports}
              className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-6 py-3.5 text-sm font-semibold text-slate-700 transition-all cursor-pointer shadow-sm"
            >
              Browse Active Hazards
            </button>
          </div>
        </div>
      </div>

      {/* Real-time Civic Counters */}
      <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-10 shadow-sm">
          <div className="grid grid-cols-2 gap-y-8 gap-x-4 md:grid-cols-4 md:divide-x md:divide-slate-100">
            <div className="text-center md:px-4">
              <div className="text-3xl font-mono font-extrabold text-blue-600">{stats.totalReports}</div>
              <div className="text-xs uppercase tracking-widest text-slate-500 mt-2 font-mono font-bold">Total Submissions</div>
            </div>
            <div className="text-center md:px-4">
              <div className="text-3xl font-mono font-extrabold text-amber-600">{stats.activeIssues}</div>
              <div className="text-xs uppercase tracking-widest text-slate-500 mt-2 font-mono font-bold">Active Hazards</div>
            </div>
            <div className="text-center md:px-4">
              <div className="text-3xl font-mono font-extrabold text-emerald-600">{stats.resolvedIssues}</div>
              <div className="text-xs uppercase tracking-widest text-slate-500 mt-2 font-mono font-bold">Issues Resolved</div>
            </div>
            <div className="text-center md:px-4">
              <div className="text-3xl font-mono font-extrabold text-teal-600">{stats.communityMembers}</div>
              <div className="text-xs uppercase tracking-widest text-slate-500 mt-2 font-mono font-bold">Active Heroes</div>
            </div>
          </div>
        </div>
      </div>

      {/* 3-Step Work Loop */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h2 className="text-center text-2xl sm:text-3xl font-bold tracking-tight text-slate-800">
          Hyperlocal Problem Solving Workloop
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
          {/* Step 1 */}
          <div className="flex flex-col items-center text-center p-6 rounded-xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 mb-4 border border-blue-100 shadow-sm">
              <Activity className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">1. Snap & Upload Photo</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Identify municipal hazards on sidewalks, crossroads, or alleys. Drag and drop coordinates and upload directly. Any resident can log a report instantly.
            </p>
          </div>

          {/* Step 2 */}
          <div className="flex flex-col items-center text-center p-6 rounded-xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-600 mb-4 border border-teal-100 shadow-sm">
              <Brain className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">2. Real-time AI Analysis</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Gemini instantly parses the photo to isolate the infrastructure category, safety severe risks, and draft actions alongside the targeted local agency.
            </p>
          </div>

          {/* Step 3 */}
          <div className="flex flex-col items-center text-center p-6 rounded-xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 mb-4 border border-emerald-100 shadow-sm">
              <Award className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">3. Verify & Resolve Issues</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Neighbors upvote high priority dangers and physically verify the location to earn ranking points and achievement badges. Agencies dispatch resolution.
            </p>
          </div>
        </div>
      </div>

      {/* Feature Bento Grid */}
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 border-t border-slate-200">
        <div className="text-center">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-800">Technical Platform Capabilities</h2>
          <p className="text-xs text-slate-500 mt-2">What makes Community Hero AI a robust enterprise solution for smart cities.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
          {/* Card 1 */}
          <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
            <div>
              <CheckCircle2 className="h-6 w-6 text-emerald-600" />
              <h4 className="text-base font-bold mt-4 text-slate-800">AI Duplicate Protection</h4>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Prevents civic reporting logs from swelling. Our model matches location coordinates and description text to prompt users to support matching complaints.
              </p>
            </div>
            <div className="text-[10px] font-mono font-bold text-emerald-600 uppercase mt-4">Automated Deduplication</div>
          </div>

          {/* Card 2 */}
          <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
            <div>
              <CheckCircle2 className="h-6 w-6 text-yellow-600" />
              <h4 className="text-base font-bold mt-4 text-slate-800">Priority Scoring Matrix</h4>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Dynamic prioritization formulas taking into account Gemini severity grading, historical age, verification confirmation weightings, and public upvotes.
              </p>
            </div>
            <div className="text-[10px] font-mono font-bold text-yellow-600 uppercase mt-4">Smart Dispatch Routing</div>
          </div>

          {/* Card 3 */}
          <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
            <div>
              <Award className="h-6 w-6 text-blue-600 animate-pulse" />
              <h4 className="text-base font-bold mt-4 text-slate-800">Hero Gamification System</h4>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Allows citizens to rank up with custom profile badges (e.g., &quot;Truth Seeker&quot;, &quot;Civic Pioneer&quot;, &quot;Urban Catalyst&quot;) and earn contribution points by checking hazards.
              </p>
            </div>
            <div className="text-[10px] font-mono font-bold text-blue-600 uppercase mt-4">Gamified Civic Engagement</div>
          </div>
        </div>
      </div>

      {/* Testimonial Section */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-gradient-to-r from-blue-50/50 via-white to-emerald-50/50 border border-slate-200 p-8 sm:p-12 shadow-sm">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-base sm:text-lg italic text-slate-600">
              &quot;By replacing paper reports with Community Hero AI, our smart village resolved a faulty child-crossing street hazard in under 8 hours. The automated coordinate capture and AI classification made dispatch work extremely direct.&quot;
            </p>
            <div className="flex items-center justify-center gap-3 mt-6">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 font-bold text-xs text-blue-700">
                MJ
              </div>
              <div className="text-left text-xs">
                <div className="font-bold text-slate-800 font-sans">Marcus Jameson</div>
                <div className="text-slate-500 font-mono text-[10px]">Supervisor, Public Safety Commission</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Landing Footer */}
      <section className="mx-auto max-w-7xl px-4 py-8 border-t border-slate-200 text-center sm:px-6 lg:px-8">
        <p className="text-xs text-slate-400 font-mono">
          &copy; 2026 Community Hero AI hyper-local operations network. Supported by Gemini 3.5 Flash Model.
        </p>
      </section>
    </div>
  );
}
