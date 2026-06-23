/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Shield, Award, Menu, X, User, LogOut, RefreshCw, Layers } from 'lucide-react';
import { User as UserType, UserRole } from '../types';

interface HeaderProps {
  currentUser: UserType | null;
  onLogout: () => void;
  onSwitchUser: (role: UserRole) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Header({
  currentUser,
  onLogout,
  onSwitchUser,
  activeTab,
  setActiveTab
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const tabs = currentUser
    ? [
        { id: 'dashboard', label: 'Dashboard' },
        { id: 'report', label: 'Report Issue' },
        { id: 'issues', label: 'Registry' },
        { id: 'map', label: 'Civic Map' },
        { id: 'leaderboard', label: 'Leaderboard' },
        { id: 'profile', label: 'My Profile' },
        ...(currentUser.role === 'Administrator' || currentUser.role === 'Moderator'
          ? [{ id: 'admin', label: currentUser.role === 'Administrator' ? 'Admin Panel' : 'Moderator Workspace' }]
          : [])
      ]
    : [];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/95 text-slate-800 backdrop-blur-md shadow-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('landing')}>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-emerald-500 p-0.5 shadow-sm">
            <div className="flex h-full w-full items-center justify-center rounded-[7px] bg-white font-sans font-black text-blue-600 text-sm">
              CH
            </div>
          </div>
          <div>
            <span className="font-sans text-lg font-bold tracking-tight bg-gradient-to-r from-blue-700 to-emerald-600 bg-clip-text text-transparent">
              Community Hero
            </span>
            <div className="hidden sm:block text-[9px] font-mono tracking-widest text-slate-400 font-bold uppercase">
              Hyperlocal Safety AI
            </div>
          </div>
        </div>

        {/* Desktop Navigation */}
        {currentUser && (
          <nav className="hidden md:flex items-center gap-1">
            {tabs.map(tab => (
              <button
                key={tab.id}
                id={`nav-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-blue-50 text-blue-600 font-bold border border-blue-100/50'
                    : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        )}

        {/* User Stats & Persona Controls */}
        <div className="hidden md:flex items-center gap-4">
          {currentUser ? (
            <>
              {/* Gamification Points Capsule */}
              <div className="flex items-center gap-1.5 rounded-full bg-slate-50 border border-slate-200 px-3 py-1 text-xs">
                <Award className="h-4 w-4 text-emerald-600 animate-pulse" />
                <span className="font-mono font-bold text-slate-800">{currentUser.points}</span>
                <span className="text-slate-500">Pts</span>
              </div>

              {/* Instant Hackathon Role Swapper */}
              <div className="flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-lg border border-slate-200">
                <Layers className="h-3 w-3 text-blue-600" />
                <span className="text-[10px] font-mono text-slate-500 mr-1 uppercase">Switch Role:</span>
                <select
                  id="role-swapper"
                  value={currentUser.role}
                  onChange={(e) => onSwitchUser(e.target.value as UserRole)}
                  className="bg-white border-none text-xs text-blue-600 font-semibold focus:ring-1 focus:ring-blue-500 rounded p-0.5 cursor-pointer outline-none"
                >
                  <option value="Citizen">Citizen</option>
                  <option value="Moderator">Moderator</option>
                  <option value="Administrator">Administrator</option>
                </select>
              </div>

              {/* Profile Greeting */}
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 border border-blue-200 font-sans text-xs font-bold text-blue-700">
                  {currentUser.fullName.charAt(0)}
                </div>
                <div className="text-left">
                  <div className="text-xs font-bold leading-none text-slate-800">{currentUser.fullName.split(' ')[0]}</div>
                  <div className="text-[10px] text-slate-400 font-mono italic mt-0.5">{currentUser.role}</div>
                </div>
              </div>

              {/* Logout Button */}
              <button
                id="btn-logout"
                title="Log Out Session"
                onClick={onLogout}
                className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <div className="flex gap-2">
              <button
                id="btn-nav-login"
                onClick={() => setActiveTab('login')}
                className="text-sm font-medium text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition-all"
              >
                Log In
              </button>
              <button
                id="btn-nav-signup"
                onClick={() => setActiveTab('signup')}
                className="text-sm font-bold text-white px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 active:scale-95 transition-all shadow-sm shadow-blue-100"
              >
                Join Hero Network
              </button>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="flex md:hidden items-center gap-2">
          {currentUser && (
            <div className="flex items-center gap-1 rounded-full bg-slate-50 border border-slate-200 px-2 py-0.5 text-xs">
              <Award className="h-3 w-3 text-emerald-600" />
              <span className="font-mono font-bold text-slate-800 text-xs">{currentUser.points}</span>
            </div>
          )}
          <button
            id="mobile-menu-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-lg p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-50"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 py-3 space-y-3 shadow-md">
          {currentUser ? (
            <>
              {/* Mobile Role Swapper */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-xs text-slate-400 font-mono">PERSONA / ROLE:</span>
                <select
                  id="mobile-role-swapper"
                  value={currentUser.role}
                  onChange={(e) => {
                    onSwitchUser(e.target.value as UserRole);
                    setMobileMenuOpen(false);
                  }}
                  className="bg-slate-50 border-none text-xs text-blue-600 font-bold focus:ring-1 focus:ring-blue-500 rounded"
                >
                  <option value="Citizen">Citizen</option>
                  <option value="Moderator">Moderator</option>
                  <option value="Administrator">Administrator</option>
                </select>
              </div>

              {/* Mobile Menu Links */}
              <div className="flex flex-col gap-1.5 pt-1">
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium ${
                      activeTab === tab.id
                        ? 'bg-blue-50 text-blue-600 border-l-2 border-blue-600 font-semibold'
                        : 'text-slate-600 hover:text-blue-600 hover:bg-slate-50'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="border-t border-slate-100 pt-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-100 text-blue-700 text-xs font-bold">
                    {currentUser.fullName.charAt(0)}
                  </div>
                  <span className="text-xs font-semibold text-slate-700">{currentUser.fullName}</span>
                </div>
                <button
                  onClick={() => {
                    onLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-1.5 text-xs text-red-600 hover:text-red-500"
                >
                  <LogOut className="h-3.5 w-3.5" /> Log Out
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col gap-2 pt-2">
              <button
                onClick={() => {
                  setActiveTab('login');
                  setMobileMenuOpen(false);
                }}
                className="w-full text-center text-sm font-medium text-slate-600 py-2 rounded-lg border border-slate-200 bg-slate-50"
              >
                Log In
              </button>
              <button
                onClick={() => {
                  setActiveTab('signup');
                  setMobileMenuOpen(false);
                }}
                className="w-full text-center text-sm font-bold text-white py-2 rounded-lg bg-blue-600"
              >
                Join Hero Network
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
