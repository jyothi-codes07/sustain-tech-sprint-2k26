import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Issue from './models/Issue.js';

const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD || 'GreenCampus@123';

const SEED_USERS = [
  {
    name: 'Maya Chen',
    email: 'maya.chen@lbrce.ac.in',
    role: 'student',
    department: 'Environmental Science',
    greenPoints: 120,
  },
  {
    name: 'Prof. Aarav Patel',
    email: 'prof.patel@lbrce.ac.in',
    role: 'faculty',
    department: 'Chemistry Department',
    greenPoints: 65,
  },
  {
    name: 'Dr. Elena Vance',
    email: 'elena.vance@lbrce.ac.in',
    role: 'admin',
    department: 'Office of Sustainability',
    greenPoints: 0,
  },
  {
    name: 'Marcus Thorne',
    email: 'marcus.thorne@lbrce.ac.in',
    role: 'maintenance',
    department: 'Facilities',
    specialty: 'Plumbing & Utilities',
  },
  {
    name: 'Samira Al-Mansoor',
    email: 'samira.almansoor@lbrce.ac.in',
    role: 'maintenance',
    department: 'Facilities',
    specialty: 'HVAC & Electrical',
  },
  {
    name: 'Devon Lin',
    email: 'devon.lin@lbrce.ac.in',
    role: 'maintenance',
    department: 'Facilities',
    specialty: 'GreenCare & Grounds',
  },
  {
    name: 'Jordan Reyes',
    email: 'jordan.reyes@lbrce.ac.in',
    role: 'maintenance',
    department: 'Facilities',
    specialty: 'Waste & Segregation',
  },
];

async function seed() {
  await connectDB();
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const userMap = new Map();
  for (const data of SEED_USERS) {
    let user = await User.findOne({ email: data.email });
    if (!user) {
      user = await User.create({ ...data, passwordHash });
      console.log(`Seeded user: ${data.email} (${data.role})`);
    }
    userMap.set(data.email, user);
  }

  const existingIssues = await Issue.countDocuments();
  if (existingIssues === 0) {
    const maya = userMap.get('maya.chen@lbrce.ac.in');
    const marcus = userMap.get('marcus.thorne@lbrce.ac.in');
    const patel = userMap.get('prof.patel@lbrce.ac.in');

    await Issue.create([
      {
        trackingId: 'GC-2048',
        title: 'Leaking Drinking Fountain',
        description:
          'Water fountain valve is dripping continuously and creating a small puddle by the stairwell near Room 204.',
        category: 'Water',
        building: 'Science Hall',
        area: 'Floor 2, East Wing (Rm 204)',
        priority: 'Medium',
        status: 'In Progress',
        reportedBy: maya._id,
        assignedTo: marcus._id,
        dueDate: 'Today, 2:00 PM',
        supportedBy: [maya._id],
        instructions: 'Shut off supply valve, replace worn rubber seal, and dry hallway.',
        ecoSuggestion: {
          categoryDisplay: 'Water Wastage',
          priority: 'Medium',
          reason: 'Safety slip risk near stairwell',
          recommendedAction: 'Assign to Plumbing & Utilities for valve seal inspection.',
          note: 'Advisory suggestion — Administrator decides.',
        },
        timeline: [
          { stage: 'Submitted & Triaged', detail: 'Reported by Maya Chen', state: 'done' },
          { stage: 'Assigned to Maintenance', detail: 'Marcus Thorne (Plumbing)', state: 'done' },
          { stage: 'Work In Progress', detail: 'Valve seal inspection underway', state: 'current' },
          { stage: 'Awaiting Verification', detail: 'After-repair photo reviewed by admin', state: 'upcoming' },
          { stage: 'Resolved', detail: 'Closed with verified evidence', state: 'upcoming' },
        ],
      },
      {
        trackingId: 'GC-2045',
        title: 'Auditorium HVAC Schedule',
        description: 'Cooling system running at full capacity in an unoccupied lecture hall after 8 PM.',
        category: 'Electricity',
        building: 'Engineering Building',
        area: 'Room 101 Control Panel',
        priority: 'High',
        status: 'Assigned',
        reportedBy: patel._id,
        assignedTo: marcus._id,
        dueDate: 'Today, 5:00 PM',
        supportedBy: [maya._id, patel._id],
        instructions: 'Reset evening shutoff timer and upload photo of thermostat schedule.',
        ecoSuggestion: {
          categoryDisplay: 'Electricity Wastage',
          priority: 'High',
          reason: 'Continuous unoccupied HVAC operation',
          recommendedAction: 'Assign HVAC specialist for same-day timer reset.',
          note: 'Advisory suggestion — Administrator decides.',
        },
        timeline: [
          { stage: 'Submitted & Triaged', detail: 'Reported by Prof. Aarav Patel', state: 'done' },
          { stage: 'Assigned to Maintenance', detail: 'Assigned to Marcus Thorne', state: 'current' },
          { stage: 'Work In Progress', detail: 'Awaiting start', state: 'upcoming' },
          { stage: 'Awaiting Verification', detail: 'Admin review required', state: 'upcoming' },
          { stage: 'Resolved', detail: 'Closed with verified evidence', state: 'upcoming' },
        ],
      },
    ]);
    console.log('Seeded initial sample issues.');
  }

  await mongoose.disconnect();
  console.log('Seed completed cleanly.');
}

seed().catch((err) => {
  console.error('Seed error:', err.message);
  process.exit(1);
});
