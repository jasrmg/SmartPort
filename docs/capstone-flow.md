# SmartPort capstone flow

Written from the product notes on 2026-11-17. This is the working picture of
what the system is supposed to do. It is not a claim that every screen has
been tested.

The product is an interisland shipping desk. An admin opens a voyage on a
vessel. Shippers file submanifests against that voyage before it departs.
An admin accepts or rejects those filings, then builds one master manifest.
The vessel can sail after that. At the destination, customs must clear the
cargo before it can be unloaded or marked delivered.

## Roles

Every role can change their password and edit their profile.

Public signup on the login page offers shipper and customs. An admin creates
employees and additional admins from User Management. A new employee is
emailed a temporary password.

| Role | Screens |
| --- | --- |
| Admin | Dashboard, vessels (all vessels, assign route, manage voyage, voyage report, activity log), user management, manifest management, incident feed |
| Shipper | Dashboard, vessel info, deliveries, submit shipment, incident feed |
| Customs | Dashboard, submanifest review, review history |
| Employee | Incident feed |

## Cargo lifecycle

1. The admin creates a vessel from View All Vessels, New Vessel. They can
   later rename it, change its status (`available`, `assigned`,
   `under maintenance`), or delete it. Vessel status is changed by clicking
   the status in the vessel list.
2. The admin creates a voyage from Assign Route. Only a vessel that is not
   already on another active voyage can be chosen. Creating the voyage makes
   it visible to shippers. A voyage whose status is `assigned` also sets that
   vessel's status to `assigned`. That is the window when shippers may file
   a submanifest for the voyage.
3. A shipper files one submanifest for exactly one voyage from Submit
   Shipment. The filing includes cargo items and documents. Four document
   slots have fixed names. Further files are added as "other" documents:
   each upload reveals another upload field so the shipper can attach as
   many extra files as that shipment needs. Submit Shipment is a large
   client script and is expected to have bugs.
4. Shippers must file before the voyage departure time. When an admin sets
   the voyage to `in transit`, submissions for that voyage close. Shippers
   can no longer add a submanifest to it. From Manage Voyage the admin moves
   status `assigned` to `in transit`, and `in transit` to `delayed` or
   `arrived`.
5. Manifest Management shows one card per voyage. Opening a card lists the
   submanifests filed for that voyage. Approve sends the submanifest to
   customs. Reject sends it back to the shipper.
6. After the submanifests for a voyage are in, the admin generates the
   master manifest. The vessel can sail after the master manifest exists.
7. Customs sees admin-approved submanifests that are still waiting for
   clearance on Submanifest Review. Review History shows what customs
   accepted or rejected.
8. When the voyage has arrived at the destination, cargo cannot be unloaded
   unless it has a customs clearance. A shipper cannot mark that cargo
   delivered while it has no clearance. On Deliveries, the confirm-delivery
   button stays hidden until the voyage status is `arrived`.

## What each role does

### Admin

- Create a vessel, update its name, update its status, delete it.
- Assign a route, which creates the voyage.
- Update voyage status from Manage Voyage.
- Generate a voyage report and filter the report list.
- Open a vessel's activity log and add entries. The log is empty when no
  vessel is selected.
- List users, search users, and create an employee or another admin.
- Open a voyage card, filter the manifest list, and approve or reject each
  submanifest.
- Generate the master manifest for a voyage.
- Verify incidents: approve a report so it is public, reject it back to the
  author, or resolve an approved report with a resolution.

### Shipper

- Vessel Info shows a card per vessel. View Details opens that vessel.
- Deliveries lists the submanifests this shipper filed. A row opens the
  cargo table for that submanifest. Confirm delivery appears only after the
  voyage has arrived and the cargo has customs clearance.
- Submit Shipment creates the submanifest, its cargo, and its documents.
- Incident Feed lets them report or follow an incident.

### Customs

- Submanifest Review lists submanifests an admin already approved that are
  still waiting for clearance.
- Review History lists the clearances customs accepted or rejected.

### Employee

- Incident Feed is the whole employee app: report an incident and search
  the feed.

## Incident feed

A non-admin report is not public immediately. The author submits it, an
admin approves or rejects it, and an approved report can later be resolved
with a resolution note. A rejection goes back to the author.

A report requires an incident type and a description. Vessel and photo are
optional.

## Known gaps in this picture

Signup, login, and the Firebase session are shared by every role. The steps
above do not yet list every validation on Submit Shipment, every manifest
filter, or every dashboard chart. Those should be added here when a flow is
walked through in the browser.
