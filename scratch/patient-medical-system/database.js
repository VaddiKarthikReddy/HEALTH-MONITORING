// database.js - Mock Database for Patient Medical History System with LocalStorage Persistence

const DB_KEY = 'HOSPITAL_DB_STATE';

const INITIAL_SEEDS = {
  branches: {
    'Downtown': { name: 'Downtown Branch', totalBeds: 5, occupiedBeds: 4 },
    'Uptown': { name: 'Uptown Clinic', totalBeds: 5, occupiedBeds: 5 }, // Full
    'Westside': { name: 'Westside Medical Center', totalBeds: 5, occupiedBeds: 3 },
    'Northside': { name: 'Northside Community Hospital', totalBeds: 5, occupiedBeds: 5 } // Full
  },
  doctors: {
    'DOC-001': { id: 'DOC-001', name: 'Dr. Sarah Jenkins', specialty: 'Cardiology', availability: 'Mon-Fri, 9AM-5PM', location: 'Downtown', workingHours: '09:00 AM - 05:00 PM', leaveDay: 'Saturday', activeLeaveDate: '2026-06-20', password: 'password', email: 'sarah.jenkins@nxtwave.com' },
    'DOC-002': { id: 'DOC-002', name: 'Dr. Marcus Vance', specialty: 'Neurology', availability: 'Mon-Wed, 10AM-4PM', location: 'Westside', workingHours: '10:00 AM - 04:00 PM', leaveDay: 'Sunday', activeLeaveDate: '2026-06-21', password: 'password', email: 'marcus.vance@nxtwave.com' },
    'DOC-003': { id: 'DOC-003', name: 'Dr. Helen Cho', specialty: 'Pediatrics', availability: 'Tue-Thu, 8AM-2PM', location: 'Uptown', workingHours: '08:00 AM - 02:00 PM', leaveDay: 'Wednesday', activeLeaveDate: '2026-06-19', password: 'password', email: 'helen.cho@nxtwave.com' }
  },
  assistantDoctors: {
    'AST-001': { id: 'AST-001', name: 'Dr. Leo Fitz', specialty: 'Compliance Monitor', availability: 'Mon-Fri, 9AM-5PM', location: 'Downtown', workingHours: '09:00 AM - 05:00 PM', leaveDay: 'Sunday', password: 'password', email: 'leo.fitz@nxtwave.com' },
    'AST-002': { id: 'AST-002', name: 'Dr. Jemma Simmons', specialty: 'Compliance Monitor', availability: 'Mon-Fri, 9AM-5PM', location: 'Westside', workingHours: '09:00 AM - 05:00 PM', leaveDay: 'Saturday', password: 'password', email: 'jemma.simmons@nxtwave.com' }
  },
  nurses: {
    'NUR-001': { id: 'NUR-001', name: 'Nurse Emily Rose', ward: 'General Ward', location: 'Downtown', password: 'password', email: 'emily.rose@nxtwave.com' },
    'NUR-002': { id: 'NUR-002', name: 'Nurse David Miller', ward: 'ICU / Cardiac Ward', location: 'Westside', password: 'password', email: 'david.miller@nxtwave.com' }
  },
  pharmacists: {
    'PHR-001': { id: 'PHR-001', name: 'Pharmacist Paul', location: 'Downtown', password: 'password', email: 'paul.dispenser@nxtwave.com' }
  },
  labAssistants: {
    'LAB-001': { id: 'LAB-001', name: 'Lab Tech Leslie', location: 'Downtown', password: 'password', email: 'leslie.pathology@nxtwave.com' }
  },
  patients: {
    'PAT-001': {
      id: 'PAT-001',
      name: 'John Doe',
      age: 45,
      gender: 'Male',
      disease: 'Acute Angina (Chest Pain)',
      uniqueKey: 'key-111',
      location: 'Downtown',
      assignedDoctorId: 'DOC-001',
      isAdmitted: true,
      admittedBranch: 'Downtown',
      admittedRoom: 'Bed #5, Ward A (Downtown)',
      assignedNurseId: 'NUR-001',
      password: 'password',
      email: 'john.doe@mail.com',
      adminRequests: [],
      appointments: [
        { id: 'APT-001', doctorId: 'DOC-001', date: '2026-06-20', time: '10:00 AM', reason: 'Post-admission cardiology follow-up' }
      ],
      prescriptions: [
        {
          id: 'RX-001',
          date: '2026-06-19',
          doctorId: 'DOC-001',
          tablets: [
            { name: 'Aspirin', dosage: '325mg', frequency: 'Once daily (morning)', beforeFood: false, morning: true, afternoon: false, evening: false },
            { name: 'Nitroglycerin', dosage: '0.4mg', frequency: 'Sublingual, 1 tab every 5 mins (up to 3 times) for chest pain', beforeFood: true, morning: true, afternoon: true, evening: true }
          ],
          saline: [
            { type: 'Normal Saline 0.9%', volume: '1000ml', rate: '80ml/hr' }
          ],
          injections: [
            { name: 'Heparin', dosage: '5000 units', frequency: 'Subcutaneous, every 12 hours', morning: true, afternoon: false, evening: true }
          ],
          instructions: 'Monitor heart rate and blood pressure closely.',
          status: 'Active'
        }
      ],
      reports: [
        {
          id: 'REP-001',
          date: '2026-06-19',
          doctorId: 'DOC-001',
          testName: '12-Lead Electrocardiogram (ECG)',
          orderedDate: '2026-06-19',
          uploadedBy: 'LAB-001',
          result: 'Mild ST-segment elevation in V1-V3, suggesting ischemia. Cardiac enzymes requested.',
          scanUrl: 'mock_ecg.png',
          status: 'Completed'
        },
        {
          id: 'REP-002',
          date: null,
          doctorId: 'DOC-001',
          testName: 'Troponin Cardiac Enzymes Blood Test',
          orderedDate: '2026-06-19',
          uploadedBy: null,
          result: null,
          scanUrl: null,
          status: 'Pending'
        }
      ],
      nurseLogs: [
        {
          id: 'LOG-001',
          timestamp: '2026-06-19T08:30:00',
          nurseId: 'NUR-001',
          type: 'saline',
          details: { bottleNumber: 1, timeStarted: '08:30 AM', timeCompleted: '12:30 PM', duration: '4 hours', volumeDispensed: '1000ml' }
        }
      ],
      medicationCompliance: {
        '2026-06-20': {
          morning: { name: 'Aspirin', scheduled: true, taken: true, beforeFood: false },
          afternoon: { name: 'Nitroglycerin', scheduled: true, taken: false, beforeFood: true },
          evening: { name: 'Heparin (Inj)', scheduled: true, taken: null, beforeFood: false }
        }
      }
    },
    'PAT-002': {
      id: 'PAT-002',
      name: 'Jane Smith',
      age: 29,
      gender: 'Female',
      disease: 'Chronic Migraine',
      uniqueKey: 'key-222',
      location: 'Westside',
      assignedDoctorId: 'DOC-002',
      isAdmitted: false,
      admittedBranch: null,
      admittedRoom: null,
      assignedNurseId: null,
      password: 'password',
      email: 'jane.smith@mail.com',
      adminRequests: [],
      appointments: [
        { id: 'APT-002', doctorId: 'DOC-002', date: '2026-06-22', time: '02:00 PM', reason: 'Migraine status review' }
      ],
      prescriptions: [
        {
          id: 'RX-002',
          date: '2026-06-18',
          doctorId: 'DOC-002',
          tablets: [
            { name: 'Sumatriptan', dosage: '50mg', frequency: 'At onset of migraine', beforeFood: true, morning: true, afternoon: true, evening: true }
          ],
          saline: [],
          injections: [],
          instructions: 'Limit Sumatriptan to 2 days per week.',
          status: 'Dispensed'
        }
      ],
      reports: [
        {
          id: 'REP-003',
          date: '2026-06-18',
          doctorId: 'DOC-002',
          testName: 'Brain MRI Scan',
          orderedDate: '2026-06-17',
          uploadedBy: 'LAB-001',
          result: 'Normal brain tissue. No anomalies detected.',
          scanUrl: 'mock_mri.png',
          status: 'Completed'
        }
      ],
      nurseLogs: [],
      medicationCompliance: {}
    },
    'PAT-003': {
      id: 'PAT-003',
      name: 'Michael Scott',
      age: 52,
      gender: 'Male',
      disease: 'Persistent Cough & Shortness of Breath',
      uniqueKey: 'key-333',
      location: 'Uptown',
      assignedDoctorId: null,
      isAdmitted: false,
      admittedBranch: null,
      admittedRoom: null,
      assignedNurseId: null,
      password: 'password',
      email: 'michael.scott@mail.com',
      adminRequests: [],
      appointments: [],
      prescriptions: [],
      reports: [],
      nurseLogs: [],
      medicationCompliance: {}
    }
  },
  mailQueue: [
    { id: 'MAIL-001', timestamp: '2026-06-20T10:00:00Z', to: 'john.doe@mail.com', subject: 'Attending Care Team Notification', body: 'Dear John Doe, Nurse Emily Rose has been assigned as your ward care nurse.', type: 'alert' }
  ],
  auditLogs: [
    { timestamp: '2026-06-20T10:00:00Z', actor: 'System', action: 'Expanded database loaded successfully.', status: 'Success' }
  ]
};

class HospitalDatabase {
  constructor() {
    this.state = null;
    this.init();
  }

  init() {
    try {
      const stored = localStorage.getItem(DB_KEY);
      if (stored) {
        this.state = JSON.parse(stored);
        
        // Dynamic migrations/fallbacks for newly added objects
        if (!this.state.branches) this.state.branches = JSON.parse(JSON.stringify(INITIAL_SEEDS.branches));
        if (!this.state.assistantDoctors) this.state.assistantDoctors = JSON.parse(JSON.stringify(INITIAL_SEEDS.assistantDoctors));
        if (!this.state.pharmacists) this.state.pharmacists = JSON.parse(JSON.stringify(INITIAL_SEEDS.pharmacists));
        if (!this.state.labAssistants) this.state.labAssistants = JSON.parse(JSON.stringify(INITIAL_SEEDS.labAssistants));
        if (!this.state.mailQueue) this.state.mailQueue = [];
        
        for (const patientId in this.state.patients) {
          const pat = this.state.patients[patientId];
          if (!pat.medicationCompliance) pat.medicationCompliance = {};
          if (!pat.email) pat.email = `${pat.name.toLowerCase().replace(' ', '')}@mail.com`;
          if (!pat.password) pat.password = 'password';
          if (!pat.location) pat.location = 'Downtown';
        }
      } else {
        this.state = JSON.parse(JSON.stringify(INITIAL_SEEDS));
        this.save();
      }
    } catch (err) {
      console.error("Error loading database, using default seeds", err);
      this.state = JSON.parse(JSON.stringify(INITIAL_SEEDS));
    }
  }

  save() {
    localStorage.setItem(DB_KEY, JSON.stringify(this.state));
  }

  logAudit(actor, action, status = 'Success', details = '') {
    const logEntry = {
      timestamp: new Date().toISOString(),
      actor,
      action,
      status,
      details
    };
    this.state.auditLogs.unshift(logEntry);
    if (this.state.auditLogs.length > 100) this.state.auditLogs.pop();
    this.save();
  }

  getAuditLogs() {
    return this.state.auditLogs;
  }

  getMailQueue() {
    return this.state.mailQueue || [];
  }

  // --- Location Management ---
  getBranches() {
    return Object.values(this.state.branches);
  }

  getBranch(id) {
    return this.state.branches[id];
  }

  // --- Staff Operations (Doctors, Assistant Doctors, Nurses, etc.) ---
  getDoctors() {
    return Object.values(this.state.doctors);
  }

  getDoctor(id) {
    return this.state.doctors[id];
  }

  getAssistantDoctors() {
    return Object.values(this.state.assistantDoctors);
  }

  getAssistantDoctor(id) {
    return this.state.assistantDoctors[id];
  }

  getNurses() {
    return Object.values(this.state.nurses);
  }

  getNurse(id) {
    return this.state.nurses[id];
  }

  getPharmacists() {
    return Object.values(this.state.pharmacists);
  }

  getLabAssistants() {
    return Object.values(this.state.labAssistants);
  }

  getAllPatientsRaw() {
    return Object.values(this.state.patients);
  }

  // --- Login / Security Operations ---
  loginUser(email, password, role) {
    let matchedUser = null;

    if (role === 'admin') {
      if (email.toLowerCase() === 'karthikeddyv121@gmail.com' || email.toLowerCase() === 'admin@aura.com' || email === 'admin-reception') {
        if (password === 'Karthik@9' || password === 'admin') {
          this.logAudit('Admin:admin-reception', 'Logged in successfully');
          return { id: 'admin-reception', name: 'Reception Admin', role: 'admin', email: 'karthikeddyv121@gmail.com' };
        } else {
          this.logAudit('Admin:admin-reception', 'Login failed', 'Denied', 'Incorrect password');
          throw new Error('Incorrect credentials.');
        }
      } else {
        this.logAudit('Admin:anonymous', 'Login failed', 'Denied', 'User not found');
        throw new Error('User not found.');
      }
    }

    let collection = {};
    if (role === 'patient') collection = this.state.patients;
    else if (role === 'doctor') collection = this.state.doctors;
    else if (role === 'assistant_doctor') collection = this.state.assistantDoctors;
    else if (role === 'nurse') collection = this.state.nurses;
    else if (role === 'pharmacy') collection = this.state.pharmacists;
    else if (role === 'lab') collection = this.state.labAssistants;

    // First search by email
    matchedUser = Object.values(collection).find(u => u.email && u.email.toLowerCase() === email.toLowerCase());

    // Fallback search by ID (backward compatibility)
    if (!matchedUser) {
      matchedUser = collection[email];
    }

    if (!matchedUser) {
      this.logAudit(role + ':anonymous', 'Login failed', 'Denied', 'User not found');
      throw new Error('User not found.');
    }

    if (matchedUser.password !== password) {
      this.logAudit(role + ':' + matchedUser.id, 'Login failed', 'Denied', 'Incorrect password');
      throw new Error('Incorrect password.');
    }

    this.logAudit(role + ':' + matchedUser.id, 'Logged in successfully');
    return { ...matchedUser, role };
  }

  requestPasswordReset(email) {
    const patient = Object.values(this.state.patients).find(p => p.email.toLowerCase() === email.toLowerCase());
    const doctor = Object.values(this.state.doctors).find(d => d.email.toLowerCase() === email.toLowerCase());
    
    const user = patient || doctor;
    if (!user) {
      this.logAudit('Anonymous', `Password reset failed for ${email}`, 'Failed', 'Email not registered');
      throw new Error('No user found matching this email address.');
    }

    const token = 'TOK-' + Math.floor(100000 + Math.random() * 900000);
    user.resetToken = token;

    const subject = "Nxtwave Hospitals - Reset Your Password";
    const resetUrl = `http://nxtwave-secure.hospital/reset?token=${token}&id=${user.id}&role=${patient ? 'patient' : 'doctor'}`;
    const body = `Hello ${user.name},\n\nWe received a password reset request for your account. Please use the following details to verify:\n\nReset Token: ${token}\n\nClick the link below to complete the reset:\n[Reset Password Link](${resetUrl})`;

    this.state.mailQueue.unshift({
      id: 'MAIL-' + Math.floor(1000 + Math.random() * 9000),
      timestamp: new Date().toISOString(),
      to: email,
      subject,
      body,
      type: 'password_reset',
      actionToken: token,
      userId: user.id,
      userRole: patient ? 'patient' : 'doctor'
    });

    this.save();
    this.logAudit(user.id, `Password reset token generated`);
    return token;
  }

  resetPasswordWithToken(id, role, token, newPassword) {
    let user = null;
    if (role === 'patient') user = this.state.patients[id];
    else if (role === 'doctor') user = this.state.doctors[id];

    if (!user) throw new Error('User not found.');
    if (user.resetToken !== token) throw new Error('Invalid or expired reset token.');

    user.password = newPassword;
    delete user.resetToken;
    this.save();
    this.logAudit(role + ':' + id, `Password updated successfully via token.`);
  }

  // --- Admin: Staff Creation & Deletion ---
  addStaff(staffData, adminId) {
    const id = staffData.id.toUpperCase();
    const role = staffData.role;

    const email = `${staffData.name.toLowerCase().replace(/[^a-z]/g, '')}@nxtwave.com`;
    const newStaff = {
      id,
      name: staffData.name,
      specialty: staffData.specialty || 'General',
      location: staffData.location,
      workingHours: staffData.workingHours || '09:00 AM - 05:00 PM',
      leaveDay: staffData.leaveDay || 'Sunday',
      password: 'password',
      email
    };

    if (role === 'doctor') this.state.doctors[id] = newStaff;
    else if (role === 'assistant_doctor') this.state.assistantDoctors[id] = newStaff;
    else if (role === 'nurse') {
      newStaff.ward = staffData.ward || 'General Ward';
      this.state.nurses[id] = newStaff;
    } else if (role === 'pharmacy') this.state.pharmacists[id] = newStaff;
    else if (role === 'lab') this.state.labAssistants[id] = newStaff;
    else throw new Error('Invalid staff role.');

    this.save();
    this.logAudit('Admin:' + adminId, `Created new staff member: ${staffData.name} (${id})`);
    return newStaff;
  }

  deleteStaff(staffId, adminId) {
    let name = '';
    let role = '';

    if (this.state.doctors[staffId]) {
      name = this.state.doctors[staffId].name;
      role = 'doctor';
      delete this.state.doctors[staffId];
      // Cleanup assigned doctor tags on patients
      for (const pId in this.state.patients) {
        if (this.state.patients[pId].assignedDoctorId === staffId) {
          this.state.patients[pId].assignedDoctorId = null;
        }
      }
    } else if (this.state.assistantDoctors[staffId]) {
      name = this.state.assistantDoctors[staffId].name;
      role = 'assistant_doctor';
      delete this.state.assistantDoctors[staffId];
    } else if (this.state.nurses[staffId]) {
      name = this.state.nurses[staffId].name;
      role = 'nurse';
      delete this.state.nurses[staffId];
      // Cleanup assigned nurse tags on patients
      for (const pId in this.state.patients) {
        if (this.state.patients[pId].assignedNurseId === staffId) {
          this.state.patients[pId].assignedNurseId = null;
        }
      }
    } else if (this.state.pharmacists[staffId]) {
      name = this.state.pharmacists[staffId].name;
      role = 'pharmacy';
      delete this.state.pharmacists[staffId];
    } else if (this.state.labAssistants[staffId]) {
      name = this.state.labAssistants[staffId].name;
      role = 'lab';
      delete this.state.labAssistants[staffId];
    } else {
      throw new Error('Staff member not found.');
    }

    this.save();
    this.logAudit('Admin:' + adminId, `Deleted staff member: ${name} (${staffId}, Role: ${role})`);
  }

  // --- Admin: Bed Allocation System ---
  allocateBedSecure(patientId, targetBranch, adminId) {
    const patient = this.state.patients[patientId];
    if (!patient) throw new Error('Patient not found.');

    const initialBranchObj = this.state.branches[targetBranch];
    if (!initialBranchObj) throw new Error('Invalid branch location.');

    let finalBranch = targetBranch;
    let isCrossBranch = false;

    // Check if beds vacant locally
    if (initialBranchObj.occupiedBeds < initialBranchObj.totalBeds) {
      initialBranchObj.occupiedBeds++;
    } else {
      // Check other branches in order
      let foundBranch = null;
      for (const bKey in this.state.branches) {
        const b = this.state.branches[bKey];
        if (b.occupiedBeds < b.totalBeds) {
          foundBranch = bKey;
          break;
        }
      }

      if (foundBranch) {
        this.state.branches[foundBranch].occupiedBeds++;
        finalBranch = foundBranch;
        isCrossBranch = true;
      } else {
        throw new Error('Alert: No vacant beds found in any branch. Patient cannot be admitted.');
      }
    }

    patient.isAdmitted = true;
    patient.admittedBranch = finalBranch;
    patient.admittedRoom = `Bed #${this.state.branches[finalBranch].occupiedBeds}, Ward A (${finalBranch})`;
    
    // Assign a nurse from that branch
    const nursesAtBranch = Object.values(this.state.nurses).filter(n => n.location === finalBranch);
    patient.assignedNurseId = nursesAtBranch.length > 0 ? nursesAtBranch[0].id : null;

    this.save();
    
    // Send email alert to patient
    const subject = "Admission Bed Allocated";
    const body = `Dear ${patient.name},\n\nYou have been admitted to our hospital. Bed allocated:\nLocation: ${this.state.branches[finalBranch].name}\nRoom/Bed: ${patient.admittedRoom}\nAssigned Ward Nurse: ${patient.assignedNurseId ? this.state.nurses[patient.assignedNurseId].name : 'Attending Care Team'}`;
    this.sendNotificationEmail(patient.email, subject, body);

    this.logAudit('Admin:' + adminId, `Admitted ${patient.name} at ${finalBranch} (${isCrossBranch ? 'Cross-branch fallback' : 'Primary branch'})`);
    return { branch: finalBranch, room: patient.admittedRoom, isCrossBranch };
  }

  // --- Admin: Patient Creation (with welcome email) ---
  registerPatient(name, age, gender, disease, location, adminId) {
    const id = 'PAT-' + Math.floor(100 + Math.random() * 900);
    const uniqueKey = 'key-' + Math.floor(100 + Math.random() * 900);
    const password = 'pass-' + Math.floor(100 + Math.random() * 900);
    const email = `${name.toLowerCase().replace(/[^a-z]/g, '')}@mail.com`;

    const newPatient = {
      id,
      name,
      age: parseInt(age),
      gender,
      disease,
      uniqueKey,
      location,
      assignedDoctorId: null,
      isAdmitted: false,
      admittedBranch: null,
      admittedRoom: null,
      assignedNurseId: null,
      password,
      email,
      adminRequests: [],
      appointments: [],
      prescriptions: [],
      reports: [],
      nurseLogs: [],
      medicationCompliance: {}
    };

    this.state.patients[id] = newPatient;
    this.save();

    // Welcome email containing credential details
    const subject = "Your New Nxtwave Hospitals Patient Portal Account";
    const body = `Welcome ${name},\n\nYour patient portal account has been created.\n\nYour Login ID: ${id}\nPassword: ${password}\nSecret Key: ${uniqueKey}\n\nLog in at the homepage using these credentials.`;
    this.sendNotificationEmail(email, subject, body);

    this.logAudit('Admin:' + adminId, `Registered patient ${name} (${id}) at branch ${location}`);
    return newPatient;
  }

  // --- Self-Service Patient Registration ---
  registerPatientSelf(name, age, gender, email, password, location) {
    const exists = Object.values(this.state.patients).find(p => p.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      throw new Error('Email address already registered.');
    }

    const id = 'PAT-' + Math.floor(100 + Math.random() * 900);
    const uniqueKey = 'key-' + Math.floor(100 + Math.random() * 900);

    const newPatient = {
      id,
      name,
      age: parseInt(age),
      gender,
      disease: 'General Checkup',
      uniqueKey,
      location,
      assignedDoctorId: null,
      isAdmitted: false,
      admittedBranch: null,
      admittedRoom: null,
      assignedNurseId: null,
      password,
      email,
      adminRequests: [],
      appointments: [],
      prescriptions: [],
      reports: [],
      nurseLogs: [],
      medicationCompliance: {}
    };

    this.state.patients[id] = newPatient;
    this.save();

    // Welcome email
    const subject = "Welcome to Nxtwave Hospitals - Patient Portal Registered";
    const body = `Welcome ${name},\n\nYour patient portal account has been registered successfully.\n\nYour Login Email: ${email}\nYour Patient ID: ${id}\nYour Security Key: ${uniqueKey}\n\nYou can now log in at the homepage using your email and password.`;
    this.sendNotificationEmail(email, subject, body);

    this.logAudit('Patient:' + id, `Registered new patient account self-service.`);
    return newPatient;
  }

  sendNotificationEmail(to, subject, body) {
    this.state.mailQueue.unshift({
      id: 'MAIL-' + Math.floor(1000 + Math.random() * 9000),
      timestamp: new Date().toISOString(),
      to,
      subject,
      body,
      type: 'alert'
    });
    this.save();
  }

  // --- Patient Operations ---
  rescheduleAppointment(patientId, aptId, newDate, newTime, actorId) {
    const patient = this.state.patients[patientId];
    if (!patient) throw new Error('Patient not found.');

    const apt = patient.appointments.find(a => a.id === aptId);
    if (!apt) throw new Error('Appointment not found.');

    const oldDate = apt.date;
    const oldTime = apt.time;
    apt.date = newDate;
    apt.time = newTime;

    this.save();
    this.logAudit(actorId, `Rescheduled appointment ${aptId} to ${newDate} at ${newTime} (was ${oldDate} at ${oldTime})`);
  }

  cancelAppointment(patientId, aptId, actorId) {
    const patient = this.state.patients[patientId];
    if (!patient) throw new Error('Patient not found.');

    const idx = patient.appointments.findIndex(a => a.id === aptId);
    if (idx === -1) throw new Error('Appointment not found.');

    patient.appointments.splice(idx, 1);
    this.save();
    this.logAudit(actorId, `Cancelled appointment ${aptId}`);
  }

  updatePatientLocation(patientId, newLocation, actorId) {
    const patient = this.state.patients[patientId];
    if (!patient) throw new Error('Patient not found.');

    patient.location = newLocation;
    this.save();
    this.logAudit(actorId, `Updated patient location to ${newLocation}`);
  }

  updateMedicationCompliance(patientId, date, timeOfDay, isTaken, actorId) {
    const patient = this.state.patients[patientId];
    if (!patient) throw new Error('Patient not found.');

    if (!patient.medicationCompliance) patient.medicationCompliance = {};
    if (!patient.medicationCompliance[date]) patient.medicationCompliance[date] = {};
    
    if (!patient.medicationCompliance[date][timeOfDay]) {
      // Create dynamically if not initialized by doctor rx schedule
      patient.medicationCompliance[date][timeOfDay] = { name: 'Prescribed Dose', scheduled: true, taken: false };
    }

    patient.medicationCompliance[date][timeOfDay].taken = isTaken;
    this.save();
    this.logAudit(actorId, `Medication compliance update: ${timeOfDay} dose on ${date} checked as: ${isTaken ? 'Taken' : 'Missed'}`);
  }

  // --- Assistant Doctor Operations ---
  getPatientsWithMedications() {
    // Return all patients who have compliance setups
    return Object.values(this.state.patients).map(p => ({
      id: p.id,
      name: p.name,
      location: p.location,
      email: p.email,
      medicationCompliance: p.medicationCompliance || {}
    }));
  }

  triggerMedicationAlert(patientId, timeOfDay, alertChannel, assistantDocId) {
    const patient = this.state.patients[patientId];
    if (!patient) throw new Error('Patient not found.');
    const doctor = this.state.assistantDoctors[assistantDocId] || { name: 'Assistant Doctor' };

    const subject = `IMMEDIATE: Medicine Compliance Warning`;
    const body = `Hello ${patient.name},\n\nWe noticed that you have not checked off your ${timeOfDay} medication on our tracking portal.\n\nPlease take your prescribed dosage immediately.\n\nAttending Compliance Physician: ${doctor.name}`;

    if (alertChannel === 'email' || alertChannel === 'both') {
      this.sendNotificationEmail(patient.email, subject, body);
    }

    this.save();
    this.logAudit('AssistantDoc:' + assistantDocId, `Triggered ${alertChannel.toUpperCase()} alert for patient ${patient.name} (${timeOfDay} dose)`);
  }

  // --- Strict Access Control Fetch ---
  getPatientDataSecure(patientId, role, actorId, patientKey = null) {
    const patient = this.state.patients[patientId];
    if (!patient) {
      this.logAudit(role + ':' + actorId, `View patient ${patientId}`, 'Failed', 'Patient not found');
      throw new Error(`Patient with ID ${patientId} not found.`);
    }

    const basicData = {
      id: patient.id,
      name: patient.name,
      age: patient.age,
      gender: patient.gender,
      disease: patient.disease,
      location: patient.location,
      assignedDoctorId: patient.assignedDoctorId,
      isAdmitted: patient.isAdmitted,
      admittedBranch: patient.admittedBranch,
      admittedRoom: patient.admittedRoom,
      assignedNurseId: patient.assignedNurseId
    };

    // 1. ADMIN ACCESS
    if (role === 'admin') {
      this.logAudit('Admin:' + actorId, `Viewed demographic data for ${patient.name} (${patient.id})`, 'Success');
      return {
        ...basicData,
        adminRequests: patient.adminRequests || [],
        _securityNotice: 'Privacy Protected: Medical records, reports, and logs are hidden from Admin users.'
      };
    }

    // 2. PATIENT ACCESS
    if (role === 'patient') {
      if (patientKey === patient.uniqueKey) {
        this.logAudit('Patient:' + patient.id, `Accessed own medical records`, 'Success');
        return { ...patient };
      } else {
        this.logAudit('Patient:' + actorId, `Attempted access to ${patient.id} records`, 'Failed', 'Unauthorized Key');
        throw new Error('Access Denied: Unauthorized patient key.');
      }
    }

    // 3. DOCTOR ACCESS
    if (role === 'doctor') {
      if (patient.assignedDoctorId === actorId) {
        this.logAudit('Doctor:' + actorId, `Accessed medical files of assigned patient ${patient.name} (${patient.id})`, 'Success');
        return { ...patient };
      } else {
        this.logAudit('Doctor:' + actorId, `BLOCKED: Attempted to view patient ${patient.name} (${patient.id})`, 'Denied', 'Doctor not assigned');
        throw new Error(`Access Denied: You are not assigned to patient ${patient.name}. Under hospital privacy rules, doctors can only view medical files of their assigned patients.`);
      }
    }

    // 4. NURSE ACCESS
    if (role === 'nurse') {
      if (patient.isAdmitted) {
        this.logAudit('Nurse:' + actorId, `Accessed records for admitted patient ${patient.name} (${patient.id})`, 'Success');
        return { ...patient };
      } else {
        this.logAudit('Nurse:' + actorId, `BLOCKED: Attempted to view non-admitted patient ${patient.name} (${patient.id})`, 'Denied', 'Patient not admitted');
        throw new Error(`Access Denied: Patient ${patient.name} is not currently admitted. Nurses only have access to active medical records of admitted patients.`);
      }
    }

    // 5. PHARMACY ACCESS
    if (role === 'pharmacy') {
      this.logAudit('Pharmacy', `Queried prescription list for Patient ID ${patient.id}`, 'Success');
      return {
        id: patient.id,
        name: patient.name,
        prescriptions: patient.prescriptions,
        _securityNotice: 'Privacy Protected: Patient medical reports, laboratory files, and nurse logs are hidden from the Pharmacy.'
      };
    }

    // 6. LAB ASSISTANT ACCESS
    if (role === 'lab') {
      const hasPendingTests = patient.reports.some(r => r.status === 'Pending');
      if (hasPendingTests) {
        this.logAudit('LabAssistant', `Accessed lab portal for patient ${patient.name} (${patient.id}) due to pending test`, 'Success');
        return {
          id: patient.id,
          name: patient.name,
          reports: patient.reports,
          _securityNotice: 'Privacy Protected: Prescriptions, admissions records, and nurse logs are hidden from the Laboratory.'
        };
      } else {
        this.logAudit('LabAssistant', `BLOCKED: Attempted to access patient database for ${patient.name} (${patient.id})`, 'Denied', 'No pending tests');
        throw new Error(`Access Denied: No active lab tests have been ordered for patient ${patient.name} by a doctor.`);
      }
    }

    // 7. ASSISTANT DOCTOR ACCESS (Compliance monitoring only)
    if (role === 'assistant_doctor') {
      this.logAudit('AssistantDoc:' + actorId, `Checked compliance monitoring records for ${patient.name} (${patient.id})`, 'Success');
      return {
        id: patient.id,
        name: patient.name,
        location: patient.location,
        email: patient.email,
        medicationCompliance: patient.medicationCompliance || {},
        _securityNotice: 'Privacy Protected: Diagnostics, clinical notes, and prescriptions lists are hidden from Assistant Doctors.'
      };
    }

    throw new Error('Access Denied: Unknown security role.');
  }

  // --- Admin Operations ---
  assignDoctor(patientId, doctorId, adminId) {
    const patient = this.state.patients[patientId];
    if (!patient) throw new Error('Patient not found.');
    
    let doctorName = 'None';
    if (doctorId) {
      const doctor = this.state.doctors[doctorId];
      if (!doctor) throw new Error('Doctor not found.');
      doctorName = doctor.name;
    }

    patient.assignedDoctorId = doctorId;
    this.save();
    this.logAudit('Admin:' + adminId, `Assigned Doctor ${doctorName} to patient ${patient.name} (${patient.id})`);
  }

  setAdmissionStatus(patientId, isAdmitted, room = null, adminId) {
    const patient = this.state.patients[patientId];
    if (!patient) throw new Error('Patient not found.');

    patient.isAdmitted = isAdmitted;
    patient.admittedRoom = isAdmitted ? (room || 'Room 101, General Ward') : null;
    if (isAdmitted) {
      patient.admittedBranch = patient.location || 'Downtown';
      // assign a nurse from patient location
      const nursesAtBranch = Object.values(this.state.nurses).filter(n => n.location === patient.location);
      patient.assignedNurseId = nursesAtBranch.length > 0 ? nursesAtBranch[0].id : null;
    } else {
      patient.admittedBranch = null;
      patient.assignedNurseId = null;
    }
    
    // Clear checkup or discharge requests if patient is discharged/admitted
    if (patient.adminRequests) {
      patient.adminRequests = patient.adminRequests.filter(r => {
        if (!isAdmitted && r.type === 'nurse_ready_discharge') return false;
        if (!isAdmitted && r.type === 'doctor_checkup_complete') return false;
        return true;
      });
    }

    this.save();
    this.logAudit('Admin:' + adminId, `${isAdmitted ? 'Admitted' : 'Discharged'} patient ${patient.name} (${patient.id})${isAdmitted ? ' to ' + patient.admittedRoom : ''}`);
  }

  // --- Doctor Operations ---
  addPrescription(patientId, doctorId, rxData) {
    const patient = this.state.patients[patientId];
    if (!patient) throw new Error('Patient not found.');

    if (patient.assignedDoctorId !== doctorId) {
      this.logAudit('Doctor:' + doctorId, `BLOCKED: Attempted to add prescription for ${patient.id}`, 'Denied');
      throw new Error('Access Denied: You are not the assigned doctor.');
    }

    const newRx = {
      id: 'RX-' + Math.floor(1000 + Math.random() * 9000),
      date: new Date().toISOString().split('T')[0],
      doctorId,
      tablets: rxData.tablets || [],
      saline: rxData.saline || [],
      injections: rxData.injections || [],
      instructions: rxData.instructions || '',
      status: 'Active'
    };

    patient.prescriptions.unshift(newRx);
    
    // Set up medication compliance logs for compliance tracking
    const todayStr = new Date().toISOString().split('T')[0];
    if (!patient.medicationCompliance) patient.medicationCompliance = {};
    if (!patient.medicationCompliance[todayStr]) patient.medicationCompliance[todayStr] = {};

    newRx.tablets.forEach(t => {
      const beforeFoodFlag = t.beforeFood || false;
      if (t.morning) patient.medicationCompliance[todayStr]['morning'] = { name: t.name, scheduled: true, taken: null, beforeFood: beforeFoodFlag };
      if (t.afternoon) patient.medicationCompliance[todayStr]['afternoon'] = { name: t.name, scheduled: true, taken: null, beforeFood: beforeFoodFlag };
      if (t.evening) patient.medicationCompliance[todayStr]['evening'] = { name: t.name, scheduled: true, taken: null, beforeFood: beforeFoodFlag };
    });

    newRx.injections.forEach(i => {
      if (i.morning) patient.medicationCompliance[todayStr]['morning'] = { name: i.name + ' (Inj)', scheduled: true, taken: null, beforeFood: false };
      if (i.afternoon) patient.medicationCompliance[todayStr]['afternoon'] = { name: i.name + ' (Inj)', scheduled: true, taken: null, beforeFood: false };
      if (i.evening) patient.medicationCompliance[todayStr]['evening'] = { name: i.name + ' (Inj)', scheduled: true, taken: null, beforeFood: false };
    });

    this.save();
    this.logAudit('Doctor:' + doctorId, `Created prescription ${newRx.id} for patient ${patient.name} (${patient.id})`);
    return newRx;
  }

  orderLabTest(patientId, doctorId, testName) {
    const patient = this.state.patients[patientId];
    if (!patient) throw new Error('Patient not found.');

    if (patient.assignedDoctorId !== doctorId) {
      this.logAudit('Doctor:' + doctorId, `BLOCKED: Attempted to order lab test for ${patient.id}`, 'Denied');
      throw new Error('Access Denied: You are not the assigned doctor.');
    }

    const newTest = {
      id: 'REP-' + Math.floor(1000 + Math.random() * 9000),
      date: null,
      doctorId,
      testName,
      orderedDate: new Date().toISOString().split('T')[0],
      uploadedBy: null,
      result: null,
      scanUrl: null,
      status: 'Pending'
    };

    patient.reports.push(newTest);
    this.save();
    this.logAudit('Doctor:' + doctorId, `Ordered lab test "${testName}" for patient ${patient.name} (${patient.id})`);
    return newTest;
  }

  // --- Patient Operations ---
  bookAppointment(patientId, doctorId, date, time, reason) {
    const patient = this.state.patients[patientId];
    if (!patient) throw new Error('Patient not found.');
    
    const doctor = this.state.doctors[doctorId];
    if (!doctor) throw new Error('Doctor not found.');

    const newApt = {
      id: 'APT-' + Math.floor(1000 + Math.random() * 9000),
      doctorId,
      date,
      time,
      reason
    };

    patient.appointments.push(newApt);
    this.save();
    this.logAudit('Patient:' + patientId, `Booked appointment with ${doctor.name} for ${date} at ${time}`);
    return newApt;
  }

  // --- Nurse Operations ---
  logNurseAction(patientId, nurseId, actionType, details) {
    const patient = this.state.patients[patientId];
    if (!patient) throw new Error('Patient not found.');

    if (!patient.isAdmitted) {
      this.logAudit('Nurse:' + nurseId, `BLOCKED: Attempted to log activity for non-admitted patient ${patient.id}`, 'Denied');
      throw new Error('Access Denied: Patient is not currently admitted.');
    }

    const logEntry = {
      id: 'LOG-' + Math.floor(1000 + Math.random() * 9000),
      timestamp: new Date().toISOString().slice(0, 19),
      nurseId,
      type: actionType,
      details
    };

    patient.nurseLogs.unshift(logEntry);
    this.save();
    this.logAudit('Nurse:' + nurseId, `Logged daily patient log (${actionType}) for ${patient.name} (${patient.id})`);
    return logEntry;
  }

  // --- Pharmacy Operations ---
  dispensePrescription(patientId, rxId) {
    const patient = this.state.patients[patientId];
    if (!patient) throw new Error('Patient not found.');

    const rx = patient.prescriptions.find(p => p.id === rxId);
    if (!rx) throw new Error('Prescription not found.');

    rx.status = 'Dispensed';
    this.save();
    this.logAudit('Pharmacy', `Dispensed prescription ${rxId} for patient ${patient.name} (${patient.id})`);
  }

  // --- Lab Assistant Operations ---
  getPatientsWithPendingTests() {
    const list = [];
    for (const patient of Object.values(this.state.patients)) {
      const pending = patient.reports.filter(r => r.status === 'Pending');
      if (pending.length > 0) {
        list.push({
          id: patient.id,
          name: patient.name,
          pendingTests: pending
        });
      }
    }
    return list;
  }

  submitLabReport(patientId, testId, resultText, scanImageName, labAssistantName) {
    const patient = this.state.patients[patientId];
    if (!patient) throw new Error('Patient not found.');

    const report = patient.reports.find(r => r.id === testId);
    if (!report) throw new Error('Lab order not found.');

    report.result = resultText;
    report.scanUrl = scanImageName || 'default_scan.png';
    report.uploadedBy = labAssistantName;
    report.date = new Date().toISOString().split('T')[0];
    report.status = 'Completed';

    this.save();
    this.logAudit('LabAssistant', `Uploaded lab report for test ${testId} ("${report.testName}") - Patient ${patient.name} (${patient.id})`);
  }

  resetDatabase() {
    localStorage.removeItem(DB_KEY);
    this.init();
    this.logAudit('System', 'Database reset to default settings and seeds');
  }

  requestPatientCheckupComplete(patientId, doctorId) {
    const patient = this.state.patients[patientId];
    if (!patient) throw new Error('Patient not found.');

    if (patient.assignedDoctorId !== doctorId) {
      throw new Error('Access Denied: You are not the assigned doctor.');
    }

    const doctor = this.state.doctors[doctorId];
    if (!patient.adminRequests) patient.adminRequests = [];

    const exists = patient.adminRequests.some(r => r.type === 'doctor_checkup_complete');
    if (exists) throw new Error('A checkup completion request is already pending.');

    patient.adminRequests.push({
      id: 'REQ-' + Math.floor(1000 + Math.random() * 9000),
      type: 'doctor_checkup_complete',
      requestedBy: doctor.name,
      actorId: doctorId,
      timestamp: new Date().toISOString(),
      message: 'Checkup has been completed. Patient is ready to leave.'
    });

    this.save();
    this.logAudit('Doctor:' + doctorId, `Requested admin to mark checkup complete for ${patient.name} (${patient.id})`);
  }

  requestPatientDischarge(patientId, nurseId) {
    const patient = this.state.patients[patientId];
    if (!patient) throw new Error('Patient not found.');

    if (!patient.isAdmitted) {
      throw new Error('Access Denied: Patient is not currently admitted.');
    }

    const nurse = this.state.nurses[nurseId] || { name: nurseId };
    if (!patient.adminRequests) patient.adminRequests = [];

    const exists = patient.adminRequests.some(r => r.type === 'nurse_ready_discharge');
    if (exists) throw new Error('A discharge request is already pending.');

    patient.adminRequests.push({
      id: 'REQ-' + Math.floor(1000 + Math.random() * 9000),
      type: 'nurse_ready_discharge',
      requestedBy: nurse.name,
      actorId: nurseId,
      timestamp: new Date().toISOString(),
      message: 'Patient is ready to be discharged from the ward.'
    });

    this.save();
    this.logAudit('Nurse:' + nurseId, `Requested admin to discharge patient ${patient.name} (${patient.id})`);
  }

  resolveAdminRequest(patientId, requestId, action, adminId) {
    const patient = this.state.patients[patientId];
    if (!patient) throw new Error('Patient not found.');

    if (!patient.adminRequests) patient.adminRequests = [];
    const reqIdx = patient.adminRequests.findIndex(r => r.id === requestId);
    if (reqIdx === -1) throw new Error('Request not found.');

    const req = patient.adminRequests[reqIdx];
    patient.adminRequests.splice(reqIdx, 1);

    if (action === 'discharge') {
      patient.isAdmitted = false;
      patient.admittedRoom = null;
      patient.admittedBranch = null;
      patient.assignedNurseId = null;
      this.logAudit('Admin:' + adminId, `Discharged patient ${patient.name} (${patient.id}) based on request from ${req.requestedBy}`);
    } else if (action === 'complete_checkup') {
      this.logAudit('Admin:' + adminId, `Acknowledged checkup complete for ${patient.name} (${patient.id}) based on request from ${req.requestedBy}. Patient permitted to leave.`);
    } else {
      this.logAudit('Admin:' + adminId, `Dismissed request ${requestId} for patient ${patient.name} (${patient.id})`);
    }

    this.save();
  }
}

window.hospitalDb = new HospitalDatabase();
