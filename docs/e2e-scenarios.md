# SmartPort end-to-end scenarios

Playwright drives Chromium against `http://127.0.0.1:8000`. Start the app first with `docker compose up -d`. Tests live in `tests/`.

Logged-in cases read environment variables for that terminal. Do not commit them.

```bash
export E2E_ADMIN_EMAIL="admin@example.com"
export E2E_ADMIN_PASSWORD="the-admin-password"
export E2E_SHIPPER_EMAIL="shipper@example.com"
export E2E_SHIPPER_PASSWORD="the-shipper-password"
export E2E_CUSTOMS_EMAIL="customs@example.com"
export E2E_CUSTOMS_PASSWORD="the-customs-password"
export E2E_EMPLOYEE_EMAIL="employee@example.com"
export E2E_EMPLOYEE_PASSWORD="the-employee-password"
```

On PowerShell, assign with `$env:E2E_ADMIN_EMAIL = "admin@example.com"`.

A skipped test means that role's variables were not set. A failed test means the browser got somewhere the assertion did not accept. The HTML report and `test-results/` screenshot show the page at the failure.

| id | file | what a failure means |
| --- | --- | --- |
| PUB-01 | `tests/public.spec.js` | Login form did not render |
| PUB-02 | `tests/public.spec.js` | Sign Up advanced without a role |
| PUB-03 | `tests/public.spec.js` | Empty sign-up fields were accepted |
| AUTH-02 | `tests/public.spec.js` | A bad password left the login page or hid the error |
| PUB-03b | `tests/public.spec.js` | `/admin-dashboard/` opened with no session |
| ADM-01 | `tests/admin.spec.js` | Admin login did not reach the dashboard |
| ADM-02 | `tests/admin.spec.js` | The map tile request was not HTTP 200 |
| ADM-03 | `tests/admin.spec.js` | Vessels, Manifests, or Incident Feed did not open |
| ADM-04 | `tests/admin.spec.js` | The vessel table has no data row. Seed vessels first |
| ADM-05 | `tests/admin.spec.js` | Empty Assign Route did not show the required-fields toast |
| ADM-05b | `tests/admin.spec.js` | A past departure was not rejected. Needs a vessel and at least two ports |
| ADM-06 | `tests/admin.spec.js` | No voyage status cell, or clicking it did not open the status menu |
| ADM-08 | `tests/admin.spec.js` | No voyage card, no reject button, or an empty note was accepted |
| SHP-01 | `tests/shipper.spec.js` | Shipper login did not reach `/shipper-dashboard/` |
| MAP-01 | `tests/shipper.spec.js` | Shipper map tile was not HTTP 200 |
| AUTH-05 | `tests/shipper.spec.js` | A shipper reached the admin dashboard |
| SHP-02 | `tests/shipper.spec.js` | An invalid shipment left the submit page |
| CUS-01 | `tests/customs-employee.spec.js` | Customs login did not reach `/customs/dashboard/` |
| CUS-03 | `tests/customs-employee.spec.js` | The customs review list did not open, or an empty rejection had no toast |
| EMP-01 | `tests/customs-employee.spec.js` | Employee login did not reach the incident feed |
| EMP-02 | `tests/customs-employee.spec.js` | An employee reached the admin dashboard |

Approving a submanifest and submitting a valid shipment are not in this run. Both write rows that the next run would no longer find. The reject tests stop on the empty-note check and do not send the rejection.

Run everything:

```bash
npm run test:e2e
```

Run one file:

```bash
npm run test:e2e -- tests/public.spec.js
```
