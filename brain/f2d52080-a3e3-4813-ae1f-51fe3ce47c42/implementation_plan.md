# Transition to Nxtwave Hospitals & Secure Portal Upgrades

This plan details the transition of the application from AURA Health to **Nxtwave Hospitals**, setting up custom admin credentials, adding patient self-registration to the homepage, enforcing email login, removing the simulator bypass controls, and finalizing complete localization.

## User Review Required
> [!IMPORTANT]
> The **Simulator Bypass** dropdown in the header will be completely removed. Direct logins using registered emails and passwords will be required to access dashboard views.
>
> The Admin credentials will be set to:
> - **Email**: `karthikeddyv121@gmail.com`
> - **Password**: `Karthik@9`

## Proposed Changes

### Database Layer
#### [MODIFY] [database.js](file:///C:/Users/karth/.gemini/antigravity/scratch/patient-medical-system/database.js)
* Update `loginUser` to authenticate the Admin role using the email `karthikeddyv121@gmail.com` and password `Karthik@9`.
* Add `registerPatientSelf(name, age, gender, email, password, location)` to allow new patients to sign up on the public homepage with their custom passwords.
* Update welcome email subjects and text references from "AURA Health" to "Nxtwave Hospitals".

---

### User Interface Layer
#### [MODIFY] [index.html](file:///C:/Users/karth/.gemini/antigravity/scratch/patient-medical-system/index.html)
* Rename all UI titles, headers, and metadata to **Nxtwave Hospitals**.
* Remove the simulator bypass dropdown panel (`id="simulator-header-login"`) from the header.
* Add a **Patient Registration Form** to the homepage alongside the secure login form.
* Ensure the login form explicitly requests **Email Address** instead of **Account ID**.
* Clean up any reference to the simulator controls to keep the UI clean and premium.

---

### Controller & Interaction Layer
#### [MODIFY] [app.js](file:///C:/Users/karth/.gemini/antigravity/scratch/patient-medical-system/app.js)
* Remove event listeners and UI update bindings for simulator select elements (`role-select`, `identity-select`).
* Wire up the homepage Patient Registration form submission to call `registerPatientSelf`. Upon successful signup, show a success toast and auto-populate their email in the login form.
* Update `translateUI` to completely translate all text in the application, including the new registration form labels, welcome cards, and headers.
* Update translations map to rename the application to **Nxtwave Hospitals** in all 8 languages.

---

### Verification & Testing
#### [MODIFY] [test.js](file:///C:/Users/karth/.gemini/antigravity/scratch/patient-medical-system/test.js)
* Update unit tests to log in using the email addresses (e.g., `karthikeddyv121@gmail.com` for admin, and emails for patients/doctors) instead of IDs.
* Add a unit test to verify `registerPatientSelf` creates a valid patient that can successfully log in using their email and password.

---

## Verification Plan

### Automated Tests
* Run `node test.js` to verify all 44+ security, compliance, login, and registration workflows.

### Manual Verification
* Open `index.html` in a web browser.
* Test patient registration on the homepage.
* Verify logging in with the newly registered patient's email and password.
* Verify logging in with the Admin email `karthikeddyv121@gmail.com` and password `Karthik@9`.
* Change language and check that all labels (including the new signup forms) translate correctly.
