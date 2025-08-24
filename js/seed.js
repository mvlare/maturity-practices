
// Optional: one-time seeding script. Open this file in a separate HTML with module script OR paste into DevTools console on your page after configuring Firebase.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.3/firebase-app.js';
import { getFirestore, collection, addDoc } from 'https://www.gstatic.com/firebasejs/10.12.3/firebase-firestore.js';

const firebaseConfig = { /* YOUR CONFIG */ };
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const sample = [
  {
    dimension: 'People',
    maturityTransitionLevel: 'Level 2 → Level 3',
    maturity: 'Managed',
    practiceAreas: ['Training', 'Onboarding'],
    transitionObjective: 'Standardize onboarding across teams',
    interventions: 'Create playbooks and mentors',
    practices: 'Buddy program; checklist',
    responsibleRoles: 'HR, Team Leads',
    metrics: 'Time-to-productivity, retention 90d'
  },
  {
    dimension: 'Process',
    maturityTransitionLevel: 'Level 1 → Level 2',
    maturity: 'Defined',
    practiceAreas: ['Quality', 'Change Management'],
    transitionObjective: 'Introduce change control',
    interventions: 'Create CAB; define RFC template',
    practices: 'Weekly CAB, peer reviews',
    responsibleRoles: 'Change Manager',
    metrics: 'Failed changes %, MTTR'
  }
];

for (const item of sample) {
  await addDoc(collection(db, 'practices'), item);
}
console.log('Seeded sample data');
