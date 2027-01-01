# Foody – unser Essensplaner

Wochenplan, Vorrat, Kochbuch und Einkaufsliste als kleine Web-App fürs Handy.

- **Oberfläche:** reines HTML/CSS/JavaScript, kein Build nötig
- **Hosting:** Netlify, verbunden mit diesem Repo (`netlify.toml`)
- **Amy:** der Küchenhund, in Blender modelliert. Modell und Anleitung in `werkstatt/`

## Anmeldung und Daten

- Foody nutzt dieselbe Supabase-Datenbank und **dieselben Zugangsdaten wie das Cashboard** (`config.js`, der Schlüssel dort darf öffentlich sein). Einmal pro Gerät anmelden genügt.
- Einmalig nötig: `datenbank/foody.sql` im Supabase-Dashboard unter *SQL Editor* ausführen. Es legt nur die Tabelle `foody` an, lesen und schreiben dürfen nur angemeldete Nutzer.
- Jedes Gerät arbeitet mit seinem eigenen Stand und gleicht ihn im Hintergrund ab (`konto.js`). Ohne Netz geht alles weiter, Änderungen von zwei Handys werden zusammengeführt.
- Auf `localhost` startet Foody ohne Anmeldung und speichert nur im Browser, mit `?login` in der Adresse wie online.

## Einkauf ins Cashboard buchen

Unter der Einkaufsliste lässt sich der Betrag vom Kassenzettel als Ausgabe in einen Topf des Cashboards eintragen (Tabelle `transactions`, Notiz „Einkauf über Foody“). Das passiert nur auf Knopfdruck.

Bei jeder Änderung in `sw.js` die `CACHE`-Nummer erhöhen, sonst behalten die Handys die alte Version.
