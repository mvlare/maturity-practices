
# Maturity Practices Explorer (Firebase + Static Hosting)

## Quick Start
1. Create a project at Firebase Console > Build > Firestore Database and Authentication.
2. Enable **Authentication → Anonymous** and **Firestore** (in Native mode).
3. In `js/app.js`, paste your Firebase web config (Project settings → Your apps → Web app).
4. (Optional) Seed data:
   - Replace config in `js/seed.js` and run it from a temporary HTML or DevTools console to add the sample docs.
5. Open `index.html` locally via a simple server, or publish to GitHub Pages.

## Firestore Rules (development)
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read: if true;                   // public read
      allow write: if request.auth != null;  // requires anonymous auth
    }
  }
}
```

## Data Model (collection: `practices`)
```json
{
  "dimension": "People | Process | Technology | ...",
  "maturityTransitionLevel": "Level 1 → Level 2",
  "maturity": "Initial | Managed | Defined | ...",
  "practiceAreas": ["Training", "Onboarding"],
  "transitionObjective": "...",
  "interventions": "...",
  "practices": "...",
  "responsibleRoles": "...",
  "metrics": "..."
}
```

## Deploy to GitHub Pages
- Commit these files to a repository.
- Settings → Pages → Build from branch → Select `main` and `/` root.
- Your site will be live at `https://<username>.github.io/<repo>/`.

## Notes
- Complex queries with multiple filters may require composite indexes; Firestore will prompt with a link to create them.
- Anonymous auth is useful for quick prototypes; for production, tighten rules or add email/SSO.
- Everything here runs in the browser, so there is no server to manage.
