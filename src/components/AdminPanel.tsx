/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Eye, ShieldAlert, Award, FileSpreadsheet, Merge, CheckCircle, RefreshCw, Trash2, ArrowRight, Loader2 } from 'lucide-react';
import { Issue, IssueStatus, User } from '../types';

interface AdminPanelProps {
  currentUser: User | null;
  issues: Issue[];
  onSelectIssue: (id: string) => void;
  onRefreshIssues: () => void;
}

export default function AdminPanel({
  currentUser,
  issues,
  onSelectIssue,
  onRefreshIssues
}: AdminPanelProps) {
  
  // Status edit State
  const [selectedIssueId, setSelectedIssueId] = React.useState('');
  const [targetStatus, setTargetStatus] = React.useState<IssueStatus>('Under Review');
  const [statusNote, setStatusNote] = React.useState('');
  const [updatingStatus, setUpdatingStatus] = React.useState(false);

  // Duplicates Merge state
  const [mergeSourceId, setMergeSourceId] = React.useState('');
  const [mergeTargetId, setMergeTargetId] = React.useState('');
  const [mergingIssues, setMergingIssues] = React.useState(false);

  // Status/Audit warning states
  const [errorMsg, setErrorMsg] = React.useState('');
  const [successMsg, setSuccessMsg] = React.useState('');

  const activeIssues = React.useMemo(() => {
    return issues.filter(i => i.status !== 'Closed');
  }, [issues]);

  const selectedIssue = React.useMemo(() => {
    return issues.find(i => i.id === selectedIssueId);
  }, [issues, selectedIssueId]);

  // Set default selected issue inside editor
  React.useEffect(() => {
    if (activeIssues.length > 0 && !selectedIssueId) {
      setSelectedIssueId(activeIssues[0].id);
      setTargetStatus(activeIssues[0].status);
    }
  }, [activeIssues, selectedIssueId]);

  // Handle status update change API
  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIssueId || updatingStatus) return;
    setUpdatingStatus(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await fetch(`/api/issues/${selectedIssueId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: targetStatus,
          note: statusNote.trim() || undefined,
          updatedBy: `${currentUser?.fullName} (${currentUser?.role})`
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to dispatch status update');
      }

      if (data.status === 'ok') {
        setSuccessMsg(`Report ID "${selectedIssueId}" successfully transitioned to "${targetStatus}".`);
        setStatusNote('');
        onRefreshIssues();
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Interrupted. Try again.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Handle reports merge consolidator API
  const handleMergeIssues = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mergeSourceId || !mergeTargetId || mergingIssues) {
      setErrorMsg('Identify both Source Duplicate and Target Master report.');
      return;
    }
    if (mergeSourceId === mergeTargetId) {
      setErrorMsg('Duplicate Source report cannot equal master destination.');
      return;
    }

    setMergingIssues(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await fetch(`/api/issues/${mergeSourceId}/merge`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetIssueId: mergeTargetId,
          modName: currentUser?.fullName || 'Moderation'
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to consolidate duplicates.');
      }

      if (data.status === 'ok') {
        setSuccessMsg(`Duplicate [${mergeSourceId}] merged into Master report [${mergeTargetId}] successfully!`);
        setMergeSourceId('');
        setMergeTargetId('');
        onRefreshIssues();
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Server merge error. Please retry.');
    } finally {
      setMergingIssues(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8 space-y-6 text-slate-100 font-sans">
      
      {/* Overview title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-slate-905 border border-slate-850 p-5 rounded-2xl shadow-xl">
        <div>
          <h3 className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-emerald-400" /> Administrative Moderation Console
          </h3>
          <p className="text-xs text-slate-400 mt-1">Audit town report states, inspect verifications, and consolidate duplicates.</p>
        </div>
        <button
          onClick={onRefreshIssues}
          title="Force Synchronize with town node DB"
          className="rounded-lg bg-slate-950 hover:bg-slate-850 border border-slate-800 p-2 text-slate-400 hover:text-white flex items-center gap-1 text-xs font-semibold"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Reload Node DB
        </button>
      </div>

      {/* Success/Error displays */}
      {successMsg && (
        <div className="flex items-start gap-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-4 text-xs text-emerald-400 shadow">
          <CheckCircle className="h-4.5 w-4.5 shrink-0" />
          <div><span className="font-bold">Execution Completed: </span> {successMsg}</div>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-start gap-2.5 rounded-xl bg-red-500/10 border border-red-500/30 p-4 text-xs text-red-400 shadow">
          <ShieldAlert className="h-4.5 w-4.5 shrink-0" />
          <div><span className="font-bold">Interrupted State: </span> {errorMsg}</div>
        </div>
      )}

      {/* Main Grid split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* PANEL 1: UPDATE ISSUE REPAIR STATES */}
        <div className="bg-slate-900 border border-slate-850 p-5 sm:p-6 rounded-2xl shadow-xl flex flex-col justify-between">
          <form onSubmit={handleUpdateStatus} className="space-y-4">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">
              🛠️ Dispatch Status Reconciliator
            </span>

            {/* Select Issue */}
            <div>
              <label className="block text-[10px] font-mono text-slate-450 uppercase tracking-widest mb-1.5 font-bold">Choose Active Incident</label>
              <select
                id="admin-issue-id"
                value={selectedIssueId}
                onChange={(e) => {
                  setSelectedIssueId(e.target.value);
                  const found = issues.find(i => i.id === e.target.value);
                  if (found) setTargetStatus(found.status);
                }}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 py-2.5 px-3 text-xs font-semibold focus:outline-none"
              >
                {activeIssues.map(i => (
                  <option key={i.id} value={i.id}>[{i.severity}] ID: {i.id} - {i.title.substring(0, 42)}...</option>
                ))}
              </select>
            </div>

            {selectedIssue && (
              <div className="bg-slate-950/40 border border-slate-850 p-3 rounded-lg text-xs leading-normal">
                <span className="text-slate-500 font-mono text-[9px] uppercase">Current position details:</span>
                <p className="font-bold text-slate-300 mt-1">{selectedIssue.location}</p>
                <div className="flex gap-2.5 font-mono text-[10px] text-slate-505 mt-1">
                  <span>Category: {selectedIssue.category}</span>
                  <span>Supports: {selectedIssue.upvotes}</span>
                </div>
              </div>
            )}

            {/* Select Target Status */}
            <div>
              <label className="block text-[10px] font-mono text-slate-450 uppercase tracking-widest mb-1.5">New Repair Phase Stage</label>
              <select
                id="admin-target-status"
                value={targetStatus}
                onChange={(e) => setTargetStatus(e.target.value as IssueStatus)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 py-2.5 px-3 text-xs font-semibold text-emerald-400 focus:outline-none"
              >
                <option value="Reported">1. Reported (Citizen Filed)</option>
                <option value="Under Review">2. Under Review (Auditor Assessing)</option>
                <option value="Assigned">3. Assigned (Routed to specific crews)</option>
                <option value="In Progress">4. In Progress (Active work initiated)</option>
                <option value="Resolved">5. Resolved (Repair complete. Rewards points)</option>
                <option value="Closed">6. Closed (Fully archived)</option>
              </select>
            </div>

            {/* Note Text Area */}
            <div>
              <label className="block text-[10px] font-mono text-slate-450 uppercase tracking-widest mb-1.5 font-bold">Audit Chronology Comments Note</label>
              <textarea
                id="admin-status-note"
                rows={2}
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
                placeholder="Dispatched specific repair team overnight. Filling aggregate..."
                className="w-full rounded-xl border border-slate-800 bg-slate-950 py-2.5 px-3 text-xs font-medium placeholder-slate-650 focus:outline-none"
              />
            </div>

            {/* Action dispatch button */}
            <button
              id="admin-btn-update-status"
              type="submit"
              disabled={updatingStatus || !selectedIssueId}
              className="w-full py-3 px-4 rounded-xl font-bold bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-200 text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {updatingStatus ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
              Reassign Incident Status & Dispatch
            </button>
          </form>
        </div>

        {/* PANEL 2: CONSOLIDATE DUPLICATE SAFETY REPORTS */}
        <div className="bg-slate-900 border border-slate-850 p-5 sm:p-6 rounded-2xl shadow-xl flex flex-col justify-between">
          <form onSubmit={handleMergeIssues} className="space-y-4">
            <div className="flex items-center gap-1.5">
              <Merge className="h-5 w-5 text-indigo-400" />
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">
                🗃️ Reports Deduplication Engine
              </span>
            </div>

            <p className="text-[10px] text-slate-400 leading-normal">
              Merge twin citizen submittals near close coordinates. Consolidate upvote credits onto designated Master and archive duplicate.
            </p>

            {/* Source duplicate selector */}
            <div>
              <label className="block text-[10px] font-mono text-slate-450 uppercase tracking-widest mb-1.5 font-bold text-red-400">Source duplicate (To Be Closed)</label>
              <select
                id="admin-merge-source"
                value={mergeSourceId}
                onChange={(e) => setMergeSourceId(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 py-2.5 px-3 text-xs font-semibold focus:outline-none"
              >
                <option value="">-- Choose Duplicate --</option>
                {activeIssues.map(i => (
                  <option key={i.id} value={i.id}>ID: {i.id} - {i.title.substring(0, 36)}...</option>
                ))}
              </select>
            </div>

            {/* Master target destination selector */}
            <div>
              <label className="block text-[10px] font-mono text-slate-450 uppercase tracking-widest mb-1.5 font-bold text-emerald-400">Master safety report (Accumulates XP)</label>
              <select
                id="admin-merge-target"
                value={mergeTargetId}
                onChange={(e) => setMergeTargetId(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 py-2.5 px-3 text-xs font-semibold focus:outline-none"
              >
                <option value="">-- Choose Master Destination --</option>
                {activeIssues.map(i => (
                  <option key={i.id} value={i.id}>ID: {i.id} - {i.title.substring(0, 36)}...</option>
                ))}
              </select>
            </div>

            {/* Merge launch button */}
            <button
              id="admin-btn-merge"
              type="submit"
              disabled={mergingIssues || !mergeSourceId || !mergeTargetId}
              className="w-full py-3 px-4 rounded-xl font-bold bg-indigo-950 border border-indigo-900/60 hover:brightness-110 text-indigo-300 text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {mergingIssues ? <Loader2 className="h-4 w-4 animate-spin text-indigo-300" /> : <Merge className="h-4 w-4" />}
              Deduplicate & Consolidate Community Reports
            </button>
          </form>
        </div>

      </div>

      {/* CORE ACTIVE INCIDENTS DATABASE TABLE */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-slate-950 p-4 border-b border-slate-850 px-6">
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-bold">Incident Log Auditor Board ({issues.length} active records)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-950/40 text-slate-400 font-mono tracking-wider border-b border-slate-850 text-[10px] uppercase">
                <th className="py-3 px-6 font-bold">Severity/ID</th>
                <th className="py-3 px-6 font-bold">Title & Description</th>
                <th className="py-3 px-6 font-bold">Citizen contact</th>
                <th className="py-3 px-6 font-bold">Current Repair Phase</th>
                <th className="py-3 px-6 font-bold text-center">Open closer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850/60 font-medium">
              {issues.map((i) => (
                <tr key={i.id} className="hover:bg-slate-850/30 transition-colors">
                  <td className="py-4 px-6 space-y-1 font-mono text-[10px] whitespace-nowrap">
                    <span className={`block font-bold py-0.5 px-1.5 border w-fit rounded ${
                      i.severity === 'Critical' ? 'bg-red-500/10 border-red-500/20 text-red-400 animate-pulse' : (i.severity === 'High' ? 'bg-orange-500/10 border-orange-500/20 text-orange-400' : 'bg-slate-950 border-slate-850 text-slate-350')
                    }`}>{i.severity}</span>
                    <span className="block text-slate-500">ID: {i.id}</span>
                  </td>
                  <td className="py-4 px-6 max-w-sm truncate">
                    <span className="block font-bold text-slate-200 truncate">{i.title}</span>
                    <span className="block text-slate-500 text-[10px] truncate max-w-xs">{i.description}</span>
                  </td>
                  <td className="py-4 px-6 text-[11px] font-sans">
                    <span className="block font-semibold text-slate-300">{i.contactName}</span>
                    <span className="block text-slate-550 font-mono text-[9.5px]">{i.contactPhone}</span>
                  </td>
                  <td className="py-4 px-6 whitespace-nowrap">
                    <span className="bg-slate-950 p-1.5 px-2.5 rounded-lg border border-slate-850 font-mono font-bold text-[10px] text-emerald-400">{i.status}</span>
                  </td>
                  <td className="py-4 px-6 text-center whitespace-nowrap">
                    <button
                      onClick={() => onSelectIssue(i.id)}
                      className="p-1 px-2.5 rounded bg-slate-950 border border-slate-850 text-[10px] text-slate-400 hover:text-white hover:bg-slate-800 inline-flex items-center gap-1 font-semibold"
                    >
                      <Eye className="h-3.5 w-3.5" /> Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
