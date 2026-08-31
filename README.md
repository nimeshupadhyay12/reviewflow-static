# ReviewFlow Static — GitHub Pages edition

A database-free QR review assistant for cafés, restaurants, bars and local shops.

Customers scan one QR, select an honest rating, mark what went well or could improve, create an editable draft, and then choose whether to continue to Google. Nothing is stored by this page and nothing is posted automatically.

## What is included

| File | Purpose |
| --- | --- |
| `index.html` | Mobile customer review flow |
| `businesses.js` | Public configuration for every client |
| `app.js` | Ratings, topics, draft, copy and Google handoff |
| `styles.css` | Customer interface and responsive styling |
| `setup.html` | Your client setup, QR and print tool |
| `setup.js` | Configuration export and QR workflow |
| `setup.css` | Setup and printable counter-card styling |
| `privacy.html` | Plain-language privacy information |
| `.nojekyll` | Makes GitHub Pages serve these files directly |

## Publish it on GitHub Pages

GitHub Pages is a static hosting service for HTML, CSS and JavaScript. On GitHub Free, the repository used for Pages must be public.

1. Sign in to GitHub and create a new **public** repository named `reviewflow-static`.
2. Extract this package on your computer.
3. Upload **all files from inside this folder** to the root of the repository. Do not upload the enclosing folder as another level.
4. Commit the files.
5. Open the repository’s **Settings → Pages**.
6. Under **Build and deployment**, select **Deploy from a branch**.
7. Select the `main` branch and the `/ (root)` folder, then save.
8. Wait for GitHub to show the published address. It will normally look like:

   `https://YOUR-USERNAME.github.io/reviewflow-static/`

9. Open that address and confirm the demo loads.
10. Open your setup tool at:

   `https://YOUR-USERNAME.github.io/reviewflow-static/setup.html`

Use **Enforce HTTPS** in the Pages settings when GitHub offers it.

## Add your first café

### 1. Collect the correct information

Ask the owner for:

- Business name and type
- Official Google **Get more reviews** link
- Brand colour
- Review topics relevant to that business
- Optional WhatsApp number for private messages

The Google link should normally resemble one of these:

- `https://g.page/r/…/review`
- `https://search.google.com/local/writereview?placeid=…`

A normal Google Search results URL is not a direct review link.

### 2. Generate the client kit

1. Open `setup.html` from your published GitHub Pages site.
2. Complete the client form.
3. Use your exact published GitHub Pages address as the base URL.
4. Select **Generate client kit**.
5. Download the updated `businesses.js` file.

### 3. Publish the business before printing

1. Open your GitHub repository.
2. Delete or replace the old `businesses.js` with the newly downloaded file.
3. Commit the change.
4. Wait for GitHub Pages to deploy again.
5. Open the generated customer URL and test the full flow.
6. Confirm that **Google opens the correct business profile**.
7. Only then download and print the QR.

Never print an untested QR. The printed code contains the full GitHub Pages URL, so changing the repository name, GitHub username or domain later can break printed codes.

## Add more businesses

The setup tool includes all existing businesses found in `businesses.js`.

For each new client:

1. Open `setup.html`.
2. Select **Create a new business**.
3. Use a new unique link name.
4. Generate and download the new `businesses.js`.
5. Replace the old file on GitHub.

The downloaded file keeps the existing businesses and adds or updates the selected client.

## Update an existing client

1. Open `setup.html`.
2. Select the business from **Load an existing business**.
3. Change its Google URL, topics, colour or WhatsApp number.
4. Generate the kit and download the updated `businesses.js`.
5. Replace the live file in GitHub.

If the business link name and GitHub Pages base URL remain unchanged, the already-printed QR continues working.

## Customer workflow

1. Scan the QR with the phone camera.
2. Select an honest 1–5 rating.
3. Choose what went well and what could improve.
4. Optionally add a specific detail.
5. Review and edit the generated draft.
6. Copy the draft and continue to Google.
7. On Google, choose the rating, paste/edit the text and personally press **Post**.

The direct Google option is available to every customer, regardless of the rating selected. Do not change the flow to send only happy customers to Google; that would be review gating.

## Practical sales workflow

### Before the meeting

- Keep the demo open on your phone.
- Carry one sample printed counter card.
- Ask the owner to open their Google Business Profile and provide the official review link.
- Explain accurately that this removes writing friction; it does not guarantee or automatically publish reviews.

### Short pitch

> Customers often intend to leave a review but stop because writing takes time. I set up a branded QR experience that helps them describe their real visit, creates an editable draft on their phone and takes them directly to your Google review screen. Nothing is posted automatically, and customers stay in control.

### Suggested starting offer

These are positioning suggestions, not market guarantees:

- **Digital setup — ₹999 one time:** branded page, one business configuration and high-resolution QR.
- **Counter kit — ₹1,999 one time:** digital setup, printable A5 counter card and reasonable topic/link changes for 30 days.
- **Maintenance — ₹199/month optional:** link checks and configuration changes. Do not sell analytics because this static edition does not collect analytics.

Charge printing separately if you supply acrylic stands, table tents, stickers or menu inserts.

### Café handover checklist

- Scan the final printed QR with Android and iPhone.
- Confirm the correct café name appears.
- Test both **Copy review** and **Continue to Google**.
- Confirm the correct Google review screen opens.
- Explain that customer text is not stored by your page.
- Give the owner your contact method for link or topic updates.

## Important limitations

- No database, owner dashboard or analytics
- No scan counts or conversion reporting
- No automatic review posting
- No password-protected setup page; GitHub Pages files are public
- The setup page loads a small QR-generation library from jsDelivr; the customer page has no third-party script dependency
- Browser or hosting providers may still process normal technical request logs

If you later need analytics, business logins, subscriptions or private feedback history, use the full database version instead of adding fake security to a static page.

## Before commercial use

Update the final contact sentence in `privacy.html` with your business name and contact email. Keep backups of the repository and the final QR files. This package provides a technical template, not legal advice or a guarantee of compliance with every local requirement.
