// test.js - Automated Verification of Privacy Constraints & New Features for the Patient Medical History System

const fs = require('fs');
const path = require('path');

console.log("=========================================");
console.log("  Running Secure Medical System Unit Tests");
console.log("=========================================\n");

// 1. Mock Browser Environment (window and localStorage)
const mockLocalStorage = {
  store: {},
  getItem(key) {
    return this.store[key] || null;
  },
  setItem(key, value) {
    this.store[key] = String(value);
  },
  removeItem(key) {
    delete this.store[key];
  }
};

global.window = {
  hospitalDb: null
};
global.localStorage = mockLocalStorage;

// 2. Load database.js and execute it in global context
const dbCode = fs.readFileSync(path.join(__dirname, 'database.js'), 'utf8');
try {
  eval(dbCode);
} catch (err) {
  console.error("❌ Failed to compile database.js:", err);
  process.exit(1);
}

const db = global.window.hospitalDb;
if (!db) {
  console.error("❌ hospitalDb was not loaded on global window context.");
  process.exit(1);
}

let passedTestsCount = 0;
let totalTestsCount = 0;

function assert(condition, message) {
  totalTestsCount++;
  if (condition) {
    console.log(`  ✅ PASSED: ${message}`);
    passedTestsCount++;
  } else {
    console.error(`  ❌ FAILED: ${message}`);
  }
}

function assertThrows(fn, message) {
  totalTestsCount++;
  try {
    fn();
    console.error(`  ❌ FAILED: Expected error but executed successfully - ${message}`);
  } catch (err) {
    console.log(`  ✅ PASSED: Expected error thrown ("${err.message}") - ${message}`);
    passedTestsCount++;
  }
}

// ==================== TEST SUITE ====================

// Test 1: Seed verification
assert(db.getAllPatientsRaw().length === 3, "Database seeded with exactly 3 patients");
assert(db.getDoctors().length === 3, "Database seeded with exactly 3 doctors");

// Test 2: Admin Access Constraints (Receptionist)
const adminData = db.getPatientDataSecure('PAT-001', 'admin', 'admin-reception');
assert(adminData.name === 'John Doe', "Admin can see patient name");
assert(adminData.disease === 'Acute Angina (Chest Pain)', "Admin can see disease category (necessary to assign doctor)");
assert(adminData.reports === undefined, "Admin CANNOT access patient reports");
assert(adminData.prescriptions === undefined, "Admin CANNOT access patient prescriptions");
assert(adminData.nurseLogs === undefined, "Admin CANNOT access patient nurse logs");

// Test 3: Doctor Access Constraints
const doc1Data = db.getPatientDataSecure('PAT-001', 'doctor', 'DOC-001');
assert(doc1Data.name === 'John Doe', "Assigned Doctor can access patient files");
assert(Array.isArray(doc1Data.reports), "Assigned Doctor can access reports list");
assert(Array.isArray(doc1Data.prescriptions), "Assigned Doctor can access prescriptions list");

// Doctor 2 tries to access PAT-001 -> must throw access denied error
assertThrows(() => {
  db.getPatientDataSecure('PAT-001', 'doctor', 'DOC-002');
}, "Unassigned Doctor is BLOCKED from patient files");

// Test 4: Nurse Access Constraints
const nurseDataAdmitted = db.getPatientDataSecure('PAT-001', 'nurse', 'NUR-001');
assert(nurseDataAdmitted.name === 'John Doe', "Nurse can access admitted patient files");
assert(Array.isArray(nurseDataAdmitted.prescriptions), "Nurse can see prescriptions for admitted patient");

// Nurse tries to access PAT-002 (Outpatient) -> must throw error
assertThrows(() => {
  db.getPatientDataSecure('PAT-002', 'nurse', 'NUR-001');
}, "Nurse is BLOCKED from accessing outpatient files");

// Test 5: Pharmacy Access Constraints
const pharmacyData = db.getPatientDataSecure('PAT-001', 'pharmacy', 'pharmacy-clerk');
assert(pharmacyData.name === 'John Doe', "Pharmacy can retrieve patient demographics by ID");
assert(Array.isArray(pharmacyData.prescriptions), "Pharmacy can access prescription sheets");
assert(pharmacyData.reports === undefined, "Pharmacy CANNOT access diagnostic reports");
assert(pharmacyData.disease === undefined, "Pharmacy CANNOT access disease detail");

// Test 6: Lab Assistant Access Constraints
assertThrows(() => {
  db.getPatientDataSecure('PAT-003', 'lab', 'LAB-001');
}, "Lab Assistant is BLOCKED from patients without pending tests");

// Lab Assistant CAN access PAT-001 (has pending test REP-002)
const labData = db.getPatientDataSecure('PAT-001', 'lab', 'LAB-001');
assert(Array.isArray(labData.reports), "Lab Assistant can access reports list when a pending test exists");
assert(labData.prescriptions === undefined, "Lab Assistant CANNOT see patient prescriptions");

// Test 7: Patient unique key check
const correctKeyPatient = db.getPatientDataSecure('PAT-001', 'patient', 'PAT-001', 'key-111');
assert(correctKeyPatient.name === 'John Doe', "Patient can access own files with correct unique key");

assertThrows(() => {
  db.getPatientDataSecure('PAT-001', 'patient', 'PAT-001', 'key-wrong');
}, "Patient is BLOCKED from own files if unique key is incorrect");

// Test 8: Login Operations & Show/Reset Passwords
const loggedUser = db.loginUser('john.doe@mail.com', 'password', 'patient');
assert(loggedUser.name === 'John Doe', "Patient logs in successfully with valid password");

assertThrows(() => {
  db.loginUser('john.doe@mail.com', 'wrongpass', 'patient');
}, "Login throws error with invalid password");

// Password reset simulation
const token = db.requestPasswordReset('john.doe@mail.com');
assert(typeof token === 'string' && token.startsWith('TOK-'), "Password reset generates TOK- token");
assert(db.getMailQueue()[0].to === 'john.doe@mail.com', "Password reset email queued in mail queue");

db.resetPasswordWithToken('PAT-001', 'patient', token, 'newpassword123');
const loggedWithNew = db.loginUser('john.doe@mail.com', 'newpassword123', 'patient');
assert(loggedWithNew.name === 'John Doe', "Patient logs in successfully with newly updated password");

// Test 9: Appointment Rescheduling/Cancellation
const appointments = db.getPatientDataSecure('PAT-001', 'patient', 'PAT-001', 'key-111').appointments;
assert(appointments.length === 1, "Patient has 1 pre-seeded appointment");

db.rescheduleAppointment('PAT-001', 'APT-001', '2026-06-25', '03:00 PM', 'Patient:PAT-001');
const rescheduledApt = db.getPatientDataSecure('PAT-001', 'patient', 'PAT-001', 'key-111').appointments[0];
assert(rescheduledApt.date === '2026-06-25' && rescheduledApt.time === '03:00 PM', "Appointment rescheduled successfully");

db.cancelAppointment('PAT-001', 'APT-001', 'Patient:PAT-001');
const updatedApts = db.getPatientDataSecure('PAT-001', 'patient', 'PAT-001', 'key-111').appointments;
assert(updatedApts.length === 0, "Appointment cancelled successfully");

// Test 10: Staff addition and deletion
const initialDocs = db.getDoctors().length;
db.deleteStaff('DOC-002', 'admin-reception');
assert(db.getDoctors().length === initialDocs - 1, "Staff deletion successfully deletes doctor account");

db.addStaff({ id: 'DOC-004', name: 'Dr. Jane Miller', role: 'doctor', location: 'Downtown' }, 'admin-reception');
assert(db.getDoctors().length === initialDocs, "Staff creation successfully adds doctor account");
assert(db.getDoctor('DOC-004').location === 'Downtown', "Staff location saved correctly");

// Test 11: Bed Allocation System & Cross-Branch Fallbacks
// Uptown is full (seeded occupiedBeds: 5, totalBeds: 5). 
// Allocating bed at Uptown should route patient to Westside or Downtown (both have vacant beds).
const allocation = db.allocateBedSecure('PAT-002', 'Uptown', 'admin-reception');
assert(allocation.isCrossBranch === true, "Cross-branch bed allocation activated due to local branch congestion");
assert(allocation.branch !== 'Uptown', "Patient bed allocated to vacant branch instead of full Uptown branch");
assert(db.getPatientDataSecure('PAT-002', 'admin', 'admin-reception').isAdmitted === true, "Patient admitted state updated correctly");

// Test 12: Compliance Logs & Assistant Doctor Alerts
const complianceToday = db.getPatientDataSecure('PAT-001', 'assistant_doctor', 'AST-001').medicationCompliance['2026-06-20'];
assert(complianceToday.morning.taken === true, "Compliance state morning shows pre-seeded value (taken)");
assert(complianceToday.afternoon.taken === false, "Compliance state afternoon shows pre-seeded value (missed)");

// Patient logs evening dose as taken
db.updateMedicationCompliance('PAT-001', '2026-06-20', 'evening', true, 'Patient:PAT-001');
const complianceUpdated = db.getPatientDataSecure('PAT-001', 'assistant_doctor', 'AST-001').medicationCompliance['2026-06-20'];
assert(complianceUpdated.evening.taken === true, "Patient successfully logs daily medicine checklist compliance");

// Assistant Doctor triggers warning alert for missed afternoon dose
const mailCountBefore = db.getMailQueue().length;
db.triggerMedicationAlert('PAT-001', 'afternoon', 'email', 'AST-001');
assert(db.getMailQueue().length === mailCountBefore + 1, "Assistant doctor successfully sends medicine compliance alert email");
assert(db.getMailQueue()[0].subject.includes("Compliance Warning"), "Compliance Warning subject correct");

// Test 13: Lab Scan Softcopy Upload
// Doctor orders a test for PAT-001
db.orderLabTest('PAT-001', 'DOC-001', 'Abdominal CT Scan');
const pendingTest = db.getPatientDataSecure('PAT-001', 'lab', 'LAB-001').reports.find(r => r.testName === 'Abdominal CT Scan');
assert(pendingTest.status === 'Pending', "Ordered lab test queued as pending");

db.submitLabReport('PAT-001', pendingTest.id, 'No anomalies found in spleen or liver.', 'abdominal_ct_scan.jpg', 'LAB-001');
const completedTest = db.getPatientDataSecure('PAT-001', 'doctor', 'DOC-001').reports.find(r => r.testName === 'Abdominal CT Scan');
assert(completedTest.status === 'Completed' && completedTest.scanUrl === 'abdominal_ct_scan.jpg', "Lab assistant uploads findings and scan softcopy successfully");

// Test 14: New Custom Admin credentials
const customAdmin = db.loginUser('karthikeddyv121@gmail.com', 'Karthik@9', 'admin');
assert(customAdmin.id === 'admin-reception', "Admin logs in successfully with new custom email and password");

assertThrows(() => {
  db.loginUser('karthikeddyv121@gmail.com', 'wrongpassword', 'admin');
}, "Admin login fails with incorrect password");

// Test 15: Patient self-service registration
const selfRegPatient = db.registerPatientSelf('Robert Downey', 55, 'Male', 'robert.downey@mail.com', 'IronMan123', 'Westside');
assert(selfRegPatient.email === 'robert.downey@mail.com', "Self-registered patient has correct email address");
assert(selfRegPatient.password === 'IronMan123', "Self-registered patient has correct custom password");

const loggedSelfReg = db.loginUser('robert.downey@mail.com', 'IronMan123', 'patient');
assert(loggedSelfReg.name === 'Robert Downey', "Self-registered patient logs in successfully with email and custom password");

console.log("\n=========================================");
console.log(`  Tests completed: ${passedTestsCount} / ${totalTestsCount} passed.`);
if (passedTestsCount === totalTestsCount) {
  console.log("  🎉 ALL PRIVACY CONSTRAINTS & PORTAL UPGRADES VALIDATED!");
  process.exit(0);
} else {
  console.error("  ❌ SOME SECURITY CONSTRAINTS OR PORTAL UPGRADES FAILED.");
  process.exit(1);
}
