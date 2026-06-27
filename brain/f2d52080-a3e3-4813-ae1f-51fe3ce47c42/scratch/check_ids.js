const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const ids = [
  'logout-view',
  'admin-view',
  'patient-view',
  'doctor-view',
  'assistant-doctor-view',
  'nurse-view',
  'pharmacy-view',
  'lab-view',
  'blocked-view',
  'patient-key-section',
  'input-patient-key',
  'btn-verify-key',
  'sidebar-user-card',
  'privacy-policy-banner'
];

ids.forEach(id => {
  console.log(`${id}: ${html.includes(`id="${id}"`)}`);
});
