# Foody – unser Essensplaner

Wochenplan, Vorrat, Kochbuch und Einkaufsliste als kleine Web-App fürs Handy.

- **Oberfläche:** reines HTML/CSS/JavaScript, kein Build nötig
- **Daten:** bleiben auf dem jeweiligen Gerät (Speicher des Browsers), es gibt keinen Server dahinter
- **Hosting:** Netlify, verbunden mit diesem Repo (`netlify.toml`)
- **Amy:** der Küchenhund, in Blender modelliert. Modell und Anleitung in `werkstatt/`

Bei jeder Änderung in `sw.js` die `CACHE`-Nummer erhöhen, sonst behalten die Handys die alte Version.
