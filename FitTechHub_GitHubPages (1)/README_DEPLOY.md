# FitTechHub — Deployment Quick Start

This package is pre-structured to deploy on **GitHub Pages** via the `docs/` folder.
Your site entry is `docs/index.html`.

## GitHub Pages
1. Create a new public repo on GitHub (e.g., `FitTechHub`).
2. Upload everything from this folder to the repo (including `.nojekyll` and `docs/`).
3. In the repo: **Settings → Pages**.
4. Under **Source**, choose **Deploy from a branch**.
5. Branch: `main` (or `master`). Folder: `/docs`. Save.
6. Your site will be live at: `https://<your-username>.github.io/<repo-name>/`.

## Azure (Option A: Static Web Apps via GitHub)
1. Push this repo to GitHub.
2. In the Azure Portal: **Static Web Apps → Create**.
3. Connect your GitHub repo/branch when asked.
4. Build details: set **App location** = `docs` (since our index.html is in docs).
5. Leave Output location empty (or `/`).
6. Azure will create a GitHub Action that deploys to a URL like: `https://<random-name>.azurestaticapps.net`.

## Azure (Option B: Storage Static Website without GitHub)
If you prefer uploading files directly to Azure Storage instead of GitHub:
- Enable **Static website** on a Storage Account, then upload everything inside `docs/` to the `$web` container.
- Set `index.html` as the index document. The **Primary endpoint** becomes your link.
