# Viewing
Double-click `index.html`. It is self-contained (images included); only the web fonts need internet.

# Editing
The code is in `source/`. To run it:

    cd source
    npm install --legacy-peer-deps
    npm run dev

To re-export `index.html` after changes:

    cd source
    npx vite build --base=./
    python3 scripts/export-index.py dist ../index.html
