# Qalam Campus – sichere Testumgebung

Nur ein separates Supabase-Testprojekt verwenden. Das öffentliche Repository enthält keine echten Teilnehmerdaten, Zoom-Passwörter oder Service-Role-Schlüssel.

## Einrichtung
1. Supabase-Projekt in einer EU-Region anlegen.
2. Auf einem neuen Testprojekt die Migrationen in dieser Reihenfolge ausführen: `supabase/migrations/20261202230848_campus_security.sql`, dann `supabase/migrations/20261202230906_campus_private_helpers.sql`, danach in Reihenfolge `20261204002243_campus_attendance.sql`, `20261204002245_campus_messages_profile.sql` `20261204002732_campus_quiz_questions.sql` und `20261204005859_campus_access_hardening.sql` im selben Verzeichnis.
3. E-Mail-Bestätigung aktivieren. SMTP, Versandlimits und Absender konfigurieren; keine produktiven Einladungen im Test.
4. Site URL und erlaubte Redirect-URL auf https://qalam-campus-dev.qalam-wuerttemberg.pages.dev/campus/ beschränken.
5. Erstes Administratorkonto mit einer bestätigten, vom Betreiber festgelegten E-Mail anlegen. Nur im SQL-Editor nach Kontrolle der UUID: UPDATE public.campus_profiles SET role='admin', status='approved' WHERE id='<ADMIN-UUID>'; UUID ersetzen.
6. Frontend mit der Projekt-URL und dem öffentlichen Publishable Key verbinden. Niemals einen Service-Role-Key im Browser oder Repository verwenden.
7. Demo-Anmeldung und lokale Datenspeicherung vollständig entfernen, bevor echte Daten eingegeben werden.

## Abnahmetests
- Anonyme REST- und Storage-Anfragen erhalten keine privaten Daten.
- Neue Benutzer erhalten unabhängig von ihren Metadaten die Rolle student und den Status pending.
- Teilnehmer können keine Rollen oder Status ändern und sehen nur veröffentlichte Lektionen freigegebener Module.
- Dozenten sehen nur zugewiesene Lektionen, Materialien und eigene Berichte. Berichte für fremde Lektionen werden abgelehnt.
- Gesperrte Benutzer verlieren bei der nächsten Datenbankanfrage den Zugriff.
- Nur Administratoren dürfen Material hochladen oder Teilnehmer freischalten.
- Dateien sind privat und werden nach erneuter Autorisierungsprüfung heruntergeladen.
- E-Mail-Bestätigung, Passwort-Reset, Abmeldung und Rückkehr nach Reload in echten Browsern prüfen.
- Uploads mit falschem MIME-Typ, zu großen Dateien und falschen Objektpfaden prüfen.
- Zoom-Links bleiben außerhalb der Campus-Autorisierung teilbar; Zoom-Freigaben separat einstellen.
- Datenschutz, Auftragsverarbeitung, Backup und Wiederherstellung vor Produktivbetrieb prüfen.

Status: Alle sechs Migrationen sind im verknüpften Entwicklungsprojekt unter diesen Versionsnummern eingetragen. Bereits angewandte Migrationen nicht erneut ausführen. Die Produktivfreigabe steht aus.
