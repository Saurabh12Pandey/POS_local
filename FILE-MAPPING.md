# File Mapping Guide

Use this checklist to ensure all files are copied correctly from this project to your VS Code workspace.

## ✅ Checklist

### Root Directory Files
- [ ] `electron-package.json` → **rename to** `package.json`

### Electron Folder (`electron/`)
- [ ] `electron-main.js` → `electron/main.js`
- [ ] `electron-preload.js` → `electron/preload.js`
- [ ] `electron-database.js` → `electron/database.js`

### Source Folder (`src/`)
- [ ] `electron-index-final.html` → `src/index.html` ⚠️ **Must rename!**
- [ ] `electron-styles.css` → `src/styles.css`
- [ ] `electron-renderer.js` → `src/renderer.js`
- [ ] `electron-renderer-products.js` → `src/renderer-products.js`
- [ ] `electron-renderer-suppliers.js` → `src/renderer-suppliers.js`
- [ ] `electron-renderer-inventory.js` → `src/renderer-inventory.js`
- [ ] `electron-renderer-users.js` → `src/renderer-users.js`
- [ ] `electron-renderer-pos.js` → `src/renderer-pos.js`
- [ ] `electron-renderer-orders.js` → `src/renderer-orders.js`
- [ ] `electron-renderer-settings.js` → `src/renderer-settings.js`

### Documentation (Optional)
- [ ] `ELECTRON-README.md` → `README.md` (optional rename)
- [ ] `QUICK-START.md` → `QUICK-START.md`

## File Count Summary

- **Total files to copy**: 14 files
- **Folders to create**: 2 folders (`electron/`, `src/`)
- **Files to rename**: 2 files (`package.json`, `index.html`)

## Quick Copy Commands

### Windows (PowerShell)
```powershell
# Create folders
New-Item -ItemType Directory -Path electron, src

# Copy and rename files
Copy-Item electron-package.json package.json
Copy-Item electron-main.js electron/main.js
Copy-Item electron-preload.js electron/preload.js
Copy-Item electron-database.js electron/database.js
Copy-Item electron-index-final.html src/index.html
Copy-Item electron-styles.css src/styles.css
Copy-Item electron-renderer.js src/renderer.js
Copy-Item electron-renderer-products.js src/renderer-products.js
Copy-Item electron-renderer-suppliers.js src/renderer-suppliers.js
Copy-Item electron-renderer-inventory.js src/renderer-inventory.js
Copy-Item electron-renderer-users.js src/renderer-users.js
Copy-Item electron-renderer-pos.js src/renderer-pos.js
Copy-Item electron-renderer-orders.js src/renderer-orders.js
Copy-Item electron-renderer-settings.js src/renderer-settings.js
```

### Mac/Linux (Bash)
```bash
# Create folders
mkdir -p electron src

# Copy and rename files
cp electron-package.json package.json
cp electron-main.js electron/main.js
cp electron-preload.js electron/preload.js
cp electron-database.js electron/database.js
cp electron-index-final.html src/index.html
cp electron-styles.css src/styles.css
cp electron-renderer.js src/renderer.js
cp electron-renderer-products.js src/renderer-products.js
cp electron-renderer-suppliers.js src/renderer-suppliers.js
cp electron-renderer-inventory.js src/renderer-inventory.js
cp electron-renderer-users.js src/renderer-users.js
cp electron-renderer-pos.js src/renderer-pos.js
cp electron-renderer-orders.js src/renderer-orders.js
cp electron-renderer-settings.js src/renderer-settings.js
```

## Verification Steps

After copying all files:

### 1. Check Folder Structure
```
aecbyte-pos/
├── package.json              ✓
├── electron/
│   ├── main.js              ✓
│   ├── preload.js           ✓
│   └── database.js          ✓
└── src/
    ├── index.html           ✓
    ├── styles.css           ✓
    ├── renderer.js          ✓
    ├── renderer-products.js    ✓
    ├── renderer-suppliers.js   ✓
    ├── renderer-inventory.js   ✓
    ├── renderer-users.js       ✓
    ├── renderer-pos.js         ✓
    ├── renderer-orders.js      ✓
    └── renderer-settings.js    ✓
```

### 2. Verify File Contents

Open `package.json` and verify it contains:
```json
{
  "name": "aecbyte-pos",
  "version": "1.0.0",
  "main": "electron/main.js",
  ...
}
```

Open `src/index.html` and verify it contains:
```html
<!DOCTYPE html>
<html lang="en">
<head>
  <title>AECBYTE POS</title>
  ...
</head>
```

### 3. Install and Run
```bash
npm install
npm run dev
```

## Troubleshooting

### ❌ Error: Cannot find module 'electron/main.js'
**Fix**: Verify `package.json` has `"main": "electron/main.js"`

### ❌ Error: Cannot find 'styles.css'
**Fix**: Verify `src/styles.css` exists (not `electron-styles.css`)

### ❌ Error: Cannot find 'renderer.js'
**Fix**: Verify all `src/renderer-*.js` files are copied

### ❌ White screen on launch
**Fix**: Check browser console (F12) for file loading errors

### ❌ Database errors
**Fix**: Verify `electron/database.js` exists and has correct content

## Common Mistakes

1. ❌ Forgetting to rename `electron-package.json` to `package.json`
2. ❌ Forgetting to rename `electron-index-final.html` to `index.html`
3. ❌ Copying files to wrong folders
4. ❌ Not creating `electron/` and `src/` folders first
5. ❌ Running `npm install` before copying `package.json`

## All Clear?

If you've checked all boxes above:
```bash
npm install
npm run dev
```

The AECBYTE splash screen should appear!

---

**Need help? Check QUICK-START.md**
