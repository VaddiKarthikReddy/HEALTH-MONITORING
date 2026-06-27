# AURA Secure: Patient Medical History & Privacy Portal

A modern, responsive, and secure single-page Patient Medical History System implementing strict Role-Based Access Control (RBAC) and privacy policy checks. The application operates with a self-contained local database inside the browser's `localStorage`, keeping state persistent across page refreshes.

---

## 🚀 How to Run the Application
1. Open the project folder `C:\Users\karth\.gemini\antigravity\scratch\patient-medical-system`.
2. Locate `index.html`.
3. **Double-click `index.html`** to open it directly in any web browser (Google Chrome, Microsoft Edge, Mozilla Firefox, or Safari).
   * *Note: No web server (like Node.js, python, or npm) is required, since all modules load as standard local script tags to bypass local CORS rules.*

---

## 🔑 Demo Access Credentials (Pre-Seeded Data)

You can switch roles instantly using the **Simulator Login** switcher in the top-right header:

### 1. Admin (Receptionist)
* **Access ID**: `admin-reception` (Select **Admin (Reception)** from the role dropdown)
* **Privileges**: Can view general patient demographics (Name, Age, Gender, Disease Tag), assign doctors, and admit or discharge patients.
* **Privacy Boundary**: Cannot view laboratory results, doctor prescriptions, clinical instructions, or nurse daily charts.

### 2. Patients
* **Select "Patient (My Records)" in the role dropdown and choose one from the identity selector:**
  1. **John Doe** (`PAT-001`) — Secret Key: `key-111` *(Admitted in Cardiac Ward Room 305B, Assigned Doctor: Dr. Sarah Jenkins)*
  2. **Jane Smith** (`PAT-002`) — Secret Key: `key-222` *(Outpatient, Assigned Doctor: Dr. Marcus Vance)*
  3. **Michael Scott** (`PAT-003`) — Secret Key: `key-333` *(Outpatient, Unassigned)*
* **Privileges**: Full access to view their own diagnostic reports, active prescriptions, appointments, and book consultations.
* **Privacy Boundary**: Accessing records requires entering the patient's unique **Secret Key** in the sidebar. Patients cannot view other patients' records.

### 3. Doctors
* **Select "Doctor (Clinical Access)" in the role dropdown and choose one from the identity selector:**
  1. **Dr. Sarah Jenkins** (`DOC-001`) — Specialty: Cardiology
  2. **Dr. Marcus Vance** (`DOC-002`) — Specialty: Neurology
  3. **Dr. Helen Cho** (`DOC-003`) — Specialty: Pediatrics
* **Privileges**: View medical history/reports, add prescriptions (Tablets, Injections, Saline), and order laboratory tests for assigned patients.
* **Privacy Boundary**: Can only view medical records if the patient is currently assigned to them. Clicking "Open Chart" on unassigned patients will trigger a red "Access Denied" screen.

### 4. Nurses
* **Select "Nurse (Ward Logs)" in the role dropdown and choose one from the identity selector:**
  1. **Nurse Emily Rose** (`NUR-001`) — Ward: General Ward
  2. **Nurse David Miller** (`NUR-002`) — Ward: ICU / Cardiac Ward
* **Privileges**: View medication sheets and log daily treatments (Tablets given, Saline volume/duration, Injections given) for admitted patients.
* **Privacy Boundary**: Can only view records and write logs if the patient is currently admitted (Inpatient). Access to outpatients is blocked.

### 5. Pharmacy
* **Select "Pharmacy (Dispenser)" in the role dropdown.**
* **Privileges**: Search for a patient using their Patient ID (e.g. `PAT-001`) to view active prescription sheets and mark them as dispensed.
* **Privacy Boundary**: Hidden diagnostic reports, doctor logs, clinical reasons, and admission records.

### 6. Lab Assistants
* **Select "Lab Assistant (Diagnostics)" in the role dropdown.**
* **Privileges**: View pending lab tests ordered by doctors, fill in diagnostic findings, and upload reports.
* **Privacy Boundary**: Restricted to seeing patient information *only* when there is an active pending lab test. Cannot see prescriptions or nurse logs.

---

## 🔒 Privacy Scenarios Verification Walkthrough

To verify the strict privacy filters, trace these workflows sequentially:

### Scenario 1: Admin Data Segregation
1. Log in as **Admin (Reception)**.
2. Observe the Patient Registry table. You can see general info like `Acute Angina` or `Chronic Migraine` and assign doctors.
3. Observe that there are no buttons or tabs to view medical reports or daily treatment charts. The data is secured.

### Scenario 2: Doctor Privacy Boundaries
1. Log in as **Doctor: Dr. Sarah Jenkins** (Cardiology).
2. Look at the patients list. Note that **John Doe** (`PAT-001`) is assigned to you, but **Jane Smith** (`PAT-002`) is assigned to Dr. Marcus Vance.
3. Click **View Patient File** for **John Doe**. The file opens successfully. You can review his ECG, see the Troponin test order, write a prescription, or check the nurse logs.
4. Click **Back to Patients List** and click **Request Access** on **Jane Smith** (`PAT-002`).
5. **Result**: The screen blocks immediately with an **Access Denied** message, indicating you are not the assigned physician. This block is audited in the **Real-Time Privacy Auditor** log in the left sidebar.

### Scenario 3: Nurse Admitted-Only Access
1. Log in as **Nurse Emily Rose**.
2. Note that **John Doe** (`PAT-001`) is admitted, but **Jane Smith** (`PAT-002`) is an outpatient.
3. Click **Manage Daily Logs** on **John Doe**. Access is granted. Enter a saline log:
   * Select *Saline IV Infusion*.
   * Input: Bottle `2`, Time Started: `02:00 PM`, Completed: `04:00 PM`, Duration: `2 hours`, Volume: `500ml`. Click **Save Log Entry**.
   * Note the timeline updates instantly showing the new saline log.
4. Click **Back to Ward** and click **View Files** on **Jane Smith** (`PAT-002`).
5. **Result**: Access is blocked because Jane Smith is not currently admitted.

### Scenario 4: Lab Diagnostic Order Flow
1. Log in as **Doctor: Dr. Sarah Jenkins**. Click **View Patient File** on **John Doe**.
2. Go to the **Order Lab Tests** tab. Order a test for `Basic Metabolic Panel (BMP)` and click **Order Test**.
3. Now log in as **Lab Assistant**. You will see the pending BMP test order in the Lab Worklist.
4. Click **Perform Diagnostic & Upload**. Fill in the findings and click **Submit**.
5. Log back in as **Dr. Sarah Jenkins**, open John Doe's chart, and verify the BMP report is now visible under **Diagnostic Reports**.

### Scenario 5: Pharmacy Prescription Isolation
1. Log in as **Pharmacy**.
2. In the search box, enter `PAT-001` and click **Search**.
3. Note that the active prescriptions are fully visible (tablets, saline details, injections, and usage comments) and you can mark them as dispensed.
4. Note that the patient's ECG reports, lab diagnostics, nurse logs, and disease history are completely hidden.

---

## 🛠️ State Persistence
All actions are logged in the **Real-Time Privacy Auditor** widget in the left sidebar. If you wish to wipe the local database clean and return to the default seeded records, click the **Reset Database Seeds** button at the bottom of the left sidebar.
