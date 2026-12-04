# Campus – Funktionsausbau und technische Pflege

Basis: freigegebener Campus-Stand 11f3de7. Nur Campus, kein Redesign, keine Änderungen an Website oder Neu im Islam. Kein Merge ohne Freigabe.

## Paket A: Kalender und Export (implementiert)
- Teilnehmer und Dozenten: Download bestätigter, veröffentlichter zukünftiger Termine als ICS, Europe/Berlin, ohne Zoom-Links oder Passwörter. Fehlende Uhrzeit: ausdrücklich ganztägiger Platzhalter. Kein automatisches Kalender-Abonnement; Änderungen erfordern erneuten Import.
- Verwaltung: CSV der geladenen Unterrichtsberichte. Dozenten: nur eigene Berichte zu zugewiesenen Lektionen. UTF-8 BOM, Semikolon, CSV-Quoting und Schutz gegen Formel-Injektion. Keine neuen Datenbankrechte.
- Keine Exportaktionen in Rollen-Vorschau. Bestehende UI-Klassen verwendet.

## Paket B: Anwesenheit und Lernfortschritt (implementiert und im Entwicklungsprojekt angewendet)
Zwei Werte: Teilgenommen / Nicht teilgenommen. Fehlende Zeile = nicht erfasst, kein negativer Wert. Nur bestätigte veröffentlichte Termine bis heute. Verwaltung und zugewiesene Dozenten erfassen; Teilnehmer sehen eigene Quote. Bestehende Berichte bleiben unverändert. Migration 20261204002243_campus_attendance.sql angewendet. Aktuelle Modulzuordnung bestimmt den Erfassungsumfang. Syntax, Quotentest und SQL-Rollentests erfolgreich; vollständige Browser-Abnahme offen.

## Paket C: Mitteilungen (implementiert und im Entwicklungsprojekt angewendet)
Verwaltung erstellt Entwürfe, veröffentlicht oder zieht zurück. Zielgruppen alle, Teilnehmer, Dozenten, Modul. Bearbeitung setzt Veröffentlichung zurück. Lesestatus pro Empfänger. RLS und private Namensfunktion in Migration 20261204002245_campus_messages_profile.sql angewendet. Keine E-Mail-Benachrichtigungen.

## Paket D: Mein Profil und Campus App (erste Umsetzung)
Eigenes Profil, Namensänderung per eng begrenzter RPC, Passwortänderung per bestehendem E-Mail-Reset. Webmanifest mit Campus-Scope und Original-Logo, Installationshinweise. Netzwerkbasierter Service Worker ohne private Offline-Caches. Installation auf dem Gerät des Betreibers bestätigt; weitere Gerätetests offen. Keine privaten Daten im Manifest. Neue Aktionen im bestehenden Kopfbereich, keine CSS-Änderung. SQL-Rollentests erfolgreich; vollständige Browser-Abnahme offen.

## Paket E: Wissenstest (Frontend und SQL implementiert)
Freiwillige Multiple-Choice-Fragen pro Unterricht, vier Antworten, eine richtige Antwort, unmittelbares Feedback und Wiederholung. Verwaltung und zugewiesene Dozenten verwalten Entwürfe. Keine Abgaben, Fristen, Noten oder Ergebnisdaten. Richtige Antwort bewusst im berechtigten Client verfügbar, da reine Selbstkontrolle. Migration 20261204002732_campus_quiz_questions.sql angewendet; neun SQL-Rollentests erfolgreich.

## Technische Pflege
- Cloudflare Pages ist funktional; separates Workers Build meldet Fehler. Vor Deaktivierung prüfen, ob der Worker tatsächlich ungenutzt ist. Keine Löschung ohne Bestätigung.
- Alte Designzweige und Rollback-Punkte behalten, bis Besitzer Archivierung/Löschung freigibt.
- Quellcode: versteckte mobile Navigation, ältere Renderpfade, Wiederholungen und Berichtsschlüssel (lesson_id vs lesson_id+teacher_id) gezielt auditieren. Nicht blind entfernen.
- Datenbank- und Storage-Backup getrennt planen; Wiederherstellung im Testprojekt überprüfen. Keine echten personenbezogenen Daten ins Repository.
- Supabase-JS ist bereits versionsgebunden; Versionsupgrade separat prüfen. Keine ungetestete Abhängigkeitsänderung.

## Abnahme Paket A
JavaScript-Syntax und reine CSV/ICS-Helfer mit synthetischen Testdaten geprüft: Formelpräfix, Anführungszeichen, Zeilenumbrüche, UTF-8 BOM, Zeitzone, ausgeschlossene Entwürfe/Absagen, keine Zoom-Daten, UTF-8-Zeilenfaltung. Echte Browser- und Rollen-Tests sowie Kalenderimport in Google/Apple/Outlook stehen aus. Paket A benötigte keine Migration. Keine Produktionsfreigabe.

## Technische Pflege – Schritt 1
Berichte nach (lesson_id, teacher_id) statt nur lesson_id indiziert. Alte Berichte bleiben in der Verwaltungsansicht erhalten; Dozentenansicht zeigt den Bericht des zugewiesenen Dozenten. JavaScript-Syntax und synthetischer Kollisions-/Zuordnungstest bestanden. Insgesamt 25 zuvor ausgeführte SQL-Rollentests bestanden. Vollständige Browser-Abnahme bleibt offen.

## Technische Pflege – Schritt 2
Siehe `campus/TECHNICAL-CHECKS.md` und `campus/tests/regression.cjs`. Keine Produktionsfreigabe.
