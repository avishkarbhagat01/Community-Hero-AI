/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Search, SlidersHorizontal, MapPin, Eye, ThumbsUp, Calendar, AlertTriangle, ShieldCheck } from 'lucide-react';
import { Issue, IssueSeverity, IssueStatus } from '../types';

interface IssueRegistryProps {
  issues: Issue[];
  onSelectIssue: (id: string) => void;
  onReportNewIssue: () => void;
}

export default function IssueRegistry({
  issues,
  onSelectIssue,
  onReportNewIssue
}: IssueRegistryProps) {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedCategory, setSelectedCategory] = React.useState('All');
  const [selectedSeverity, setSelectedSeverity] = React.useState('All');
  const [selectedStatus, setSelectedStatus] = React.useState('All');

  // Filter issues based on criteria
  const filteredIssues = React.useMemo(() => {
    return issues.filter(i => {
      const matchSearch = i.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        i.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        i.location.toLowerCase().includes(searchQuery.toLowerCase());

      const matchCategory = selectedCategory === 'All' || i.category === selectedCategory;
      const matchSeverity = selectedSeverity === 'All' || i.severity === selectedSeverity;
      const matchStatus = selectedStatus === 'All' || i.status === selectedStatus;

      return matchSearch && matchCategory && matchSeverity && matchStatus;
    });
  }, [issues, searchQuery, selectedCategory, selectedSeverity, selectedStatus]);

  const categoryOptions = ['All', 'Roads', 'Electrical', 'Sanitation', 'Water', 'Drainage', 'Other'];
  const severityOptions = ['All', 'Low', 'Medium', 'High', 'Critical'];
  const statusOptions = ['All', 'Reported', 'Under Review', 'Assigned', 'In Progress', 'Resolved', 'Closed'];

  const categoryLabels: { [key: string]: string } = {
    Roads: 'Roads & Potholes',
    Electrical: 'Electrical Networks',
    Sanitation: 'Sanitation & Dumping',
    Water: 'Water Leakages',
    Drainage: 'Drainage & Cleansing',
    Other: 'General Repair'
  };

  const severityColors = {
    Low: 'bg-blue-50 border-blue-200 text-blue-600',
    Medium: 'bg-amber-50 border-amber-200 text-amber-700',
    High: 'bg-orange-50 border-orange-200 text-orange-700',
    Critical: 'bg-red-50 border-red-200 text-red-700 animate-pulse font-bold'
  };

  const statusColors = {
    'Reported': 'bg-slate-100 text-slate-600 border-slate-200',
    'Under Review': 'bg-blue-50 text-blue-700 border-blue-200',
    'Assigned': 'bg-indigo-50 text-indigo-700 border-indigo-200',
    'In Progress': 'bg-amber-50 text-amber-700 border-amber-200',
    'Resolved': 'bg-emerald-50 text-emerald-700 border-emerald-250',
    'Closed': 'bg-slate-100 text-slate-500 border-slate-200'
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6 text-slate-800">
      
      {/* Top Banner section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white border border-slate-200 p-5 rounded-2xl shadow-sm">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight bg-gradient-to-r from-blue-700 to-emerald-600 bg-clip-text text-transparent">
            Active Hazard Registries
          </h2>
          <p className="text-slate-500 text-xs mt-1">Audit public complaints lodged by town residents. Upvote or Physically Verify problems to expedite resolve dispatch.</p>
        </div>
        <button
          id="btn-registry-report"
          onClick={onReportNewIssue}
          className="rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2.5 text-white font-bold text-xs shadow-sm self-start sm:self-center cursor-pointer transition-colors"
        >
          + File New Complaint
        </button>
      </div>

      {/* Advanced Filter Layout blocks */}
      <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-4 shadow-sm">
        
        {/* Search Input and Slider details indicator */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
              <Search className="h-4.5 w-4.5" />
            </span>
            <input
              id="registry-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search reports by description, category, street name ID..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex bg-slate-50 px-3 py-2.5 rounded-xl border border-slate-200 items-center gap-1.5 text-xs text-slate-600 font-mono font-bold">
            <SlidersHorizontal className="h-4 w-4 text-slate-500" /> Filters Active
          </div>
        </div>

        {/* Dropdowns selections for Categories, Severity, Status */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          
          {/* Category Dropdown */}
          <div>
            <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1 font-bold">Issue Category</label>
            <select
              id="select-category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 px-3 text-xs font-bold text-slate-700 focus:border-blue-500 focus:bg-white focus:outline-none cursor-pointer"
            >
              {categoryOptions.map(cat => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : (categoryLabels[cat] || cat)}
                </option>
              ))}
            </select>
          </div>

          {/* Severity Dropdown */}
          <div>
            <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1 font-bold">Threat Severity</label>
            <select
              id="select-severity"
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 px-3 text-xs font-bold text-slate-700 focus:border-blue-500 focus:bg-white focus:outline-none cursor-pointer"
            >
              {severityOptions.map(sev => (
                <option key={sev} value={sev}>
                  {sev === 'All' ? 'All Severities' : `${sev} Priority`}
                </option>
              ))}
            </select>
          </div>

          {/* Status Dropdown */}
          <div>
            <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-1 font-bold">Repair Stage Phase</label>
            <select
              id="select-status"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 px-3 text-xs font-bold text-slate-700 focus:border-blue-500 focus:bg-white focus:outline-none cursor-pointer"
            >
              {statusOptions.map(sta => (
                <option key={sta} value={sta}>
                  {sta === 'All' ? 'All Stages' : sta}
                </option>
              ))}
            </select>
          </div>

        </div>

      </div>

      {/* Grid listing card outcomes */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {filteredIssues.map((issueItem) => {
          return (
            <div
              key={issueItem.id}
              className="rounded-2xl border border-slate-200 bg-white hover:border-slate-300 p-5 flex flex-col justify-between shadow-sm transition-all hover:scale-[1.01] hover:shadow-md overflow-hidden"
            >
              <div className="space-y-3">
                {/* Visual Header */}
                <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                  <span className="rounded bg-slate-50 border border-slate-200 px-2.5 py-0.5 font-mono font-bold tracking-widest text-slate-500 uppercase text-[9px]">
                    {issueItem.category}
                  </span>
                  
                  <span className={`rounded-xl px-2 py-0.5 border text-[9px] font-bold uppercase tracking-wide leading-none ${statusColors[issueItem.status]}`}>
                    {issueItem.status}
                  </span>
                </div>

                {/* Cover Proof photo if exists */}
                {issueItem.imageUrl ? (
                  <div className="h-40 rounded-xl overflow-hidden border border-slate-100 bg-slate-50">
                    <img src={issueItem.imageUrl} alt={issueItem.title} className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="h-24 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 flex flex-col items-center justify-center text-slate-400 text-xs italic">
                    <span>No photo proof attached</span>
                  </div>
                )}

                {/* Titles */}
                <div className="space-y-1">
                  <h4 className="font-sans font-extrabold text-sm text-slate-800 leading-snug line-clamp-1">
                    {issueItem.title}
                  </h4>
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                    <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="truncate max-w-[220px] font-medium">{issueItem.location}</span>
                  </div>
                </div>

                {/* Subtitle descripts */}
                <p className="text-xs text-slate-600 line-clamp-3 leading-normal font-sans">
                  {issueItem.description}
                </p>

                {/* Priorities metrics footer */}
                <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-[9px] text-slate-500">
                  <span className={`font-bold px-1.5 py-0.5 border rounded ${severityColors[issueItem.severity]}`}>
                    {issueItem.severity}
                  </span>
                  {issueItem.aiAnalysis && (
                    <span className="h-4.5 bg-emerald-50 border border-emerald-150 text-emerald-700 font-bold rounded flex items-center px-1.5">
                      {issueItem.aiAnalysis.priorityScore}% PRIORITY
                    </span>
                  )}
                </div>
              </div>

              {/* Action and upvote statistics card foot */}
              <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3 text-xs text-slate-500 font-semibold font-mono">
                  <span className="flex items-center gap-1">
                    <ThumbsUp className="h-3.5 w-3.5 text-blue-500" /> {issueItem.upvotes}
                  </span>
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" /> {issueItem.verifications}
                  </span>
                </div>

                <button
                  id={`btn-select-issue-${issueItem.id}`}
                  onClick={() => onSelectIssue(issueItem.id)}
                  className="rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 px-3 py-1.5 text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors shadow-sm"
                >
                  <Eye className="h-3.5 w-3.5" /> Close-up
                </button>
              </div>
            </div>
          );
        })}

        {/* Empty State visual logs if no issues loaded */}
        {filteredIssues.length === 0 && (
          <div className="col-span-1 md:col-span-2 lg:col-span-3 text-center border border-dashed border-slate-200 rounded-2xl py-24 bg-white shadow-sm">
            <AlertTriangle className="h-10 w-10 text-amber-500 mx-auto mb-3" />
            <p className="text-sm font-bold text-slate-700">No active complaints found matching criteria.</p>
            <p className="text-xs text-slate-400 mt-1.5 max-w-xs mx-auto leading-normal">
              Clear search queries or file a new city danger ticket to initiate municipal dispatches.
            </p>
          </div>
        )}

      </div>

    </div>
  );
}
