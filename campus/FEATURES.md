# Campus – Funktionsausbau und technische Pflege

Basis: freigegebener Campus-Stand 11f3de7. Nur Campus, kein Redesign, keine Änderungen an Website oder Neu im Islam. Kein Merge ohne Freigabe.

## Paket A: Kalender und Export (implementiert)
- Teilnehmer und Dozenten: Download bestätigter, veröffentlichter zukünftiger Termine als ICS, Europe/Berlin, ohne Zoom-Links oder Passwörter. Fehlende Uhrzeit: ausdrücklich ganztägiger Platzhalter. Kein automatisches Kalender-Abonnement; Änderungen erfordern erneuten Import.
- Verwaltung: CSV der geladenen Unterrichtsberichte. Dozenten: nur eigene Berichte zu zugewiesenen Lektionen. UTF-8 BOM, Semikolon, CSV-Quoting und Schutz gegen Formel-Injektion. Keine neuen Datenbankrechte.
- Keine Exportaktionen in Rollen-Vorschau. Bestehende UI-Klassen verwendet.

## Paket B: Anwesenheit und Lernfortschritt (Code implementiert, Datenbankfreigabe ausstehend)
Zwei Werte: Teilgenommen / Nicht teilgenommen. Fehlende Zeile = nicht erfasst, kein negativer Wert. Nur bestätigte veröffentlichte Termine bis heute. Verwaltung und zugewiesene Dozenten erfassen; Teilnehmer sehen eigene Quote. Bestehende Berichte bleiben unverändert. SQL-Entwurf in campus/attendance-schema.sql, noch nicht angewendet. Aktuelle Modulzuordnung bestimmt den Erfassungsumfang. Syntax und synthetischer Quotentest erfolgreich; echte RLS- und Browser-Tests ausstehend.

## Paket C: Mitteilungen (geplant)
Verwaltung erstellt und veröffentlicht Mitteilungen, adressiert alle freigegebenen Konten, eine Rolle oder ein Modul. Nur Empfänger lesen; Entwürfe nur Verwaltung; gelesen pro Empfänger. Keine E-Mail-Benachrichtigungen in diesem Auftrag. Keine vertraulichen Inhalte in öffentlichen Assets.

## Paket D: Mein Profil und Campus App (geplant)
Eigenes Profil anzeigen, kontrollierte Änderung des Namens ohne Rollen-/Statusänderung; Passwortänderung mit sicherer Auth-Flow-Prüfung. Manifest mit Campus-Scope und Original-Logo, installierbarer Einstieg, keine Offline-Speicherung privater Daten, Auth-Tokens oder Zoom-Links. Installations- und Logout-Tests.

## Paket E: Tests (zurückgestellt)
Keine Aufgaben, Abgabefristen, Bewertungen oder Ergebnisverwaltung auf Nutzerwunsch. Einfache freiwillige Wissensfragen separat abstimmen.

## Technische Pflege
- Cloudflare Pages ist funktional; separates Workers Build meldet Fehler. Vor Deaktivierung prüfen, ob der Worker tatsächlich ungenutzt ist. Keine Löschung ohne Bestätigung.
- Alte Designzweige und Rollback-Punkte behalten, bis Besitzer Archivierung/Löschung freigibt.
- Quellcode: versteckte mobile Navigation, ältere Renderpfade, Wiederholungen und Berichtsschlüssel (lesson_id vs lesson_id+teacher_id) gezielt auditieren. Nicht blind entfernen.
- Datenbank- und Storage-Backup getrennt planen; Wiederherstellung im Testprojekt überprüfen. Keine echten personenbezogenen Daten ins Repository.
- Supabase-JS ist bereits versionsgebunden; Versionsupgrade separat prüfen. Keine ungetestete Abhängigkeitsänderung.

## Abnahme Paket A
JavaScript-Syntax und reine CSV/ICS-Helfer mit synthetischen Testdaten geprüft: Formelpräfix, Anführungszeichen, Zeilenumbrüche, UTF-8 BOM, Zeitzone, ausgeschlossene Entwürfe/Absagen, keine Zoom-Daten, UTF-8-Zeilenfaltung. Echte Browser- und Rollen-Tests sowie Kalenderimport in Google/Apple/Outlook stehen aus. Keine Datenbankmigration angewendet. Keine Produktionsfreigabe.
