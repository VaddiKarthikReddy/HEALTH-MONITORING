// app.js - Controller for Expanded Patient Medical History & Privacy Portal

// State Variables
let currentRole = 'logout';
let currentActorId = null;
let activeDoctorChartPatientId = null;
let activeNurseChartPatientId = null;
let searchedPharmacyPatientId = null;
let activeLabTestPatientId = null;
let activeLabTestId = null;

const verifiedPatientSessions = new Map();

// Temporary builders for doctor prescriptions
let tempTablets = [];
let tempSalines = [];
let tempInjections = [];

// Localization Engine Translations
const TRANSLATIONS = {
  en: {
    homeTitle: "Nxtwave Hospitals",
    homeSubtitle: "A multi-branch clinical record manager featuring location isolation, bed availability tracking, and strict privacy audits.",
    lblSimulator: "Simulator Bypass Login:",
    lblVerifyKeySidebar: "Verify Patient Key:",
    lblPrivacyAuditorTitle: "REAL-TIME PRIVACY AUDITOR",
    lblMailQueueTitle: "OUTGOING MAIL QUEUE",
    btnInternships: "💼 Open for Internships!",
    loginFormTitle: "🔐 Secure Login",
    lblLoginRole: "Select Portal Role:",
    lblLoginId: "Email Address:",
    lblLoginPass: "Password:",
    lblShowPass: "Show Password",
    btnLoginSubmit: "Enter Dashboard",
    btnPrintRecord: "🖨️ Print & Download Medical Record",
    adminDashboardTitle: "Hospital Reception & Admitting",
    patientPortalTitle: "Patient Portal",
    registerFormTitle: "📝 Patient Registration",
    lblRegName: "Full Name:",
    lblRegAge: "Age:",
    lblRegGender: "Gender:",
    lblRegBranch: "Preferred Location:",
    lblRegEmail: "Email Address:",
    lblRegPass: "Password:",
    btnRegisterSubmit: "Register Account"
  },
  fr: {
    homeTitle: "Hôpitaux Nxtwave",
    homeSubtitle: "Un gestionnaire de dossiers cliniques multi-branches doté d'une isolation de l'emplacement, d'un suivi de la disponibilité des lits et d'audits de confidentialité stricts.",
    lblSimulator: "Simulateur de Connexion Directe:",
    lblVerifyKeySidebar: "Vérifier la clé du patient:",
    lblPrivacyAuditorTitle: "AUDITEUR DE CONFIDENTIALITÉ EN TEMPS RÉEL",
    lblMailQueueTitle: "FILE D'ATTENTE DE MESSAGES SORTANTS",
    btnInternships: "💼 Ouvert aux Stages!",
    loginFormTitle: "🔐 Connexion Sécurisée",
    lblLoginRole: "Sélectionnez le rôle du portail:",
    lblLoginId: "Adresse e-mail:",
    lblLoginPass: "Mot de passe:",
    lblShowPass: "Afficher le mot de passe",
    btnLoginSubmit: "Accéder au tableau de bord",
    btnPrintRecord: "🖨️ Imprimer et télécharger le dossier médical",
    adminDashboardTitle: "Réception de l'hôpital & Admissions",
    patientPortalTitle: "Portail Patient",
    registerFormTitle: "📝 Inscription du Patient",
    lblRegName: "Nom Complet:",
    lblRegAge: "Âge:",
    lblRegGender: "Genre:",
    lblRegBranch: "Succursale Préférée:",
    lblRegEmail: "Adresse e-mail:",
    lblRegPass: "Mot de passe:",
    btnRegisterSubmit: "Créer un compte"
  },
  ja: {
    homeTitle: "Nxtwave 病院",
    homeSubtitle: "拠点ごとの隔離、病床空き状況の追跡、および厳格なプライバシー監査を備えたマルチブランチ臨床記録マネージャー。",
    lblSimulator: "シミュレータ バイパス ログイン:",
    lblVerifyKeySidebar: "患者秘密キーの確認:",
    lblPrivacyAuditorTitle: "リアルタイムのプライバシー監査員",
    lblMailQueueTitle: "送信メールキューのログ",
    btnInternships: "💼 インターンシップ募集中！",
    loginFormTitle: "🔐 安全なログイン",
    lblLoginRole: "ポータル役割の選択:",
    lblLoginId: "メールアドレス:",
    lblLoginPass: "パスワード:",
    lblShowPass: "パスワードを表示する",
    btnLoginSubmit: "ダッシュボードに入る",
    btnPrintRecord: "🖨️ カルテの印刷とダウンロード",
    adminDashboardTitle: "病院受付および入院管理",
    patientPortalTitle: "患者ポータル",
    registerFormTitle: "📝 患者新規登録",
    lblRegName: "フルネーム:",
    lblRegAge: "年齢:",
    lblRegGender: "性別:",
    lblRegBranch: "希望の拠点:",
    lblRegEmail: "メールアドレス:",
    lblRegPass: "パスワード:",
    btnRegisterSubmit: "アカウントを登録"
  },
  de: {
    homeTitle: "Nxtwave Krankenhäuser",
    homeSubtitle: "Ein klinischer Aktenmanager für mehrere Standorte mit Standortisolierung, Bettenverfügbarkeitsverfolgung und strengen Datenschutzprüfungen.",
    lblSimulator: "Simulator-Bypass-Login:",
    lblVerifyKeySidebar: "Patientenschlüssel verifizieren:",
    lblPrivacyAuditorTitle: "REALTIME DATENSCHUTZAUDITOR",
    lblMailQueueTitle: "AUSGEHENDE E-MAIL-WARTESCHLANGE",
    btnInternships: "💼 Offen für Praktika!",
    loginFormTitle: "🔐 Sicherer Login",
    lblLoginRole: "Portalrolle auswählen:",
    lblLoginId: "E-Mail-Adresse:",
    lblLoginPass: "Passwort:",
    lblShowPass: "Passwort anzeigen",
    btnLoginSubmit: "Dashboard betreten",
    btnPrintRecord: "🖨️ Krankenakte drucken & herunterladen",
    adminDashboardTitle: "Krankenhausaufnahme & Belegung",
    patientPortalTitle: "Patientenportal",
    registerFormTitle: "📝 Patientenregistrierung",
    lblRegName: "Vollständiger Name:",
    lblRegAge: "Alter:",
    lblRegGender: "Geschlecht:",
    lblRegBranch: "Bevorzugte Filiale:",
    lblRegEmail: "E-Mail-Adresse:",
    lblRegPass: "Passwort:",
    btnRegisterSubmit: "Konto registrieren"
  },
  hi: {
    homeTitle: "नेक्स्टवेव हॉस्पिटल्स",
    homeSubtitle: "लोकेशन अलगाव, बेड उपलब्धता ट्रैकिंग, और कड़े गोपनीयता ऑडिट की विशेषता वाला एक बहु-शाखा क्लिनिकल रिकॉर्ड प्रबंधक।",
    lblSimulator: "सिम्युलेटर बाईपास लॉगिन:",
    lblVerifyKeySidebar: "मरीज की गुप्त कुंजी सत्यापित करें:",
    lblPrivacyAuditorTitle: "रीयल-टाइम गोपनीयता लेखा परीक्षक",
    lblMailQueueTitle: "आउटगोइंग मेल कतार लॉग",
    btnInternships: "💼 इंटर्नशिप के लिए खुला है!",
    loginFormTitle: "🔐 सुरक्षित लॉगिन",
    lblLoginRole: "पोर्टल भूमिका चुनें:",
    lblLoginId: "ईमेल पता:",
    lblLoginPass: "पासवर्ड:",
    lblShowPass: "पासवर्ड दिखाएं",
    btnLoginSubmit: "डैशबोर्ड में प्रवेश करें",
    btnPrintRecord: "🖨️ मेडिकल रिकॉर्ड प्रिंट और डाउनलोड करें",
    adminDashboardTitle: "अस्पताल रिसेप्शन और प्रवेश",
    patientPortalTitle: "रोगी पोर्टल",
    registerFormTitle: "📝 रोगी पंजीकरण",
    lblRegName: "पूरा नाम:",
    lblRegAge: "आयु:",
    lblRegGender: "लिंग:",
    lblRegBranch: "पसंदीदा शाखा:",
    lblRegEmail: "ईमेल पता:",
    lblRegPass: "पासवर्ड:",
    btnRegisterSubmit: "खाता पंजीकृत करें"
  },
  ta: {
    homeTitle: "நெக்ஸ்ட்வேவ் மருத்துவமனைகள்",
    homeSubtitle: "இடங்களை தனிமைப்படுத்துதல், படுக்கை கிடைக்கும் கண்காணிப்பு மற்றும் கடுமையான தனியுரிமை தணிக்கைகளைக் கொண்ட பல கிளை மருத்துவப் பதிவு மேலாளர்.",
    lblSimulator: "சிமுலேட்டர் நேரடி உள்நுழைவு:",
    lblVerifyKeySidebar: "நோயாளி விசையைச் சரிபார்க்கவும்:",
    lblPrivacyAuditorTitle: "நிகழ்நேர தனியுரிமை தணிக்கையாளர்",
    lblMailQueueTitle: "வெளிறேும் மின்னஞ்சல் வரிசை",
    btnInternships: "💼 இன்டர்ன்ஷிப் வாய்ப்புகள் உள்ளன!",
    loginFormTitle: "🔐 பாதுகாப்பான உள்நுழைவு",
    lblLoginRole: "போர்டல் பாத்திரத்தைத் தேர்ந்தெடுக்கவும்:",
    lblLoginId: "மின்னஞ்சல் முகவரி:",
    lblLoginPass: "கடவுச்சொல்:",
    lblShowPass: "கடவுச்சொல்லைக் காட்டு",
    btnLoginSubmit: "டாஷ்போர்டிற்குள் செல்க",
    btnPrintRecord: "🖨️ மருத்துவ பதிவை அச்சிட்டு பதிவிறக்குக",
    adminDashboardTitle: "மருத்துவமனை வரவேற்பு மற்றும் சேர்க்கை",
    patientPortalTitle: "நோயாளி போர்டல்",
    registerFormTitle: "📝 நோயாளி பதிவு",
    lblRegName: "முழு பெயர்:",
    lblRegAge: "வயது:",
    lblRegGender: "பாலினம்:",
    lblRegBranch: "விருப்பமான கிளை:",
    lblRegEmail: "மின்னஞ்சல் முகவரி:",
    lblRegPass: "கடவுச்சொல்:",
    btnRegisterSubmit: "கணக்கை பதிவு செய்"
  },
  te: {
    homeTitle: "నెక్స్ట్‌వేవ్ హాస్పిటల్స్",
    homeSubtitle: "బ్రాంచ్ లొకేషన్ ఐసోలేషన్, పడకల లభ్యత మరియు కఠినమైన ప్రైవసీ ఆడిటింగ్‌తో కూడిన మల్టీ-బ్రాంచ్ క్లినికల్ రికార్డ్ మేనేజర్.",
    lblSimulator: "సిమ్యులేటర్ బైపాస్ లాగిన్:",
    lblVerifyKeySidebar: "పేషెంట్ కీని ధృవీకరించండి:",
    lblPrivacyAuditorTitle: "రియల్ టైమ్ ప్రైవసీ ఆడిటర్",
    lblMailQueueTitle: "అవుట్‌గోయింగ్ మెయిల్ క్యూ",
    btnInternships: "💼 ఇంటర్న్‌షిప్స్ అందుబాటులో ఉన్నాయి!",
    loginFormTitle: "🔐 సురక్షిత లాగిన్",
    lblLoginRole: "పోర్టల్ పాత్రను ఎంచుకోండి:",
    lblLoginId: "ఈమెయిల్ చిరునామా:",
    lblLoginPass: "పాస్‌వర్డ్:",
    lblShowPass: "పాస్‌వర్డ్ చూపించు",
    btnLoginSubmit: "డాష్‌బోర్డ్‌లోకి ప్రవేశించు",
    btnPrintRecord: "🖨️ మెడికల్ రికార్డును డౌన్‌లోడ్ చేసుకోండి",
    adminDashboardTitle: "హాస్పిటల్ రిసెప్షన్ మరియు అడ్మిషన్స్",
    patientPortalTitle: "పేషెంట్ పోర్టల్",
    registerFormTitle: "📝 పేషెంట్ రిజిస్ట్రేషన్",
    lblRegName: "పూర్తి పేరు:",
    lblRegAge: "వయస్సు:",
    lblRegGender: "లింగం:",
    lblRegBranch: "ప్రాధాన్యత బ్రాంచ్:",
    lblRegEmail: "ఈమెయిల్ చిరునామా:",
    lblRegPass: "పాస్‌వర్డ్:",
    btnRegisterSubmit: "ఖాతాను నమోదు చేయండి"
  },
  mr: {
    homeTitle: "नेक्स्टवेव्ह हॉस्पिटल्स",
    homeSubtitle: "स्थान अलगाव, खाटांची उपलब्धता ट्रॅकिंग आणि कडक गोपनीयता ऑडिट वैशिष्ट्यांसह मल्टि-शाखा क्लिनिकल रेकॉर्ड व्यवस्थापक.",
    lblSimulator: "सिम्युलेटर लॉगिन बायपास:",
    lblVerifyKeySidebar: "रुग्ण गुप्त की तपासा:",
    lblPrivacyAuditorTitle: "रिअल-टाइम गोपनीयता लेखापरीक्षक",
    lblMailQueueTitle: "आउटगोइंग मेल रांग लॉग",
    btnInternships: "💼 इंटर्नशिप सुरू आहे!",
    loginFormTitle: "🔐 सुरक्षित लॉगिन",
    lblLoginRole: "पोर्टल भूमिका निवडा:",
    lblLoginId: "ईमेल पत्ता:",
    lblLoginPass: "पासवर्ड:",
    lblShowPass: "पासवर्ड दाखवा",
    btnLoginSubmit: "डॅशबोर्डवर जा",
    btnPrintRecord: "🖨️ वैद्यकीय रेकॉर्ड प्रिंट आणि डाउनलोड करा",
    adminDashboardTitle: "रुग्णालय स्वागत आणि प्रवेश",
    patientPortalTitle: "रुग्ण पोर्टल",
    registerFormTitle: "📝 रुग्ण नोंदणी",
    lblRegName: "पूर्ण नाव:",
    lblRegAge: "वय:",
    lblRegGender: "लिंग:",
    lblRegBranch: "पसंदगीची शाखा:",
    lblRegEmail: "ईमेल पत्ता:",
    lblRegPass: "पासवर्ड:",
    btnRegisterSubmit: "खाते नोंदणी करा"
  }
};

const ROLE_GUIDES = {
  admin: "Admin: Reception control. Has privileges to register patients, delete staff, update locations, and allocate inpatient beds (with cross-branch fallbacks). redacting diagnostic findings and prescription orders.",
  patient: "Patient: View own clinical charts, test reports, and dispensaries. Key validation required. Can reschedule or cancel appointments and log daily medicine checklist updates.",
  doctor: "Attending Doctor: Full chart access, order pathology tests, and write prescriptions (tablets with frequency checklists + before/after food timing dropdowns) only for assigned patients.",
  assistant_doctor: "Assistant Doctor: Monitor patient everyday medicine compliance schedules. Access restricted from general medical files. Triggers call/email reminders for missed doses.",
  nurse: "Ward Nurse: Write logs and check prescriptions for admitted inpatients in their branch. Outpatient records remain restricted.",
  pharmacy: "Pharmacy: redness diagnostics details. Access active prescription orders by ID to dispense tablets/injections.",
  lab: "Lab Tech: Reviews doctor orders, performs diagnostics, and uploads scans/ECG images to patient charts."
};

// DOM Elements
const roleSelect = document.getElementById('role-select');
const identitySelect = document.getElementById('identity-select');
const activeAvatar = document.getElementById('active-avatar');
const activeRoleDisplay = document.getElementById('active-role-display');
const activeNameDisplay = document.getElementById('active-name-display');
const patientKeySection = document.getElementById('patient-key-section');
const inputPatientKey = document.getElementById('input-patient-key');
const btnVerifyKey = document.getElementById('btn-verify-key');
const auditLogList = document.getElementById('audit-log-list');
const mailLogList = document.getElementById('mail-log-list');
const btnResetDb = document.getElementById('btn-reset-db');
const privacyPolicyBanner = document.getElementById('privacy-policy-banner');
const policyTitle = document.getElementById('policy-title');
const policyDesc = document.getElementById('policy-desc');
const btnLogout = document.getElementById('btn-logout');

// View sections
const roleViews = document.querySelectorAll('.role-view');
const logoutView = document.getElementById('logout-view');
const adminView = document.getElementById('admin-view');
const patientView = document.getElementById('patient-view');
const doctorView = document.getElementById('doctor-view');
const assistantDoctorView = document.getElementById('assistant-doctor-view');
const nurseView = document.getElementById('nurse-view');
const pharmacyView = document.getElementById('pharmacy-view');
const labView = document.getElementById('lab-view');
const blockedView = document.getElementById('blocked-view');

// Initialize Controller
window.addEventListener('DOMContentLoaded', () => {
  setupEventListeners();
  translateUI('en'); // default english
  switchSimulatorRole();
  updateMailQueueDisplay();
});

// Toast alerts
function showToast(message, isSuccess = true) {
  const toast = document.getElementById('system-toast');
  const icon = document.getElementById('toast-icon');
  const msg = document.getElementById('toast-message');
  icon.textContent = isSuccess ? 'âœ…' : 'â�Œ';
  msg.textContent = message;
  toast.style.borderLeftColor = isSuccess ? 'var(--accent-emerald)' : 'var(--accent-rose)';
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3500);
}

// Translations handler
function translateUI(lang) {
  const dict = TRANSLATIONS[lang] || TRANSLATIONS['en'];
  
  // Set dropdown language value
  document.getElementById('lang-select').value = lang;
  
  // Update elements by ID
  const map = {
    'home-title': dict.homeTitle,
    'home-subtitle': dict.homeSubtitle,
    'lbl-simulator': dict.lblSimulator,
    'lbl-verify-key-sidebar': dict.lblVerifyKeySidebar,
    'lbl-privacy-auditor-title': dict.lblPrivacyAuditorTitle,
    'lbl-mail-queue-title': dict.lblMailQueueTitle,
    'btn-internships': dict.btnInternships,
    'login-form-title': dict.loginFormTitle,
    'lbl-login-role': dict.lblLoginRole,
    'lbl-login-id': dict.lblLoginId,
    'lbl-login-pass': dict.lblLoginPass,
    'lbl-show-pass': dict.lblShowPass,
    'btn-login-submit': dict.btnLoginSubmit,
    'btn-print-record': dict.btnPrintRecord,
    'admin-dashboard-title': dict.adminDashboardTitle,
    'patient-portal-title': dict.patientPortalTitle,
    'register-form-title': dict.registerFormTitle,
    'lbl-reg-name': dict.lblRegName,
    'lbl-reg-age': dict.lblRegAge,
    'lbl-reg-gender': dict.lblRegGender,
    'lbl-reg-branch': dict.lblRegBranch,
    'lbl-reg-email': dict.lblRegEmail,
    'lbl-reg-pass': dict.lblRegPass,
    'btn-register-submit': dict.btnRegisterSubmit
  };

  for (const id in map) {
    const el = document.getElementById(id);
    if (el) {
      if (el.tagName === 'INPUT' && el.type === 'submit') el.value = map[id];
      else el.textContent = map[id];
    }
  }
}

// Setup listeners
function setupEventListeners() {
  // Language select change
  document.getElementById('lang-select').addEventListener('change', (e) => {
    translateUI(e.target.value);
  });

  // Simulator role selection change
  if (roleSelect) {
    roleSelect.addEventListener('change', (e) => {
      currentRole = e.target.value;
      switchSimulatorRole();
    });
  }

  // Simulator identity selector change
  if (identitySelect) {
    identitySelect.addEventListener('change', (e) => {
      currentActorId = e.target.value;
      switchSimulatorIdentity();
    });
  }

  // Homepage Patient Registration Form submission
  const registerForm = document.getElementById('portal-register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('register-name').value.trim();
      const age = document.getElementById('register-age').value;
      const gender = document.getElementById('register-gender').value;
      const branch = document.getElementById('register-location').value;
      const email = document.getElementById('register-email').value.trim();
      const password = document.getElementById('register-password').value;

      try {
        const newPatient = window.hospitalDb.registerPatientSelf(name, age, gender, email, password, branch);
        showToast(`Registration successful! Welcome to Nxtwave Hospitals. Please log in.`, true);
        
        // Auto-fill their email on the login card
        document.getElementById('login-username').value = email;
        document.getElementById('login-password').value = password;
        
        // Clear registration fields
        document.getElementById('register-name').value = '';
        document.getElementById('register-age').value = '';
        document.getElementById('register-email').value = '';
        document.getElementById('register-password').value = '';
        
        updateMailQueueDisplay();
      } catch (err) {
        showToast(err.message, false);
      }
    });
  }

  // Sidebar verification check
  btnVerifyKey.addEventListener('click', () => {
    const enteredKey = inputPatientKey.value.trim();
    if (!enteredKey) {
      showToast('Please enter a secret key.', false);
      return;
    }
    try {
      const patient = window.hospitalDb.getPatientDataSecure(currentActorId, 'patient', currentActorId, enteredKey);
      verifiedPatientSessions.set(currentActorId, enteredKey);
      showToast('Key Verified. Access Granted.', true);
      renderActiveDashboard();
    } catch (err) {
      showToast('Invalid unique key.', false);
      window.hospitalDb.logAudit('Patient:' + currentActorId, 'Key verification failed', 'Failed', enteredKey);
      updateAuditLogDisplay();
      showBlockedScreen(err.message);
    }
  });

  // Reset database seeds
  btnResetDb.addEventListener('click', () => {
    if (confirm('Reset hospital database state to factory defaults?')) {
      window.hospitalDb.resetDatabase();
      verifiedPatientSessions.clear();
      showToast('Database reset to seeds.', true);
      switchSimulatorRole();
      updateMailQueueDisplay();
    }
  });

  // Logout button
  btnLogout.addEventListener('click', () => {
    currentRole = 'logout';
    currentActorId = null;
    roleSelect.value = 'logout';
    switchSimulatorRole();
  });

  // Homepage explore dropdown
  document.getElementById('role-details-select').addEventListener('change', (e) => {
    const role = e.target.value;
    const card = document.getElementById('role-info-card');
    const title = document.getElementById('role-info-title');
    const text = document.getElementById('role-info-text');
    
    if (role && ROLE_GUIDES[role]) {
      card.style.display = 'block';
      title.textContent = `Access Policy Guide: ${role.replace('_', ' ').toUpperCase()}`;
      text.textContent = ROLE_GUIDES[role];
    } else {
      card.style.display = 'none';
    }
  });

  // Internships highlights
  document.getElementById('btn-internships').addEventListener('click', () => {
    document.getElementById('internships-card').style.display = 'block';
  });
  document.getElementById('btn-close-internships').addEventListener('click', () => {
    document.getElementById('internships-card').style.display = 'none';
  });

  // Form login submission
  document.getElementById('portal-login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const role = document.getElementById('login-select-role').value;
    const usernameOrEmail = document.getElementById('login-username').value.trim();
    const pass = document.getElementById('login-password').value;

    try {
      const user = window.hospitalDb.loginUser(usernameOrEmail, pass, role);
      currentRole = role;
      currentActorId = user.id;
      
      // Update simulator select to match
      if (roleSelect) roleSelect.value = role;
      switchSimulatorRole();
      
      // Trigger identity selector setting
      if (identitySelect) identitySelect.value = user.id;
      switchSimulatorIdentity();

      showToast(`Welcome ${user.name}! Login successful.`, true);
      
      // Clear inputs
      document.getElementById('login-username').value = '';
      document.getElementById('login-password').value = '';
    } catch (err) {
      showToast(err.message, false);
    }
  });

  // Password visibility
  document.getElementById('login-show-pass').addEventListener('change', (e) => {
    const passInput = document.getElementById('login-password');
    passInput.type = e.target.checked ? 'text' : 'password';
  });

  // Forgot password links
  document.getElementById('link-forgot-pass').addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('password-reset-card').style.display = 'block';
    document.getElementById('forgot-password-panel').style.display = 'block';
    document.getElementById('reset-password-panel').style.display = 'none';
  });

  // Forgot password form submission
  document.getElementById('forgot-password-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('forgot-email').value.trim();
    try {
      window.hospitalDb.requestPasswordReset(email);
      showToast('Reset verification token sent to email log.', true);
      document.getElementById('forgot-email').value = '';
      updateMailQueueDisplay();
    } catch (err) {
      showToast(err.message, false);
    }
  });

  // Reset password form submission
  document.getElementById('reset-password-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('reset-token-user-id').value;
    const role = document.getElementById('reset-token-role').value;
    const token = document.getElementById('reset-code-token').value.trim();
    const newPass = document.getElementById('reset-new-password').value;

    try {
      window.hospitalDb.resetPasswordWithToken(id, role, token, newPass);
      showToast('Password updated. Please log in.', true);
      document.getElementById('password-reset-card').style.display = 'none';
      document.getElementById('reset-code-token').value = '';
      document.getElementById('reset-new-password').value = '';
    } catch (err) {
      showToast(err.message, false);
    }
  });

  // Tab selections
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', (e) => {
      const container = e.target.closest('.tab-container');
      const tabId = e.target.dataset.tab;
      
      container.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      e.target.add = e.target.classList.add('active');

      const parent = container.parentElement;
      parent.querySelectorAll('.tab-content').forEach(c => c.style.display = 'none');
      document.getElementById('tab-' + tabId).style.display = 'block';
    });
  });

  // Print clinical records
  document.getElementById('btn-print-record').addEventListener('click', () => {
    window.print();
  });

  // Patient booking form submission
  document.getElementById('patient-book-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const doctorId = document.getElementById('book-select-doctor').value;
    const date = document.getElementById('book-date').value;
    const time = document.getElementById('book-time').value;
    const reason = document.getElementById('book-reason').value.trim();

    try {
      window.hospitalDb.bookAppointment(currentActorId, doctorId, date, time, reason);
      showToast('Consultation appointment booked.', true);
      document.getElementById('book-reason').value = '';
      document.querySelector('[data-tab="pat-history"]').click();
      renderActiveDashboard();
    } catch (err) {
      showToast(err.message, false);
    }
  });

  // Reschedule Form submission
  document.getElementById('patient-reschedule-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const aptId = document.getElementById('reschedule-apt-id').value;
    const newDate = document.getElementById('reschedule-date').value;
    const newTime = document.getElementById('reschedule-time').value;

    try {
      window.hospitalDb.rescheduleAppointment(currentActorId, aptId, newDate, newTime, 'Patient:' + currentActorId);
      showToast('Appointment rescheduled.', true);
      document.getElementById('patient-reschedule-modal').style.display = 'none';
      renderActiveDashboard();
    } catch (err) {
      showToast(err.message, false);
    }
  });

  // Admin Admissions - display location bed warning
  document.getElementById('admin-select-admission').addEventListener('change', (e) => {
    const box = document.getElementById('admin-bed-allocation-box');
    box.style.display = e.target.value === 'true' ? 'block' : 'none';
    if (e.target.value === 'true') {
      updateBedAllocationAlert();
    }
  });
  document.getElementById('admin-select-admission-branch').addEventListener('change', () => {
    updateBedAllocationAlert();
  });

  // Admin Update patient records
  document.getElementById('admin-manage-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const patientId = document.getElementById('admin-manage-patient-id').value;
    const doctorId = document.getElementById('admin-select-doctor').value || null;
    const isAdmitted = document.getElementById('admin-select-admission').value === 'true';
    const targetBranch = document.getElementById('admin-select-admission-branch').value;

    try {
      // Assign doctor
      window.hospitalDb.assignDoctor(patientId, doctorId, currentActorId);
      
      // Handle admission bed allocation
      if (isAdmitted) {
        const allocation = window.hospitalDb.allocateBedSecure(patientId, targetBranch, currentActorId);
        showToast(`Inpatient admitted to ${allocation.room}. ${allocation.isCrossBranch ? 'Warning: Allocated to branch due to local congestion!' : ''}`, true);
      } else {
        window.hospitalDb.setAdmissionStatus(patientId, false, null, currentActorId);
        showToast(`Demographics and outpatient details updated successfully.`, true);
      }
      
      document.getElementById('admin-management-card').style.display = 'none';
      renderActiveDashboard();
      updateMailQueueDisplay();
    } catch (err) {
      showToast(err.message, false);
    }
  });

  // Admin add staff member
  document.getElementById('admin-add-staff-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const staffId = document.getElementById('add-staff-id').value.trim().toUpperCase();
    const name = document.getElementById('add-staff-name').value.trim();
    const role = document.getElementById('add-staff-role').value;
    const specialty = document.getElementById('add-staff-specialty').value.trim();
    const location = document.getElementById('add-staff-location').value;
    const workingHours = document.getElementById('add-staff-hours').value.trim();
    const leaveDay = document.getElementById('add-staff-leave').value;

    try {
      window.hospitalDb.addStaff({
        id: staffId, name, role, specialty, location, workingHours, leaveDay
      }, currentActorId);
      showToast(`Account created for ${name} (${staffId})`, true);
      
      // Reset inputs
      document.getElementById('add-staff-id').value = '';
      document.getElementById('add-staff-name').value = '';
      document.getElementById('add-staff-specialty').value = '';
      renderActiveDashboard();
    } catch (err) {
      showToast(err.message, false);
    }
  });

  // Admin register new patient
  document.getElementById('admin-register-patient-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('reg-pat-name').value.trim();
    const age = document.getElementById('reg-pat-age').value;
    const gender = document.getElementById('reg-pat-gender').value;
    const disease = document.getElementById('reg-pat-disease').value.trim();
    const location = document.getElementById('reg-pat-location').value;

    try {
      const p = window.hospitalDb.registerPatient(name, age, gender, disease, location, currentActorId);
      showToast(`Patient registered! Login credentials sent to Mail Log (ID: ${p.id}).`, true);
      
      // Reset inputs
      document.getElementById('reg-pat-name').value = '';
      document.getElementById('reg-pat-age').value = '';
      document.getElementById('reg-pat-disease').value = '';
      renderActiveDashboard();
      updateMailQueueDisplay();
    } catch (err) {
      showToast(err.message, false);
    }
  });

  // Filter book consultation dropdown based on patient location selection
  document.getElementById('patient-config-location').addEventListener('change', (e) => {
    try {
      window.hospitalDb.updatePatientLocation(currentActorId, e.target.value, 'Patient:' + currentActorId);
      showToast(`Location branch updated to ${e.target.value}.`, true);
      renderActiveDashboard();
    } catch (err) {
      showToast(err.message, false);
    }
  });

  // Doctor request checkup complete
  document.getElementById('btn-doctor-request-checkup').addEventListener('click', () => {
    try {
      window.hospitalDb.requestPatientCheckupComplete(activeDoctorChartPatientId, currentActorId);
      showToast('Clinical checkup complete request sent to Admin.', true);
      renderActiveDashboard();
    } catch (err) {
      showToast(err.message, false);
    }
  });

  // Nurse request discharge
  document.getElementById('btn-nurse-request-discharge').addEventListener('click', () => {
    try {
      window.hospitalDb.requestPatientDischarge(activeNurseChartPatientId, currentActorId);
      showToast('Ward discharge request sent to Admin.', true);
      renderActiveDashboard();
    } catch (err) {
      showToast(err.message, false);
    }
  });

  // Prescription builder add items
  document.getElementById('btn-add-tablet-rx').addEventListener('click', () => {
    const name = document.getElementById('rx-tablet-name').value.trim();
    const dosage = document.getElementById('rx-tablet-dosage').value.trim();
    const morning = document.getElementById('rx-tablet-m').checked;
    const afternoon = document.getElementById('rx-tablet-an').checked;
    const evening = document.getElementById('rx-tablet-e').checked;
    const beforeFood = document.getElementById('rx-tablet-food').value === 'true';

    if (!name || !dosage) {
      showToast('Specify tablet name and dosage.', false);
      return;
    }
    
    // Frequency label
    let freq = [];
    if (morning) freq.push('Morning');
    if (afternoon) freq.push('Afternoon');
    if (evening) freq.push('Evening');
    freq.push(beforeFood ? 'Before Food' : 'After Food');

    tempTablets.push({
      name, dosage, frequency: freq.join(', '), morning, afternoon, evening, beforeFood
    });

    // Reset
    document.getElementById('rx-tablet-name').value = '';
    document.getElementById('rx-tablet-dosage').value = '';
    renderPrescriptionBuilders();
  });

  document.getElementById('btn-add-saline-rx').addEventListener('click', () => {
    const type = document.getElementById('rx-saline-type').value.trim();
    const volume = document.getElementById('rx-saline-vol').value.trim();
    const rate = document.getElementById('rx-saline-rate').value.trim();
    if (!type || !volume || !rate) {
      showToast('Specify saline details.', false);
      return;
    }
    tempSalines.push({ type, volume, rate });
    document.getElementById('rx-saline-type').value = '';
    document.getElementById('rx-saline-vol').value = '';
    document.getElementById('rx-saline-rate').value = '';
    renderPrescriptionBuilders();
  });

  document.getElementById('btn-add-injection-rx').addEventListener('click', () => {
    const name = document.getElementById('rx-injection-name').value.trim();
    const dosage = document.getElementById('rx-injection-dosage').value.trim();
    const morning = document.getElementById('rx-injection-m').checked;
    const afternoon = document.getElementById('rx-injection-an').checked;
    const evening = document.getElementById('rx-injection-e').checked;

    if (!name || !dosage) {
      showToast('Specify injection details.', false);
      return;
    }
    let freq = [];
    if (morning) freq.push('Morning');
    if (afternoon) freq.push('Afternoon');
    if (evening) freq.push('Evening');

    tempInjections.push({
      name, dosage, frequency: freq.join(', '), morning, afternoon, evening
    });

    document.getElementById('rx-injection-name').value = '';
    document.getElementById('rx-injection-dosage').value = '';
    renderPrescriptionBuilders();
  });

  // Doctor save prescription
  document.getElementById('btn-save-prescription').addEventListener('click', () => {
    if (tempTablets.length === 0 && tempSalines.length === 0 && tempInjections.length === 0) {
      showToast('Prescription builder is empty.', false);
      return;
    }
    const instructions = document.getElementById('rx-instructions').value.trim();
    try {
      window.hospitalDb.addPrescription(activeDoctorChartPatientId, currentActorId, {
        tablets: tempTablets, saline: tempSalines, injections: tempInjections, instructions
      });
      showToast('Prescription saved and compliance tracker loaded.', true);
      tempTablets = [];
      tempSalines = [];
      tempInjections = [];
      document.getElementById('rx-instructions').value = '';
      renderPrescriptionBuilders();
      document.querySelector('[data-tab="doc-chart-history"]').click();
      renderActiveDashboard();
    } catch (err) {
      showToast(err.message, false);
    }
  });

  // Doctor order lab test
  document.getElementById('doctor-lab-order-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const testName = document.getElementById('doctor-select-test').value;
    try {
      window.hospitalDb.orderLabTest(activeDoctorChartPatientId, currentActorId, testName);
      showToast(`Pathology order generated: ${testName}`, true);
      document.querySelector('[data-tab="doc-chart-history"]').click();
      renderActiveDashboard();
    } catch (err) {
      showToast(err.message, false);
    }
  });

  // Pharmacy query search
  document.getElementById('pharmacy-search-form').addEventListener('submit', (e) => {
    e.preventDefault();
    searchedPharmacyPatientId = document.getElementById('pharmacy-search-id').value.trim().toUpperCase();
    renderPharmacyResults();
  });

  // Lab Technician report submission
  document.getElementById('lab-report-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const patientId = document.getElementById('lab-submit-patient-id').value;
    const testId = document.getElementById('lab-submit-test-id').value;
    const result = document.getElementById('lab-report-result').value.trim();
    const scanImage = document.getElementById('lab-select-scan-image').value;

    try {
      window.hospitalDb.submitLabReport(patientId, testId, result, scanImage, currentActorId);
      showToast('Lab report uploaded with scan attachment.', true);
      activeLabTestPatientId = null;
      activeLabTestId = null;
      document.getElementById('lab-report-result').value = '';
      document.getElementById('lab-upload-panel').style.display = 'none';
      document.getElementById('lab-empty-panel').style.display = 'flex';
      renderActiveDashboard();
    } catch (err) {
      showToast(err.message, false);
    }
  });

  // Nurse daily log submission
  document.getElementById('nurse-log-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const type = document.getElementById('nurse-select-type').value;
    let details = {};

    if (type === 'tablet') {
      const tabletName = document.getElementById('nurse-input-tablet-name').value.trim();
      const timeGiven = document.getElementById('nurse-input-tablet-time').value.trim();
      if (!tabletName || !timeGiven) return showToast('Fill tablet fields.', false);
      details = { tabletName, timeGiven };
    } else if (type === 'saline') {
      const bottleNumber = parseInt(document.getElementById('nurse-input-saline-bottle').value);
      const timeStarted = document.getElementById('nurse-input-saline-start').value.trim();
      const timeCompleted = document.getElementById('nurse-input-saline-complete').value.trim();
      const duration = document.getElementById('nurse-input-saline-duration').value.trim();
      const volumeDispensed = document.getElementById('nurse-input-saline-vol').value.trim();
      
      if (!timeStarted || !timeCompleted || !duration || !volumeDispensed) return showToast('Fill saline fields.', false);
      details = { bottleNumber, timeStarted, timeCompleted, duration, volumeDispensed };
    } else if (type === 'injection') {
      const injectionName = document.getElementById('nurse-input-injection-name').value.trim();
      const timeGiven = document.getElementById('nurse-input-injection-time').value.trim();
      if (!injectionName || !timeGiven) return showToast('Fill injection fields.', false);
      details = { injectionName, timeGiven };
    }

    try {
      window.hospitalDb.logNurseAction(activeNurseChartPatientId, currentActorId, type, details);
      showToast('Daily log details recorded.', true);
      document.getElementById('nurse-input-tablet-name').value = '';
      document.getElementById('nurse-input-tablet-time').value = '';
      document.getElementById('nurse-input-saline-start').value = '';
      document.getElementById('nurse-input-saline-complete').value = '';
      document.getElementById('nurse-input-saline-duration').value = '';
      document.getElementById('nurse-input-saline-vol').value = '';
      document.getElementById('nurse-input-injection-name').value = '';
      document.getElementById('nurse-input-injection-time').value = '';
      renderActiveDashboard();
    } catch (err) {
      showToast(err.message, false);
    }
  });
}

// Update Bed warning for Admitting Reception
function updateBedAllocationAlert() {
  const branchSelect = document.getElementById('admin-select-admission-branch');
  const alertText = document.getElementById('admin-bed-allocation-notice');
  const branch = window.hospitalDb.getBranch(branchSelect.value);
  
  if (!branch) {
    alertText.textContent = '';
    return;
  }

  const vacant = branch.totalBeds - branch.occupiedBeds;
  if (vacant <= 0) {
    alertText.innerHTML = `âš ï¸� <strong>Alert: ${branch.name} is FULL.</strong> Submitting admission will activate our cross-branch bed routing fallback.`;
    alertText.style.color = 'var(--accent-rose)';
  } else {
    alertText.innerHTML = `ðŸŸ¢ Branch has ${vacant} vacant beds available for inpatient allocation.`;
    alertText.style.color = 'var(--accent-emerald)';
  }
}

// Outgoing Mail Logs display
function updateMailQueueDisplay() {
  const logs = window.hospitalDb.getMailQueue();
  mailLogList.innerHTML = '';
  
  if (logs.length === 0) {
    mailLogList.innerHTML = '<span style="color:var(--text-muted); font-size:0.75rem; padding:0.5rem; text-align:center;">No emails dispatched.</span>';
    return;
  }

  logs.forEach(mail => {
    const card = document.createElement('div');
    card.className = 'audit-log-card';
    card.style.borderLeft = '3px solid var(--accent-cyan)';
    
    // Highlight Password reset link
    let bodyHtml = mail.body.replace(/\n/g, '<br>');
    if (mail.type === 'password_reset') {
      const resetLink = `javascript:openResetModal('${mail.userId}', '${mail.userRole}', '${mail.actionToken}')`;
      bodyHtml = mail.body.replace(/\[Reset Password Link\]\((.*?)\)/, `<a href="${resetLink}" style="color:var(--accent-amber); font-weight:700; text-decoration:underline;">Click Here to Reset Password</a>`);
    }

    card.innerHTML = `
      <div style="font-weight:600; font-size:0.7rem; color:var(--text-secondary);">
        TO: <span style="color:var(--accent-cyan);">${mail.to}</span>
      </div>
      <div style="font-weight:700; font-size:0.8rem; margin:0.25rem 0;">SUB: ${mail.subject}</div>
      <div style="font-size:0.75rem; color:var(--text-muted); padding:0.35rem; background:rgba(0,0,0,0.15); border-radius:4px; margin-top:0.25rem; word-break:break-all;">
        ${bodyHtml}
      </div>
      <div style="font-size:0.65rem; color:var(--text-muted); text-align:right; margin-top:0.25rem;">
        ${new Date(mail.timestamp).toLocaleTimeString()}
      </div>
    `;
    mailLogList.appendChild(card);
  });
}

// Global scope link bindings for password reset from simulated emails
window.openResetModal = function(id, role, token) {
  document.getElementById('password-reset-card').style.display = 'block';
  document.getElementById('forgot-password-panel').style.display = 'none';
  document.getElementById('reset-password-panel').style.display = 'block';

  document.getElementById('reset-token-user-id').value = id;
  document.getElementById('reset-token-role').value = role;
  document.getElementById('reset-code-token').value = token;
  showToast('Mail Reset link clicked! Verification token loaded.', true);
};

// Switch bypass simulated login dropdowns
function switchSimulatorRole() {
  patientKeySection.style.display = 'none';
  
  if (currentRole === 'logout') {
    identitySelect.style.display = 'none';
    btnLogout.style.display = 'none';
    currentActorId = null;
    
    // Hide sidebar user card details
    document.getElementById('sidebar-user-card').style.display = 'none';
    privacyPolicyBanner.style.display = 'none';
    renderActiveDashboard();
    return;
  }

  // Show sidebar components
  document.getElementById('sidebar-user-card').style.display = 'block';
  privacyPolicyBanner.style.display = 'flex';
  btnLogout.style.display = 'inline-block';
  identitySelect.style.display = 'inline-block';

  identitySelect.innerHTML = '';

  if (currentRole === 'admin') {
    identitySelect.style.display = 'none';
    currentActorId = 'admin-reception';
  } else if (currentRole === 'patient') {
    const list = window.hospitalDb.getAllPatientsRaw();
    list.forEach(p => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = `${p.name} (${p.id})`;
      identitySelect.appendChild(opt);
    });
    currentActorId = identitySelect.value;
  } else if (currentRole === 'doctor') {
    const list = window.hospitalDb.getDoctors();
    list.forEach(d => {
      const opt = document.createElement('option');
      opt.value = d.id;
      opt.textContent = `${d.name} (${d.specialty})`;
      identitySelect.appendChild(opt);
    });
    currentActorId = identitySelect.value;
  } else if (currentRole === 'assistant_doctor') {
    const list = window.hospitalDb.getAssistantDoctors();
    list.forEach(ad => {
      const opt = document.createElement('option');
      opt.value = ad.id;
      opt.textContent = `${ad.name} (${ad.location})`;
      identitySelect.appendChild(opt);
    });
    currentActorId = identitySelect.value;
  } else if (currentRole === 'nurse') {
    const list = window.hospitalDb.getNurses();
    list.forEach(n => {
      const opt = document.createElement('option');
      opt.value = n.id;
      opt.textContent = `${n.name} (${n.location})`;
      identitySelect.appendChild(opt);
    });
    currentActorId = identitySelect.value;
  } else if (currentRole === 'pharmacy') {
    const list = window.hospitalDb.getPharmacists();
    list.forEach(p => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = `${p.name} (${p.location})`;
      identitySelect.appendChild(opt);
    });
    currentActorId = identitySelect.value;
  } else if (currentRole === 'lab') {
    const list = window.hospitalDb.getLabAssistants();
    list.forEach(l => {
      const opt = document.createElement('option');
      opt.value = l.id;
      opt.textContent = `${l.name} (${l.location})`;
      identitySelect.appendChild(opt);
    });
    currentActorId = identitySelect.value;
  }

  switchSimulatorIdentity();
}

function switchSimulatorIdentity() {
  activeDoctorChartPatientId = null;
  activeNurseChartPatientId = null;
  searchedPharmacyPatientId = null;
  activeLabTestPatientId = null;
  activeLabTestId = null;

  document.getElementById('doctor-patient-chart').style.display = 'none';
  document.getElementById('doctor-dashboard-main').style.display = 'block';
  document.getElementById('nurse-patient-chart').style.display = 'none';
  document.getElementById('nurse-dashboard-main').style.display = 'block';
  document.getElementById('pharmacy-rx-results').style.display = 'none';
  document.getElementById('lab-upload-panel').style.display = 'none';
  document.getElementById('lab-empty-panel').style.display = 'flex';

  let avatarInitial = '?';
  let nameLabel = 'Guest Session';
  let roleLabel = 'LOGGED OUT';

  if (currentRole === 'admin') {
    avatarInitial = 'A';
    nameLabel = 'Reception Admin';
    roleLabel = 'ADMIN';
  } else if (currentRole === 'patient') {
    const p = window.hospitalDb.getAllPatientsRaw().find(x => x.id === currentActorId);
    if (p) {
      avatarInitial = p.name.charAt(0);
      nameLabel = p.name;
      roleLabel = `PATIENT (${p.id})`;
      patientKeySection.style.display = 'block';
      inputPatientKey.value = p.uniqueKey;
    }
  } else if (currentRole === 'doctor') {
    const d = window.hospitalDb.getDoctor(currentActorId);
    if (d) {
      avatarInitial = 'Dr';
      nameLabel = d.name;
      roleLabel = `DOCTOR (${d.specialty})`;
    }
  } else if (currentRole === 'assistant_doctor') {
    const ad = window.hospitalDb.getAssistantDoctor(currentActorId);
    if (ad) {
      avatarInitial = 'AD';
      nameLabel = ad.name;
      roleLabel = `ASSISTANT DOCTOR (${ad.location})`;
    }
  } else if (currentRole === 'nurse') {
    const n = window.hospitalDb.getNurse(currentActorId);
    if (n) {
      avatarInitial = 'N';
      nameLabel = n.name;
      roleLabel = `NURSE (${n.location})`;
    }
  } else if (currentRole === 'pharmacy') {
    const ph = window.hospitalDb.getPharmacists().find(x => x.id === currentActorId);
    if (ph) {
      avatarInitial = 'P';
      nameLabel = ph.name;
      roleLabel = `PHARMACY (${ph.location})`;
    }
  } else if (currentRole === 'lab') {
    const l = window.hospitalDb.getLabAssistants().find(x => x.id === currentActorId);
    if (l) {
      avatarInitial = 'L';
      nameLabel = l.name;
      roleLabel = `LAB TECH (${l.location})`;
    }
  }

  activeAvatar.textContent = avatarInitial;
  activeRoleDisplay.textContent = roleLabel;
  activeNameDisplay.textContent = nameLabel;

  updatePrivacyPolicyBanner();
  updateAuditLogDisplay();
  renderActiveDashboard();
}

function updatePrivacyPolicyBanner() {
  const policy = PRIVACY_POLICIES[currentRole] || { title: 'Security Redacted', desc: 'Secure medical portal' };
  policyTitle.textContent = policy.title;
  policyDesc.textContent = policy.desc;
}

const PRIVACY_POLICIES = {
  admin: {
    title: "Reception Administration Security Policy",
    desc: "Admin users have billing/scheduling access only. Demographics are visible to assign doctors, but clinical reports, prescriptions, and nurse logs are strictly encrypted and hidden."
  },
  patient: {
    title: "Patient Self-Access Information Policy",
    desc: "Patients have full read access to their own medical logs, prescriptions, and diagnostic files. Self-access requires authentication with a unique secret patient key."
  },
  doctor: {
    title: "Doctor Patient Relationship Security Policy",
    desc: "Doctors can only view medical files of patients currently assigned to them by administration. Attempting to view unassigned patient files triggers an immediate security blockade."
  },
  assistant_doctor: {
    title: "Assistant Doctor compliance Policy",
    desc: "Assistant Doctors monitor patient everyday compliance checklists. Access is restricted from general patient diagnostic records, test scans, and complete prescriptions history."
  },
  nurse: {
    title: "Nurse Inpatient Ward Security Policy",
    desc: "Nurses have operational access to clinical records and treatment logs only for patients currently admitted to the hospital. Discharged or outpatient files are restricted."
  },
  pharmacy: {
    title: "Pharmacy Dispensing Privacy Policy",
    desc: "Pharmacy staff can query prescription orders by Patient ID. For patient confidentiality, diagnostic reports, treatment reasons, and clinical history are entirely hidden."
  },
  lab: {
    title: "Laboratory Diagnostic Security Policy",
    desc: "Lab assistants have access to patient test orders only when a doctor has explicitly ordered a pending lab test. General records and prescriptions are restricted."
  }
};

function updateAuditLogDisplay() {
  const logs = window.hospitalDb.getAuditLogs();
  auditLogList.innerHTML = '';
  
  logs.slice(0, 10).forEach(log => {
    const isSuccess = log.status === 'Success';
    const timeStr = new Date(log.timestamp).toLocaleTimeString();
    
    const card = document.createElement('div');
    card.className = 'audit-log-card';
    card.innerHTML = `
      <div class="audit-header">
        <span class="audit-actor">${log.actor}</span>
        <span class="audit-status ${isSuccess ? 'success' : 'denied'}">${log.status}</span>
      </div>
      <div class="audit-action">${log.action}</div>
      <div class="audit-time">${timeStr}</div>
    `;
    auditLogList.appendChild(card);
  });
}

// Router: Swaps dashboard visibility
function renderActiveDashboard() {
  roleViews.forEach(v => v.style.display = 'none');
  
  if (currentRole === 'logout') {
    logoutView.style.display = 'block';
  } else if (currentRole === 'admin') {
    adminView.style.display = 'block';
    renderAdminDashboard();
  } else if (currentRole === 'patient') {
    patientView.style.display = 'block';
    renderPatientDashboard();
  } else if (currentRole === 'doctor') {
    doctorView.style.display = 'block';
    renderDoctorDashboard();
  } else if (currentRole === 'assistant_doctor') {
    assistantDoctorView.style.display = 'block';
    renderAssistantDoctorDashboard();
  } else if (currentRole === 'nurse') {
    nurseView.style.display = 'block';
    renderNurseDashboard();
  } else if (currentRole === 'pharmacy') {
    pharmacyView.style.display = 'block';
    renderPharmacyDashboard();
  } else if (currentRole === 'lab') {
    labView.style.display = 'block';
    renderLabDashboard();
  }
}

function showBlockedScreen(message) {
  roleViews.forEach(v => v.style.display = 'none');
  blockedView.style.display = 'block';
  document.getElementById('blocked-msg').textContent = message;
  updateAuditLogDisplay();
}

// ==================== ADMIN VIEW ====================
function renderAdminDashboard() {
  const patients = window.hospitalDb.getAllPatientsRaw();
  const doctors = window.hospitalDb.getDoctors();
  const tbody = document.getElementById('admin-patient-table-body');
  tbody.innerHTML = '';

  patients.forEach(p => {
    const secureData = window.hospitalDb.getPatientDataSecure(p.id, 'admin', currentActorId);
    const doctor = doctors.find(d => d.id === secureData.assignedDoctorId);
    
    // Assignment status formatted badge
    const docDisplay = doctor 
      ? `<span class="badge badge-emerald" style="font-size:0.75rem;">Doctor Assigned: ${doctor.name}</span>`
      : `<span class="badge badge-rose" style="font-size:0.75rem;">Unassigned</span>`;
    
    // Admitted status formatted badge
    const admittedDisplay = secureData.isAdmitted
      ? `<span class="badge badge-cyan" style="font-size:0.75rem;">Admitted (${secureData.admittedRoom})</span>`
      : `<span class="badge badge-rose" style="font-size:0.75rem;">Outpatient</span>`;

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${secureData.id}</strong></td>
      <td>${secureData.name} (${secureData.age} ${secureData.gender})</td>
      <td><strong>${secureData.location}</strong></td>
      <td>${docDisplay}</td>
      <td>${admittedDisplay}</td>
      <td>
        <button class="table-action-btn" onclick="openAdminManage('${secureData.id}')">Manage</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  // Render Bed occupancy visual grids
  const bedGrid = document.getElementById('admin-bed-monitor-grid');
  bedGrid.innerHTML = '';
  window.hospitalDb.getBranches().forEach(b => {
    const vacant = b.totalBeds - b.occupiedBeds;
    const isFull = vacant === 0;
    
    const card = document.createElement('div');
    card.style.background = isFull ? 'rgba(244,63,94,0.05)' : 'rgba(16,185,129,0.05)';
    card.style.border = `1px solid ${isFull ? 'rgba(244,63,94,0.2)' : 'rgba(16,185,129,0.2)'}`;
    card.style.borderRadius = '8px';
    card.style.padding = '0.75rem';
    
    card.innerHTML = `
      <div style="font-weight:600; font-size:0.8rem; color:var(--text-primary);">${b.name}</div>
      <div style="font-size:0.75rem; color:var(--text-secondary); margin-top:0.25rem;">
        Occupied: <strong>${b.occupiedBeds} / ${b.totalBeds} Beds</strong><br>
        Status: ${isFull ? '<span style="color:var(--accent-rose); font-weight:700;">FULL</span>' : `<span style="color:var(--accent-emerald); font-weight:700;">${vacant} VACANT</span>`}
      </div>
    `;
    bedGrid.appendChild(card);
  });

  // Render Staff List
  const staffTbody = document.getElementById('admin-staff-table-body');
  staffTbody.innerHTML = '';
  
  const allStaff = [
    ...window.hospitalDb.getDoctors().map(x => ({ ...x, role: 'doctor' })),
    ...window.hospitalDb.getAssistantDoctors().map(x => ({ ...x, role: 'assistant_doctor' })),
    ...window.hospitalDb.getNurses().map(x => ({ ...x, role: 'nurse' })),
    ...window.hospitalDb.getPharmacists().map(x => ({ ...x, role: 'pharmacy' })),
    ...window.hospitalDb.getLabAssistants().map(x => ({ ...x, role: 'lab' }))
  ];

  allStaff.forEach(st => {
    const statusText = st.role === 'doctor' ? getDoctorStatusText(st) : '<span class="badge badge-emerald">Active</span>';
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${st.id}</strong></td>
      <td>${st.name}</td>
      <td><span class="badge badge-indigo" style="font-size:0.65rem;">${st.role.replace('_', ' ').toUpperCase()}</span></td>
      <td><strong>${st.location || 'Central'}</strong></td>
      <td style="font-size:0.75rem; color:var(--text-secondary);">${st.workingHours || 'Standard'} | Leave: ${st.leaveDay || 'Sun'} | ${statusText}</td>
      <td>
        <button class="table-action-btn" style="color:var(--accent-rose);" onclick="deleteStaffMember('${st.id}')">Delete</button>
      </td>
    `;
    staffTbody.appendChild(tr);
  });

  // Update Admin Requests list
  const reqList = document.getElementById('admin-requests-list');
  reqList.innerHTML = '';
  let count = 0;
  patients.forEach(p => {
    const secure = window.hospitalDb.getPatientDataSecure(p.id, 'admin', currentActorId);
    (secure.adminRequests || []).forEach(r => {
      count++;
      const item = document.createElement('div');
      item.className = 'history-item';
      item.style.borderLeft = '3px solid var(--accent-amber)';
      
      let actionBtn = '';
      if (r.type === 'doctor_checkup_complete') {
        actionBtn = `<button class="btn" style="padding:0.25rem 0.5rem; font-size:0.7rem; background:linear-gradient(135deg,var(--accent-emerald),rgba(16,185,129,0.8)); margin-right:0.25rem;" onclick="resolveAdminReq('${p.id}', '${r.id}', 'complete_checkup')">Acknowledge Checkup</button>`;
      } else if (r.type === 'nurse_ready_discharge') {
        actionBtn = `<button class="btn" style="padding:0.25rem 0.5rem; font-size:0.7rem; background:linear-gradient(135deg,var(--accent-cyan),rgba(6,182,212,0.8)); margin-right:0.25rem;" onclick="resolveAdminReq('${p.id}', '${r.id}', 'discharge')">Confirm Discharge</button>`;
      }

      item.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.75rem;">
          <strong style="color:var(--accent-amber);">${r.type === 'doctor_checkup_complete' ? 'ðŸ©º Checkup Done' : 'ðŸ›Œ Discharge Ready'}</strong>
          <span style="color:var(--text-muted);">${new Date(r.timestamp).toLocaleTimeString()}</span>
        </div>
        <div style="font-size:0.75rem; margin:0.35rem 0; color:var(--text-secondary);">
          Patient: <strong>${secure.name} (${secure.id})</strong><br>
          Requested By: ${r.requestedBy}
        </div>
        <div style="display:flex;">
          ${actionBtn}
          <button class="btn btn-secondary" style="padding:0.25rem 0.5rem; font-size:0.7rem;" onclick="resolveAdminReq('${p.id}', '${r.id}', 'dismiss')">Dismiss</button>
        </div>
      `;
      reqList.appendChild(item);
    });
  });

  if (count === 0) {
    reqList.innerHTML = '<span style="color:var(--text-muted); font-size:0.75rem; padding:0.5rem; text-align:center;">No pending clinic alerts.</span>';
  }
}

window.openAdminManage = function(patientId) {
  const p = window.hospitalDb.getAllPatientsRaw().find(x => x.id === patientId);
  if (!p) return;

  document.getElementById('admin-management-card').style.display = 'block';
  document.getElementById('admin-manage-patient-name').textContent = p.name;
  document.getElementById('admin-manage-patient-id').value = p.id;
  
  // Populate doctor select
  const docSelect = document.getElementById('admin-select-doctor');
  docSelect.innerHTML = '<option value="">-- No Assigned Doctor --</option>';
  window.hospitalDb.getDoctors().forEach(d => {
    const opt = document.createElement('option');
    opt.value = d.id;
    opt.textContent = `${d.name} (${d.specialty} - ${d.location})`;
    if (p.assignedDoctorId === d.id) opt.selected = true;
    docSelect.appendChild(opt);
  });

  // Admission status
  const admissionSelect = document.getElementById('admin-select-admission');
  admissionSelect.value = p.isAdmitted ? 'true' : 'false';
  
  const box = document.getElementById('admin-bed-allocation-box');
  box.style.display = p.isAdmitted ? 'block' : 'none';

  // Populate branch admission options
  const branchSelect = document.getElementById('admin-select-admission-branch');
  branchSelect.innerHTML = '';
  window.hospitalDb.getBranches().forEach(b => {
    const opt = document.createElement('option');
    opt.value = b.name.split(' ')[0]; // E.g. "Downtown"
    opt.textContent = b.name;
    if (p.admittedBranch === opt.value || p.location === opt.value) opt.selected = true;
    branchSelect.appendChild(opt);
  });

  updateBedAllocationAlert();
};

window.deleteStaffMember = function(staffId) {
  if (confirm(`Are you sure you want to delete staff member ${staffId}?`)) {
    try {
      window.hospitalDb.deleteStaff(staffId, currentActorId);
      showToast('Staff member removed successfully.', true);
      renderAdminDashboard();
    } catch (err) {
      showToast(err.message, false);
    }
  }
};

window.resolveAdminReq = function(patientId, requestId, action) {
  try {
    window.hospitalDb.resolveAdminRequest(patientId, requestId, action, currentActorId);
    showToast('Alert request resolved.', true);
    renderAdminDashboard();
  } catch (err) {
    showToast(err.message, false);
  }
};


// ==================== PATIENT VIEW ====================
function renderPatientDashboard() {
  if (!verifiedPatientSessions.has(currentActorId)) {
    showBlockedScreen('Verification Required: Please enter your patient security key in the sidebar card to unlock clinical records.');
    return;
  }

  let patient;
  try {
    const key = verifiedPatientSessions.get(currentActorId);
    patient = window.hospitalDb.getPatientDataSecure(currentActorId, 'patient', currentActorId, key);
  } catch (err) {
    showBlockedScreen(err.message);
    return;
  }

  // Set selected location dropdown value in settings
  document.getElementById('patient-config-location').value = patient.location || 'Downtown';

  // 1. Render Patient Profile Card
  const doctors = window.hospitalDb.getDoctors();
  const doctor = doctors.find(d => d.id === patient.assignedDoctorId);

  // Appointment dates
  const nextApt = patient.appointments[0];
  const aptDoc = nextApt ? doctors.find(d => d.id === nextApt.doctorId) : null;
  const aptDisplay = nextApt 
    ? `${nextApt.date} at ${nextApt.time} (with ${aptDoc ? aptDoc.name : 'Attending'})`
    : 'None scheduled';

  // Admitted status display (strictly conditional)
  const admissionHtml = patient.isAdmitted
    ? `<div class="patient-meta-item">
        <span class="meta-label">Bed Admission</span>
        <span class="meta-val" style="color:var(--accent-cyan);">ADMITTED (${patient.admittedRoom})</span>
       </div>`
    : '';

  // Assigned Nurse display
  const nurseHtml = (patient.isAdmitted && patient.assignedNurseId)
    ? `<div class="patient-meta-item">
        <span class="meta-label">Ward Nurse</span>
        <span class="meta-val" style="color:var(--accent-emerald);">${window.hospitalDb.getNurse(patient.assignedNurseId).name}</span>
       </div>`
    : '';

  const profileCard = document.getElementById('patient-profile-card');
  profileCard.innerHTML = `
    <div class="patient-profile-info">
      <div class="patient-avatar-large">${patient.name.charAt(0)}</div>
      <div>
        <h2 style="font-size: 1.5rem;">${patient.name} (${patient.age} ${patient.gender})</h2>
        <span style="font-size: 0.8rem; color: var(--text-secondary);">Location Branch: <strong>${patient.location}</strong></span>
      </div>
    </div>
    <div class="patient-meta-grid">
      <div class="patient-meta-item">
        <span class="meta-label">Patient ID</span>
        <span class="meta-val">${patient.id}</span>
      </div>
      <div class="patient-meta-item">
        <span class="meta-label">Attending Status</span>
        <span class="meta-val">${doctor ? `Consultation Doctor: <span class="badge badge-emerald">${doctor.name}</span>` : 'Unassigned'}</span>
      </div>
      <div class="patient-meta-item">
        <span class="meta-label">Next Scheduled Consultation</span>
        <span class="meta-val">${aptDisplay}</span>
      </div>
      ${admissionHtml}
      ${nurseHtml}
      <div class="patient-meta-item">
        <span class="meta-label">Security Key</span>
        <span class="meta-val" style="color:var(--accent-indigo); font-family:monospace;">${patient.uniqueKey}</span>
      </div>
    </div>
  `;

  // 2. Render Diagnostic scans and pathology reports
  const reportsList = document.getElementById('patient-reports-list');
  reportsList.innerHTML = '';
  if (patient.reports.length === 0) {
    reportsList.innerHTML = '<p style="color:var(--text-muted); font-size:0.85rem; padding:1rem;">No reports available.</p>';
  } else {
    patient.reports.forEach(r => {
      const isCompleted = r.status === 'Completed';
      const doc = doctors.find(d => d.id === r.doctorId);
      
      const item = document.createElement('div');
      item.className = 'history-item';
      
      // Render mock scan attachment preview if present
      let scanPreview = '';
      if (isCompleted && r.scanUrl) {
        scanPreview = `
          <div style="margin-top:0.75rem; padding: 0.5rem; background: rgba(255,255,255,0.02); border:1px solid var(--border-color); border-radius:6px;">
            <div style="font-size: 0.65rem; color: var(--accent-cyan); font-weight:700; margin-bottom:0.25rem;">ðŸ“¸ SCAN ATTACHMENT PREVIEW</div>
            <div style="width:100%; height:120px; background:#1e293b; border-radius:4px; display:flex; align-items:center; justify-content:center; border:1px dashed var(--accent-cyan);">
              <span style="font-size:0.8rem; color:var(--text-secondary); font-family:monospace;">[Digital File: ${r.scanUrl}]</span>
            </div>
          </div>
        `;
      }

      item.innerHTML = `
        <div class="history-item-header">
          <span class="history-title" style="color:var(--accent-cyan);">${r.testName}</span>
          <span class="badge ${isCompleted ? 'badge-emerald' : 'badge-amber'}">${r.status}</span>
        </div>
        <div style="font-size:0.75rem; color:var(--text-muted); margin-bottom:0.5rem;">
          Ordered by ${doc ? doc.name : 'Attending'} | Date: ${r.orderedDate}
        </div>
        <div style="background:rgba(0,0,0,0.2); padding:0.5rem 0.75rem; border-radius:6px; font-size:0.8rem;">
          <strong>Interpretation:</strong> ${isCompleted ? r.result : 'Processing in diagnostics department.'}
        </div>
        ${scanPreview}
      `;
      reportsList.appendChild(item);
    });
  }

  // 3. Render appointments with cancel/reschedule buttons
  const aptList = document.getElementById('patient-appointments-list');
  aptList.innerHTML = '';
  if (patient.appointments.length === 0) {
    aptList.innerHTML = '<span style="color:var(--text-muted); font-size:0.85rem; padding:0.5rem;">No consultations scheduled.</span>';
  } else {
    patient.appointments.forEach(apt => {
      const doc = doctors.find(d => d.id === apt.doctorId);
      const item = document.createElement('div');
      item.className = 'history-item';
      item.innerHTML = `
        <div class="history-item-header">
          <strong style="color:var(--accent-cyan); font-size:0.85rem;">Consultation</strong>
          <span class="badge badge-cyan">${apt.date} at ${apt.time}</span>
        </div>
        <div style="font-size:0.75rem; color:var(--text-secondary); margin:0.35rem 0;">
          Physician: ${doc ? doc.name : 'Unknown'}<br>
          Reason: <em>"${apt.reason}"</em>
        </div>
        <div style="display:flex; gap:0.25rem;">
          <button class="btn btn-secondary" style="padding:0.25rem 0.5rem; font-size:0.7rem;" onclick="openRescheduleModal('${apt.id}')">Reschedule</button>
          <button class="btn btn-secondary btn-danger" style="padding:0.25rem 0.5rem; font-size:0.7rem; border-color:var(--accent-rose);" onclick="cancelApt('${apt.id}')">Cancel</button>
        </div>
      `;
      aptList.appendChild(item);
    });
  }

  // 4. Populate consultation doctor list (Filtered by Patient Location branch!)
  const bookDocSelect = document.getElementById('book-select-doctor');
  bookDocSelect.innerHTML = '';
  
  // Filter doctors that belong to the patient's branch
  const filteredDoctors = doctors.filter(d => d.location === patient.location);
  
  if (filteredDoctors.length === 0) {
    bookDocSelect.innerHTML = '<option value="">-- No Doctors Available in your Branch --</option>';
  } else {
    filteredDoctors.forEach(d => {
      const opt = document.createElement('option');
      opt.value = d.id;
      opt.textContent = `${d.name} (${d.specialty})`;
      bookDocSelect.appendChild(opt);
    });
    updateBookDocScheduleInfo(bookDocSelect.value);
  }

  // 5. Render Medication Compliance checklist
  renderPatientComplianceLogs(patient);

  // 6. Render Prescriptions list
  renderPatientRxList(patient);
}

function renderPatientComplianceLogs(patient) {
  const container = document.getElementById('pat-compliance-checklist-container');
  container.innerHTML = '';
  
  const todayStr = new Date().toISOString().split('T')[0];
  document.getElementById('pat-compliance-date').textContent = todayStr;

  const logs = patient.medicationCompliance[todayStr] || {};
  const timeSlots = ['morning', 'afternoon', 'evening'];
  
  let scheduledCount = 0;

  timeSlots.forEach(slot => {
    const item = logs[slot];
    if (item && item.scheduled) {
      scheduledCount++;
      const slotCard = document.createElement('div');
      slotCard.style.display = 'flex';
      slotCard.style.alignItems = 'center';
      slotCard.style.justifyContent = 'space-between';
      slotCard.style.background = 'rgba(255,255,255,0.02)';
      slotCard.style.border = '1px solid var(--border-color)';
      slotCard.style.borderRadius = '8px';
      slotCard.style.padding = '0.75rem 1rem';
      
      const isTaken = item.taken === true;
      const takenBadge = item.taken === null
        ? '<span class="badge badge-amber">Awaiting Check</span>'
        : (isTaken ? '<span class="badge badge-emerald">Dose Taken</span>' : '<span class="badge badge-rose">Missed</span>');

      const foodNotice = item.beforeFood !== undefined
        ? `(${item.beforeFood ? 'Before Food - BF' : 'After Food - AF'})`
        : '';

      slotCard.innerHTML = `
        <div>
          <strong style="text-transform:uppercase; color:var(--accent-cyan); font-size:0.8rem;">${slot}: </strong>
          <span style="font-size:0.85rem; font-weight:600;">${item.name}</span>
          <span style="font-size:0.75rem; color:var(--text-muted); margin-left:0.5rem;">${foodNotice}</span>
        </div>
        <div style="display:flex; align-items:center; gap:1rem;">
          ${takenBadge}
          <label style="display:flex; align-items:center; gap:0.25rem; font-size:0.8rem; cursor:pointer;">
            <input type="checkbox" style="width:auto;" ${isTaken ? 'checked' : ''} onchange="toggleMedCompliance('${slot}', this.checked)"> Mark Taken
          </label>
        </div>
      `;
      container.appendChild(slotCard);
    }
  });

  if (scheduledCount === 0) {
    container.innerHTML = '<span style="color:var(--text-muted); font-size:0.8rem; text-align:center; padding:1.5rem;">No medications scheduled on compliance sheet for today.</span>';
  }
}

window.toggleMedCompliance = function(slot, checked) {
  const todayStr = new Date().toISOString().split('T')[0];
  try {
    window.hospitalDb.updateMedicationCompliance(currentActorId, todayStr, slot, checked, 'Patient:' + currentActorId);
    showToast(`Compliance updated for ${slot} dose.`, true);
    renderPatientDashboard();
  } catch (err) {
    showToast(err.message, false);
  }
};

window.openRescheduleModal = function(aptId) {
  document.getElementById('patient-reschedule-modal').style.display = 'flex';
  document.getElementById('reschedule-apt-id').value = aptId;
};

window.cancelApt = function(aptId) {
  if (confirm('Cancel this consultation appointment?')) {
    try {
      window.hospitalDb.cancelAppointment(currentActorId, aptId, 'Patient:' + currentActorId);
      showToast('Appointment cancelled.', true);
      renderPatientDashboard();
    } catch (err) {
      showToast(err.message, false);
    }
  }
};

function renderPatientRxList(patient) {
  const rxList = document.getElementById('patient-prescriptions-list');
  rxList.innerHTML = '';
  if (patient.prescriptions.length === 0) {
    rxList.innerHTML = '<p style="color: var(--text-muted); font-size: 0.85rem; padding: 1rem;">No prescriptions issued.</p>';
    return;
  }
  
  patient.prescriptions.forEach(rx => {
    const doc = window.hospitalDb.getDoctor(rx.doctorId);
    const item = document.createElement('div');
    item.className = 'history-item';
    item.innerHTML = `
      <div class="history-item-header">
        <span style="font-weight:600; color:var(--accent-emerald);">Prescription ID: ${rx.id}</span>
        <span class="badge ${rx.status === 'Dispensed' ? 'badge-emerald' : 'badge-amber'}">${rx.status}</span>
      </div>
      <div style="font-size: 0.75rem; color: var(--text-muted); margin-bottom: 0.5rem;">
        Issued by: ${doc ? doc.name : 'Attending Doctor'} on ${rx.date}
      </div>
      
      <div class="row">
        ${rx.tablets.length > 0 ? `
          <div class="col-12" style="flex: 1; min-width: 200px;">
            <h4 class="rx-section-title">Tablets / Capsule Doses</h4>
            <ul class="rx-item-list">
              ${rx.tablets.map(t => `<li><strong>${t.name} ${t.dosage}</strong> - ${t.frequency} (${t.beforeFood ? 'Before Food' : 'After Food'})</li>`).join('')}
            </ul>
          </div>
        ` : ''}
        ${rx.saline.length > 0 ? `
          <div class="col-12" style="flex: 1; min-width: 200px;">
            <h4 class="rx-section-title">IV Infusion Saline</h4>
            <ul class="rx-item-list">
              ${rx.saline.map(s => `<li><strong>${s.type} ${s.volume}</strong>: ${s.rate}</li>`).join('')}
            </ul>
          </div>
        ` : ''}
        ${rx.injections.length > 0 ? `
          <div class="col-12" style="flex: 1; min-width: 200px;">
            <h4 class="rx-section-title">Injections</h4>
            <ul class="rx-item-list">
              ${rx.injections.map(i => `<li><strong>${i.name} ${i.dosage}</strong> - ${i.frequency}</li>`).join('')}
            </ul>
          </div>
        ` : ''}
      </div>
      <div style="margin-top:0.5rem; font-size:0.75rem; color:var(--text-secondary); border-top:1px dashed var(--border-color); padding-top:0.25rem;">
        Instructions: ${rx.instructions}
      </div>
    `;
    rxList.appendChild(item);
  });
}


// ==================== DOCTOR PORTAL RENDERING ====================
function renderDoctorDashboard() {
  const patients = window.hospitalDb.getAllPatientsRaw();
  if (activeDoctorChartPatientId) {
    renderDoctorPatientChart();
  } else {
    const tbody = document.getElementById('doctor-patients-table-body');
    tbody.innerHTML = '';
    
    patients.forEach(p => {
      const isAssigned = p.assignedDoctorId === currentActorId;
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${p.id}</strong></td>
        <td>${p.name}</td>
        <td>${p.age} Yrs / ${p.gender}</td>
        <td><span class="badge ${p.isAdmitted ? 'badge-cyan' : 'badge-rose'}">${p.isAdmitted ? 'Admitted' : 'Outpatient'}</span></td>
        <td>
          <button class="btn" style="padding:0.35rem 0.75rem; font-size:0.75rem;" onclick="openDoctorChart('${p.id}')">
            ${isAssigned ? 'ðŸ”“ View Patient File' : 'ðŸ”’ Request Access'}
          </button>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }
}

window.openDoctorChart = function(patientId) {
  activeDoctorChartPatientId = patientId;
  renderDoctorDashboard();
};

function renderDoctorPatientChart() {
  document.getElementById('doctor-dashboard-main').style.display = 'none';
  document.getElementById('doctor-patient-chart').style.display = 'block';

  let patient;
  try {
    patient = window.hospitalDb.getPatientDataSecure(activeDoctorChartPatientId, 'doctor', currentActorId);
  } catch (err) {
    showBlockedScreen(err.message);
    return;
  }

  // Renders chart strip
  const strip = document.getElementById('doctor-chart-patient-strip');
  strip.innerHTML = `
    <div class="patient-profile-info">
      <div class="patient-avatar-large">${patient.name.charAt(0)}</div>
      <div>
        <h2 style="font-size: 1.5rem;">${patient.name}</h2>
        <span style="font-size: 0.8rem; color: var(--accent-indigo);">Attending Physician Medical Chart</span>
      </div>
    </div>
    <div class="patient-meta-grid">
      <div class="patient-meta-item">
        <span class="meta-label">Patient ID</span>
        <span class="meta-val">${patient.id}</span>
      </div>
      <div class="patient-meta-item">
        <span class="meta-label">Disease Diagnosis</span>
        <span class="meta-val" style="color:var(--accent-rose);">${patient.disease}</span>
      </div>
      <div class="patient-meta-item">
        <span class="meta-label">Bed Status</span>
        <span class="meta-val">${patient.isAdmitted ? 'Admitted (' + patient.admittedRoom + ')' : 'Outpatient'}</span>
      </div>
      <div class="patient-meta-item">
        <span class="meta-label">Attending Branch</span>
        <span class="meta-val">${patient.location}</span>
      </div>
    </div>
  `;

  // Render diagnostics reports
  const reportsList = document.getElementById('doctor-chart-reports-list');
  reportsList.innerHTML = '';
  patient.reports.forEach(r => {
    const isCompleted = r.status === 'Completed';
    const item = document.createElement('div');
    item.className = 'history-item';
    
    let scanHtml = '';
    if (isCompleted && r.scanUrl) {
      scanHtml = `
        <div style="margin-top:0.5rem; background:#1e293b; padding:0.5rem; border:1px solid var(--border-color); border-radius:4px; text-align:center;">
          <span style="font-size:0.7rem; color:var(--accent-cyan); font-family:monospace;">[Attached Scan: ${r.scanUrl}]</span>
        </div>
      `;
    }

    item.innerHTML = `
      <div class="history-item-header">
        <span class="history-title" style="color:var(--accent-cyan);">${r.testName}</span>
        <span class="badge ${isCompleted ? 'badge-emerald' : 'badge-amber'}">${r.status}</span>
      </div>
      <div style="font-size:0.75rem; color:var(--text-muted); margin-bottom:0.25rem;">
        Ordered Date: ${r.orderedDate} ${isCompleted ? `| Uploaded by ${r.uploadedBy} on ${r.date}` : ''}
      </div>
      <div style="background:rgba(0,0,0,0.15); padding:0.5rem; border-radius:4px; font-size:0.8rem;">
        <strong>Findings:</strong> ${isCompleted ? r.result : 'Diagnostics pending.'}
      </div>
      ${scanHtml}
    `;
    reportsList.appendChild(item);
  });

  // Render Nurse timelines
  const timeline = document.getElementById('doctor-chart-nurse-timeline');
  timeline.innerHTML = '';
  if (patient.nurseLogs.length === 0) {
    timeline.innerHTML = '<span style="color:var(--text-muted); font-size:0.8rem;">No daily nurse charts recorded.</span>';
  } else {
    patient.nurseLogs.forEach(log => {
      const node = document.createElement('div');
      node.className = `timeline-node ${log.type}`;
      let text = '';
      if (log.type === 'tablet') text = `Tablet: ${log.details.tabletName} given at ${log.details.timeGiven}`;
      else if (log.type === 'saline') text = `Saline Bottle #${log.details.bottleNumber} Infusion complete (${log.details.volumeDispensed}, started ${log.details.timeStarted}, took ${log.details.duration})`;
      else if (log.type === 'injection') text = `Injection: ${log.details.injectionName} given at ${log.details.timeGiven}`;

      node.innerHTML = `
        <span class="timeline-time">${new Date(log.timestamp).toLocaleTimeString()}</span>
        <span class="timeline-title">${log.type.toUpperCase()}</span>
        <span class="timeline-desc">${text}</span>
      `;
      timeline.appendChild(node);
    });
  }

  renderPrescriptionBuilders();
}

function renderPrescriptionBuilders() {
  const tabList = document.getElementById('rx-tablets-builder-list');
  tabList.innerHTML = '';
  tempTablets.forEach((t, idx) => {
    const div = document.createElement('div');
    div.className = 'builder-item';
    div.innerHTML = `
      <span>ðŸ’Š <strong>${t.name} ${t.dosage}</strong> - ${t.frequency}</span>
      <button class="remove-builder-item" onclick="removeRxBuilderItem('tablet', ${idx})">Ã—</button>
    `;
    tabList.appendChild(div);
  });

  const salineList = document.getElementById('rx-salines-builder-list');
  salineList.innerHTML = '';
  tempSalines.forEach((s, idx) => {
    const div = document.createElement('div');
    div.className = 'builder-item';
    div.innerHTML = `
      <span>ðŸ’§ <strong>${s.type} ${s.volume}</strong> at rate of ${s.rate}</span>
      <button class="remove-builder-item" onclick="removeRxBuilderItem('saline', ${idx})">Ã—</button>
    `;
    salineList.appendChild(div);
  });

  const injectionList = document.getElementById('rx-injections-builder-list');
  injectionList.innerHTML = '';
  tempInjections.forEach((i, idx) => {
    const div = document.createElement('div');
    div.className = 'builder-item';
    div.innerHTML = `
      <span>ðŸ’‰ <strong>${i.name} ${i.dosage}</strong> - ${i.frequency}</span>
      <button class="remove-builder-item" onclick="removeRxBuilderItem('injection', ${idx})">Ã—</button>
    `;
    injectionList.appendChild(div);
  });
}

window.removeRxBuilderItem = function(type, index) {
  if (type === 'tablet') tempTablets.splice(index, 1);
  else if (type === 'saline') tempSalines.splice(index, 1);
  else if (type === 'injection') tempInjections.splice(index, 1);
  renderPrescriptionBuilders();
};


// ==================== ASSISTANT DOCTOR VIEW ====================
function renderAssistantDoctorDashboard() {
  const list = window.hospitalDb.getPatientsWithMedications();
  const tbody = document.getElementById('ast-compliance-table-body');
  tbody.innerHTML = '';

  const todayStr = new Date().toISOString().split('T')[0];

  list.forEach(p => {
    const complianceLogs = p.medicationCompliance[todayStr] || {};
    
    // Build badges for morning, afternoon, night doses
    let morningBadge = '<span class="badge badge-rose">M: None</span>';
    let afternoonBadge = '<span class="badge badge-rose">AN: None</span>';
    let eveningBadge = '<span class="badge badge-rose">E: None</span>';

    let hasMissed = false;
    let checkSlots = [];

    if (complianceLogs.morning && complianceLogs.morning.scheduled) {
      const taken = complianceLogs.morning.taken;
      morningBadge = taken === true ? '<span class="badge badge-emerald">M: OK</span>' : (taken === false ? '<span class="badge badge-rose">M: Missed</span>' : '<span class="badge badge-amber">M: Unchecked</span>');
      if (taken !== true) { hasMissed = true; checkSlots.push('morning'); }
    }
    if (complianceLogs.afternoon && complianceLogs.afternoon.scheduled) {
      const taken = complianceLogs.afternoon.taken;
      afternoonBadge = taken === true ? '<span class="badge badge-emerald">AN: OK</span>' : (taken === false ? '<span class="badge badge-rose">AN: Missed</span>' : '<span class="badge badge-amber">AN: Unchecked</span>');
      if (taken !== true) { hasMissed = true; checkSlots.push('afternoon'); }
    }
    if (complianceLogs.evening && complianceLogs.evening.scheduled) {
      const taken = complianceLogs.evening.taken;
      eveningBadge = taken === true ? '<span class="badge badge-emerald">E: OK</span>' : (taken === false ? '<span class="badge badge-rose">E: Missed</span>' : '<span class="badge badge-amber">E: Unchecked</span>');
      if (taken !== true) { hasMissed = true; checkSlots.push('evening'); }
    }

    // Alert controls
    let alertControls = '<span style="color:var(--accent-emerald); font-weight:600;">âœ“ Fully Compliant</span>';
    if (hasMissed) {
      const slotsParam = checkSlots.join(',');
      alertControls = `
        <div style="display:flex; gap:0.25rem;">
          <button class="btn btn-secondary" style="padding:0.25rem 0.5rem; font-size:0.7rem; border-color:var(--accent-amber); color:var(--accent-amber);" onclick="triggerComplianceAlert('${p.id}', 'call', '${slotsParam}')">ðŸ“ž Call Patient</button>
          <button class="btn btn-secondary" style="padding:0.25rem 0.5rem; font-size:0.7rem; border-color:var(--accent-cyan); color:var(--accent-cyan);" onclick="triggerComplianceAlert('${p.id}', 'email', '${slotsParam}')">ðŸ“§ Email Alert</button>
        </div>
      `;
    }

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${p.id}</strong></td>
      <td>${p.name} (${p.email})</td>
      <td><strong>${p.location}</strong></td>
      <td>
        <div style="display:flex; gap:0.25rem;">
          ${morningBadge}
          ${afternoonBadge}
          ${eveningBadge}
        </div>
      </td>
      <td>${alertControls}</td>
    `;
    tbody.appendChild(tr);
  });
}

window.triggerComplianceAlert = function(patientId, channel, slotString) {
  const slots = slotString.split(',');
  try {
    slots.forEach(slot => {
      window.hospitalDb.triggerMedicationAlert(patientId, slot, channel, currentActorId);
    });
    showToast(`Medicine compliance warning alert dispatched via ${channel.toUpperCase()}.`, true);
    renderAssistantDoctorDashboard();
    updateMailQueueDisplay();
  } catch (err) {
    showToast(err.message, false);
  }
};


// ==================== NURSE VIEW ====================
function renderNurseDashboard() {
  const patients = window.hospitalDb.getAllPatientsRaw();
  if (activeNurseChartPatientId) {
    renderNursePatientChart();
  } else {
    const tbody = document.getElementById('nurse-patients-table-body');
    tbody.innerHTML = '';
    
    // Filter admitted patients for nurse workspace
    patients.forEach(p => {
      const isAdmitted = p.isAdmitted;
      const doctor = window.hospitalDb.getDoctor(p.assignedDoctorId);
      
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${p.id}</strong></td>
        <td>${p.name}</td>
        <td><span class="badge ${isAdmitted ? 'badge-cyan' : 'badge-rose'}">${isAdmitted ? p.admittedRoom : 'Outpatient'}</span></td>
        <td><span class="badge badge-indigo">${p.disease}</span></td>
        <td>${doctor ? doctor.name : 'Unassigned'}</td>
        <td>
          <button class="btn" style="padding:0.35rem 0.75rem; font-size:0.75rem;" onclick="openNurseChart('${p.id}')">
            ${isAdmitted ? 'ðŸ”“ Manage Daily Logs' : 'ðŸ”’ View Files'}
          </button>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }
}

window.openNurseChart = function(patientId) {
  activeNurseChartPatientId = patientId;
  renderNurseDashboard();
};

function renderNursePatientChart() {
  document.getElementById('nurse-dashboard-main').style.display = 'none';
  document.getElementById('nurse-patient-chart').style.display = 'block';

  let patient;
  try {
    patient = window.hospitalDb.getPatientDataSecure(activeNurseChartPatientId, 'nurse', currentActorId);
  } catch (err) {
    showBlockedScreen(err.message);
    return;
  }

  const strip = document.getElementById('nurse-chart-patient-strip');
  strip.innerHTML = `
    <div class="patient-profile-info">
      <div class="patient-avatar-large">${patient.name.charAt(0)}</div>
      <div>
        <h2 style="font-size: 1.5rem;">${patient.name}</h2>
        <span style="font-size: 0.8rem; color: var(--accent-emerald);">Ward Clinical Nurse Chart</span>
      </div>
    </div>
    <div class="patient-meta-grid">
      <div class="patient-meta-item">
        <span class="meta-label">Patient ID</span>
        <span class="meta-val">${patient.id}</span>
      </div>
      <div class="patient-meta-item">
        <span class="meta-label">Location Branch</span>
        <span class="meta-val">${patient.location}</span>
      </div>
      <div class="patient-meta-item">
        <span class="meta-label">Ward bed</span>
        <span class="meta-val" style="color:var(--accent-cyan);">${patient.admittedRoom}</span>
      </div>
      <div class="patient-meta-item">
        <span class="meta-label">Attending Doctor</span>
        <span class="meta-val">${patient.assignedDoctorId ? window.hospitalDb.getDoctor(patient.assignedDoctorId).name : 'Unassigned'}</span>
      </div>
    </div>
  `;

  // Prescription orders list
  const rxList = document.getElementById('nurse-chart-rx-list');
  rxList.innerHTML = '';
  patient.prescriptions.forEach(rx => {
    if (rx.status !== 'Active') return;
    
    const div = document.createElement('div');
    div.className = 'history-item';
    div.innerHTML = `
      <div style="font-weight:600; font-size:0.8rem; color:var(--accent-emerald); margin-bottom:0.5rem;">Active Medication Order (ID: ${rx.id})</div>
      <div class="row">
        ${rx.tablets.length > 0 ? `
          <div style="flex:1; min-width:150px;">
            <span style="font-size:0.7rem; color:var(--accent-cyan); font-weight:700;">TABLETS:</span>
            <ul style="font-size:0.75rem; list-style:circle; margin-left:1rem;">
              ${rx.tablets.map(t => `<li><strong>${t.name} ${t.dosage}</strong> - ${t.frequency}</li>`).join('')}
            </ul>
          </div>
        ` : ''}
        ${rx.saline.length > 0 ? `
          <div style="flex:1; min-width:150px;">
            <span style="font-size:0.7rem; color:var(--accent-cyan); font-weight:700;">SALINES:</span>
            <ul style="font-size:0.75rem; list-style:circle; margin-left:1rem;">
              ${rx.saline.map(s => `<li><strong>${s.type} ${s.volume}</strong>: rate ${s.rate}</li>`).join('')}
            </ul>
          </div>
        ` : ''}
        ${rx.injections.length > 0 ? `
          <div style="flex:1; min-width:150px;">
            <span style="font-size:0.7rem; color:var(--accent-cyan); font-weight:700;">INJECTIONS:</span>
            <ul style="font-size:0.75rem; list-style:circle; margin-left:1rem;">
              ${rx.injections.map(i => `<li><strong>${i.name} ${i.dosage}</strong> - ${i.frequency}</li>`).join('')}
            </ul>
          </div>
        ` : ''}
      </div>
      <div style="font-size:0.75rem; color:var(--text-secondary); margin-top:0.5rem;">Instructions: ${rx.instructions}</div>
    `;
    rxList.appendChild(div);
  });

  if (rxList.children.length === 0) {
    rxList.innerHTML = '<span style="color:var(--text-muted); font-size:0.8rem;">No active medications orders.</span>';
  }

  // Nurse Timeline logs
  const timeline = document.getElementById('nurse-chart-logs-timeline');
  timeline.innerHTML = '';
  patient.nurseLogs.forEach(log => {
    const node = document.createElement('div');
    node.className = `timeline-node ${log.type}`;
    let text = '';
    if (log.type === 'tablet') text = `Tablet: ${log.details.tabletName} given at ${log.details.timeGiven}`;
    else if (log.type === 'saline') text = `Saline Bottle #${log.details.bottleNumber} infusion complete (${log.details.volumeDispensed}, started ${log.details.timeStarted}, duration ${log.details.duration})`;
    else if (log.type === 'injection') text = `Injection: ${log.details.injectionName} given at ${log.details.timeGiven}`;

    node.innerHTML = `
      <span class="timeline-time">${new Date(log.timestamp).toLocaleTimeString()} (Nurse: ${log.nurseId})</span>
      <span class="timeline-title">${log.type.toUpperCase()}</span>
      <span class="timeline-desc">${text}</span>
    `;
    timeline.appendChild(node);
  });
}

// ==================== PHARMACY VIEW ====================
function renderPharmacyDashboard() {
  const container = document.getElementById('pharmacy-rx-results');
  if (searchedPharmacyPatientId) {
    renderPharmacyResults();
  } else {
    container.style.display = 'none';
  }
}

function renderPharmacyResults() {
  const container = document.getElementById('pharmacy-rx-results');
  container.innerHTML = '';
  container.style.display = 'block';

  try {
    const patientData = window.hospitalDb.getPatientDataSecure(searchedPharmacyPatientId, 'pharmacy', currentActorId);
    let cards = '';
    
    if (patientData.prescriptions.length === 0) {
      cards = '<span style="color:var(--text-muted); padding:1rem; font-size:0.85rem;">No active prescriptions found.</span>';
    } else {
      patientData.prescriptions.forEach(rx => {
        const isActive = rx.status === 'Active';
        cards += `
          <div class="card" style="margin-bottom:1rem;">
            <div class="card-header">
              <h3 class="card-title">Order ID: ${rx.id}</h3>
              <span class="badge ${isActive ? 'badge-amber' : 'badge-emerald'}">${rx.status}</span>
            </div>
            <div class="row">
              ${rx.tablets.length > 0 ? `
                <div style="flex:1; min-width:150px; margin-top:0.5rem;">
                  <span style="font-size:0.7rem; color:var(--accent-cyan); font-weight:700;">TABLETS:</span>
                  <ul style="font-size:0.8rem; list-style:circle; margin-left:1rem;">
                    ${rx.tablets.map(t => `<li><strong>${t.name} ${t.dosage}</strong> - ${t.frequency} (${t.beforeFood ? 'Before Food' : 'After Food'})</li>`).join('')}
                  </ul>
                </div>
              ` : ''}
              ${rx.saline.length > 0 ? `
                <div style="flex:1; min-width:150px; margin-top:0.5rem;">
                  <span style="font-size:0.7rem; color:var(--accent-cyan); font-weight:700;">SALINE:</span>
                  <ul style="font-size:0.8rem; list-style:circle; margin-left:1rem;">
                    ${rx.saline.map(s => `<li><strong>${s.type} ${s.volume}</strong>: ${s.rate}</li>`).join('')}
                  </ul>
                </div>
              ` : ''}
              ${rx.injections.length > 0 ? `
                <div style="flex:1; min-width:150px; margin-top:0.5rem;">
                  <span style="font-size:0.7rem; color:var(--accent-cyan); font-weight:700;">INJECTIONS:</span>
                  <ul style="font-size:0.8rem; list-style:circle; margin-left:1rem;">
                    ${rx.injections.map(i => `<li><strong>${i.name} ${i.dosage}</strong> - ${i.frequency}</li>`).join('')}
                  </ul>
                </div>
              ` : ''}
            </div>
            <div style="font-size:0.75rem; color:var(--text-secondary); margin-top:0.75rem; border-top:1px dashed var(--border-color); padding-top:0.25rem;">
              Usage: ${rx.instructions}
            </div>
            ${isActive ? `
              <button class="btn" style="width:100%; margin-top:1rem;" onclick="dispenseMed('${patientData.id}', '${rx.id}')">Dispense Medication</button>
            ` : `<div style="text-align:center; color:var(--accent-emerald); font-weight:600; font-size:0.8rem; margin-top:0.75rem;">âœ… Dispensed</div>`}
          </div>
        `;
      });
    }

    container.innerHTML = `
      <div class="patient-profile-strip" style="background:rgba(16,185,129,0.05); border-color:rgba(16,185,129,0.2);">
        <div>
          <span style="font-size:0.7rem; color:var(--text-secondary);">Searched Patient ID</span>
          <h3>${patientData.name} (${patientData.id})</h3>
        </div>
        <div style="font-size:0.75rem; border:1px dashed var(--accent-rose); padding:0.5rem; border-radius:4px; max-width:250px;">
          ðŸ›¡ï¸� <strong>Privacy Redacted:</strong> Reports and diagnostics notes are hidden from Pharmacy.
        </div>
      </div>
      <div>${cards}</div>
    `;
  } catch (err) {
    container.innerHTML = `
      <div class="blocked-screen" style="max-width:100%; margin:0;">
        <h3 class="blocked-title">Search Failed</h3>
        <p class="blocked-msg">${err.message}</p>
      </div>
    `;
    window.hospitalDb.logAudit('Pharmacy', 'Search failed', 'Failed', searchedPharmacyPatientId);
    updateAuditLogDisplay();
  }
}

window.dispenseMed = function(patientId, rxId) {
  try {
    window.hospitalDb.dispensePrescription(patientId, rxId);
    showToast('Prescription dispensed.', true);
    renderPharmacyResults();
  } catch (err) {
    showToast(err.message, false);
  }
};


// ==================== LAB PORTAL ====================
function renderLabDashboard() {
  const pending = window.hospitalDb.getPatientsWithPendingTests();
  const worklist = document.getElementById('lab-worklist-container');
  worklist.innerHTML = '';

  if (pending.length === 0) {
    worklist.innerHTML = '<span style="color:var(--text-muted); font-size:0.85rem; padding:1.5rem; text-align:center;">No pending diagnostics tests in hospital.</span>';
  } else {
    pending.forEach(p => {
      p.pendingTests.forEach(t => {
        const item = document.createElement('div');
        item.className = 'history-item';
        item.innerHTML = `
          <div class="history-item-header">
            <span class="history-title" style="color:var(--accent-cyan);">${t.testName}</span>
            <span class="badge badge-amber">Pending</span>
          </div>
          <div style="font-size:0.75rem; color:var(--text-secondary); margin-top:0.25rem; margin-bottom:0.5rem;">
            Patient: <strong>${p.name}</strong> (${p.id})<br>
            Order ID: ${t.id}
          </div>
          <button class="btn btn-secondary" onclick="openLabTestUpload('${p.id}', '${t.id}', '${t.testName}', '${p.name}')" style="font-size:0.75rem; padding:0.4rem 0.75rem; width:100%;">
            ðŸ”¬ Perform Diagnostic Scan
          </button>
        `;
        worklist.appendChild(item);
      });
    });
  }
}

window.openLabTestUpload = function(patientId, testId, testName, patientName) {
  activeLabTestPatientId = patientId;
  activeLabTestId = testId;

  document.getElementById('lab-empty-panel').style.display = 'none';
  document.getElementById('lab-upload-panel').style.display = 'block';

  document.getElementById('lab-test-patient-name').textContent = patientName;
  document.getElementById('lab-test-patient-id').textContent = patientId;
  document.getElementById('lab-test-name').textContent = testName;

  document.getElementById('lab-submit-patient-id').value = patientId;
  document.getElementById('lab-submit-test-id').value = testId;

  document.getElementById('lab-report-result').value = `Pathology Lab Findings for ${testName}:\n- Parameters Checked: \n- Result value: \n- Remarks: `;
};
