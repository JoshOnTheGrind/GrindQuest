# Grind Quest 🎯

Habit-Tracker mit XP, Streaks und Schwabbel — deinem Buddy für Disziplin.

## Lokal testen

```bash
npm install
npm run dev
```

Öffne http://localhost:5173

## Deploy auf Vercel (kostenlos)

### Schritt 1 — GitHub
1. Erstelle einen GitHub-Account (falls noch nicht da): https://github.com/signup
2. Erstelle ein neues Repository, z.B. `grindquest`
3. Lade diesen Ordner hoch:
   ```bash
   cd grindquest-deploy
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/DEIN-USERNAME/grindquest.git
   git push -u origin main
   ```

### Schritt 2 — Vercel
1. Gehe zu https://vercel.com/signup und registriere dich mit GitHub
2. Klicke "Add New..." → "Project"
3. Wähle dein `grindquest` Repository
4. Framework Preset: **Vite** (wird automatisch erkannt)
5. Klicke "Deploy"
6. Nach ~60 Sekunden: Du bekommst eine URL wie `grindquest-xyz.vercel.app`

### Schritt 3 — Auf Homescreen installieren (PWA)
- **iPhone (Safari)**: URL öffnen → Teilen-Icon → "Zum Home-Bildschirm"
- **Android (Chrome)**: URL öffnen → Menü → "App installieren" oder "Zum Startbildschirm"
- Jetzt sieht die App wie eine native App aus, öffnet im Vollbild

## Daten

**Wichtig**: Die App speichert alle Daten **lokal im Browser** (localStorage). Das bedeutet:
- Daten sind privat — niemand außer dir sieht sie
- Daten sind gerätegebunden — sie syncen nicht zwischen Geräten
- Browser-Daten löschen = App-Daten weg

Für echte Cloud-Sync später Backend (Supabase/Firebase) ergänzen.

## Icons hinzufügen (optional)

Die App funktioniert ohne Icons, aber für die PWA-Installation sind sie empfohlen:

1. Erstelle zwei PNG-Dateien:
   - `public/icon-192.png` (192×192 px)
   - `public/icon-512.png` (512×512 px)
2. Dunkler Hintergrund, einfaches Logo (z.B. 🎯 oder dein Schwabbel)
3. Tools: https://realfavicongenerator.net oder Figma

## Debug-Mode

Settings → Scroll runter → "🔐 Debug Mode" → Code: **6767**

Damit kannst du XP/Streak/Tage setzen um alle Features zu testen.

## Struktur

- `src/App.jsx` — komplette App (alles in einer Datei)
- `src/main.jsx` — React Entry Point
- `index.html` — PWA-ready HTML mit Meta-Tags
- `public/manifest.json` — PWA Manifest
- `vite.config.js` — Vite Build-Config
- `vercel.json` — SPA-Routing für Vercel

## Dev-Stack

- React 18
- Vite (Build)
- lucide-react (Icons)
- LocalStorage (Persistenz)

Kein Backend. Kein Tracking. Keine externen APIs.

## Lizenz

Privat — noch nicht zum Teilen oder Weiterverwenden.
