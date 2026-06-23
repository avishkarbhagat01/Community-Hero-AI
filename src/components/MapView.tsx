/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { MapPin, ZoomIn, ZoomOut, Eye, Info, ShieldAlert, CheckCircle2, Navigation, AlertTriangle } from 'lucide-react';
import { Issue, IssueSeverity } from '../types';

interface MapViewProps {
  issues: Issue[];
  onSelectIssue: (id: string) => void;
}

export default function MapView({ issues, onSelectIssue }: MapViewProps) {
  const [filterState, setFilterState] = React.useState<'All' | 'Open' | 'Resolved'>('All');
  const [selectedPin, setSelectedPin] = React.useState<Issue | null>(null);
  const [zoomLevel, setZoomLevel] = React.useState(1);

  // Filter issues based on stage selections
  const filteredIssues = React.useMemo(() => {
    return issues.filter(i => {
      if (filterState === 'Open') return i.status !== 'Resolved' && i.status !== 'Closed';
      if (filterState === 'Resolved') return i.status === 'Resolved' || i.status === 'Closed';
      return true;
    });
  }, [issues, filterState]);

  // Set default selected pin if none
  React.useEffect(() => {
    if (filteredIssues.length > 0 && !selectedPin) {
      setSelectedPin(filteredIssues[0]);
    }
  }, [filteredIssues, selectedPin]);

  // Map limits: assume Times square boundaries
  const mapCenterLat = 40.758896;
  const mapCenterLng = -73.985130;

  // Render a visual representation on vector space
  const getCoordinatesPct = (lat: number, lng: number) => {
    // scale coordinates nicely within 10% boundaries centered in the SVG container
    const deltaLat = lat - mapCenterLat;
    const deltaLng = lng - mapCenterLng;

    // Convert to percentage (50% is center)
    const x = 50 + deltaLng * 1200 * zoomLevel;
    const y = 50 - deltaLat * 1200 * zoomLevel;

    return {
      x: Math.max(10, Math.min(90, x)),
      y: Math.max(10, Math.min(90, y))
    };
  };

  const severityDotColors = {
    Low: '#3b82f6',
    Medium: '#eab308',
    High: '#f97316',
    Critical: '#ef4444'
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6 text-slate-800">
      
      {/* Title section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white border border-slate-205 p-5 rounded-2xl shadow-sm">
        <div>
          <h3 className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-blue-700 to-emerald-600 bg-clip-text text-transparent flex items-center gap-2">
            <Navigation className="h-5 w-5 text-blue-600" /> Interactive Civic Map View
          </h3>
          <p className="text-xs text-slate-500 mt-1">Geolocate municipal complaints. Click pins to review active safety comments and verify hazards.</p>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-1.5 self-start">
          <span className="text-[10px] font-mono text-slate-400 uppercase mr-1 font-bold">Filter Stages:</span>
          {['All', 'Open', 'Resolved'].map((mode: any) => (
            <button
              key={mode}
              onClick={() => setFilterState(mode)}
              className={`px-3 py-1 text-xs rounded-lg font-bold border transition-colors cursor-pointer ${
                filterState === mode
                  ? 'bg-blue-50 text-blue-700 border-blue-200 shadow-mini font-extrabold'
                  : 'bg-white text-slate-550 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Grid: Map left, inspection detail right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* MAP CANVAS PANEL */}
        <div className="lg:col-span-2 bg-white border border-slate-205 rounded-2xl p-4 flex flex-col justify-between shadow-sm min-h-[440px] relative overflow-hidden">
          
          {/* Zoom controls float */}
          <div className="absolute top-4 right-4 z-10 flex flex-col gap-1.5 bg-white/90 border border-slate-150 p-1.5 rounded-xl backdrop-blur shadow-sm">
            <button
              title="Zoom In Plan"
              onClick={() => setZoomLevel(prev => Math.min(2.5, prev + 0.25))}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-50 cursor-pointer"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              title="Zoom Out Plan"
              onClick={() => setZoomLevel(prev => Math.max(0.75, prev - 0.25))}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-50 cursor-pointer"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
          </div>

          <div className="relative w-full h-96 bg-slate-50 border border-slate-155 rounded-xl overflow-hidden shadow-inner flex items-center justify-center">
            
            {/* Styled street grid backings mock vector lines */}
            <svg className="absolute inset-0 w-full h-full opacity-15 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
              {/* grid lines */}
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#94a3b8" strokeWidth="1" />
              </pattern>
              <rect width="100%" height="100%" fill="url(#grid)" />
              {/* Diagonal main roads */}
              <line x1="0" y1="0" x2="100%" y2="100%" stroke="#e2e8f0" strokeWidth="6" />
              <line x1="10%" y1="90%" x2="90%" y2="10%" stroke="#e2e8f0" strokeWidth="6" />
              <circle cx="50%" cy="50%" r="80" fill="none" stroke="#e2e8f0" strokeWidth="4" />
            </svg>

            {/* Simulated River Section decorative */}
            <div className="absolute top-1/4 -left-1/4 w-1/3 h-1/2 bg-blue-100/30 rounded-full blur-2xl pointer-events-none rotate-45" />

            {/* Place active issue pin nodes */}
            {filteredIssues.map((issueItem) => {
              const coords = getCoordinatesPct(issueItem.latitude, issueItem.longitude);
              const isSelected = selectedPin?.id === issueItem.id;

              return (
                <button
                  key={issueItem.id}
                  id={`pin-${issueItem.id}`}
                  onClick={() => setSelectedPin(issueItem)}
                  style={{ left: `${coords.x}%`, top: `${coords.y}%` }}
                  className="absolute transform -translate-x-1/2 -translate-y-1/2 z-20 transition-all select-none focus:outline-none"
                >
                  <div className="relative group">
                    {/* Ripple halo for selected pin */}
                    {isSelected && (
                      <span className="absolute -inset-2.5 rounded-full animate-ping opacity-35" style={{ backgroundColor: severityDotColors[issueItem.severity] }} />
                    )}

                    {/* Hazard Pin Head */}
                    <div
                      className={`flex h-6 w-6 items-center justify-center rounded-full text-white font-mono font-bold text-[9px] cursor-pointer shadow-lg transition-transform hover:scale-125 hover:z-30 border ${
                        isSelected
                          ? 'scale-115 ring-2 ring-white z-20'
                          : 'opacity-85'
                      }`}
                      style={{
                        backgroundColor: severityDotColors[issueItem.severity],
                        borderColor: isSelected ? '#ffffff' : '#e2e8f0'
                      }}
                    >
                      {issueItem.category.charAt(0)}
                    </div>

                    {/* Simple Tooltip on hover */}
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-1.5 hidden group-hover:block z-45 bg-slate-900 border border-slate-950 text-[10px] p-2 rounded-lg shadow-md w-36 text-center text-white font-sans pointer-events-none">
                      <div className="font-bold truncate">{issueItem.title}</div>
                      <div className="text-[9px] font-mono mt-0.5 text-slate-305 truncate">{issueItem.location}</div>
                    </div>
                  </div>
                </button>
              );
            })}

            {/* Empty state alert if no pins loaded */}
            {filteredIssues.length === 0 && (
              <div className="z-10 text-center space-y-2 bg-white/90 p-4 border border-slate-205 rounded-xl max-w-xs leading-relaxed shadow-sm">
                <AlertTriangle className="h-7 w-7 text-amber-500 mx-auto animate-bounce" />
                <p className="text-xs font-extrabold text-slate-800">No complaints matching filter terms geocoded.</p>
                <p className="text-[10px] text-slate-500 font-medium">Submit a new ticket with custom coordinates to pin its position.</p>
              </div>
            )}
          </div>

          {/* Legand capsule keys */}
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-[10px] font-mono text-slate-500 uppercase pt-3 border-t border-slate-150 font-bold">
            <span className="text-slate-400 mr-1 font-bold">Severity Levels:</span>
            <div className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-red-550" />
              <span>Critical</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-orange-500" />
              <span>High</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-yellow-500" />
              <span>Medium</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-blue-500" />
              <span>Low</span>
            </div>
            <div className="ml-auto text-slate-400 font-mono text-[9px]">Zoom Scale: {zoomLevel.toFixed(1)}x</div>
          </div>

        </div>

        {/* PIN DETAILS SIDE PANEL */}
        <div className="bg-white border border-slate-205 rounded-2xl p-5 shadow-sm flex flex-col justify-between min-h-[440px]">
          {selectedPin ? (
            <div className="space-y-4 flex-1 h-full flex flex-col justify-between">
              
              <div className="space-y-3">
                <div className="flex justify-between items-start gap-2">
                  <span className="rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[9px] uppercase font-mono tracking-widest text-emerald-700 font-extrabold shadow-mini">
                    {selectedPin.category}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 font-bold">
                    {new Date(selectedPin.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <h4 className="font-sans font-extrabold text-sm text-slate-900 leading-normal">
                  {selectedPin.title}
                </h4>

                {/* mini photo thumbnail if has one */}
                {selectedPin.imageUrl && (
                  <div className="h-24 rounded-lg overflow-hidden border border-slate-150 shadow-mini">
                    <img src={selectedPin.imageUrl} alt="Thumbnail proof" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  </div>
                )}

                <p className="text-xs text-slate-600 leading-relaxed max-line-clamp-4">
                  {selectedPin.description}
                </p>

                <div className="text-xs bg-slate-50 p-3 text-slate-600 rounded-xl space-y-1 font-mono text-[10px] leading-tight border border-slate-150 shadow-mini font-bold">
                  <div className="flex items-center gap-1">
                    <span className="text-slate-400 uppercase">Location:</span>
                    <span className="text-slate-800 font-extrabold truncate max-w-[180px]">{selectedPin.location}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-slate-400 uppercase">Severity:</span>
                    <span className="text-amber-700 font-extrabold">{selectedPin.severity}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-slate-400 uppercase">D-Score:</span>
                    <span className="text-emerald-700 font-extrabold">{selectedPin.aiAnalysis?.priorityScore || 50}% Priority</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-150 space-y-2.5">
                <div className="flex justify-between items-center text-xs font-mono text-slate-500 font-bold">
                  <span>Supports: {selectedPin.upvotes}</span>
                  <span>Verifies: {selectedPin.verifications}</span>
                </div>
                <button
                  id="map-btn-inspect"
                  onClick={() => onSelectIssue(selectedPin.id)}
                  className="w-full py-2.5 rounded-xl font-bold bg-gradient-to-r from-blue-600 to-emerald-600 text-white hover:brightness-110 active:scale-95 transition-all text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Eye className="h-4 w-4" /> Inspect Hazard Report
                </button>
              </div>

            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center text-slate-400 h-full py-24 font-bold">
              <Info className="h-8 w-8 text-slate-300 mb-3 animate-pulse" />
              <p className="text-xs font-extrabold text-slate-705">Select a map pin to inspect.</p>
              <p className="text-[10px] text-slate-500 mt-1 max-w-[180px] leading-relaxed">Active complaints list position markers on street vector grids above.</p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
