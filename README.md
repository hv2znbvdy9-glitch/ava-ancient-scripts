# ava-ancient-scripts
Markov-Modelle, Shannon-Entropie und neuronale Mustererkennung für antike Schriftzeichen

## Lokaler Sicherheits-Snapshot

Auf Windows kann AVA Defender- und Firewall-Status des Rechners, auf dem es
ausgeführt wird, lesend und zeitlich begrenzt erheben:

```bash
npx ava --safe-local-node
```

Der Befehl gibt einen datierten JSON-Snapshot aus. Zum Speichern kann die
Ausgabe in eine Datei umgeleitet werden:

```bash
npx ava --safe-local-node > snapshot.json
```

Öffnen Sie [`portal/index.html`](portal/index.html) lokal und wählen Sie die
Snapshot-Datei aus, um Erhebungszeit, Quelle und Status anzuzeigen. Auf nicht
unterstützten Plattformen sowie bei fehlenden Werten oder Abfragefehlern ist
der Status `unknown`. Die Abfrage ändert keine Systemeinstellungen.

Tests ausführen:

```bash
npm test
```
