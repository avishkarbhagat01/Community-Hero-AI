/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'Citizen' | 'Moderator' | 'Administrator';

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  earnedAt: string;
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  points: number;
  badges: Badge[];
  reportsCount: number;
}

export type IssueSeverity = 'Low' | 'Medium' | 'High' | 'Critical';

export type IssueStatus =
  | 'Reported'
  | 'Under Review'
  | 'Assigned'
  | 'In Progress'
  | 'Resolved'
  | 'Closed';

export interface AIAnalysis {
  category: string;
  detectedProblem: string;
  severity: IssueSeverity;
  description: string;
  title: string;
  recommendation: string;
  department: string;
  impactScore: number;  // 1-100
  urgencyScore: number; // 1-100
  priorityScore: number; // calculated overall out of 100
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  text: string;
  createdAt: string;
}

export interface HistoryEntry {
  status: IssueStatus;
  timestamp: string;
  note: string;
  updatedBy: string;
}

export interface Issue {
  id: string;
  title: string;
  description: string;
  category: string;
  severity: IssueSeverity;
  status: IssueStatus;
  location: string;
  latitude: number;
  longitude: number;
  imageUrl: string | null;
  createdAt: string;
  contactName: string;
  contactPhone: string;
  upvotes: number;
  upvotedBy: string[]; // userIds
  verifications: number;
  verifiedBy: string[]; // userIds who verified it
  comments: Comment[];
  aiAnalysis: AIAnalysis | null;
  history: HistoryEntry[];
  reportedBy: {
    userId: string;
    userName: string;
  };
}

export interface DashboardStats {
  totalReports: number;
  activeIssues: number;
  resolvedIssues: number;
  communityMembers: number;
}

export interface CategoryData {
  name: string;
  value: number;
  color: string;
}

export interface TrendData {
  month: string;
  reported: number;
  resolved: number;
}

export interface DepartmentPerformance {
  department: string;
  resolved: number;
  avgDays: number;
}

export interface Hotspot {
  location: string;
  latitude: number;
  longitude: number;
  issueCount: number;
  severity: IssueSeverity;
}

export interface PredictiveInsight {
  hotspots: Hotspot[];
  trendingCategory: string;
  alertMessage: string;
  aiParagraph: string;
}
