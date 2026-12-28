import campusCourtyardImg from '../assets/stitch/campus_courtyard.png';
import reportFountainImg from '../assets/stitch/report_fountain.png';
import verifyAfterImg from '../assets/stitch/verify_after.png';
import adminGreencareImg from '../assets/stitch/admin_greencare.png';

export const CAMPUS_IMAGES = {
  courtyard: campusCourtyardImg,
  fountainBefore: reportFountainImg,
  fountainAfter: verifyAfterImg,
  greencareGarden: adminGreencareImg,
};

export const DEMO_USERS = {
  student: {
    id: 'user-student',
    name: 'Maya Chen',
    initials: 'MC',
    role: 'student',
    roleLabel: 'Student',
    portalLabel: 'Student Portal',
    email: 'maya.chen@oakridge.edu',
    subtitle: 'Environmental Sci • 120 pts',
    department: 'Environmental Science',
    greenPoints: 120,
  },
  faculty: {
    id: 'user-faculty',
    name: 'Prof. Aarav Patel',
    initials: 'AP',
    role: 'faculty',
    roleLabel: 'Faculty',
    portalLabel: 'Faculty Portal',
    email: 'prof.patel@oakridge.edu',
    subtitle: 'Chemistry Dept.',
    department: 'Chemistry Department',
    greenPoints: 65,
  },
  admin: {
    id: 'user-admin',
    name: 'Dr. Elena Vance',
    initials: 'EV',
    role: 'admin',
    roleLabel: 'Administrator',
    portalLabel: 'Admin Operations',
    email: 'elena.vance@oakridge.edu',
    subtitle: 'Sustainability Director',
    department: 'Office of Sustainability',
    greenPoints: 0,
  },
  maintenance: {
    id: 'user-maintenance',
    name: 'Marcus Thorne',
    initials: 'MT',
    role: 'maintenance',
    roleLabel: 'Maintenance Staff',
    portalLabel: 'Field Tech Portal',
    email: 'marcus.thorne@oakridge.edu',
    subtitle: 'Field Tech • Plumbing',
    department: 'Plumbing & Utilities',
    greenPoints: 0,
  },
};

export const STAFF_MEMBERS = [
  {
    id: 'staff-mt',
    name: 'Marcus Thorne',
    initials: 'MT',
    specialty: 'Plumbing & Utilities',
    email: 'marcus.thorne@oakridge.edu',
    maxCapacity: 4,
    note: 'Current: GC-2048 Science Hall 2F • Next: GC-2039 Verification',
  },
  {
    id: 'staff-sa',
    name: 'Samira Al-Mansoor',
    initials: 'SA',
    specialty: 'HVAC & Electrical',
    email: 'samira.almansoor@oakridge.edu',
    maxCapacity: 4,
    note: 'Available for Engineering 101 HVAC triage',
  },
  {
    id: 'staff-dl',
    name: 'Devon Lin',
    initials: 'DL',
    specialty: 'GreenCare & Grounds',
    email: 'devon.lin@oakridge.edu',
    maxCapacity: 4,
    note: 'South Walkway pollinator bed inspection',
  },
  {
    id: 'staff-jr',
    name: 'Jordan Reyes',
    initials: 'JR',
    specialty: 'Waste & Segregation',
    email: 'jordan.reyes@oakridge.edu',
    maxCapacity: 4,
    note: 'North Quad & Dining Hall bin rotation',
  },
];

/**
 * Normalized X/Y coordinates (0–100%) mapped directly to the building polygons
 * on /assets/lbrce-campus-map.webp (1600×756 cropped LBRCE Campus Master Plan).
 */
export const LBRCE_LOCATIONS = [
  { name: 'Block I – CSE', short: 'Block I', road: 'South Road', detail: 'Computer Science & Engineering', x: 58.7, y: 82.2 },
  { name: 'Block II – EEE, AI & DS', short: 'Block II', road: 'South Road', detail: 'Electrical, AI & Data Science', x: 49.8, y: 82.1 },
  { name: 'Block III – ME, CE, ASE', short: 'Block III', road: 'South Road', detail: 'Mechanical, Civil & Aerospace', x: 41.0, y: 82.1 },
  { name: 'Block IV – CSE (AI & ML), ECE', short: 'Block IV', road: 'North Road', detail: 'CSE (AI & ML) & Electronics', x: 50.0, y: 55.5 },
  { name: 'Block V – IT, FED & MBA', short: 'Block V', road: 'North Road', detail: 'IT, Freshman Engg & MBA', x: 58.3, y: 55.5 },
  { name: 'Labs', short: 'Labs', road: 'North & South Roads', detail: 'ASE, CE & ECE (Seminar Hall); Mechanical & CIIE', x: 34.6, y: 66.3 },
  { name: 'Cafeteria 1', short: 'Caf 1', road: 'South Road', detail: 'East of Block I along South Road', x: 64.7, y: 82.0 },
  { name: 'Cafeteria 2', short: 'Caf 2', road: 'South Road', detail: 'South-West corner near Mechanical Labs', x: 34.9, y: 87.0 },
  { name: 'Girls Hostel', short: 'Girls Hostel', road: 'North Road', detail: 'North-West courtyard zone on master plan', x: 22.9, y: 25.0 },
  { name: 'Guest Rooms', short: 'Guest Rooms', road: 'South Road', detail: 'Adjacent to Cafeteria 1 near Main Gate', x: 66.8, y: 82.3 },
];

export const BUILDINGS = LBRCE_LOCATIONS.map((loc) => loc.name);

export function getLocationMeta(name) {
  return LBRCE_LOCATIONS.find((loc) => loc.name === name) || null;
}

/**
 * Normalizes building/location strings from MongoDB issues (handling en-dash vs hyphen,
 * extra whitespace, floor/room suffixes, and documented legacy seed-data names)
 * and resolves them to the canonical LBRCE master plan block.
 * Returns { locationName, isAlias, originalLabel } or null if genuinely unmapped.
 */
const LOCATION_ALIAS_RULES = [
  // Canonical LBRCE blocks (match prefixes/numbers even with floor or room suffixes)
  { match: (s) => /\bblock\s*(?:v|5)\b/.test(s) || s.includes('fed') || s.includes('mba'), target: 'Block V – IT, FED & MBA', alias: false },
  { match: (s) => /\bblock\s*(?:iv|4)\b/.test(s) || s.includes('ai & ml') || s.includes('aiml'), target: 'Block IV – CSE (AI & ML), ECE', alias: false },
  { match: (s) => /\bblock\s*(?:iii|3)\b/.test(s), target: 'Block III – ME, CE, ASE', alias: false },
  { match: (s) => /\bblock\s*(?:ii|2)\b/.test(s) || s.includes('ai & ds') || s.includes('aids'), target: 'Block II – EEE, AI & DS', alias: false },
  { match: (s) => /\bblock\s*(?:i|1)\b/.test(s), target: 'Block I – CSE', alias: false },
  { match: (s) => s.includes('cafeteria 2') || s.includes('cafeteria-2') || s.includes('canteen 2'), target: 'Cafeteria 2', alias: false },
  { match: (s) => s.includes('cafeteria 1') || s.includes('cafeteria-1') || s.includes('canteen 1') || s === 'cafeteria', target: 'Cafeteria 1', alias: false },
  { match: (s) => s.includes('girls hostel') || s.includes('hostel'), target: 'Girls Hostel', alias: false },
  { match: (s) => s.includes('guest room'), target: 'Guest Rooms', alias: false },
  { match: (s) => s.includes('lab') || s.includes('ciie') || s.includes('workshop'), target: 'Labs', alias: false },
  // Documented legacy seeded building names -> closest corresponding LBRCE academic block
  { match: (s) => s.includes('science hall'), target: 'Block V – IT, FED & MBA', alias: true },
  { match: (s) => s.includes('engineering building'), target: 'Block I – CSE', alias: true },
  { match: (s) => s.includes('north quad dining'), target: 'Cafeteria 1', alias: true },
  { match: (s) => s.includes('botany annex'), target: 'Labs', alias: true },
];

export function resolveLocationToBlock(rawBuilding) {
  if (!rawBuilding || typeof rawBuilding !== 'string') return null;
  const trimmed = rawBuilding.trim();
  if (!trimmed) return null;

  // 1. Exact canonical match
  const exact = LBRCE_LOCATIONS.find(
    (loc) => loc.name.toLowerCase() === trimmed.toLowerCase()
  );
  if (exact) {
    return { locationName: exact.name, isAlias: false, originalLabel: trimmed };
  }

  // 2. Normalized substring / alias matching
  const normalized = trimmed
    .toLowerCase()
    .replace(/[–—]/g, '-')
    .replace(/\s+/g, ' ');

  for (const rule of LOCATION_ALIAS_RULES) {
    if (rule.match(normalized)) {
      return {
        locationName: rule.target,
        isAlias: rule.alias,
        originalLabel: trimmed,
      };
    }
  }

  return null;
}

export const CATEGORY_LABELS = {
  Water: 'Water Wastage',
  Electricity: 'Electricity Wastage',
  Waste: 'Waste & Segregation',
  GreenCare: 'GreenCare',
};

export const INITIAL_ISSUES = [
  {
    id: 'GC-2048',
    title: 'Leaking Drinking Fountain',
    category: 'Water',
    building: 'Science Hall',
    area: 'Floor 2, East Wing (Rm 204)',
    description:
      'Water fountain valve is dripping continuously and creating a small puddle by the stairwell near Room 204. Could become a slip hazard between classes.',
    priority: 'Medium',
    status: 'In Progress',
    reportedBy: 'Maya Chen',
    reportedByRole: 'student',
    assignedTo: 'Marcus Thorne',
    createdAt: 'Dec 27, 2026',
    updatedAt: '35m ago',
    dueDate: 'Today, 2:00 PM',
    supporters: 6,
    supportedByMe: false,
    beforeImage: reportFountainImg,
    afterImage: verifyAfterImg,
    instructions: 'Shut off supply valve, replace worn rubber seal, test pressure, and dry hallway.',
    completionNote: 'Replaced worn rubber valve seal and dried hallway.',
    ecoSuggestion: {
      categoryDisplay: 'Water Wastage',
      priority: 'Medium',
      reason: 'Safety slip risk near stairwell',
      recommendedAction: 'Assign to Plumbing & Utilities for valve seal inspection.',
      note: 'Science Hall has 7 water reports this term.',
    },
    checklist: [
      { label: 'Shut off fountain supply valve', done: true },
      { label: 'Replace worn rubber seal', done: true },
      { label: 'Test for leaks & dry floor', done: false },
    ],
    timeline: [
      { stage: 'Submitted & Triaged', detail: 'Dec 27, 08:15 AM • Reviewed by Dr. Elena Vance', state: 'done' },
      { stage: 'Assigned to Maintenance', detail: 'Dec 27, 08:40 AM • Marcus Thorne (Plumbing)', state: 'done' },
      { stage: 'Work In Progress', detail: 'Started 09:05 AM • Valve seal inspection underway', state: 'current' },
      { stage: 'Awaiting Verification', detail: 'After-repair photo reviewed by admin', state: 'upcoming' },
      { stage: 'Resolved', detail: 'Closed with verified evidence', state: 'upcoming' },
    ],
  },
  {
    id: 'GC-2045',
    title: 'Auditorium HVAC Schedule',
    category: 'Electricity',
    building: 'Engineering Building',
    area: 'Room 101 Control Panel',
    description:
      'Cooling system running at full capacity in an unoccupied lecture hall after 8 PM.',
    priority: 'High',
    status: 'Assigned',
    reportedBy: 'Community Report',
    reportedByRole: 'student',
    assignedTo: 'Marcus Thorne',
    createdAt: 'Dec 27, 2026',
    updatedAt: '1h ago',
    dueDate: 'Today, 5:00 PM',
    supporters: 14,
    supportedByMe: false,
    beforeImage: campusCourtyardImg,
    afterImage: null,
    instructions:
      'Check Room 101 occupancy schedule override and reset evening shutoff timer. Upload photo of thermostat schedule screen.',
    completionNote: '',
    ecoSuggestion: {
      categoryDisplay: 'Electricity Wastage',
      priority: 'High',
      reason: 'Continuous unoccupied HVAC operation',
      recommendedAction: 'Assign Facilities / HVAC specialist for same-day timer reset.',
      note: '14 peers supported this issue with Me Too.',
    },
    checklist: [
      { label: 'Verify occupancy override status', done: false },
      { label: 'Reset evening shutoff schedule', done: false },
      { label: 'Capture thermostat schedule photo', done: false },
    ],
    timeline: [
      { stage: 'Submitted & Triaged', detail: 'Dec 27, 07:30 AM • Community Report (14 Me Too)', state: 'done' },
      { stage: 'Assigned to Maintenance', detail: 'Dec 27, 09:00 AM • Assigned by Dr. Elena Vance', state: 'current' },
      { stage: 'Work In Progress', detail: 'Awaiting start by assigned specialist', state: 'upcoming' },
      { stage: 'Awaiting Verification', detail: 'Admin review of completion proof', state: 'upcoming' },
      { stage: 'Resolved', detail: 'Closed with verified evidence', state: 'upcoming' },
    ],
  },
  {
    id: 'GC-2041',
    title: 'Overflowing Compost Bin',
    category: 'Waste',
    building: 'North Quad Dining',
    area: 'Outdoor Patio East',
    description:
      'Compost bin is full past the lid and recyclables are beginning to mix with organics near the patio seating.',
    priority: 'Medium',
    status: 'Pending',
    reportedBy: 'Maya Chen',
    reportedByRole: 'student',
    assignedTo: null,
    createdAt: 'Dec 26, 2026',
    updatedAt: 'Yesterday',
    dueDate: 'Tomorrow',
    supporters: 4,
    supportedByMe: false,
    beforeImage: null,
    afterImage: null,
    instructions: 'Empty compost receptacle, sanitize rim, and inspect signage legibility.',
    completionNote: '',
    ecoSuggestion: {
      categoryDisplay: 'Waste & Segregation',
      priority: 'Medium',
      reason: 'Overflow risk & cross-contamination',
      recommendedAction: 'Assign to Waste & Segregation Crew (Jordan Reyes).',
      note: 'North Quad has 5 compost-bin reports this term.',
    },
    checklist: [],
    timeline: [
      { stage: 'Submitted', detail: 'Dec 26, 04:20 PM • Queued for morning admin review', state: 'current' },
      { stage: 'Assigned to Maintenance', detail: 'Pending administrator assignment', state: 'upcoming' },
      { stage: 'Work In Progress', detail: 'Not yet started', state: 'upcoming' },
      { stage: 'Awaiting Verification', detail: 'Completion photo required', state: 'upcoming' },
      { stage: 'Resolved', detail: 'Closed with verified evidence', state: 'upcoming' },
    ],
  },
  {
    id: 'GC-2039',
    title: 'Library Restroom Tap Seal',
    category: 'Water',
    building: 'Central Library',
    area: 'Floor 1 Restroom',
    description: 'Slow steady drip from sink faucet #2 after users close the handle.',
    priority: 'Low',
    status: 'Awaiting Verification',
    reportedBy: 'Maya Chen',
    reportedByRole: 'student',
    assignedTo: 'Marcus Thorne',
    createdAt: 'Dec 25, 2026',
    updatedAt: 'Dec 27, 2026',
    dueDate: 'Dec 27, 2026',
    supporters: 2,
    supportedByMe: false,
    beforeImage: reportFountainImg,
    afterImage: verifyAfterImg,
    instructions: 'Replace faucet washer and verify zero drip under normal pressure.',
    completionNote:
      'Replaced worn rubber valve seal, tested pressure for 10 minutes with zero drips, and dried surrounding tile.',
    ecoSuggestion: {
      categoryDisplay: 'Water Wastage',
      priority: 'Low',
      reason: 'Minor faucet wear',
      recommendedAction: 'Verify completion photo before closing.',
      note: 'Evidence ready for admin review.',
    },
    checklist: [
      { label: 'Replace worn rubber seal', done: true },
      { label: 'Run 10-minute pressure check', done: true },
      { label: 'Upload completion photo', done: true },
    ],
    timeline: [
      { stage: 'Submitted & Triaged', detail: 'Dec 25, 11:10 AM • Maya Chen', state: 'done' },
      { stage: 'Assigned to Maintenance', detail: 'Dec 25, 01:00 PM • Marcus Thorne', state: 'done' },
      { stage: 'Work In Progress', detail: 'Dec 26, 09:30 AM • Repair completed', state: 'done' },
      { stage: 'Awaiting Verification', detail: 'Dec 27, 10:15 AM • Photo uploaded by Marcus Thorne', state: 'current' },
      { stage: 'Resolved', detail: 'Awaiting admin approval', state: 'upcoming' },
    ],
  },
  {
    id: 'GC-2037',
    title: 'Lab 302 Fume Hood Standby',
    category: 'Electricity',
    building: 'Science Hall',
    area: 'Floor 3, Lab 302',
    description:
      'Fume hood remains at high airflow overnight when lab sessions end. Requesting standby sash check.',
    priority: 'Medium',
    status: 'Awaiting Verification',
    reportedBy: 'Prof. Aarav Patel',
    reportedByRole: 'faculty',
    assignedTo: 'Samira Al-Mansoor',
    createdAt: 'Dec 24, 2026',
    updatedAt: 'Dec 27, 2026',
    dueDate: 'Dec 27, 2026',
    supporters: 3,
    supportedByMe: false,
    beforeImage: reportFountainImg,
    afterImage: verifyAfterImg,
    instructions: 'Check sash sensor calibration and confirm overnight setback mode.',
    completionNote: 'Recalibrated sash proximity switch and verified overnight low-flow standby.',
    ecoSuggestion: {
      categoryDisplay: 'Electricity Wastage',
      priority: 'Medium',
      reason: 'High overnight laboratory ventilation draw',
      recommendedAction: 'Review sensor verification photo and approve closure.',
      note: 'Submitted by Chemistry Dept.',
    },
    checklist: [],
    timeline: [
      { stage: 'Submitted & Triaged', detail: 'Dec 24, 05:40 PM • Prof. Aarav Patel', state: 'done' },
      { stage: 'Assigned to Maintenance', detail: 'Dec 25, 09:00 AM • Samira Al-Mansoor', state: 'done' },
      { stage: 'Work In Progress', detail: 'Dec 26, 02:15 PM • Sensor recalibrated', state: 'done' },
      { stage: 'Awaiting Verification', detail: 'Dec 27, 09:45 AM • Completion photo uploaded', state: 'current' },
      { stage: 'Resolved', detail: 'Awaiting admin approval', state: 'upcoming' },
    ],
  },
  {
    id: 'GC-2034',
    title: 'South Courtyard Irrigation Drip',
    category: 'GreenCare',
    building: 'South Botanical Walkway',
    area: 'Pollinator Bed B',
    description: 'Drip-line connector near the south bench is pooling water onto the walkway.',
    priority: 'Low',
    status: 'Awaiting Verification',
    reportedBy: 'Community Report',
    reportedByRole: 'student',
    assignedTo: 'Devon Lin',
    createdAt: 'Dec 23, 2026',
    updatedAt: 'Dec 26, 2026',
    dueDate: 'Dec 27, 2026',
    supporters: 5,
    supportedByMe: false,
    beforeImage: adminGreencareImg,
    afterImage: adminGreencareImg,
    instructions: 'Tighten drip-line fitting and inspect nearby soil moisture.',
    completionNote: 'Replaced cracked emitter elbow and verified even drip across Bed B.',
    ecoSuggestion: {
      categoryDisplay: 'GreenCare',
      priority: 'Low',
      reason: 'Minor irrigation efficiency loss',
      recommendedAction: 'Verify repair and schedule follow-up plant health check.',
      note: 'GreenCare recovery requires follow-up inspection.',
    },
    checklist: [],
    timeline: [
      { stage: 'Submitted & Triaged', detail: 'Dec 23, 09:15 AM • Community Report', state: 'done' },
      { stage: 'Assigned to Maintenance', detail: 'Dec 23, 11:00 AM • Devon Lin', state: 'done' },
      { stage: 'Work In Progress', detail: 'Dec 24, 08:30 AM • Fitting replaced', state: 'done' },
      { stage: 'Awaiting Verification', detail: 'Dec 26, 04:00 PM • Evidence ready', state: 'current' },
      { stage: 'Resolved', detail: 'Awaiting admin approval', state: 'upcoming' },
    ],
  },
  {
    id: 'GC-2021',
    title: 'Gym Locker Room Showerhead',
    category: 'Water',
    building: 'Recreation Center',
    area: 'Men’s Locker Room Stall 3',
    description: 'Showerhead sprays sideways and leaks continuously when shut off.',
    priority: 'Medium',
    status: 'Rework Required',
    reportedBy: 'Community Report',
    reportedByRole: 'student',
    assignedTo: 'Marcus Thorne',
    createdAt: 'Dec 20, 2026',
    updatedAt: 'Dec 26, 2026',
    dueDate: 'Dec 28, 2026',
    supporters: 4,
    supportedByMe: false,
    beforeImage: reportFountainImg,
    afterImage: null,
    instructions: 'Please upload a clearer after-repair photo showing dry stall and working spray pattern.',
    completionNote: 'Tightened cartridge. Rework requested for clearer photo proof.',
    verificationNote: 'Admin note: Please upload a clearer after-repair photo.',
    ecoSuggestion: {
      categoryDisplay: 'Water Wastage',
      priority: 'Medium',
      reason: 'Rework requested during verification',
      recommendedAction: 'Await updated photo evidence from Marcus Thorne.',
      note: 'Reopened for verification clarity.',
    },
    checklist: [],
    timeline: [
      { stage: 'Submitted & Triaged', detail: 'Dec 20, 10:00 AM • Community Report', state: 'done' },
      { stage: 'Assigned to Maintenance', detail: 'Dec 20, 01:30 PM • Marcus Thorne', state: 'done' },
      { stage: 'Rework Required', detail: 'Dec 26, 03:15 PM • Clearer after-repair photo requested', state: 'rework' },
      { stage: 'Awaiting Verification', detail: 'Pending resubmission', state: 'upcoming' },
      { stage: 'Resolved', detail: 'Closed with verified evidence', state: 'upcoming' },
    ],
  },
  {
    id: 'GC-2019',
    title: 'Study Wing Sensor Lights Stuck On',
    category: 'Electricity',
    building: 'Central Library',
    area: 'Floor 3, Quiet Study',
    description: 'Overhead fixtures remain illuminated throughout the night despite empty wing.',
    priority: 'Low',
    status: 'Resolved',
    reportedBy: 'Maya Chen',
    reportedByRole: 'student',
    assignedTo: 'Samira Al-Mansoor',
    createdAt: 'Dec 18, 2026',
    updatedAt: 'Dec 19, 2026',
    dueDate: 'Dec 20, 2026',
    supporters: 9,
    supportedByMe: false,
    beforeImage: campusCourtyardImg,
    afterImage: verifyAfterImg,
    instructions: 'Recalibrate occupancy sensor timeout.',
    completionNote: 'Occupancy sensor recalibrated to 10-minute auto-shutoff.',
    verificationNote: 'Verified by Dr. Elena Vance on Dec 19.',
    ecoSuggestion: {
      categoryDisplay: 'Electricity Wastage',
      priority: 'Low',
      reason: 'Sensor calibration drift',
      recommendedAction: 'No further action needed.',
      note: 'Resolved.',
    },
    checklist: [],
    timeline: [
      { stage: 'Submitted & Triaged', detail: 'Dec 18, 07:45 PM • Maya Chen', state: 'done' },
      { stage: 'Assigned to Maintenance', detail: 'Dec 19, 08:30 AM • Samira Al-Mansoor', state: 'done' },
      { stage: 'Work Completed', detail: 'Dec 19, 11:20 AM • Occupancy sensor recalibrated', state: 'done' },
      { stage: 'Verified', detail: 'Dec 19, 02:10 PM • Approved by Dr. Elena Vance', state: 'done' },
      { stage: 'Resolved', detail: 'Closed with verified evidence', state: 'done' },
    ],
  },
  {
    id: 'GC-2012',
    title: 'Lecture Hall B Projector Auto-Off',
    category: 'Electricity',
    building: 'Science Hall',
    area: 'Floor 1, Lecture Hall B',
    description: 'Projector lamp stays powered after classes conclude.',
    priority: 'Low',
    status: 'Resolved',
    reportedBy: 'Prof. Aarav Patel',
    reportedByRole: 'faculty',
    assignedTo: 'Marcus Thorne',
    createdAt: 'Dec 17, 2026',
    updatedAt: 'Dec 20, 2026',
    dueDate: 'Dec 20, 2026',
    supporters: 2,
    supportedByMe: false,
    beforeImage: campusCourtyardImg,
    afterImage: verifyAfterImg,
    instructions: 'Enable auto-standby timer in AV rack.',
    completionNote: 'Timer configured for 15-minute idle shutoff.',
    verificationNote: 'Verified Dec 20 by Dr. Elena Vance.',
    ecoSuggestion: {
      categoryDisplay: 'Electricity Wastage',
      priority: 'Low',
      reason: 'Idle equipment draw',
      recommendedAction: 'Resolved.',
      note: '',
    },
    checklist: [],
    timeline: [
      { stage: 'Submitted & Triaged', detail: 'Dec 17, 03:00 PM • Prof. Aarav Patel', state: 'done' },
      { stage: 'Assigned to Maintenance', detail: 'Dec 18, 09:00 AM • Marcus Thorne', state: 'done' },
      { stage: 'Work Completed', detail: 'Dec 19, 04:00 PM • Timer configured', state: 'done' },
      { stage: 'Verified', detail: 'Dec 20, 10:00 AM • Approved by Dr. Elena Vance', state: 'done' },
      { stage: 'Resolved', detail: 'Closed with verified evidence', state: 'done' },
    ],
  },
  {
    id: 'GC-1994',
    title: 'Dry Fern Planters Near Courtyard',
    category: 'GreenCare',
    building: 'South Botanical Walkway',
    area: 'Courtyard Edge',
    description: 'Several shaded fern planters appear dry and wilted along the south edge.',
    priority: 'Low',
    status: 'Resolved',
    reportedBy: 'Maya Chen',
    reportedByRole: 'student',
    assignedTo: 'Devon Lin',
    createdAt: 'Dec 11, 2026',
    updatedAt: 'Dec 13, 2026',
    dueDate: 'Dec 14, 2026',
    supporters: 7,
    supportedByMe: false,
    beforeImage: adminGreencareImg,
    afterImage: adminGreencareImg,
    instructions: 'Restore drip line and refresh mulch layer.',
    completionNote: 'Drip line restored & mulched. Follow-up inspection scheduled.',
    verificationNote: 'Verified Dec 13. Recovery tracked via GreenCare follow-up.',
    ecoSuggestion: {
      categoryDisplay: 'GreenCare',
      priority: 'Low',
      reason: 'Irrigation interruption',
      recommendedAction: 'Schedule follow-up plant observation.',
      note: 'Do not assume full recovery from photo alone.',
    },
    checklist: [],
    timeline: [
      { stage: 'Submitted & Triaged', detail: 'Dec 11, 09:30 AM • Maya Chen', state: 'done' },
      { stage: 'Assigned to Maintenance', detail: 'Dec 11, 11:00 AM • Devon Lin', state: 'done' },
      { stage: 'Work Completed', detail: 'Dec 12, 01:00 PM • Drip line restored & mulched', state: 'done' },
      { stage: 'Verified', detail: 'Dec 13, 09:00 AM • Approved by Dr. Elena Vance', state: 'done' },
      { stage: 'Resolved', detail: 'Follow-up observation scheduled', state: 'done' },
    ],
  },
  {
    id: 'GC-1988',
    title: 'Solvent Bottle Recycling Bin Label',
    category: 'Waste',
    building: 'Science Hall',
    area: 'Chemistry Wing 3F',
    description: 'Recycling bin label for rinsed glass solvent bottles is faded and unclear.',
    priority: 'Low',
    status: 'Resolved',
    reportedBy: 'Prof. Aarav Patel',
    reportedByRole: 'faculty',
    assignedTo: 'Jordan Reyes',
    createdAt: 'Dec 08, 2026',
    updatedAt: 'Dec 10, 2026',
    dueDate: 'Dec 11, 2026',
    supporters: 3,
    supportedByMe: false,
    beforeImage: null,
    afterImage: null,
    instructions: 'Install laminated EHS-compliant segregation signage.',
    completionNote: 'Replaced faded label with laminated high-contrast signage.',
    verificationNote: 'Verified Dec 10 by Dr. Elena Vance.',
    ecoSuggestion: {
      categoryDisplay: 'Waste & Segregation',
      priority: 'Low',
      reason: 'Lab waste sorting clarity',
      recommendedAction: 'Resolved.',
      note: '',
    },
    checklist: [],
    timeline: [
      { stage: 'Submitted & Triaged', detail: 'Dec 08, 02:15 PM • Prof. Aarav Patel', state: 'done' },
      { stage: 'Assigned to Maintenance', detail: 'Dec 09, 08:30 AM • Jordan Reyes', state: 'done' },
      { stage: 'Work Completed', detail: 'Dec 09, 03:45 PM • Signage replaced', state: 'done' },
      { stage: 'Verified', detail: 'Dec 10, 10:30 AM • Approved by Dr. Elena Vance', state: 'done' },
      { stage: 'Resolved', detail: 'Closed with verified evidence', state: 'done' },
    ],
  },
];

export const INITIAL_GREENCARE_TASKS = [
  {
    id: 'GRC-01',
    title: 'Oak Tree Mulch Ring Refresh',
    location: 'North Quad Lawn',
    assignedTo: 'Devon Lin',
    status: 'In Progress',
    nextDate: 'Jan 05, 2027',
    notes: 'Replenish organic bark mulch around 6 mature oaks.',
  },
  {
    id: 'GRC-02',
    title: 'Greenhouse Mist Nozzle Check',
    location: 'Botany Annex',
    assignedTo: 'Devon Lin',
    status: 'Due Tomorrow',
    nextDate: 'Dec 29, 2026',
    notes: 'Follow-up inspection to verify mist coverage uniformity.',
  },
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'n-1',
    type: 'progress',
    title: 'Work started on GC-2048',
    message: 'Marcus Thorne is inspecting the Science Hall 2F drinking fountain.',
    time: '35m ago',
    unread: true,
    issueId: 'GC-2048',
  },
  {
    id: 'n-2',
    type: 'resolved',
    title: 'GC-2019 Verified & Resolved',
    message: 'Central Library Floor 3 occupancy sensors were recalibrated. Thank you!',
    time: 'Dec 18',
    unread: false,
    issueId: 'GC-2019',
  },
  {
    id: 'n-3',
    type: 'support',
    title: '6 peers supported your report',
    message: 'GC-2048 received 6 Me Too endorsements from Science Hall students.',
    time: 'Dec 27',
    unread: false,
    issueId: 'GC-2048',
  },
];

export const SDG_SCORECARDS = [
  { code: 'SDG 6', title: 'Clean Water & Sanitation', short: 'Water', score: 86, detail: '42 resolved', color: '#004526' },
  { code: 'SDG 7', title: 'Affordable & Clean Energy', short: 'Energy', score: 79, detail: '38 resolved', color: '#1b5e3a' },
  { code: 'SDG 11', title: 'Sustainable Communities', short: 'Campus', score: 84, detail: '29 resolved', color: '#2b6a42' },
  { code: 'SDG 12', title: 'Responsible Consumption', short: 'Waste', score: 77, detail: '21 resolved', color: '#44664b' },
  { code: 'SDG 13', title: 'Climate Action', short: 'Climate', score: 83, detail: '12 preventive', color: '#0d3b22' },
];

export const PREVENTIVE_ACTIONS = [
  { title: 'Science Hall 2F Valve Audit', badge: '7 recurring', tone: 'urgent' },
  { title: 'Engineering HVAC Evening Timers', badge: '4 recurring', tone: 'pending' },
  { title: 'Library Occupancy Sensors', badge: 'Recalibrated', tone: 'positive' },
];
