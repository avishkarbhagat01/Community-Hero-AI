/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import Header from './components/Header';
import LandingPage from './components/LandingPage';
import AuthPage from './components/AuthPage';
import DashboardView from './components/DashboardView';
import ReportIssueView from './components/ReportIssueView';
import IssueDetailsView from './components/IssueDetailsView';
import MapView from './components/MapView';
import LeaderboardView from './components/LeaderboardView';
import ProfileView from './components/ProfileView';
import AdminPanel from './components/AdminPanel';
import IssueRegistry from './components/IssueRegistry';
import { User, Issue, DashboardStats } from './types';

export default function App() {
  // Navigation tabs state
  const [activeTab, setActiveTab] = React.useState<string>('landing');
  const [selectedIssueId, setSelectedIssueId] = React.useState<string | null>(null);

  // Authenticated user state
  const [currentUser, setCurrentUser] = React.useState<User | null>(null);

  // General Issues logs list state
  const [issues, setIssues] = React.useState<Issue[]>([]);
  const [loadingIssues, setLoadingIssues] = React.useState(true);

  // Fetch all issues on startup
  const fetchAllIssues = React.useCallback(async () => {
    try {
      const res = await fetch('/api/issues');
      if (res.ok) {
        const data = await res.json();
        setIssues(data);
      }
    } catch (err) {
      console.error('Failed to load active issues databases from backend node:', err);
    } finally {
      setLoadingIssues(false);
    }
  }, []);

  React.useEffect(() => {
    fetchAllIssues();
  }, [fetchAllIssues]);

  // Sync logged in session state on start
  React.useEffect(() => {
    const cachedUser = localStorage.getItem('sentry_citizen_user');
    if (cachedUser) {
      try {
        setCurrentUser(JSON.parse(cachedUser));
      } catch (err) {
        localStorage.removeItem('sentry_citizen_user');
      }
    }
  }, []);

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('sentry_citizen_user', JSON.stringify(user));
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('sentry_citizen_user');
    setActiveTab('landing');
  };

  // Swapping roles from Header dynamically to facilitate developer tests!
  const handleRoleSwap = (newRole: 'Citizen' | 'Moderator' | 'Administrator') => {
    if (!currentUser) {
      // Create a transient mock user to allow instant testing
      const transientUser: User = {
        id: 'transient_tester',
        email: `tester-${newRole.toLowerCase()}@city.org`,
        fullName: `${newRole} Hero`,
        role: newRole,
        points: 450,
        badges: [
          { id: 'b_test_1', name: 'Duty Officer', description: 'Assigned dynamic audience privileges.', earnedAt: new Date().toISOString(), icon: 'Shield' }
        ],
        reportsCount: issues.filter(i => i.reportedBy.userId === 'transient_tester').length
      };
      setCurrentUser(transientUser);
      localStorage.setItem('sentry_citizen_user', JSON.stringify(transientUser));
    } else {
      const updatedUser = { ...currentUser, role: newRole };
      setCurrentUser(updatedUser);
      localStorage.setItem('sentry_citizen_user', JSON.stringify(updatedUser));
    }
  };

  // Calculate high-level Dashboard Stats
  const dashboardStats = React.useMemo<DashboardStats>(() => {
    const total = issues.length;
    const active = issues.filter(i => i.status !== 'Resolved' && i.status !== 'Closed').length;
    const resolved = issues.filter(i => i.status === 'Resolved' || i.status === 'Closed').length;
    
    // Simulate active community counters
    return {
      totalReports: total + 124, // add historical baseline
      activeIssues: active + 12,
      resolvedIssues: resolved + 112,
      communityMembers: 48
    };
  }, [issues]);

  const onUpdateIssueRecord = (updated: Issue) => {
    setIssues(prev => prev.map(i => i.id === updated.id ? updated : i));
  };

  const handleNewIssueSuccess = (newIssue: Issue) => {
    setIssues(prev => [newIssue, ...prev]);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between selection:bg-blue-600 selection:text-white text-slate-900">
      
      {/* Dynamic Header navbar */}
      <Header
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setSelectedIssueId(null);
        }}
        currentUser={currentUser}
        onLogout={handleLogout}
        onSwitchUser={handleRoleSwap}
      />

      {/* Main Page Swapper viewports */}
      <main className="flex-1 pb-16">
        
        {/* Landing Viewport */}
        {activeTab === 'landing' && (
          <LandingPage
            onGetStarted={() => {
              if (currentUser) {
                setActiveTab('dashboard');
              } else {
                setActiveTab('login');
              }
            }}
            onExploreReports={() => setActiveTab('issues')}
            stats={dashboardStats}
          />
        )}

        {/* Auth Viewport */}
        {(activeTab === 'login' || activeTab === 'signup') && (
          <AuthPage
            initialMode={activeTab === 'signup' ? 'signup' : 'login'}
            onAuthSuccess={handleLoginSuccess}
            setActiveTab={setActiveTab}
          />
        )}

        {/* Dashboard Viewport */}
        {activeTab === 'dashboard' && (
          <DashboardView
            issues={issues}
            stats={dashboardStats}
            onExploreIssues={() => setActiveTab('issues')}
            onReportNewIssue={() => setActiveTab('report')}
          />
        )}

        {/* Submit Report Viewport */}
        {activeTab === 'report' && (
          <ReportIssueView
            currentUser={currentUser}
            onSuccess={handleNewIssueSuccess}
            setActiveTab={setActiveTab}
            setSelectedIssueId={setSelectedIssueId}
          />
        )}

        {/* Explorer Registry Viewport */}
        {activeTab === 'issues' && !selectedIssueId && (
          <IssueRegistry
            issues={issues}
            onSelectIssue={(id) => setSelectedIssueId(id)}
            onReportNewIssue={() => setActiveTab('report')}
          />
        )}

        {/* Detailed Issue Page Viewport */}
        {selectedIssueId && (
          <IssueDetailsView
            issueId={selectedIssueId}
            currentUser={currentUser}
            onBack={() => {
              setSelectedIssueId(null);
              // if we came from profile, keep us on profile
              if (activeTab !== 'issues' && activeTab !== 'dashboard') {
                // keep current tab active
              } else {
                setActiveTab('issues');
              }
            }}
            onUpdateIssue={onUpdateIssueRecord}
          />
        )}

        {/* Geolocation Map Viewport */}
        {activeTab === 'map' && (
          <MapView
            issues={issues}
            onSelectIssue={(id) => {
              setSelectedIssueId(id);
              setActiveTab('issues'); // open selector details
            }}
          />
        )}

        {/* Gamified Leaderboards Viewport */}
        {activeTab === 'leaderboard' && (
          <LeaderboardView
            currentUser={currentUser}
            onExploreActive={() => setActiveTab('issues')}
          />
        )}

        {/* User Milestones & Closet Viewport */}
        {activeTab === 'profile' && (
          <ProfileView
            currentUser={currentUser}
            issues={issues}
            onSelectIssue={(id) => {
              setSelectedIssueId(id);
              // keep activeTab as profile, details knows how to handle back
            }}
            setActiveTab={setActiveTab}
          />
        )}

        {/* Moderation Panel Viewport */}
        {activeTab === 'admin' && (
          <AdminPanel
            currentUser={currentUser}
            issues={issues}
            onSelectIssue={(id) => {
              setSelectedIssueId(id);
              // detail backing allows inspection details
            }}
            onRefreshIssues={fetchAllIssues}
          />
        )}

      </main>

      {/* Bottom Status Bar Footer */}
      <footer className="px-6 py-4 bg-white border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-2">
        <div className="flex gap-4 items-center">
          <span>&copy; 2026 Community Hero AI</span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
            14 Active Moderators Online
          </span>
        </div>
        <div className="flex gap-4 uppercase font-bold tracking-widest text-[10px]">
          <span className="text-blue-600 cursor-pointer hover:underline">Help Center</span>
          <span className="hover:text-blue-600 cursor-pointer">Terms</span>
          <span className="hover:text-blue-600 cursor-pointer">Transparency Report</span>
        </div>
      </footer>

    </div>
  );
}
