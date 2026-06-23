/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ChevronLeft, ThumbsUp, Eye, Send, Calendar, MapPin, User, Activity, CheckCircle, Shield, Sparkles, Loader2, ArrowRight } from 'lucide-react';
import { Issue, Comment, User as UserType } from '../types';

interface IssueDetailsViewProps {
  issueId: string;
  currentUser: UserType | null;
  onBack: () => void;
  onUpdateIssue: (updated: Issue) => void;
}

export default function IssueDetailsView({
  issueId,
  currentUser,
  onBack,
  onUpdateIssue
}: IssueDetailsViewProps) {
  const [issue, setIssue] = React.useState<Issue | null>(null);
  const [loading, setLoading] = React.useState(true);
  
  // Interactive inputs State
  const [commentText, setCommentText] = React.useState('');
  const [submittingComment, setSubmittingComment] = React.useState(false);
  const [voting, setVoting] = React.useState(false);
  const [verifying, setVerifying] = React.useState(false);

  // Load target report details
  const fetchIssueDetails = React.useCallback(async () => {
    try {
      const res = await fetch(`/api/issues/${issueId}`);
      if (res.ok) {
        const data = await res.json();
        setIssue(data);
        onUpdateIssue(data);
      }
    } catch (err) {
      console.error('Failed to load issue information details:', err);
    } finally {
      setLoading(false);
    }
  }, [issueId, onUpdateIssue]);

  React.useEffect(() => {
    fetchIssueDetails();
  }, [fetchIssueDetails]);

  // Handle upvote action
  const handleUpvote = async () => {
    if (!currentUser || !issue || voting) return;
    setVoting(true);

    try {
      const res = await fetch(`/api/issues/${issue.id}/upvote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.status === 'ok') {
          setIssue(data.issue);
          onUpdateIssue(data.issue);
        }
      }
    } catch (err) {
      console.error('Failed to register upvote on reported issue:', err);
    } finally {
      setVoting(false);
    }
  };

  // Handle verification confirmation action
  const handleVerify = async () => {
    if (!currentUser || !issue || verifying) return;
    if (issue.verifiedBy.includes(currentUser.id)) return;
    setVerifying(true);

    try {
      const res = await fetch(`/api/issues/${issue.id}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          userName: currentUser.fullName
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.status === 'ok') {
          setIssue(data.issue);
          onUpdateIssue(data.issue);
        }
      }
    } catch (err) {
      console.error('Failed to register physical confirmation verification:', err);
    } finally {
      setVerifying(false);
    }
  };

  // Post Comment Action
  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !issue || !commentText.trim() || submittingComment) return;
    setSubmittingComment(true);

    try {
      const res = await fetch(`/api/issues/${issue.id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          text: commentText.trim()
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.status === 'ok' && issue) {
          // Re-fetch details to get full list with populated roles
          await fetchIssueDetails();
          setCommentText('');
        }
      }
    } catch (err) {
      console.error('Failed to append comment to discussion board:', err);
    } finally {
      setSubmittingComment(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-2.5 text-slate-400">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
        <span className="text-xs font-mono">Retrieving active registry reports...</span>
      </div>
    );
  }

  if (!issue) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center text-slate-400 max-w-md mx-auto my-8">
        <MapPin className="h-10 w-10 text-red-500 mx-auto mb-3" />
        <p className="font-semibold text-sm">Issue Report Not Found</p>
        <p className="text-xs mt-1.5 text-slate-500">The requested civic report is no longer available in city archives.</p>
        <button onClick={onBack} className="mt-4 text-xs font-bold text-emerald-400 hover:underline">
          Return to Registry
        </button>
      </div>
    );
  }

  const categoryLabels: { [key: string]: string } = {
    Roads: 'Roads & Potholes',
    Electrical: 'Electrical Networks',
    Sanitation: 'Sanitation & Dumping',
    Water: 'Water Leakages',
    Drainage: 'Drainage & Cleansing',
    Other: 'General Repair'
  };

  const severityColors = {
    Low: 'bg-blue-50 border-blue-205 text-blue-600',
    Medium: 'bg-amber-50 border-amber-205 text-amber-700',
    High: 'bg-orange-50 border-orange-205 text-orange-700',
    Critical: 'bg-red-50 border-red-205 text-red-700 animate-pulse font-bold'
  };

  const statusColors = {
    'Reported': 'bg-slate-100 text-slate-600 border-slate-200',
    'Under Review': 'bg-blue-50 text-blue-700 border-blue-200',
    'Assigned': 'bg-indigo-50 text-indigo-700 border-indigo-200',
    'In Progress': 'bg-amber-50 text-amber-700 border-amber-200',
    'Resolved': 'bg-emerald-50 text-emerald-700 border-emerald-250',
    'Closed': 'bg-slate-100 text-slate-500 border-slate-200'
  };

  const hasUpvoted = currentUser && issue.upvotedBy.includes(currentUser.id);
  const hasVerified = currentUser && issue.verifiedBy.includes(currentUser.id);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8 space-y-6 text-slate-800">
      
      {/* Back Header */}
      <button
        id="btn-back-registry"
        onClick={onBack}
        className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 font-semibold transition-colors"
      >
        <ChevronLeft className="h-4 w-4" /> Return to Hazard Registry Board
      </button>

      {/* Main Top Title Panel */}
      <div className="bg-white border border-slate-200 p-6 rounded-2xl flex flex-col md:flex-row md:items-start justify-between gap-4 shadow-sm">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-slate-50 border border-slate-200 px-2.5 py-0.5 text-[9px] font-mono tracking-widest text-slate-600 uppercase font-bold">
              {categoryLabels[issue.category] || issue.category}
            </span>
            <span className={`rounded-full border px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wide ${severityColors[issue.severity]}`}>
              {issue.severity} Severity
            </span>
            <span className={`rounded-full border px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wide ${statusColors[issue.status]}`}>
              {issue.status}
            </span>
          </div>

          <h3 className="font-sans text-lg sm:text-xl font-extrabold tracking-tight text-slate-800 leading-tight">
            {issue.title}
          </h3>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 font-medium">
            <span className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-slate-450" /> {issue.location}
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-slate-450" /> {new Date(issue.createdAt).toLocaleDateString()}
            </span>
            <span className="flex items-center gap-1.5 font-mono text-[10px]">
              ID: {issue.id}
            </span>
          </div>
        </div>

        {/* Floating Interactions Box */}
        <div className="flex gap-2 shrink-0 border-t border-slate-100 pt-3 md:border-t-0 md:pt-0">
          
          {/* Support Upvote Button */}
          <button
            id="details-btn-vote"
            onClick={handleUpvote}
            disabled={!currentUser}
            className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border font-bold text-xs transition-colors cursor-pointer ${
              hasUpvoted
                ? 'bg-blue-600 border-blue-500 text-white shadow-md'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 shadow-sm'
            }`}
          >
            <ThumbsUp className={`h-4 w-4 ${hasUpvoted ? 'fill-white' : ''}`} />
            <span>{issue.upvotes} Support</span>
          </button>

          {/* Confirm physical verify Button */}
          <button
            id="details-btn-verify"
            onClick={handleVerify}
            disabled={!currentUser || hasVerified}
            className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border font-bold text-xs transition-colors cursor-pointer ${
              hasVerified
                ? 'bg-emerald-50 border border-emerald-250 text-emerald-700 font-bold'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 shadow-sm'
            }`}
          >
            <Eye className="h-4 w-4" />
            <span>{hasVerified ? 'Physically Verified' : `Confirm (${issue.verifications})`}</span>
          </button>

        </div>
      </div>

      {/* Grid: Left column Photo/AI, Right column Description/History */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        
        {/* Left column (2 fractional lines): Photo Proof and AI Assessment Gauge */}
        <div className="md:col-span-2 space-y-6">
          
          {/* Photo */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
            <span className="text-[10px] uppercase font-mono tracking-widest text-slate-400 block mb-3 font-bold">Image Evidence Log</span>
            {issue.imageUrl ? (
              <div className="rounded-xl overflow-hidden aspect-4/3 border border-slate-100 bg-slate-50">
                <img src={issue.imageUrl} alt={issue.title} className="w-full h-full object-cover" />
              </div>
            ) : (
              <div className="aspect-4/3 rounded-xl border border-dashed border-slate-200 flex flex-col items-center justify-center bg-slate-50 text-xs italic text-slate-400 text-center">
                <span>No digital image uploaded.</span>
              </div>
            )}
            
            <div className="mt-3 flex items-center justify-between text-xs text-slate-500 font-mono">
              <span>Logger: {issue.reportedBy.userName}</span>
              <span className="text-emerald-700 font-bold">{issue.status}</span>
            </div>
          </div>

          {/* AI Metrics Gauges */}
          {issue.aiAnalysis && (
            <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="flex h-5 w-5 items-center justify-center rounded bg-emerald-50 text-emerald-700 font-mono border border-emerald-100 text-[9px] font-bold">AI</span>
                  <span className="text-[10px] uppercase font-mono tracking-widest text-slate-400 font-bold">Priority Auditing Metrics</span>
                </div>
                <div className="flex h-6 w-6 items-center justify-center rounded bg-blue-50 border border-blue-105 font-mono text-blue-700 text-xs font-bold">
                  {issue.aiAnalysis.priorityScore}
                </div>
              </div>

              {/* Progress Gauges */}
              <div className="space-y-3 font-mono text-xs">
                {/* Gauge 1: Priority */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-slate-550 font-bold uppercase">Dynamic Priority Score</span>
                    <span className="text-emerald-700 font-bold">{issue.aiAnalysis.priorityScore}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-blue-600 to-emerald-600 rounded-full" style={{ width: `${issue.aiAnalysis.priorityScore}%` }} />
                  </div>
                </div>

                {/* Gauge 2: Impact */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-slate-550 font-bold uppercase">Community Impact Level</span>
                    <span className="text-teal-700 font-bold">{issue.aiAnalysis.impactScore}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-teal-500 rounded-full" style={{ width: `${issue.aiAnalysis.impactScore}%` }} />
                  </div>
                </div>

                {/* Gauge 3: Urgency */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-slate-550 font-bold uppercase">Response Dispatch Urgency</span>
                    <span className="text-red-650 font-bold">{issue.aiAnalysis.urgencyScore}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-red-500 rounded-full" style={{ width: `${issue.aiAnalysis.urgencyScore}%` }} />
                  </div>
                </div>
              </div>

              {/* Operations Notes */}
              <div className="text-xs bg-slate-50 p-3 rounded-xl border border-slate-150 space-y-1.5">
                <span className="font-mono text-[9px] text-emerald-700 font-bold uppercase tracking-wider block">Target Agency Operations:</span>
                <p className="text-slate-600 font-sans italic leading-relaxed font-semibold">&ldquo;{issue.aiAnalysis.recommendation}&rdquo;</p>
                <div className="text-[10px] text-slate-450 font-mono mt-1 pt-1.5 border-t border-slate-200 flex items-center justify-between">
                  <span>Duty: {issue.aiAnalysis.department}</span>
                  <span>Calculated: Live</span>
                </div>
              </div>

            </div>
          )}

        </div>

        {/* Right column (3 fractional lines): Description, Status History, and Comments */}
        <div className="md:col-span-3 space-y-6">
          
          {/* Main Description details block */}
          <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4">
            <div>
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Neighborhood Hazard Report Details</span>
              <p className="text-slate-700 mt-2.5 text-xs font-sans leading-relaxed whitespace-pre-line font-medium">
                {issue.description}
              </p>
            </div>

            {/* Submitter info */}
            <div className="border-t border-slate-100 pt-4 grid grid-cols-2 gap-4 text-xs">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-50 border border-slate-205 text-slate-500">
                  <User className="h-3.5 w-3.5" />
                </div>
                <div>
                  <span className="text-slate-400 block text-[9px] font-mono font-bold">FILED BY</span>
                  <span className="font-extrabold text-slate-800">{issue.reportedBy.userName}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-50 border border-slate-205 text-slate-500">
                  <Activity className="h-3.5 w-3.5" />
                </div>
                <div>
                  <span className="text-slate-400 block text-[9px] font-mono font-bold">STATUS RECONCILE</span>
                  <span className="font-mono font-bold text-emerald-700 text-[10px] uppercase">{issue.status}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Audit status History timeline visually connected */}
          <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold mb-4">Chronological Registry Timeline</span>
            
            <div className="relative border-l border-slate-200 pl-4 ml-2.5 space-y-5">
              {issue.history.map((h, idx) => (
                <div key={idx} className="relative">
                  {/* Timeline dot */}
                  <span className="absolute -left-6.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-white border-2 border-slate-300 text-[8px] text-slate-600 font-bold">
                    {idx + 1}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded border ${statusColors[h.status] || 'bg-slate-100 border-slate-200 text-slate-600'}`}>
                        {h.status}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(h.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-normal font-semibold">{h.note}</p>
                    <div className="text-[10px] text-slate-400 font-mono italic mt-0.5">Updated by: {h.updatedBy}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Discussion comment feed Board */}
          <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-4">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Discussion & Updates ({issue.comments.length})</span>
            
            {/* List */}
            <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
              {issue.comments.length === 0 ? (
                <p className="text-xs italic text-slate-400 text-center py-3">No active discussion has begun yet. Share notes below.</p>
              ) : (
                issue.comments.map((c) => (
                  <div key={c.id} className="bg-slate-50/70 p-3 rounded-xl border border-slate-100 space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-mono">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-800">{c.userName}</span>
                        <span className="text-slate-400 font-bold">[{c.userRole}]</span>
                      </div>
                      <span className="text-slate-450">{new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <p className="text-xs text-slate-600 font-sans leading-normal font-semibold">{c.text}</p>
                  </div>
                ))
              )}
            </div>

            {/* Comment Form */}
            {currentUser ? (
              <form onSubmit={handlePostComment} className="flex gap-2">
                <input
                  id="comment-input"
                  type="text"
                  required
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Annotate safe site guidelines..."
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500/50"
                />
                <button
                  id="btn-comment-submit"
                  type="submit"
                  disabled={submittingComment || !commentText.trim()}
                  className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white p-2.5 px-3.5 font-bold text-xs flex items-center justify-center active:scale-95 transition-all cursor-pointer disabled:opacity-50 shadow-sm"
                >
                  {submittingComment ? (
                    <Loader2 className="h-4 w-4 animate-spin text-white" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </button>
              </form>
            ) : (
              <p className="text-xs italic text-slate-400 text-center border-t border-slate-100 pt-3 font-semibold">Please sign up or log in to contribute comments to this discussion boards.</p>
            )}

          </div>

        </div>

      </div>

    </div>
  );
}
