# Qalam Campus – Backup- und Wiederherstellungskonzept
Stand 04.12.2026. Entwicklungsprojekt in eu-central-1; Tarif Free verifiziert. Konzept, noch kein aktiver Backup-Job.
## Ziel
Vorgeschlagen: täglicher verschlüsselter Export, 7 Tages- und 4 Wochenstände, RPO 24 Stunden, RTO 4 Stunden (Zielwerte, im Restore-Test messen). Verantwortliche Person und Speicherziel vor Aktivierung festlegen. Keine Dumps, Auth-Daten, Passwörter oder Service-Role-Schlüssel in GitHub, CI-Artefakten oder unverschlüsselten Cloud-Ordnern ablegen.
## Sicherungsumfang
Postgres Schema, Daten, Rollen/Grants, Auth-Benutzer und erforderliche Auth-Tabellen entsprechend der aktuellen Supabase-Anleitung; zusätzlich Storage-Objekte des privaten Buckets qalam-teaching inklusive Pfad-/Hash-Manifest, Auth-Konfiguration, Redirect-Liste, SMTP-Konfiguration ohne Geheimnisse, sechs versionierte Migrationen und Repository-Stand. Geheimnisse separat im Passwortmanager verwalten. SQL-Sicherung enthält personenbezogene und möglicherweise besonders geschützte Daten.
## Automatisierung
Auf einem vertrauenswürdigen, administrierten Rechner oder einem privaten EU-Backup-System mit verschlüsseltem Ziel einrichten. Supabase CLI in geprüfter Version installieren, Verbindungsdaten aus Secret Store laden. Gemäß https://supabase.com/docs/guides/platform/backups und https://supabase.com/docs/guides/platform/migrating-within-supabase CLI-Dump für Rollen, Schema und Daten erstellen; vorher CLI-Hilfe prüfen, insbesondere Behandlung der verwalteten auth/storage-Schemata. Storage-Dateien über autorisierte Storage API/S3-Schnittstelle exportieren (keine direkten SQL-Änderungen an storage.objects). Sicherung verschlüsseln, Prüfsummen erstellen, Erfolgs-/Fehlerprotokoll ohne sensible Inhalte, Rotation und Alarm bei Fehlschlag. Keine produktiven Daten in Testsystemen ohne Freigabe. Backup-Schlüssel getrennt aufbewahren. Automatisierung erst nach Auswahl eines geeigneten Zielsystems und Einrichtung der Zugangsdaten aktivieren.
## Restore
1. Schreibzugriffe stoppen oder Wartungsfenster festlegen; letzten gesunden Commit, Dump und Objektmanifest bestimmen.
2. Isoliertes, zugriffsbeschränktes Wiederherstellungsprojekt in EU-Region anlegen (Kosten vorher genehmigen); keine produktiven Benutzer anschreiben.
3. Dump nach offizieller Anleitung wiederherstellen, Auth und RLS prüfen; Migrationen nicht doppelt anwenden.
4. Storage-Objekte getrennt wiederherstellen; Pfade und Hashes mit Metadaten abgleichen.
5. Auth-Redirects und SMTP erst nach Prüfung aktivieren; Schlüssel und Secrets neu konfigurieren; vorhandene Sitzungen nicht als wiederhergestellt voraussetzen.
6. Rollen, Zählwerte, Referenzen, Materialdownload, Anmeldung und PWA testen; Dauer und Datenverlust dokumentieren. Erst nach Freigabe umschalten.
## Status
Free-Tarif festgestellt. Keine tatsächliche Sicherung oder Wiederherstellung in diesem Durchlauf durchgeführt; kein kostenpflichtiges Upgrade. Pro bietet verwaltete tägliche Backups, ersetzt aber keine getrennte Storage-Sicherung. Monatlichen Restore-Test und täglichen Backup-Erfolgscheck empfehlen.
