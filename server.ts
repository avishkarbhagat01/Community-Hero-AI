/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;
const DATABASE_FILE = path.join(process.cwd(), 'data-store.json');

// Ensure body parser is large enough to handle inline base64 images
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Initialize Gemini Client safely
let aiClient: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  try {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    console.log('Gemini AI Client initialized successfully with API key.');
  } catch (err) {
    console.error('Failed to initialize Gemini AI Client:', err);
  }
} else {
  console.log('No GEMINI_API_KEY environment variable found. Defaulting to Smart Offline sandbox mode.');
}

// Global Cache for Predictive Insights
let cachedInsights = {
  alertMessage: 'Infrastructure warning active for central sector.',
  aiParagraph: 'Retrieving latest public reports to compile structural trend indices. Citizen verification activities are highly recommended in Sector 2 and near park lanes.',
  hasGenData: false
};

/**
 * Enterprise-grade resilience wrapper for Gemini API requests.
 * Retries up to 3 times (4 total attempts) with exponential backoff:
 * - Retry 1: wait 2 seconds
 * - Retry 2: wait 4 seconds
 * - Retry 3: wait 8 seconds
 */
async function callGeminiWithRetry<T>(fn: () => Promise<T>): Promise<T> {
  const delays = [2000, 4000, 8000];
  let lastError: any = null;

  for (let i = 0; i <= delays.length; i++) {
    try {
      return await fn();
    } catch (err: any) {
      lastError = err;
      const status = err?.status || err?.statusCode || (err?.message && err.message.includes('503') ? 503 : null);
      console.warn(`[Internal Warning] Gemini API attempt ${i + 1} failed (Status: ${status || 'unknown'}).`);
      
      if (i < delays.length) {
        const delay = delays[i];
        console.log(`[Internal Retry] Waiting ${delay / 1000} seconds before retry ${i + 1}...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  // Log error internally without exposing technical stack trace to users.
  console.error('[Internal Error] Gemini API completely failed after 3 retries.', lastError?.message || lastError);
  throw new Error('AI services are temporarily busy. Please try again in a few moments.');
}

// Data Store Definitions
interface StoreData {
  users: any[];
  issues: any[];
}

// Initial Database Seeding
const DEFAULT_STORE: StoreData = {
  users: [
    {
      id: 'usr-admin',
      email: 'admin@communityhero.gov',
      fullName: 'Chief Inspector Alex Mercer',
      password: 'admin', // Simple passwords for civic hackathon
      role: 'Administrator',
      points: 1250,
      reportsCount: 15,
      badges: [
        { id: 'b1', name: 'Founding Hero', description: 'Joined during the beta phase', icon: 'Shield', earnedAt: '2026-01-10T12:00:00Z' },
        { id: 'b2', name: 'Super Auditor', description: 'Approved/edited over 10 critical civic hazards', icon: 'CheckCheck', earnedAt: '2026-03-14T10:00:00Z' }
      ]
    },
    {
      id: 'usr-mod',
      email: 'mod@communityhero.gov',
      fullName: 'Sarah Jenkins',
      password: 'mod',
      role: 'Moderator',
      points: 740,
      reportsCount: 8,
      badges: [
        { id: 'b1', name: 'Founding Hero', description: 'Joined during the beta phase', icon: 'Shield', earnedAt: '2026-02-15T15:30:00Z' },
        { id: 'b3', name: 'Peacekeeper', description: 'Merged or resolved 5 duplicate civic reports', icon: 'Merge', earnedAt: '2026-04-02T11:20:00Z' }
      ]
    },
    {
      id: 'usr-citizen1',
      email: 'citizen@communityhero.org',
      fullName: 'David K. Kowalski',
      password: 'citizen',
      role: 'Citizen',
      points: 380,
      reportsCount: 4,
      badges: [
        { id: 'b4', name: 'First Responder', description: 'Reported your first community issue', icon: 'AlertCircle', earnedAt: '2026-05-01T09:12:00Z' },
        { id: 'b5', name: 'Community Guardian', description: 'Earned 3 upvotes from neighbors', icon: 'ThumbsUp', earnedAt: '2026-05-20T14:45:00Z' }
      ]
    }
  ],
  issues: [
    {
      id: 'iss-1',
      title: 'Dangerously Exposed Electrical Cables at Central Park Entrance',
      description: 'The underground electrical vault door was kicked thin and remains completely wide open, exposing high voltage metal components right beside the gravel path where toddlers enter the children pool. Water collects inside with the current rain.',
      category: 'Electrical',
      severity: 'Critical',
      status: 'Reported',
      location: 'Pedestrian Crossing 3, Central Park East Gate',
      latitude: 40.785091,
      longitude: -73.968285,
      imageUrl: 'https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?w=800&auto=format&fit=crop&q=60', // Placeholder
      createdAt: '2026-06-21T08:30:00-07:00',
      contactName: 'David K. Kowalski',
      contactPhone: '555-0199',
      upvotes: 42,
      upvotedBy: ['usr-mod', 'usr-admin'],
      verifications: 15,
      verifiedBy: ['usr-mod'],
      comments: [
        {
          id: 'c-1',
          userId: 'usr-mod',
          userName: 'Sarah Jenkins',
          userRole: 'Moderator',
          text: 'Verified this, I physically blocked it with some construction cones temporarily. This requires an immediate rush dispatch!',
          createdAt: '2026-06-21T10:15:00-07:00'
        }
      ],
      aiAnalysis: {
        category: 'Electrical',
        detectedProblem: 'Exposed Electrical Vault Cables',
        severity: 'Critical',
        title: 'Dangerously Exposed Electrical Cables at Central Park Entrance',
        description: 'Exposed wiring poses extreme hazards. Water pooling amplifies threat of lethal grounding.',
        recommendation: 'De-energize circuit immediately, fence off area and replace metal box hatch with lockable safety door.',
        department: 'Electrical Department',
        impactScore: 92,
        urgencyScore: 98,
        priorityScore: 95
      },
      history: [
        { status: 'Reported', timestamp: '2026-06-21T08:30:00-07:00', note: 'Issue initially filed by resident.', updatedBy: 'David K. Kowalski' }
      ],
      reportedBy: { userId: 'usr-citizen1', userName: 'David K. Kowalski' }
    },
    {
      id: 'iss-2',
      title: 'Severe 8-inch deep roadway crater on Broadway Street',
      description: 'An enormous pothole has ruptured across the lane closest to the light crossing on Broadway. Multiple sedans have popped tires this evening and cars are forced to swerve abruptly into the fast transit lane to pass around it.',
      category: 'Roads',
      severity: 'High',
      status: 'In Progress',
      location: 'Intersection of Broadway & 42nd St',
      latitude: 40.758896,
      longitude: -73.985130,
      imageUrl: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=800&auto=format&fit=crop&q=60',
      createdAt: '2026-06-19T14:20:00-07:00',
      contactName: 'Sarah Jenkins',
      contactPhone: '555-0188',
      upvotes: 28,
      upvotedBy: ['usr-citizen1'],
      verifications: 8,
      verifiedBy: ['usr-citizen1'],
      comments: [
        {
          id: 'c-2',
          userId: 'usr-admin',
          userName: 'Alex Mercer',
          userRole: 'Administrator',
          text: 'Dispatched the Road Maintenance Crew to fill this overnight with cold mix concrete.',
          createdAt: '2026-06-20T09:00:00-07:00'
        }
      ],
      aiAnalysis: {
        category: 'Roads',
        detectedProblem: 'Severe Asphalt Pothole',
        severity: 'High',
        title: 'Severe 8-inch deep roadway crater on Broadway Street',
        description: 'Large pothole in high-traffic lane creating major automobile collision risks and structural vehicle alignments.',
        recommendation: 'Perform temporary asphalt cold patch, later mill 10 sq ft area for long-term hot mastic seal.',
        department: 'Road Department',
        impactScore: 85,
        urgencyScore: 80,
        priorityScore: 83
      },
      history: [
        { status: 'Reported', timestamp: '2026-06-19T14:20:00-07:00', note: 'Reported by Sarah Jenkins.', updatedBy: 'Sarah Jenkins' },
        { status: 'Under Review', timestamp: '2026-06-19T16:00:00-07:00', note: 'AI classified and marked severity HIGH.', updatedBy: 'System' },
        { status: 'Assigned', timestamp: '2026-06-20T08:15:00-07:00', note: 'Assigned to Sector 2 Road Repair Squad.', updatedBy: 'Alex Mercer' },
        { status: 'In Progress', timestamp: '2026-06-20T09:00:00-07:00', note: 'Cold asphalt patch initiated.', updatedBy: 'Alex Mercer' }
      ],
      reportedBy: { userId: 'usr-mod', userName: 'Sarah Jenkins' }
    },
    {
      id: 'iss-3',
      title: 'Illegal Hazardous Chemical Dump in Alley',
      description: 'Three large green toxic drums with leaking black residue have been rolled behind the Sector 4 Commercial Shopping strip. Fumes are incredibly pungent.',
      category: 'Sanitation',
      severity: 'Critical',
      status: 'Assigned',
      location: 'Alley behind Sector 4 Plaza, near Commercial Rail',
      latitude: 40.762391,
      longitude: -73.974051,
      imageUrl: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?w=800&auto=format&fit=crop&q=60',
      createdAt: '2026-06-20T17:45:00-07:00',
      contactName: 'Resident Association',
      contactPhone: '555-0144',
      upvotes: 19,
      upvotedBy: ['usr-admin', 'usr-citizen1'],
      verifications: 4,
      verifiedBy: [],
      comments: [],
      aiAnalysis: {
        category: 'Sanitation',
        detectedProblem: 'Illegal Toxic Drum Dumping',
        severity: 'Critical',
        title: 'Illegal Hazardous Chemical Dump in Alley',
        description: 'Corroding barrel chemicals leaking. Strong inhalation safety issues.',
        recommendation: 'Mobilize HAZMAT team. Control drainage runoffs and sweep vicinity for security logs.',
        department: 'Sanitation Department',
        impactScore: 90,
        urgencyScore: 95,
        priorityScore: 93
      },
      history: [
        { status: 'Reported', timestamp: '2026-06-20T17:45:00-07:00', note: 'Citizen reported illegal chemical dumping.', updatedBy: 'Resident Association' },
        { status: 'Assigned', timestamp: '2026-06-21T07:10:00-07:00', note: 'Assigned to Environmental Protection Unit.', updatedBy: 'Alex Mercer' }
      ],
      reportedBy: { userId: 'usr-citizen1', userName: 'David K. Kowalski' }
    },
    {
      id: 'iss-4',
      title: 'Broken Main Hydrant Flooding Basement',
      description: 'Water has been bubbling steadily out of a sheared municipal water valve collar in the sidewalk, leaking large volumes of clean water into shop garages nearby.',
      category: 'Water',
      severity: 'Medium',
      status: 'Resolved',
      location: '128 Pine Street, Tech Center Block',
      latitude: 40.789120,
      longitude: -73.959140,
      imageUrl: 'https://images.unsplash.com/photo-1594142404563-64cccaf5a10f?w=800&auto=format&fit=crop&q=60',
      createdAt: '2026-06-15T11:00:00-07:00',
      contactName: 'Elm Business Owner',
      contactPhone: '555-5200',
      upvotes: 35,
      upvotedBy: ['usr-mod', 'usr-admin', 'usr-citizen1'],
      verifications: 28,
      verifiedBy: ['usr-admin', 'usr-mod'],
      comments: [
        {
          id: 'c-3',
          userId: 'usr-admin',
          userName: 'Alex Mercer',
          userRole: 'Administrator',
          text: 'Utility repair crew successfully locked the water main and rebuilt the concrete collar sleeve. The leak is fixed and dry.',
          createdAt: '2026-06-16T15:20:00-07:00'
        }
      ],
      aiAnalysis: {
        category: 'Water',
        detectedProblem: 'Sidewalk Water Main Leak',
        severity: 'Medium',
        title: 'Broken Main Hydrant Flooding Basement',
        description: 'Municipal utility collar leak leading to sidewalk puddles and building foundation seepages.',
        recommendation: 'Isolate block control valve. Excavate concrete cover and weld leak points.',
        department: 'Water Department',
        impactScore: 65,
        urgencyScore: 55,
        priorityScore: 60
      },
      history: [
        { status: 'Reported', timestamp: '2026-06-15T11:00:00-07:00', note: 'Filed by local shop.', updatedBy: 'Elm Business Owner' },
        { status: 'In Progress', timestamp: '2026-06-16T10:00:00-07:00', note: 'Repair started.', updatedBy: 'Alex Mercer' },
        { status: 'Resolved', timestamp: '2026-06-16T15:20:00-07:00', note: 'Collar valve welded and tested. Water pressure restored.', updatedBy: 'Alex Mercer' }
      ],
      reportedBy: { userId: 'usr-admin', userName: 'Alex Mercer' }
    }
  ]
};

// Database Read/Write Utilities
function readDatabase(): StoreData {
  try {
    if (!fs.existsSync(DATABASE_FILE)) {
      fs.writeFileSync(DATABASE_FILE, JSON.stringify(DEFAULT_STORE, null, 2));
      return DEFAULT_STORE;
    }
    const data = fs.readFileSync(DATABASE_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading database file, using fallback array data.', err);
    return DEFAULT_STORE;
  }
}

function writeDatabase(data: StoreData) {
  try {
    fs.writeFileSync(DATABASE_FILE, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Error writing database file:', err);
  }
}

// ------------------------------------
// AI FALLBACK GENERATORS (MOCK)
// ------------------------------------
function getMockAIAnalysis(category: string, titleInput: string, descriptionInput: string, severityInput: string): any {
  const categoryMap: { [key: string]: { dept: string; problem: string; severity: string; text: string; action: string; impact: number; urgency: number } } = {
    Roads: {
      dept: 'Road Department',
      problem: 'Roadway Surface Fracture',
      severity: 'High',
      text: 'Major sub-base asphalt disruption detected. High traffic load will accelerate surface degradation and create tire blowout triggers.',
      action: 'Fill with cold aggregate asphalt emulsion and seal perimeter. Plan deeper asphalt structural milling next month.',
      impact: 75,
      urgency: 70
    },
    Electrical: {
      dept: 'Electrical Department',
      problem: 'Exposed Electrical Threat',
      severity: 'Critical',
      text: 'Exposed power wires without lock barriers present acute electrical-grid safety hazards. Heightened risks from damp weather conditions.',
      action: 'Safety perimeter cordon installation. Shut off grid feeders and rewire lines to protected underground duct boxes.',
      impact: 95,
      urgency: 98
    },
    Sanitation: {
      dept: 'Sanitation Department',
      problem: 'Accumulated Waste and Dumping',
      severity: 'Medium',
      text: 'Hazardous garbage piles blocking routes. Secondary health risks from rodents and potential fire hazards as combustible scrap loads.',
      action: 'Deploy industrial flatbed skip with compactor. Establish security patrols or visual monitoring cameras.',
      impact: 60,
      urgency: 55
    },
    Water: {
      dept: 'Water Department',
      problem: 'Public Utility Water Bleed',
      severity: 'Medium',
      text: 'Subterranean supply pipe fracture releasing freshwater. Could cause under-pavement washouts and cavity sinkholes.',
      action: 'Shut shut-off gate keys. Dig, replace the joint gaskets and verify water lines using sound velocity scopes.',
      impact: 72,
      urgency: 65
    },
    Drainage: {
      dept: 'Drainage Department',
      problem: 'Blocked Drainage Culvert',
      severity: 'High',
      text: 'Clogged collection storm strainers. Severe rainfall will cause prompt block-level storm water backing.',
      action: 'Deploy mechanical sewer hose and vacuum pipe. Clear leaves and debris from catchment grills.',
      impact: 80,
      urgency: 78
    },
    Other: {
      dept: 'Public Works Commission',
      problem: 'Public Infrastructure Concern',
      severity: 'Low',
      text: 'A generalized community issue needing inspection and cataloging by public municipal operations.',
      action: 'Dispatch field inspection scout to assess and capture digital catalog notes.',
      impact: 45,
      urgency: 40
    }
  };

  const choice = categoryMap[category] || categoryMap['Other'];
  const impact = choice.impact;
  const urgency = severityInput === 'Critical' ? 95 : (severityInput === 'High' ? 82 : (severityInput === 'Medium' ? 60 : 35));
  const priority = Math.round((impact + urgency) / 2);

  return {
    category: category,
    detectedProblem: choice.problem,
    severity: (severityInput || choice.severity) as any,
    title: titleInput || `Civic ${category} Hazard`,
    description: descriptionInput || choice.text,
    recommendation: choice.action,
    department: choice.dept,
    impactScore: impact,
    urgencyScore: urgency,
    priorityScore: priority
  };
}

// ------------------------------------
// API ROUTES
// ------------------------------------

// 1. AUTH ROUTES
app.post('/api/auth/register', (req, res) => {
  const { email, password, fullName, role } = req.body;
  
  if (!email || !password || !fullName) {
    return res.status(400).json({ error: 'Please fulfill all fields.' });
  }

  const db = readDatabase();
  const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  
  if (existing) {
    return res.status(400).json({ status: 'error', error: 'Email address already exists.' });
  }

  const userRole = (role === 'Moderator' || role === 'Administrator') ? role : 'Citizen';
  const newUser = {
    id: `usr-${Date.now()}`,
    email: email.toLowerCase(),
    password: password,
    fullName: fullName,
    role: userRole,
    points: 100, // starting gift
    reportsCount: 0,
    badges: [
      { id: 'b-new', name: 'Civic Initiate', description: 'Joined the Community Hero Network', icon: 'Sparkles', earnedAt: new Date().toISOString() }
    ]
  };

  db.users.push(newUser);
  writeDatabase(db);

  // Return user without password
  const { password: _, ...cleanUser } = newUser;
  res.json({ status: 'ok', user: cleanUser });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Please enter email and password.' });
  }

  const db = readDatabase();
  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);

  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const { password: _, ...cleanUser } = user;
  res.json({ status: 'ok', user: cleanUser });
});

// 2. CIVIC ISSUES ROUTES
app.get('/api/issues', (req, res) => {
  const db = readDatabase();
  const { category, status, search, limit } = req.query;
  
  let list = [...db.issues];

  if (category) {
    list = list.filter(i => i.category.toLowerCase() === (category as string).toLowerCase());
  }

  if (status) {
    list = list.filter(i => i.status.toLowerCase() === (status as string).toLowerCase());
  }

  if (search) {
    const q = (search as string).toLowerCase();
    list = list.filter(i => 
      i.title.toLowerCase().includes(q) || 
      i.description.toLowerCase().includes(q) ||
      i.location.toLowerCase().includes(q)
    );
  }

  // Sort: prioritize Critical and High, then newest first
  const severityValue = { 'Critical': 4, 'High': 3, 'Medium': 2, 'Low': 1 };
  list.sort((a, b) => {
    const sA = severityValue[a.severity] || 0;
    const sB = severityValue[b.severity] || 0;
    if (sB !== sA) return sB - sA;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  if (limit) {
    const lim = parseInt(limit as string, 10);
    list = list.slice(0, lim);
  }

  res.json(list);
});

app.get('/api/issues/:id', (req, res) => {
  const db = readDatabase();
  const issue = db.issues.find(i => i.id === req.params.id);
  if (!issue) {
    return res.status(404).json({ error: 'Community issue report not found.' });
  }
  res.json(issue);
});

// Create new Issue
app.post('/api/issues', (req, res) => {
  const { title, description, category, severity, location, imageUrl, contactName, contactPhone, reportedByUserId, reportedByUserName } = req.body;

  if (!title || !description || !category || !location) {
    return res.status(400).json({ error: 'Missing mandatory fields' });
  }

  const db = readDatabase();
  const reporterId = reportedByUserId || 'usr-citizen1';
  const reporterName = reportedByUserName || 'Anonymous Resident';

  const defaultLat = 40.75 + (Math.random() - 0.5) * 0.1;
  const defaultLng = -73.98 + (Math.random() - 0.5) * 0.1;

  // Compile auto AI priority scores
  const impact = severity === 'Critical' ? 95 : (severity === 'High' ? 80 : (severity === 'Medium' ? 55 : 30));
  const priority = impact;

  // Reconstruct basic aiAnalysis block
  const generatedAnalysis = {
    category,
    detectedProblem: `Civic ${category} Concern`,
    severity: severity || 'Medium',
    title: title,
    description: description,
    recommendation: 'Scheduled for municipal physical team audit.',
    department: category === 'Roads' ? 'Road Department' : (category === 'Electrical' ? 'Electrical Department' : (category === 'Sanitation' ? 'Sanitation Department' : (category === 'Water' ? 'Water Department' : 'Public Infrastructure Unit'))),
    impactScore: impact,
    urgencyScore: impact,
    priorityScore: priority
  };

  const newIssue = {
    id: `iss-${Date.now()}`,
    title,
    description,
    category,
    severity: severity || 'Medium',
    status: 'Reported',
    location,
    latitude: req.body.latitude || defaultLat,
    longitude: req.body.longitude || defaultLng,
    imageUrl: imageUrl || null,
    createdAt: new Date().toISOString(),
    contactName: contactName || reporterName,
    contactPhone: contactPhone || 'Unprovided',
    upvotes: 0,
    upvotedBy: [],
    verifications: 0,
    verifiedBy: [],
    comments: [],
    aiAnalysis: generatedAnalysis,
    history: [
      { status: 'Reported', timestamp: new Date().toISOString(), note: 'Community issue citizen filing uploaded.', updatedBy: reporterName }
    ],
    reportedBy: {
      userId: reporterId,
      userName: reporterName
    }
  };

  db.issues.push(newIssue);

  // Apply rewards to reporting user
  const userIndex = db.users.findIndex(u => u.id === reporterId);
  if (userIndex !== -1) {
    db.users[userIndex].points += 50; // 50 points rewarded for submitting report
    db.users[userIndex].reportsCount += 1;
    
    // Check points milestone badges
    const user = db.users[userIndex];
    if (user.reportsCount === 1 && !user.badges.some((b: any) => b.id === 'b-first')) {
      user.badges.push({
        id: 'b-first',
        name: 'Civic Pioneer',
        description: 'Filed your first hyperlocal civic report',
        icon: 'AlertCircle',
        earnedAt: new Date().toISOString()
      });
    }
    if (user.points >= 500 && !user.badges.some((b: any) => b.id === 'b-500')) {
      user.badges.push({
        id: 'b-500',
        name: 'Civic Beacon',
        description: 'Reached over 500 contribution points in the city',
        icon: 'Award',
        earnedAt: new Date().toISOString()
      });
    }
  }

  writeDatabase(db);
  res.json({ status: 'ok', issue: newIssue });
});

// Update Report Status (Admins / Moderators)
app.post('/api/issues/:id/status', (req, res) => {
  const { status, note, updatedBy } = req.body;
  if (!status) {
    return res.status(400).json({ error: 'Status is required' });
  }

  const db = readDatabase();
  const issueIndex = db.issues.findIndex(i => i.id === req.params.id);
  if (issueIndex === -1) {
    return res.status(404).json({ error: 'Issue not found' });
  }

  const oldStatus = db.issues[issueIndex].status;
  db.issues[issueIndex].status = status;
  db.issues[issueIndex].history.push({
    status,
    timestamp: new Date().toISOString(),
    note: note || `Status transitioned from ${oldStatus} to ${status}`,
    updatedBy: updatedBy || 'Officer'
  });

  // Reward reporter if resolved
  if (status === 'Resolved' && oldStatus !== 'Resolved') {
    const reporterId = db.issues[issueIndex].reportedBy.userId;
    const repIndex = db.users.findIndex(u => u.id === reporterId);
    if (repIndex !== -1) {
      db.users[repIndex].points += 150; // Big bonus for resolving their reported issue!
      if (!db.users[repIndex].badges.some((b: any) => b.id === 'b-resolved')) {
        db.users[repIndex].badges.push({
          id: 'b-resolved',
          name: 'Urban Catalyst',
          description: 'A reported community hazard was fully resolved!',
          icon: 'Sparkles',
          earnedAt: new Date().toISOString()
        });
      }
    }
  }

  writeDatabase(db);
  res.json({ status: 'ok', issue: db.issues[issueIndex] });
});

// Vote Issue
app.post('/api/issues/:id/upvote', (req, res) => {
  const { userId } = req.body;
  if (!userId) {
    return res.status(400).json({ error: 'User ID is required' });
  }

  const db = readDatabase();
  const index = db.issues.findIndex(i => i.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Issue not found' });
  }

  const issue = db.issues[index];
  const votedIdx = issue.upvotedBy.indexOf(userId);

  if (votedIdx === -1) {
    // Add vote
    issue.upvotedBy.push(userId);
    issue.upvotes += 1;
    
    // Reward points to reporter!
    const reporterId = issue.reportedBy.userId;
    const repIdx = db.users.findIndex(u => u.id === reporterId);
    if (repIdx !== -1 && reporterId !== userId) {
      db.users[repIdx].points += 10; // Extra points when neighbors support your issue
    }
  } else {
    // Retract vote
    issue.upvotedBy.splice(votedIdx, 1);
    issue.upvotes = Math.max(0, issue.upvotes - 1);
  }

  // Recalculate AI score priority rating
  if (issue.aiAnalysis) {
    const verifBonus = Math.min(25, issue.verifications * 2);
    const voteBonus = Math.min(10, issue.upvotes * 0.5);
    const severityFactor = issue.severity === 'Critical' ? 65 : (issue.severity === 'High' ? 50 : (issue.severity === 'Medium' ? 30 : 15));
    issue.aiAnalysis.priorityScore = Math.min(100, Math.round(severityFactor + verifBonus + voteBonus + 20));
  }

  writeDatabase(db);
  res.json({ status: 'ok', issue });
});

// Verify Issue (Citizen physical confirmation)
app.post('/api/issues/:id/verify', (req, res) => {
  const { userId, userName } = req.body;
  if (!userId) {
    return res.status(400).json({ error: 'User ID is required' });
  }

  const db = readDatabase();
  const index = db.issues.findIndex(i => i.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Issue not found' });
  }

  const issue = db.issues[index];
  if (issue.verifiedBy.includes(userId)) {
    return res.status(400).json({ error: 'You have already verified this local issue.' });
  }

  issue.verifiedBy.push(userId);
  issue.verifications += 1;

  // Add confirmation to history
  issue.history.push({
    status: issue.status,
    timestamp: new Date().toISOString(),
    note: `Incident verified physically on grounds by ${userName || 'Neighbor'}.`,
    updatedBy: userName || 'Resident'
  });

  // Reward points to verify user!
  const userIdx = db.users.findIndex(u => u.id === userId);
  if (userIdx !== -1) {
    db.users[userIdx].points += 20; // verify rewards 20 points
    if (!db.users[userIdx].badges.some((b: any) => b.id === 'b-verifier')) {
      db.users[userIdx].badges.push({
        id: 'b-verifier',
        name: 'Truth Seeker',
        description: 'Physically validated an active civic problem report',
        icon: 'Eye',
        earnedAt: new Date().toISOString()
      });
    }
  }

  // Recalculate AI score priority rating
  if (issue.aiAnalysis) {
    const verifBonus = Math.min(25, issue.verifications * 2);
    const voteBonus = Math.min(10, issue.upvotes * 0.5);
    const severityFactor = issue.severity === 'Critical' ? 65 : (issue.severity === 'High' ? 50 : (issue.severity === 'Medium' ? 30 : 15));
    issue.aiAnalysis.priorityScore = Math.min(100, Math.round(severityFactor + verifBonus + voteBonus + 20));
  }

  writeDatabase(db);
  res.json({ status: 'ok', issue });
});

// Add Comment
app.post('/api/issues/:id/comments', (req, res) => {
  const { userId, text } = req.body;
  if (!userId || !text) {
    return res.status(400).json({ error: 'Missing comment parameters' });
  }

  const db = readDatabase();
  const index = db.issues.findIndex(i => i.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Issue not found' });
  }

  const user = db.users.find(u => u.id === userId) || { fullName: 'Resident', role: 'Citizen' };
  const newComment = {
    id: `c-${Date.now()}`,
    userId,
    userName: user.fullName,
    userRole: user.role,
    text,
    createdAt: new Date().toISOString()
  };

  db.issues[index].comments.push(newComment);
  writeDatabase(db);
  res.json({ status: 'ok', comment: newComment });
});

// Merge duplicate safety reports (Mods & Admins)
app.post('/api/issues/:id/merge', (req, res) => {
  const { targetIssueId, modName } = req.body;
  if (!targetIssueId) {
    return res.status(400).json({ error: 'Target master issue ID to merge into is required' });
  }

  const db = readDatabase();
  const srcIdx = db.issues.findIndex(i => i.id === req.params.id);
  const tgtIdx = db.issues.findIndex(i => i.id === targetIssueId);

  if (srcIdx === -1 || tgtIdx === -1) {
    return res.status(404).json({ error: 'Issues to merge not found.' });
  }

  const srcIssue = db.issues[srcIdx];
  const tgtIssue = db.issues[tgtIdx];

  // Merge statistics: consolidate upvotes
  tgtIssue.upvotes += srcIssue.upvotes;
  tgtIssue.comments.push({
    id: `c-merge-${Date.now()}`,
    userId: 'system',
    userName: 'City Audit Bot',
    userRole: 'Moderator',
    text: `Merged duplicate report [${srcIssue.title}] location was matching close. Consolidated community details.`,
    createdAt: new Date().toISOString()
  });

  // Transfer history audit log
  tgtIssue.history.push({
    status: tgtIssue.status,
    timestamp: new Date().toISOString(),
    note: `Duplicate issue [${srcIssue.title}] reported by ${srcIssue.reportedBy.userName} merged here.`,
    updatedBy: modName || 'Moderator'
  });

  // Close the source issue as Closed-Merged-Duplicate
  srcIssue.status = 'Closed';
  srcIssue.history.push({
    status: 'Closed',
    timestamp: new Date().toISOString(),
    note: `Merged into master parent issue [ID: ${tgtIssue.id}].`,
    updatedBy: modName || 'Moderator'
  });

  writeDatabase(db);
  res.json({ status: 'ok', masterIssue: tgtIssue, closedIssue: srcIssue });
});

// Users / Leaderboards
app.get('/api/users/leaderboard', (req, res) => {
  const db = readDatabase();
  const sorted = [...db.users].sort((a, b) => b.points - a.points);
  res.json(sorted);
});

// Account statistics profile info
app.get('/api/users/:id', (req, res) => {
  const db = readDatabase();
  const user = db.users.find(u => u.id === req.params.id);
  if (!user) {
    return res.status(404).json({ error: 'User matching score statistics profile was not found' });
  }
  const { password: _, ...clean } = user;
  res.json(clean);
});

// Admin dashboard actions: clear all data-store or list users
app.get('/api/admin/users', (req, res) => {
  const db = readDatabase();
  const list = db.users.map(({ password: _, ...u }) => u);
  res.json(list);
});


// ------------------------------------
// AI SERVICES ENDPOINTS WITH GEMINI
// ------------------------------------

// Endpoint: AI Image Analyzer
app.post('/api/ai/analyze-image', async (req, res) => {
  const { imageBase64, mimeType, title, description, category, severity } = req.body;

  if (!imageBase64) {
    return res.status(400).json({ error: 'Image base64 content is required' });
  }

  // De-escalate to offline sandbox block if Gemini is missing
  if (!aiClient) {
    console.log('Using robust Sandbox analysis fallback...');
    const mockAnd = getMockAIAnalysis(category || 'Roads', title, description, severity);
    return res.json({
      status: 'ok',
      sandbox: true,
      analysis: mockAnd
    });
  }

  try {
    const rawBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');
    const cleanMime = mimeType || 'image/jpeg';

    const imagePart = {
      inlineData: {
        mimeType: cleanMime,
        data: rawBase64,
      },
    };

    const textPrompt = `You are a city infrastructure safety auditor. Analyze this photo of a public problem or hazard.
Generate a structured report on the issue. Focus on categorizing it correctly into one of the safety categories, detecting the problem, severity, and assessing safe emergency recommendations.
Return a clean, strict JSON response matching this TypeScript schema exactly. You must output NOTHING else than the raw JSON string - do not wrap in backticks or markdown markers.

Interface AIAnalysis {
  category: "Roads" | "Electrical" | "Sanitation" | "Water" | "Drainage" | "Other";
  detectedProblem: string; // 2-3 word clean generic title of the problem noticed in the photo
  severity: "Low" | "Medium" | "High" | "Critical"; // based on immediate danger to human safety or property damage
  title: string; // A highly professional display title for the community registry board
  description: string; // concise 2-sentence explanation of what is shown and the potential neighborhood threat
  recommendation: string; // direct operations-level priority fix recommendation to city worker crews
  department: "Road Department" | "Electrical Department" | "Sanitation Department" | "Water Department" | "Drainage Department" | "Public Safety";
  impactScore: number; // 1 to 100 severity index of community disruptiveness
  urgencyScore: number; // 1 to 100 score on dispatch velocity needed
  priorityScore: number; // 1 to 100 weight formula
}

Do not write any summary or conversational pleasantries. Output STRICT RAW JSON string only.`;

    const result = await callGeminiWithRetry(async () => {
      return await aiClient!.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: { parts: [imagePart, { text: textPrompt }] },
        config: {
          responseMimeType: 'application/json',
        },
      });
    });

    const textOutput = result.text || '';
    console.log('Gemini raw response text:', textOutput);

    // Clean text and parse safely
    const cleanJSONStr = textOutput.trim().replace(/^```json/, '').replace(/```$/, '').trim();
    const parsed = JSON.parse(cleanJSONStr);

    res.json({
      status: 'ok',
      sandbox: false,
      analysis: parsed
    });
  } catch (err: any) {
    console.error('[Internal Error] Gemini image analysis completely failed:', err.message || err);
    res.status(503).json({
      error: 'AI services are temporarily busy. Please try again in a few moments.'
    });
  }
});

// Endpoint: AI Duplicate Report Detection
app.post('/api/ai/check-duplicates', async (req, res) => {
  const { location, category, description } = req.body;
  if (!location || !category) {
    return res.status(400).json({ error: 'Location and category are required' });
  }

  const db = readDatabase();
  // Filter issues in similar categories to prevent prompt token bloat
  const candidates = db.issues.filter(i => i.category.toLowerCase() === category.toLowerCase() && i.status !== 'Closed');

  if (candidates.length === 0) {
    return res.json({ isDuplicate: false, explanation: 'No issues found under identical Category tags.' });
  }

  const candidateExcerpts = candidates.map(i => ({
    id: i.id,
    title: i.title,
    location: i.location,
    description: i.description
  }));

  if (!aiClient) {
    // Simple offline matching
    const match = candidates.find(c => {
      const p1 = c.location.toLowerCase();
      const p2 = location.toLowerCase();
      return p1.includes(p2) || p2.includes(p1);
    });

    if (match) {
      return res.json({
        isDuplicate: true,
        similarIssueId: match.id,
        explanation: `[Sandbox Alert] Existing report reported nearby at "${match.location}". To avoid duplicate clutter, consider supporting and upvoting that case instead!`
      });
    }
    return res.json({ isDuplicate: false, explanation: 'No similar report found in sandbox matching criteria.' });
  }

  try {
    const textPrompt = `You are a municipal database duplicate report detector.
A citizen wants to submit a new report. Compare and assess if the new submission is a physical duplicate of an active, unresolved problem already listed in our city records.

NEW SUBMISSION:
Category: ${category}
Location Name: ${location}
Citizen Description: ${description || 'No detailed text entered.'}

EXISTING ISSUES IN THIS CATEGORY:
${JSON.stringify(candidateExcerpts)}

Decide if the new submission is a duplicate of any existing issue. If they are located at the identical spot or very close, and report the same hazard, label it.
Output STRICT JSON ONLY. Do not wrap in markdown or markdown code blocks:
{
  "isDuplicate": boolean,
  "similarIssueId": string | null, // ID of matching duplicate issue
  "explanation": string // Brief 1-sentence warning for the citizen explaining the match (e.g. "We already have an active pothole report at this block. Would you like to upvote this existing report to bump its city attention score?")
}`;

    const result = await callGeminiWithRetry(async () => {
      return await aiClient!.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: textPrompt,
        config: {
          responseMimeType: 'application/json',
        },
      });
    });

    const parsed = JSON.parse(result.text.trim().replace(/^```json/, '').replace(/```$/, '').trim());
    res.json(parsed);
  } catch (err: any) {
    console.error('[Internal Error] Gemini duplicate service completely failed:', err.message || err);
    // Fallback: search for subtext string matches
    const match = candidates.find(c => c.location.toLowerCase().substring(0, 10) === location.toLowerCase().substring(0, 10));
    if (match) {
      res.json({
        isDuplicate: true,
        similarIssueId: match.id,
        explanation: `Nearby match noticed under "${match.location}". Reconsider reporting duplicates.`
      });
    } else {
      res.json({ isDuplicate: false, explanation: 'Analysis completed, safe to file.' });
    }
  }
});

// Endpoint: AI Predictive Hotspots & Insights
app.get('/api/insights/predictive', async (req, res) => {
  const db = readDatabase();
  const issuesList = db.issues;

  // Aggregate locations/counts for prediction mock
  const locationCounts: { [key: string]: { count: number; lat: number; lng: number; sev: string; category: string } } = {};
  issuesList.forEach(i => {
    // Normalizing location
    const norm = i.location.split(',')[0].trim();
    if (!locationCounts[norm]) {
      locationCounts[norm] = { count: 0, lat: i.latitude, lng: i.longitude, sev: i.severity, category: i.category };
    }
    locationCounts[norm].count += 1;
  });

  const hotspots = Object.entries(locationCounts)
    .map(([location, data]) => ({
      location,
      latitude: data.lat,
      longitude: data.lng,
      issueCount: data.count,
      severity: data.sev as any
    }))
    .sort((a, b) => b.issueCount - a.issueCount)
    .slice(0, 5);

  // Identify trending categories
  const catCounts: { [key: string]: number } = {};
  issuesList.forEach(i => {
    catCounts[i.category] = (catCounts[i.category] || 0) + 1;
  });
  const trendingCategory = Object.entries(catCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Infrastructure';

  let alertMessage = `Heightened activity identified under ${trendingCategory} category.`;
  let aiParagraph = 'Civic records indicate safety reporting levels are steady near downtown districts. Citizens are encouraged to verify reported open cables and sewer back-ups before evening rainfall periods.';

  if (aiClient && issuesList.length > 0) {
    try {
      const summaryStats = issuesList.map(i => ({
        category: i.category,
        location: i.location,
        severity: i.severity,
        status: i.status
      }));

      const textPrompt = `You are a city senior urban predictive AI scanner. Analyze these actual civic safety report metrics to generate a brief, professional smart-city safety warning summary.
Data: ${JSON.stringify(summaryStats)}

Produce a JSON containing exactly two keys:
{
  "alertMessage": "A short 1-sentence urgent civic weather/hazard alert based on trends (e.g. Electrical reports have increased by 15% due to rain)",
  "aiParagraph": "A comprehensive, data-driven 3-sentence predictive analysis paragraph highlighting hot regions, advising dispatch teams on recurring problems, and warning citizens of infrastructure failure risks."
}
Return raw strict JSON only.`;

      const result = await callGeminiWithRetry(async () => {
        return await aiClient!.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: textPrompt,
          config: {
            responseMimeType: 'application/json',
          },
        });
      });

      const parsed = JSON.parse(result.text.trim().replace(/^```json/, '').replace(/```$/, '').trim());
      alertMessage = parsed.alertMessage;
      aiParagraph = parsed.aiParagraph;

      // Update cash when successful
      cachedInsights = {
        alertMessage,
        aiParagraph,
        hasGenData: true
      };
    } catch (err: any) {
      console.error('[Internal Error] Gemini Predictive System failed:', err.message || err);
      // Serve cached insights if available
      if (cachedInsights.hasGenData) {
        alertMessage = cachedInsights.alertMessage;
        aiParagraph = cachedInsights.aiParagraph;
        console.log('[Dashboard Fallback] Served cached Gemini analytical reports.');
      }
    }
  } else {
    // If client is missing but we have cached gen data, prefer cached over original template
    if (cachedInsights.hasGenData) {
      alertMessage = cachedInsights.alertMessage;
      aiParagraph = cachedInsights.aiParagraph;
    }
  }

  res.json({
    hotspots,
    trendingCategory,
    alertMessage,
    aiParagraph
  });
});


// ------------------------------------
// VITE DEV SERVER & PRODUCTION MIDDLEWARE
// ------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    // Mount Vite dev server HTML engine
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Community Hero AI] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
