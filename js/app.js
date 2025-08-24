
// ---- Firebase + App logic (client-only, free tier friendly) ----
// 1) Create a Firebase project at https://console.firebase.google.com
// 2) Enable Firestore (Build > Firestore Database) and Authentication (Sign-in method: Anonymous)
// 3) Paste your Firebase config below (Project settings > Your apps > Web app)

import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.3/firebase-app.js';
import { getFirestore, collection, getDocs, query, where, addDoc, updateDoc, doc } from 'https://www.gstatic.com/firebasejs/10.12.3/firebase-firestore.js';
import { getAuth, signInAnonymously } from 'https://www.gstatic.com/firebasejs/10.12.3/firebase-auth.js';

// TODO: Replace with your own Firebase config

const firebaseConfig = {
  apiKey: "AIzaSyAjP_F3l3F5UIRbBwFvxwwdMTjH8FRPEMU",
  authDomain: "maturity-practices.firebaseapp.com",
  projectId: "maturity-practices",
  storageBucket: "maturity-practices.firebasestorage.app",
  messagingSenderId: "140569992234",
  appId: "1:140569992234:web:9ab083705679f87db6f753",
  measurementId: "G-7F5X3TSEND"
};


const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
await signInAnonymously(auth);

// Collection name
const COL = 'practices';

// DOM references
const els = {
  dimension: document.getElementById('dimension'),
  transitionLevel: document.getElementById('transitionLevel'),
  maturity: document.getElementById('maturity'),
  practiceArea: document.getElementById('practiceArea'),
  searchBtn: document.getElementById('searchBtn'),
  resetBtn: document.getElementById('resetBtn'),
  tbody: document.querySelector('#results tbody')
};

function option(value, text=value) {
  const o = document.createElement('option');
  o.value = value; o.textContent = text; return o;
}

function setOptions(select, values) {
  select.innerHTML = '';
  select.appendChild(option('', 'Any'));
  [...new Set(values.filter(Boolean))].sort().forEach(v => select.appendChild(option(v)));
}

function rowTemplate(item) {
  const tr = document.createElement('tr');
  const fields = ['transitionObjective','interventions','practices','responsibleRoles','practiceAreas','metrics'];
  fields.forEach(f => {
    const td = document.createElement('td');
    const v = item[f];
    td.textContent = Array.isArray(v) ? v.join(', ') : (v || '');
    tr.appendChild(td);
  });
  const tdEdit = document.createElement('td');
  const btn = document.createElement('button');
  btn.className = 'edit';
  btn.textContent = 'Edit';
  btn.addEventListener('click', () => editItem(item));
  tdEdit.appendChild(btn);
  tr.appendChild(tdEdit);
  return tr;
}

function render(data) {
  els.tbody.innerHTML = '';
  if (!data.length) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 7; td.textContent = 'No results';
    tr.appendChild(td); els.tbody.appendChild(tr); return;
  }
  data.forEach(d => els.tbody.appendChild(rowTemplate(d)));
}

// Build dropdowns from corpus values
async function initFilters() {
  const snap = await getDocs(collection(db, COL));
  const docs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  const dimensions = docs.map(d => d.dimension);
  const levels = docs.map(d => d.maturityTransitionLevel);
  const maturities = docs.map(d => d.maturity);
  const areas = docs.flatMap(d => d.practiceAreas || []);
  setOptions(els.dimension, dimensions);
  setOptions(els.transitionLevel, levels);
  setOptions(els.maturity, maturities);
  setOptions(els.practiceArea, areas);
  render(docs);
}

function buildQuery() {
  const filters = [];
  if (els.dimension.value) filters.push(where('dimension', '==', els.dimension.value));
  if (els.transitionLevel.value) filters.push(where('maturityTransitionLevel', '==', els.transitionLevel.value));
  if (els.maturity.value) filters.push(where('maturity', '==', els.maturity.value));
  if (els.practiceArea.value) filters.push(where('practiceAreas', 'array-contains', els.practiceArea.value));
  return query(collection(db, COL), ...filters);
}

async function search() {
  const q = buildQuery();
  const snap = await getDocs(q);
  const rows = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  render(rows);
}

async function reset() {
  els.dimension.value = '';
  els.transitionLevel.value = '';
  els.maturity.value = '';
  els.practiceArea.value = '';
  const snap = await getDocs(collection(db, COL));
  const rows = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  render(rows);
}

async function editItem(item) {
  const fields = {
    transitionObjective: prompt('Transition Objective', item.transitionObjective || '') || item.transitionObjective,
    interventions: prompt('Interventions', item.interventions || '') || item.interventions,
    practices: prompt('Practices', item.practices || '') || item.practices,
    responsibleRoles: prompt('Responsible Roles', item.responsibleRoles || '') || item.responsibleRoles,
    practiceAreas: prompt('Practice Areas (comma-separated)', (item.practiceAreas||[]).join(', ')) || (item.practiceAreas||[]).join(', '),
    metrics: prompt('Metrics', item.metrics || '') || item.metrics
  };
  fields.practiceAreas = fields.practiceAreas.split(',').map(s => s.trim()).filter(Boolean);
  await updateDoc(doc(db, COL, item.id), fields);
  await search();
}

els.searchBtn.addEventListener('click', search);
els.resetBtn.addEventListener('click', reset);

initFilters().catch(err => {
  console.error(err);
  render([]);
});
