# Qalam Campus V3 — bileşen envanteri

**Başlangıç** `7a7b244` · [PR #2](https://github.com/aoezsucu/qalam-wuerttemberg/pull/2)

Her iki ölçüm Chromium’da 1440 × 1000 CSS piksel, %100 yakınlaştırma ve cihaz piksel oranı 1 ile yapıldı. Öğrenci, yönetici ve eğitimci oturumları ile içerik yerel örnek verilerden oluşur. Uygulamanın gerçek navigasyonu ve render fonksiyonları çalıştırıldı. 390 px’te breadcrumb ve yatay taşma da kontrol edildi.

## Kök neden ve sonuç

| Bileşen | Önce | Sonra |
| --- | --- | --- |
| İstatistik etiketi | Verwaltung 20/600, Dozent 12/600 | Her iki kart 12/600, `--color-text-secondary`; rakam 32/700; kart padding 24 px, radius 12 px. Öğrenci dönemi mevcut yatay satırlarda aynı etiket ve rakam tipografisini kullanır. |
| İstatistik çerçevesi | `.dashboard-stat,#content .stat` 3 px sol border ekliyordu. Normal kenar ve gölge birlikte ikinci çizgi gibi görünüyordu. Daha eski `::before` çizgisi zaten gizliydi. | Çevrenin tamamı 1 px, istatistik kartının gölgesi yok; eski `::before` tanımları silindi. |
| İstatistik sonrası boşluk | Verwaltung 0 px, Dozent 26 px | İkisi de 24 px. |
| Sayfa başlığı bloğu | Üst etiket → başlık 0 veya 9 px. Başlık → alt başlık 2 veya 8 px. | Var olan alt öğeler arasında 8 px. Başlangıçta alt başlık veya üst etiket olmayan sayfalara yeni metin eklenmedi. |
| Kart başlıkları | Dozent kart başlığı 12 px üst etiket biçiminde, komşu kart 20 px. Yönetici kartlarında başlık margin ve line-height farklı. | Tek başlık satırı ve tek 20/600 kuralı. Sonraki dersin adı kart içi öğe olarak 16/600. |
| Breadcrumb | 1440 px’te sadece Übersicht rotalarında gizliydi. | Bütün görünümlerde 1440 px’te gizli. 390 px’te hepsinde görünür. |
| Hesap rolü | 28 px pill, 12/600 | 40 px satırda ortalı, 13/500 ikincil renkte düz metin. `span`, varsayılan imleç, hover kuralı ve dolgu yok. |
| Select | Üst bar 14/600, form 14/400. Farklı padding ve margin. | 40 px, 14/400, radius 8 px ve aynı 1 px kontrol çerçevesi. Konumsal boşluklar kapsayıcıda. |
| Satır içi eylem | 40 px, min-width tanımlı değildi. | Secondary 36 px, min-width 72 px. Üçü de x=1368,92 px sağ kenarında (1440 px). İçerik genişliği metne göre hesaplanır. |
| Sidebar yazısı | 13 px. | 14 px denemesi 761 ve 1050 px’te `Unterricht verwalten` yüksekliğini 46 → 63,19 px yaptı. Üretim CSS’inde 13 px korundu. |

Satır içi eylemler gerçek `button[type=button]` öğeleridir. Tıklama testi `0 offen` → Benutzerverwaltung, `1 offen` → Unterricht verwalten, `14 offen` → Lehrmaterialien geçişlerini gösterdi. `1 offen` kayıt bağlantısı eksik dersleri sayar, mevcut düğme Unterricht verwalten ekranını açar. `14 offen` materyalsiz dersleri sayar, Lehrmaterialien ekranını açar. Bu tıklamalar ilgili ekranı açar ve kayıt değiştirmez. Sayaçlar örnek veriyle üretildi.

## Matris okuma

Hücre dizilimi `boyut/ağırlık · renk · gerçek yükseklik (px) · radius · padding · margin · border · zemin`. Satırda birden fazla görünüm varsa ayrı örnekler yazıldı. `—` bu örnek görünümde bileşen veya alt öğe olmadığını belirtir. **△** aynı bileşen veya aynı durum içindeki ölçüm farkını gösterir. **§** mevcut kompakt boyut, hero eylemi, işaretli checkbox veya anlamsal rozet rengi gibi korunmuş bağlamı gösterir. Kazanan kurallar ilgili revizyondaki `campus/campus.css` konumlarıdır. Tarayıcı varsayımları ve içeriğin ürettiği yükseklik için CSS satırı verilmez. İstatistik kartındaki farklı sol kenar ayrıca yazıldı.

## Önce — 1440 px

| Görünüm | Üst etiket → başlık | Başlık → alt başlık | İstatistik → alt blok |
| --- | ---: | ---: | ---: |
| Übersicht · Teilnehmer | — | 8 px | — |
| Nächster Unterricht | 0 px | 8 px | — |
| Unterrichtsarchiv | 0 px | 8 px | — |
| Meine Module | 0 px | 8 px | — |
| Übersicht · Verwaltung | 9 px | 2 px | 0 px |
| Unterricht verwalten | — | — | — |
| Lehrmaterialien | — | 2 px | — |
| Benutzerverwaltung | — | — | — |
| Unterrichtsberichte | — | — | — |
| Arbeitsbereich · Dozent | 0 px | 8 px | 26 px |
| Meine Termine | 0 px | 8 px | — |

### Sayfa başlığı bloğu

| Bileşen | Görünüm | Örnek ve ölçülen değerler | Kazanan CSS kuralları |
| --- | --- | --- | --- |
| Üst etiket | Übersicht · Teilnehmer | — | — |
| Üst etiket | Nächster Unterricht | **△** LERNBEREICH: `12px / 600 · #125b6c · 18.59 · 0px · 0px · 0px · 0px none #125b6c · rgba(0, 0, 0, 0)` | `.eyebrow` L21 (yazı boyutu, ağırlık, renk) |
| Üst etiket | Unterrichtsarchiv | **△** LERNBEREICH: `12px / 600 · #125b6c · 18.59 · 0px · 0px · 0px · 0px none #125b6c · rgba(0, 0, 0, 0)` | `.eyebrow` L21 (yazı boyutu, ağırlık, renk) |
| Üst etiket | Meine Module | **△** LERNBEREICH: `12px / 600 · #125b6c · 18.59 · 0px · 0px · 0px · 0px none #125b6c · rgba(0, 0, 0, 0)` | `.eyebrow` L21 (yazı boyutu, ağırlık, renk) |
| Üst etiket | Übersicht · Verwaltung | **△** ADMINISTRATION: `12px / 600 · #125b6c · 18.59 · 0px · 0px · 18px 0px 0px · 0px none #125b6c · rgba(0, 0, 0, 0)` | `.eyebrow` L21 (yazı boyutu, ağırlık, renk)<br>`#content>.eyebrow` L214 (margin) |
| Üst etiket | Unterricht verwalten | — | — |
| Üst etiket | Lehrmaterialien | — | — |
| Üst etiket | Benutzerverwaltung | — | — |
| Üst etiket | Unterrichtsberichte | — | — |
| Üst etiket | Arbeitsbereich · Dozent | **△** DOZENTENBEREICH: `12px / 600 · #125b6c · 18.59 · 0px · 0px · 0px · 0px none #125b6c · rgba(0, 0, 0, 0)` | `.eyebrow` L21 (yazı boyutu, ağırlık, renk) |
| Üst etiket | Meine Termine | **△** DOZENTENBEREICH: `12px / 600 · #125b6c · 18.59 · 0px · 0px · 0px · 0px none #125b6c · rgba(0, 0, 0, 0)` | `.eyebrow` L21 (yazı boyutu, ağırlık, renk) |
| Sayfa başlığı | Übersicht · Teilnehmer | **△** Willkommen im Campus.: `32px / 700 · #172e3b · 37.11 · 0px · 0px · 0px 0px 8px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.concept-intro h1` L519 (yazı boyutu, ağırlık, renk, margin) |
| Sayfa başlığı | Nächster Unterricht | **△** Nächster Unterricht: `32px / 700 · #172e3b · 37.11 · 0px · 0px · 0px 0px 8px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.concept-intro h1` L519 (yazı boyutu, ağırlık, renk, margin) |
| Sayfa başlığı | Unterrichtsarchiv | **△** Unterrichtsarchiv: `32px / 700 · #172e3b · 37.11 · 0px · 0px · 0px 0px 8px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.concept-intro h1` L519 (yazı boyutu, ağırlık, renk, margin) |
| Sayfa başlığı | Meine Module | **△** Meine Module: `32px / 700 · #172e3b · 37.11 · 0px · 0px · 0px 0px 8px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.concept-intro h1` L519 (yazı boyutu, ağırlık, renk, margin) |
| Sayfa başlığı | Übersicht · Verwaltung | **△** Akademieverwaltung: `32px / 700 · #172e3b · 37.11 · 0px · 0px · 9px 0px 10px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `#content>h1` L212 (yazı boyutu, ağırlık, margin)<br>`:root` L371 (kalıtım) (renk) |
| Sayfa başlığı | Unterricht verwalten | **△** Unterricht verwalten: `32px / 700 · #172e3b · 37.11 · 0px · 0px · 9px 0px 10px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `#content>h1` L212 (yazı boyutu, ağırlık, margin)<br>`:root` L371 (kalıtım) (renk) |
| Sayfa başlığı | Lehrmaterialien | **△** Lehrmaterialien: `32px / 700 · #172e3b · 37.11 · 0px · 0px · 9px 0px 10px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `#content>h1` L212 (yazı boyutu, ağırlık, margin)<br>`:root` L371 (kalıtım) (renk) |
| Sayfa başlığı | Benutzerverwaltung | **△** Benutzerverwaltung: `32px / 700 · #172e3b · 37.11 · 0px · 0px · 9px 0px 10px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `#content>h1` L212 (yazı boyutu, ağırlık, margin)<br>`:root` L371 (kalıtım) (renk) |
| Sayfa başlığı | Unterrichtsberichte | **△** Unterrichtsberichte: `32px / 700 · #172e3b · 37.11 · 0px · 0px · 9px 0px 10px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `#content>h1` L212 (yazı boyutu, ağırlık, margin)<br>`:root` L371 (kalıtım) (renk) |
| Sayfa başlığı | Arbeitsbereich · Dozent | **△** Ihr Arbeitsbereich: `32px / 700 · #172e3b · 37.11 · 0px · 0px · 0px 0px 8px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.concept-intro h1` L519 (yazı boyutu, ağırlık, renk, margin) |
| Sayfa başlığı | Meine Termine | **△** Meine Termine: `32px / 700 · #172e3b · 37.11 · 0px · 0px · 0px 0px 8px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.concept-intro h1` L519 (yazı boyutu, ağırlık, renk, margin) |
| Alt başlık | Übersicht · Teilnehmer | **△** Dein persönlicher Lernbereich. Wissen vertiefen, gemeinsam wachsen.: `14px / 400 · #52666e · 23.09 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0)` | `.concept-intro p` L357 (margin)<br>`.concept-intro p` L520 (yazı boyutu, ağırlık, renk) |
| Alt başlık | Nächster Unterricht | **△** Deine kommenden Termine.: `14px / 400 · #52666e · 23.09 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0)` | `.concept-intro p` L357 (margin)<br>`.concept-intro p` L520 (yazı boyutu, ağırlık, renk) |
| Alt başlık | Unterrichtsarchiv | **△** Aufzeichnungen nach Thema und Fach finden.: `14px / 400 · #52666e · 23.09 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0)` | `.concept-intro p` L357 (margin)<br>`.concept-intro p` L520 (yazı boyutu, ağırlık, renk) |
| Alt başlık | Meine Module | **△** Deine freigeschalteten Lernangebote.: `14px / 400 · #52666e · 23.09 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0)` | `.concept-intro p` L357 (margin)<br>`.concept-intro p` L520 (yazı boyutu, ağırlık, renk) |
| Alt başlık | Übersicht · Verwaltung | **△** Unterricht, Teilnehmer und Dozenten zentral organisieren.: `14px / 400 · #52666e · 23.09 · 0px · 0px · -8px 0px 24px · 0px none #52666e · rgba(0, 0, 0, 0)` | `#content>.muted` L103 (yazı boyutu, ağırlık, margin)<br>`#content>.muted` L636 (renk) |
| Alt başlık | Unterricht verwalten | — | — |
| Alt başlık | Lehrmaterialien | **△** PowerPoint-Präsentationen und Begleitmaterial für die zugewiesenen Dozenten bereitstellen.: `14px / 400 · #52666e · 23.09 · 0px · 0px · -8px 0px 24px · 0px none #52666e · rgba(0, 0, 0, 0)` | `#content>.muted` L103 (yazı boyutu, ağırlık, margin)<br>`#content>.muted` L636 (renk) |
| Alt başlık | Benutzerverwaltung | — | — |
| Alt başlık | Unterrichtsberichte | — | — |
| Alt başlık | Arbeitsbereich · Dozent | **△** Unterricht vorbereiten, Materialien abrufen und Berichte erfassen.: `14px / 400 · #52666e · 23.09 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0)` | `.concept-intro p` L357 (margin)<br>`.concept-intro p` L520 (yazı boyutu, ağırlık, renk) |
| Alt başlık | Meine Termine | **△** Termine kompakt und übersichtlich verwalten.: `14px / 400 · #52666e · 23.09 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0)` | `.concept-intro p` L357 (margin)<br>`.concept-intro p` L520 (yazı boyutu, ağırlık, renk) |

### İstatistik ve öğrenci dönem özeti

| Bileşen | Görünüm | Örnek ve ölçülen değerler | Kazanan CSS kuralları |
| --- | --- | --- | --- |
| İstatistik kartı | Übersicht · Teilnehmer | — | — |
| İstatistik kartı | Nächster Unterricht | — | — |
| İstatistik kartı | Unterrichtsarchiv | — | — |
| İstatistik kartı | Meine Module | — | — |
| İstatistik kartı | Übersicht · Verwaltung | **△** 16Unterrichtstermine: `15px / 400 · #172e3b · 130.19 · 12px · 22px · 0px · karma; sol 3px solid #dce5e8 · #ffffff` | `#content .stat` L233 (radius, padding, border, zemin) |
| İstatistik kartı | Unterricht verwalten | — | — |
| İstatistik kartı | Lehrmaterialien | — | — |
| İstatistik kartı | Benutzerverwaltung | — | — |
| İstatistik kartı | Unterrichtsberichte | — | — |
| İstatistik kartı | Arbeitsbereich · Dozent | **△** Nächster Termin1: `15px / 400 · #172e3b · 128.44 · 12px · 22px · 0px · karma; sol 3px solid #dce5e8 · #ffffff` | `#content .stat` L233 (radius, padding, border, zemin) |
| İstatistik kartı | Meine Termine | — | — |
| İstatistik etiketi | Übersicht · Teilnehmer | — | — |
| İstatistik etiketi | Nächster Unterricht | — | — |
| İstatistik etiketi | Unterrichtsarchiv | — | — |
| İstatistik etiketi | Meine Module | — | — |
| İstatistik etiketi | Übersicht · Verwaltung | **△** Unterrichtstermine: `20px / 600 · #586c73 · 24.00 · 0px · 0px · 0px · 0px none #586c73 · rgba(0, 0, 0, 0)` | `#content .stat span` L115 (renk)<br>`#content > .eyebrow ~ .stats .stat > span` L521 (yazı boyutu, ağırlık) |
| İstatistik etiketi | Unterricht verwalten | — | — |
| İstatistik etiketi | Lehrmaterialien | — | — |
| İstatistik etiketi | Benutzerverwaltung | — | — |
| İstatistik etiketi | Unterrichtsberichte | — | — |
| İstatistik etiketi | Arbeitsbereich · Dozent | **△** Nächster Termin: `12px / 600 · #586c73 · 15.00 · 0px · 0px · 0px · 0px none #586c73 · rgba(0, 0, 0, 0)` | `#content .stat span` L115 (yazı boyutu, ağırlık, renk) |
| İstatistik etiketi | Meine Termine | — | — |
| İstatistik rakamı | Übersicht · Teilnehmer | — | — |
| İstatistik rakamı | Nächster Unterricht | — | — |
| İstatistik rakamı | Unterrichtsarchiv | — | — |
| İstatistik rakamı | Meine Module | — | — |
| İstatistik rakamı | Übersicht · Verwaltung | **△** 16: `38px / 700 · #172e3b · 53.19 · 0px · 0px · 0px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `#content .stat strong` L114 (ağırlık)<br>`#content .stat strong` L236 (yazı boyutu, renk) |
| İstatistik rakamı | Unterricht verwalten | — | — |
| İstatistik rakamı | Lehrmaterialien | — | — |
| İstatistik rakamı | Benutzerverwaltung | — | — |
| İstatistik rakamı | Unterrichtsberichte | — | — |
| İstatistik rakamı | Arbeitsbereich · Dozent | **△** 1: `38px / 700 · #172e3b · 53.19 · 0px · 0px · 6px 0px 0px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `#content .stat strong` L114 (ağırlık)<br>`#content .stat strong` L236 (yazı boyutu, renk)<br>`.concept-stats .stat strong` L364 (margin) |
| İstatistik rakamı | Meine Termine | — | — |
| Dönem özeti satırı | Übersicht · Teilnehmer | **△** Freigeschaltete Module2: `14px / 400 · #435d65 · 57.00 · 0px · 13px 0px · 0px · karma; sol 0px none #435d65 · rgba(0, 0, 0, 0)`<br>**△** Verfügbare Aufzeichnungen1: `14px / 400 · #435d65 · 56.00 · 0px · 13px 0px · 0px · 0px none #435d65 · rgba(0, 0, 0, 0)` | `.concept-mini` L364 (radius, border)<br>`.concept-mini` L544 (yazı boyutu, ağırlık, renk, padding)<br><br>`.concept-mini:last-child` L364 (radius, border)<br>`.concept-mini` L544 (yazı boyutu, ağırlık, renk, padding) |
| Dönem özeti satırı | Nächster Unterricht | — | — |
| Dönem özeti satırı | Unterrichtsarchiv | — | — |
| Dönem özeti satırı | Meine Module | — | — |
| Dönem özeti satırı | Übersicht · Verwaltung | — | — |
| Dönem özeti satırı | Unterricht verwalten | — | — |
| Dönem özeti satırı | Lehrmaterialien | — | — |
| Dönem özeti satırı | Benutzerverwaltung | — | — |
| Dönem özeti satırı | Unterrichtsberichte | — | — |
| Dönem özeti satırı | Arbeitsbereich · Dozent | — | — |
| Dönem özeti satırı | Meine Termine | — | — |
| Dönem satırı etiketi | Übersicht · Teilnehmer | Freigeschaltete Module: `14px / 400 · #435d65 · 21.00 · 0px · 0px · 0px · 0px none #435d65 · rgba(0, 0, 0, 0)` | `.concept-mini` L544 (kalıtım) (yazı boyutu, ağırlık, renk) |
| Dönem satırı etiketi | Nächster Unterricht | — | — |
| Dönem satırı etiketi | Unterrichtsarchiv | — | — |
| Dönem satırı etiketi | Meine Module | — | — |
| Dönem satırı etiketi | Übersicht · Verwaltung | — | — |
| Dönem satırı etiketi | Unterricht verwalten | — | — |
| Dönem satırı etiketi | Lehrmaterialien | — | — |
| Dönem satırı etiketi | Benutzerverwaltung | — | — |
| Dönem satırı etiketi | Unterrichtsberichte | — | — |
| Dönem satırı etiketi | Arbeitsbereich · Dozent | — | — |
| Dönem satırı etiketi | Meine Termine | — | — |
| Dönem satırı rakamı | Übersicht · Teilnehmer | 2: `20px / 600 · #172e3b · 30.00 · 0px · 0px · 0px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.concept-mini>strong` L545 (yazı boyutu, ağırlık, renk) |
| Dönem satırı rakamı | Nächster Unterricht | — | — |
| Dönem satırı rakamı | Unterrichtsarchiv | — | — |
| Dönem satırı rakamı | Meine Module | — | — |
| Dönem satırı rakamı | Übersicht · Verwaltung | — | — |
| Dönem satırı rakamı | Unterricht verwalten | — | — |
| Dönem satırı rakamı | Lehrmaterialien | — | — |
| Dönem satırı rakamı | Benutzerverwaltung | — | — |
| Dönem satırı rakamı | Unterrichtsberichte | — | — |
| Dönem satırı rakamı | Arbeitsbereich · Dozent | — | — |
| Dönem satırı rakamı | Meine Termine | — | — |

### Kart ve bölüm başlığı

| Bileşen | Görünüm | Örnek ve ölçülen değerler | Kazanan CSS kuralları |
| --- | --- | --- | --- |
| Kart başlığı | Übersicht · Teilnehmer | **△** Mein Lernprogramm: `20px / 600 · #172e3b · 26.00 · 0px · 0px · 0px · 0px none #172e3b · rgba(0, 0, 0, 0)`<br>**△** Dein Semester im Überblick: `20px / 600 · #172e3b · 40.00 · 0px · 0px · 0px 0px 15px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.concept-grid .dashboard-panel h2` L537 (yazı boyutu, ağırlık, renk)<br>`.concept-grid .dashboard-heading h2` L538 (margin)<br><br>`.concept-grid .dashboard-panel h2` L537 (yazı boyutu, ağırlık, renk, margin)<br>`.concept-grid .dashboard-panel>h2` L539 (yükseklik, margin) |
| Kart başlığı | Nächster Unterricht | — | — |
| Kart başlığı | Unterrichtsarchiv | — | — |
| Kart başlığı | Meine Module | — | — |
| Kart başlığı | Übersicht · Verwaltung | **△** Nächste Aufgaben: `20px / 600 · #172e3b · 31.00 · 0px · 0px · 24px 0px 12px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `h2` L21 (margin)<br>`:root` L371 (kalıtım) (renk)<br>`#content > .dashboard-panel > h2` L534 (yazı boyutu, ağırlık) |
| Kart başlığı | Unterricht verwalten | — | — |
| Kart başlığı | Lehrmaterialien | **△** Einführung in die Quellenkunde: `20px / 600 · #172a32 · 29.00 · 0px · 0px · 0px 0px 20px · 0px none #172a32 · rgba(0, 0, 0, 0)` | `.teacher-card h3` L75 (margin)<br>`.teacher-card h3` L146 (yazı boyutu, ağırlık, renk) |
| Kart başlığı | Benutzerverwaltung | **△** Demo Verwaltung: `20px / 600 · #172a32 · 29.00 · 0px · 0px · 0px 0px 20px · 0px none #172a32 · rgba(0, 0, 0, 0)` | `.teacher-card h3` L75 (margin)<br>`.teacher-card h3` L146 (yazı boyutu, ağırlık, renk) |
| Kart başlığı | Unterrichtsberichte | **△** Einführung in die Quellenkunde: `20px / 600 · #172a32 · 29.00 · 0px · 0px · 0px 0px 20px · 0px none #172a32 · rgba(0, 0, 0, 0)` | `.teacher-card h3` L75 (margin)<br>`.teacher-card h3` L146 (yazı boyutu, ağırlık, renk) |
| Kart başlığı | Arbeitsbereich · Dozent | **△** NÄCHSTER ZUGEWIESENER UNTERRICHT: `12px / 600 · #125b6c · 18.59 · 0px · 0px · 0px · 0px none #125b6c · rgba(0, 0, 0, 0)`<br>**△** Lehrmaterialien: `20px / 600 · #172e3b · 40.00 · 0px · 0px · 0px 0px 15px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.eyebrow` L21 (yazı boyutu, ağırlık, renk)<br><br>`.concept-grid .dashboard-panel h2` L537 (yazı boyutu, ağırlık, renk, margin)<br>`.concept-grid .dashboard-panel>h2` L539 (yükseklik, margin) |
| Kart başlığı | Meine Termine | — | — |
| Bölüm başlığı | Übersicht · Teilnehmer | Bibliothek · Neueste Aufzeichnungen: `20px / 600 · #172e3b · 26.00 · 0px · 0px · 0px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.dashboard-heading h2` L536 (yazı boyutu, ağırlık, renk, margin) |
| Bölüm başlığı | Nächster Unterricht | Weitere Termine: `20px / 600 · #172e3b · 26.00 · 0px · 0px · 0px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.dashboard-heading h2` L536 (yazı boyutu, ağırlık, renk, margin) |
| Bölüm başlığı | Unterrichtsarchiv | — | — |
| Bölüm başlığı | Meine Module | — | — |
| Bölüm başlığı | Übersicht · Verwaltung | Unterrichtstermine: `20px / 600 · #172e3b · 26.00 · 0px · 0px · 0px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.dashboard-heading h2` L536 (yazı boyutu, ağırlık, renk, margin) |
| Bölüm başlığı | Unterricht verwalten | — | — |
| Bölüm başlığı | Lehrmaterialien | — | — |
| Bölüm başlığı | Benutzerverwaltung | — | — |
| Bölüm başlığı | Unterrichtsberichte | — | — |
| Bölüm başlığı | Arbeitsbereich · Dozent | Unterrichtsberichte: `20px / 600 · #172e3b · 26.00 · 0px · 0px · 0px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.dashboard-heading h2` L536 (yazı boyutu, ağırlık, renk, margin) |
| Bölüm başlığı | Meine Termine | — | — |

### Eylem düğmeleri

| Bileşen | Görünüm | Örnek ve ölçülen değerler | Kazanan CSS kuralları |
| --- | --- | --- | --- |
| Satır içi eylem | Übersicht · Teilnehmer | — | — |
| Satır içi eylem | Nächster Unterricht | — | — |
| Satır içi eylem | Unterrichtsarchiv | — | — |
| Satır içi eylem | Meine Module | — | — |
| Satır içi eylem | Übersicht · Verwaltung | 0 offen: `14px / 600 · #125b6c · 40.00 · 8px · 0px 12px · 0px · 1px solid #788b92 · #ffffff · min auto`<br>1 offen: `14px / 600 · #125b6c · 40.00 · 8px · 0px 12px · 0px · 1px solid #788b92 · #ffffff · min auto`<br>14 offen: `14px / 600 · #125b6c · 40.00 · 8px · 0px 12px · 0px · 1px solid #788b92 · #ffffff · min auto` | `button` L133 (border)<br>`#content button:not(.dashboard-stat)` L645 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`#content button:not(.primary):not(.dashboard-link):not(.dashboard-stat):not(.danger):not(:disabled)` L646 (renk, zemin) |
| Satır içi eylem | Unterricht verwalten | — | — |
| Satır içi eylem | Lehrmaterialien | — | — |
| Satır içi eylem | Benutzerverwaltung | — | — |
| Satır içi eylem | Unterrichtsberichte | — | — |
| Satır içi eylem | Arbeitsbereich · Dozent | — | — |
| Satır içi eylem | Meine Termine | — | — |
| Primary | Übersicht · Teilnehmer | **△** Aufzeichnung öffnen: `14px / 600 · #ffffff · 40.00 · 8px · 0px 12px · 0px · 0px none #125b6c · #125b6c` | `.actions a` L21 (ağırlık)<br>`.recording-link` L130 (renk)<br>`.recording-link` L645 (yazı boyutu, yükseklik, radius, padding)<br>`#content .recording-link` L650 (zemin) |
| Primary | Nächster Unterricht | **△** Live teilnehmen: `14px / 600 · #ffffff · 40.00 · 8px · 0px 12px · 0px · 0px none #125b6c · #125b6c` | `.actions a` L21 (ağırlık)<br>`.recording-link` L130 (renk)<br>`.recording-link` L645 (yazı boyutu, yükseklik, radius, padding)<br>`#content .recording-link` L650 (zemin) |
| Primary | Unterrichtsarchiv | **△** Aufzeichnung öffnen: `14px / 600 · #ffffff · 40.00 · 8px · 0px 12px · 0px · 0px none #125b6c · #125b6c` | `.actions a` L21 (ağırlık)<br>`.recording-link` L130 (renk)<br>`.recording-link` L645 (yazı boyutu, yükseklik, radius, padding)<br>`#content .recording-link` L650 (zemin) |
| Primary | Meine Module | — | — |
| Primary | Übersicht · Verwaltung | **△** Unterricht verwalten: `14px / 600 · #ffffff · 40.00 · 8px · 0px 12px · 0px · 1px solid #125b6c · #125b6c` | `.primary:not(:disabled)` L21 (border)<br>`button` L133 (border)<br>`#content button:not(.dashboard-stat)` L645 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`#content .primary:not(:disabled)` L650 (renk, zemin) |
| Primary | Unterricht verwalten | **△** + Unterricht hinzufügen: `14px / 600 · #ffffff · 40.00 · 8px · 0px 12px · 0px · 1px solid #125b6c · #125b6c` | `.primary:not(:disabled)` L21 (border)<br>`button` L133 (border)<br>`#content button:not(.dashboard-stat)` L645 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`#content .primary:not(:disabled)` L650 (renk, zemin) |
| Primary | Lehrmaterialien | **△** + Unterricht anlegen: `14px / 600 · #ffffff · 40.00 · 8px · 0px 12px · 0px · 1px solid #125b6c · #125b6c` | `.primary:not(:disabled)` L21 (border)<br>`button` L133 (border)<br>`#content button:not(.dashboard-stat)` L645 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`#content .primary:not(:disabled)` L650 (renk, zemin) |
| Primary | Benutzerverwaltung | **△** Speichern: `14px / 600 · #ffffff · 40.00 · 8px · 0px 12px · 12px 0px 0px · 1px solid #125b6c · #125b6c` | `.primary:not(:disabled)` L21 (border)<br>`button` L133 (border)<br>`.teacher-card>button` L146 (margin)<br>`#content button:not(.dashboard-stat)` L645 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`#content .primary:not(:disabled)` L650 (renk, zemin) |
| Primary | Unterrichtsberichte | — | — |
| Primary | Arbeitsbereich · Dozent | **△** Meine Termine: `14px / 600 · #ffffff · 40.00 · 8px · 0px 12px · 0px · 1px solid #125b6c · #125b6c`<br>**△** Bericht bearbeiten: `14px / 600 · #ffffff · 40.00 · 8px · 0px 12px · 0px · 1px solid #125b6c · #125b6c` | `.primary:not(:disabled)` L21 (border)<br>`button` L133 (border)<br>`#content button:not(.dashboard-stat)` L645 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`#content .primary:not(:disabled)` L650 (renk, zemin) |
| Primary | Meine Termine | § kompakt · Aufzeichnung öffnen: `14px / 600 · #ffffff · 36.00 · 8px · 0px 12px · 0px · 0px none #125b6c · #125b6c` | `.actions a` L21 (ağırlık)<br>`.recording-link` L130 (renk)<br>`.recording-link` L645 (yazı boyutu, yükseklik, radius, padding)<br>`#content .recording-link` L650 (zemin) |
| Secondary | Übersicht · Teilnehmer | Kopieren: `14px / 600 · #125b6c · 40.00 · 8px · 0px 12px · 0px · 1px solid #788b92 · #ffffff` | `button` L133 (border)<br>`#content button:not(.dashboard-stat)` L645 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`#content button:not(.primary):not(.dashboard-link):not(.dashboard-stat):not(.danger):not(:disabled)` L646 (renk, zemin) |
| Secondary | Nächster Unterricht | — | — |
| Secondary | Unterrichtsarchiv | Kopieren: `14px / 600 · #125b6c · 40.00 · 8px · 0px 12px · 0px · 1px solid #788b92 · #ffffff` | `button` L133 (border)<br>`#content button:not(.dashboard-stat)` L645 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`#content button:not(.primary):not(.dashboard-link):not(.dashboard-stat):not(.danger):not(:disabled)` L646 (renk, zemin) |
| Secondary | Meine Module | — | — |
| Secondary | Übersicht · Verwaltung | § kompakt · Begleitmaterial zur Quellenkunde herunterladen: `14px / 600 · #125b6c · 36.00 · 8px · 0px 12px · 0px · 1px solid #788b92 · #ffffff` | `button` L133 (border)<br>`#content button:not(.dashboard-stat)` L645 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`#content button:not(.primary):not(.dashboard-link):not(.dashboard-stat):not(.danger):not(:disabled)` L646 (renk, zemin) |
| Secondary | Unterricht verwalten | § kompakt · Begleitmaterial zur Quellenkunde herunterladen: `14px / 600 · #125b6c · 36.00 · 8px · 0px 12px · 0px · 1px solid #788b92 · #ffffff` | `button` L133 (border)<br>`#content button:not(.dashboard-stat)` L645 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`#content button:not(.primary):not(.dashboard-link):not(.dashboard-stat):not(.danger):not(:disabled)` L646 (renk, zemin) |
| Secondary | Lehrmaterialien | Herunterladen: `14px / 600 · #125b6c · 40.00 · 8px · 0px 12px · 0px · 1px solid #788b92 · #ffffff` | `button` L133 (border)<br>`#content button:not(.dashboard-stat)` L645 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`#content button:not(.primary):not(.dashboard-link):not(.dashboard-stat):not(.danger):not(:disabled)` L646 (renk, zemin) |
| Secondary | Benutzerverwaltung | — | — |
| Secondary | Unterrichtsberichte | — | — |
| Secondary | Arbeitsbereich · Dozent | Herunterladen: `14px / 600 · #125b6c · 40.00 · 8px · 0px 12px · 0px · 1px solid #788b92 · #ffffff` | `button` L133 (border)<br>`#content button:not(.dashboard-stat)` L645 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`#content button:not(.primary):not(.dashboard-link):not(.dashboard-stat):not(.danger):not(:disabled)` L646 (renk, zemin) |
| Secondary | Meine Termine | § kompakt · Kopieren: `14px / 600 · #125b6c · 36.00 · 8px · 0px 12px · 0px · 1px solid #788b92 · #ffffff` | `button` L133 (border)<br>`#content button:not(.dashboard-stat)` L645 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`#content button:not(.primary):not(.dashboard-link):not(.dashboard-stat):not(.danger):not(:disabled)` L646 (renk, zemin) |
| Ghost | Übersicht · Teilnehmer | Alle Module: `14px / 600 · #125b6c · 40.00 · 8px · 0px 12px · 0px · 0px none #125b6c · rgba(0, 0, 0, 0)` | `#content .dashboard-link` L312 (renk, border, zemin)<br>`#content button:not(.dashboard-stat)` L645 (yazı boyutu, ağırlık, yükseklik, radius, padding) |
| Ghost | Nächster Unterricht | — | — |
| Ghost | Unterrichtsarchiv | — | — |
| Ghost | Meine Module | — | — |
| Ghost | Übersicht · Verwaltung | — | — |
| Ghost | Unterricht verwalten | — | — |
| Ghost | Lehrmaterialien | — | — |
| Ghost | Benutzerverwaltung | — | — |
| Ghost | Unterrichtsberichte | — | — |
| Ghost | Arbeitsbereich · Dozent | Alle Berichte: `14px / 600 · #125b6c · 40.00 · 8px · 0px 12px · 0px · 0px none #125b6c · rgba(0, 0, 0, 0)` | `#content .dashboard-link` L312 (renk, border, zemin)<br>`#content button:not(.dashboard-stat)` L645 (yazı boyutu, ağırlık, yükseklik, radius, padding) |
| Ghost | Meine Termine | — | — |
| Hero eylemi | Übersicht · Teilnehmer | § hero düğmesi · Zum nächsten Unterricht: `14px / 600 · #125b6c · 40.00 · 8px · 0px 12px · 0px · 1px solid #788b92 · #ffffff`<br>§ hero bağlantısı · Live teilnehmen: `14px / 600 · #125b6c · 40.00 · 8px · 11px 16px · 0px · 1px solid #ffffff · #ffffff` | `.concept-hero .actions button` L360 (border)<br>`#content button:not(.dashboard-stat)` L645 (yazı boyutu, yükseklik, radius, padding)<br>`#content button:not(.primary):not(.dashboard-link):not(.dashboard-stat):not(.danger):not(:disabled)` L646 (zemin)<br>`#content .concept-hero .actions button` L652 (ağırlık, renk, border)<br><br>`.concept-hero .actions a` L360 (radius, border)<br>`.concept-hero .actions a` L530 (yükseklik, padding)<br>`.recording-link` L645 (yazı boyutu, yükseklik)<br>`#content .concept-hero .actions a` L652 (ağırlık, renk, border, zemin) |
| Hero eylemi | Nächster Unterricht | § hero bağlantısı · Live teilnehmen: `14px / 600 · #125b6c · 40.00 · 8px · 11px 16px · 0px · 1px solid #ffffff · #ffffff` | `.concept-hero .actions a` L360 (radius, border)<br>`.concept-hero .actions a` L530 (yükseklik, padding)<br>`.recording-link` L645 (yazı boyutu, yükseklik)<br>`#content .concept-hero .actions a` L652 (ağırlık, renk, border, zemin) |
| Hero eylemi | Unterrichtsarchiv | — | — |
| Hero eylemi | Meine Module | — | — |
| Hero eylemi | Übersicht · Verwaltung | — | — |
| Hero eylemi | Unterricht verwalten | — | — |
| Hero eylemi | Lehrmaterialien | — | — |
| Hero eylemi | Benutzerverwaltung | — | — |
| Hero eylemi | Unterrichtsberichte | — | — |
| Hero eylemi | Arbeitsbereich · Dozent | — | — |
| Hero eylemi | Meine Termine | — | — |

### Form kontrolleri

| Bileşen | Görünüm | Örnek ve ölçülen değerler | Kazanan CSS kuralları |
| --- | --- | --- | --- |
| Select | Übersicht · Teilnehmer | — | — |
| Select | Nächster Unterricht | — | — |
| Select | Unterrichtsarchiv | **△** Alle Fächer: `14px / 400 · #172e3b · 40.00 · 8px · 6px 36px 6px 12px · 0px · 1px solid #788b92 · #ffffff` | `select` L132 (ağırlık)<br>`select` L138 (yazı boyutu, yükseklik, padding, border, zemin)<br>`select` L139 (padding)<br>`#content select:not(.preview-select)` L654 (renk, radius) |
| Select | Meine Module | — | — |
| Select | Übersicht · Verwaltung | **△** Verwaltung: `14px / 600 · #125b6c · 40.00 · 8px · 0px 36px 0px 12px · 0px · 1px solid #788b92 · #ffffff` | `#campus-mode` L297 (yazı boyutu, ağırlık, renk, yükseklik, radius, padding, border, zemin)<br>`#campus-mode` L314 (padding, margin) |
| Select | Unterricht verwalten | **△** Verwaltung: `14px / 600 · #125b6c · 40.00 · 8px · 0px 36px 0px 12px · 0px · 1px solid #788b92 · #ffffff`<br>**△** Alle Fächer: `14px / 400 · #172e3b · 40.00 · 8px · 6px 36px 6px 12px · 0px · 1px solid #788b92 · #ffffff` | `#campus-mode` L297 (yazı boyutu, ağırlık, renk, yükseklik, radius, padding, border, zemin)<br>`#campus-mode` L314 (padding, margin)<br><br>`select` L132 (ağırlık)<br>`select` L138 (yazı boyutu, yükseklik, padding, border, zemin)<br>`select` L139 (padding)<br>`#content select:not(.preview-select)` L654 (renk, radius) |
| Select | Lehrmaterialien | **△** Verwaltung: `14px / 600 · #125b6c · 40.00 · 8px · 0px 36px 0px 12px · 0px · 1px solid #788b92 · #ffffff`<br>**△** Unterricht auswählen: `14px / 400 · #172e3b · 40.00 · 8px · 6px 36px 6px 12px · 0px · 1px solid #788b92 · #ffffff` | `#campus-mode` L297 (yazı boyutu, ağırlık, renk, yükseklik, radius, padding, border, zemin)<br>`#campus-mode` L314 (padding, margin)<br><br>`select` L132 (ağırlık)<br>`select` L138 (yazı boyutu, yükseklik, padding, border, zemin)<br>`select` L139 (padding)<br>`#content select:not(.preview-select)` L654 (renk, radius) |
| Select | Benutzerverwaltung | **△** Verwaltung: `14px / 600 · #125b6c · 40.00 · 8px · 0px 36px 0px 12px · 0px · 1px solid #788b92 · #ffffff`<br>**△** Teilnehmer: `14px / 400 · #172e3b · 40.00 · 8px · 6px 36px 6px 12px · 5px 0px · 1px solid #788b92 · #ffffff` | `#campus-mode` L297 (yazı boyutu, ağırlık, renk, yükseklik, radius, padding, border, zemin)<br>`#campus-mode` L314 (padding, margin)<br><br>`select` L132 (ağırlık)<br>`select` L138 (yazı boyutu, yükseklik, padding, border, zemin)<br>`select` L139 (padding)<br>`.teacher-card>select` L146 (margin)<br>`#content select:not(.preview-select)` L654 (renk, radius) |
| Select | Unterrichtsberichte | **△** Verwaltung: `14px / 600 · #125b6c · 40.00 · 8px · 0px 36px 0px 12px · 0px · 1px solid #788b92 · #ffffff` | `#campus-mode` L297 (yazı boyutu, ağırlık, renk, yükseklik, radius, padding, border, zemin)<br>`#campus-mode` L314 (padding, margin) |
| Select | Arbeitsbereich · Dozent | — | — |
| Select | Meine Termine | **△** Alle Fächer: `14px / 400 · #172e3b · 40.00 · 8px · 6px 36px 6px 12px · 0px · 1px solid #788b92 · #ffffff` | `select` L132 (ağırlık)<br>`select` L138 (yazı boyutu, yükseklik, padding, border, zemin)<br>`select` L139 (padding)<br>`#content select:not(.preview-select)` L654 (renk, radius) |
| Checkbox | Übersicht · Teilnehmer | — | — |
| Checkbox | Nächster Unterricht | — | — |
| Checkbox | Unterrichtsarchiv | — | — |
| Checkbox | Meine Module | — | — |
| Checkbox | Übersicht · Verwaltung | — | — |
| Checkbox | Unterricht verwalten | — | — |
| Checkbox | Lehrmaterialien | — | — |
| Checkbox | Benutzerverwaltung | § boş · input: `13px / 400 · #ffffff · 18.00 · 4px · 0px · 0px · 1px solid #788b92 · #ffffff`<br>§ işaretli · input: `13px / 400 · #ffffff · 18.00 · 4px · 0px · 0px · 1px solid #788b92 · #125b6c` | `input[type="checkbox"]` L405 (yazı boyutu, ağırlık, renk, yükseklik, radius, padding, margin, border, zemin)<br><br>`input[type="checkbox"]` L405 (yazı boyutu, ağırlık, renk, yükseklik, radius, padding, margin, border)<br>`input[type="checkbox"]:checked` L425 (zemin) |
| Checkbox | Unterrichtsberichte | — | — |
| Checkbox | Arbeitsbereich · Dozent | — | — |
| Checkbox | Meine Termine | — | — |

### Rozet, hesap rolü ve breadcrumb

| Bileşen | Görünüm | Örnek ve ölçülen değerler | Kazanan CSS kuralları |
| --- | --- | --- | --- |
| Durum / dosya rozeti | Übersicht · Teilnehmer | **△** § onaylı · Aufzeichnung verfügbar: `11px / 600 · #16634e · 25.39 · 24px · 5px 9px · 0px · 0px none #087f8d · #e1f3eb` | `.lesson-state[data-status="Bestätigt"]` L45 (border)<br>`.lesson-state` L70 (border)<br>`.lesson-state` L127 (ağırlık, radius, padding)<br>`.lesson-state[data-status="Bestätigt"]` L128 (renk, zemin)<br>`.campus-recording .lesson-state` L365 (yazı boyutu) |
| Durum / dosya rozeti | Nächster Unterricht | **△** § onaylı · Bestätigt: `11px / 600 · #16634e · 25.39 · 24px · 5px 9px · 0px · 0px none #087f8d · #e1f3eb` | `.lesson-state[data-status="Bestätigt"]` L45 (border)<br>`.lesson-state` L70 (border)<br>`.lesson-state` L127 (ağırlık, radius, padding)<br>`.lesson-state[data-status="Bestätigt"]` L128 (renk, zemin)<br>`.campus-recording .lesson-state` L365 (yazı boyutu) |
| Durum / dosya rozeti | Unterrichtsarchiv | **△** § onaylı · Aufzeichnung verfügbar: `11px / 600 · #16634e · 25.39 · 24px · 5px 9px · 0px · 0px none #087f8d · #e1f3eb` | `.lesson-state[data-status="Bestätigt"]` L45 (border)<br>`.lesson-state` L70 (border)<br>`.lesson-state` L127 (ağırlık, radius, padding)<br>`.lesson-state[data-status="Bestätigt"]` L128 (renk, zemin)<br>`.campus-recording .lesson-state` L365 (yazı boyutu) |
| Durum / dosya rozeti | Meine Module | — | — |
| Durum / dosya rozeti | Übersicht · Verwaltung | **△** § onaylı · Aufzeichnung verfügbar: `11px / 600 · #16634e · 40.78 · 24px · 5px 9px · 0px · 0px none #087f8d · #e1f3eb`<br>**△** § onaylı · Bestätigt: `11px / 600 · #16634e · 25.39 · 24px · 5px 9px · 0px · 0px none #087f8d · #e1f3eb` | `.lesson-state[data-status="Bestätigt"]` L45 (border)<br>`.lesson-state` L70 (border)<br>`.lesson-state` L127 (yazı boyutu, ağırlık, radius, padding)<br>`.lesson-state[data-status="Bestätigt"]` L128 (renk, zemin) |
| Durum / dosya rozeti | Unterricht verwalten | **△** § onaylı · Aufzeichnung verfügbar: `11px / 600 · #16634e · 40.78 · 24px · 5px 9px · 0px · 0px none #087f8d · #e1f3eb`<br>**△** § onaylı · Bestätigt: `11px / 600 · #16634e · 25.39 · 24px · 5px 9px · 0px · 0px none #087f8d · #e1f3eb` | `.lesson-state[data-status="Bestätigt"]` L45 (border)<br>`.lesson-state` L70 (border)<br>`.lesson-state` L127 (yazı boyutu, ağırlık, radius, padding)<br>`.lesson-state[data-status="Bestätigt"]` L128 (renk, zemin) |
| Durum / dosya rozeti | Lehrmaterialien | § dosya türü · PPTX: `10px / 700 · #125b6c · 25.50 · 6px · 5px 7px · 0px · 0px none #125b6c · #e5f1f3` | `.file-format` L79 (ağırlık)<br>`.file-format` L147 (yazı boyutu, renk, radius, padding, zemin) |
| Durum / dosya rozeti | Benutzerverwaltung | — | — |
| Durum / dosya rozeti | Unterrichtsberichte | — | — |
| Durum / dosya rozeti | Arbeitsbereich · Dozent | § dosya türü · PPTX: `10px / 700 · #125b6c · 25.50 · 6px · 5px 7px · 0px · 0px none #125b6c · #e5f1f3`<br>§ nötr · Erfasst: `11px / 600 · #4b6065 · 40.00 · 24px · 5px 9px · 0px · 0px none #4b6065 · #edf1f0` | `.file-format` L79 (ağırlık)<br>`.file-format` L147 (yazı boyutu, renk, radius, padding, zemin)<br><br>`.lesson-state` L70 (border)<br>`.lesson-state` L127 (yazı boyutu, ağırlık, renk, radius, padding, zemin) |
| Durum / dosya rozeti | Meine Termine | **△** § onaylı · Aufzeichnung verfügbar: `11px / 600 · #16634e · 25.39 · 24px · 5px 9px · 0px · 0px none #087f8d · #e1f3eb` | `.lesson-state[data-status="Bestätigt"]` L45 (border)<br>`.lesson-state` L70 (border)<br>`.lesson-state` L127 (yazı boyutu, ağırlık, radius, padding)<br>`.lesson-state[data-status="Bestätigt"]` L128 (renk, zemin) |
| Hesap rolü | Übersicht · Teilnehmer | Teilnehmer: `12px / 600 · #125b6c · 28.00 · 999px · 0px 12px · 0px · 0px none #125b6c · #e5f1f3` | `#account-role` L320 (yazı boyutu, ağırlık, renk, yükseklik, radius, padding, border, zemin) |
| Hesap rolü | Nächster Unterricht | Teilnehmer: `12px / 600 · #125b6c · 28.00 · 999px · 0px 12px · 0px · 0px none #125b6c · #e5f1f3` | `#account-role` L320 (yazı boyutu, ağırlık, renk, yükseklik, radius, padding, border, zemin) |
| Hesap rolü | Unterrichtsarchiv | Teilnehmer: `12px / 600 · #125b6c · 28.00 · 999px · 0px 12px · 0px · 0px none #125b6c · #e5f1f3` | `#account-role` L320 (yazı boyutu, ağırlık, renk, yükseklik, radius, padding, border, zemin) |
| Hesap rolü | Meine Module | Teilnehmer: `12px / 600 · #125b6c · 28.00 · 999px · 0px 12px · 0px · 0px none #125b6c · #e5f1f3` | `#account-role` L320 (yazı boyutu, ağırlık, renk, yükseklik, radius, padding, border, zemin) |
| Hesap rolü | Übersicht · Verwaltung | Verwaltung: `12px / 600 · #125b6c · 28.00 · 999px · 0px 12px · 0px · 0px none #125b6c · #e5f1f3` | `#account-role` L320 (yazı boyutu, ağırlık, renk, yükseklik, radius, padding, border, zemin) |
| Hesap rolü | Unterricht verwalten | Verwaltung: `12px / 600 · #125b6c · 28.00 · 999px · 0px 12px · 0px · 0px none #125b6c · #e5f1f3` | `#account-role` L320 (yazı boyutu, ağırlık, renk, yükseklik, radius, padding, border, zemin) |
| Hesap rolü | Lehrmaterialien | Verwaltung: `12px / 600 · #125b6c · 28.00 · 999px · 0px 12px · 0px · 0px none #125b6c · #e5f1f3` | `#account-role` L320 (yazı boyutu, ağırlık, renk, yükseklik, radius, padding, border, zemin) |
| Hesap rolü | Benutzerverwaltung | Verwaltung: `12px / 600 · #125b6c · 28.00 · 999px · 0px 12px · 0px · 0px none #125b6c · #e5f1f3` | `#account-role` L320 (yazı boyutu, ağırlık, renk, yükseklik, radius, padding, border, zemin) |
| Hesap rolü | Unterrichtsberichte | Verwaltung: `12px / 600 · #125b6c · 28.00 · 999px · 0px 12px · 0px · 0px none #125b6c · #e5f1f3` | `#account-role` L320 (yazı boyutu, ağırlık, renk, yükseklik, radius, padding, border, zemin) |
| Hesap rolü | Arbeitsbereich · Dozent | Dozent: `12px / 600 · #125b6c · 28.00 · 999px · 0px 12px · 0px · 0px none #125b6c · #e5f1f3` | `#account-role` L320 (yazı boyutu, ağırlık, renk, yükseklik, radius, padding, border, zemin) |
| Hesap rolü | Meine Termine | Dozent: `12px / 600 · #125b6c · 28.00 · 999px · 0px 12px · 0px · 0px none #125b6c · #e5f1f3` | `#account-role` L320 (yazı boyutu, ağırlık, renk, yükseklik, radius, padding, border, zemin) |
| Breadcrumb | Übersicht · Teilnehmer | **△** Campus / Übersicht: `12px / 400 · #52666e · 0.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0) · none` | `main header>span` L515 (yazı boyutu, ağırlık, renk) |
| Breadcrumb | Nächster Unterricht | **△** Campus / Nächster Unterricht: `12px / 400 · #52666e · 18.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0) · block` | `main header>span` L515 (yazı boyutu, ağırlık, renk) |
| Breadcrumb | Unterrichtsarchiv | **△** Campus / Unterrichtsarchiv: `12px / 400 · #52666e · 18.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0) · block` | `main header>span` L515 (yazı boyutu, ağırlık, renk) |
| Breadcrumb | Meine Module | **△** Campus / Meine Module: `12px / 400 · #52666e · 18.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0) · block` | `main header>span` L515 (yazı boyutu, ağırlık, renk) |
| Breadcrumb | Übersicht · Verwaltung | **△** Campus / Übersicht: `12px / 400 · #52666e · 0.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0) · none` | `main header>span` L515 (yazı boyutu, ağırlık, renk) |
| Breadcrumb | Unterricht verwalten | **△** Campus / Unterricht verwalten: `12px / 400 · #52666e · 18.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0) · block` | `main header>span` L515 (yazı boyutu, ağırlık, renk) |
| Breadcrumb | Lehrmaterialien | **△** Campus / Lehrmaterialien: `12px / 400 · #52666e · 18.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0) · block` | `main header>span` L515 (yazı boyutu, ağırlık, renk) |
| Breadcrumb | Benutzerverwaltung | **△** Campus / Benutzerverwaltung: `12px / 400 · #52666e · 18.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0) · block` | `main header>span` L515 (yazı boyutu, ağırlık, renk) |
| Breadcrumb | Unterrichtsberichte | **△** Campus / Unterrichtsberichte: `12px / 400 · #52666e · 18.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0) · block` | `main header>span` L515 (yazı boyutu, ağırlık, renk) |
| Breadcrumb | Arbeitsbereich · Dozent | **△** Campus / Arbeitsbereich: `12px / 400 · #52666e · 18.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0) · block` | `main header>span` L515 (yazı boyutu, ağırlık, renk) |
| Breadcrumb | Meine Termine | **△** Campus / Meine Termine: `12px / 400 · #52666e · 18.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0) · block` | `main header>span` L515 (yazı boyutu, ağırlık, renk) |

## Sonra — 1440 px

| Görünüm | Üst etiket → başlık | Başlık → alt başlık | İstatistik → alt blok |
| --- | ---: | ---: | ---: |
| Übersicht · Teilnehmer | — | 8 px | — |
| Nächster Unterricht | 8 px | 8 px | — |
| Unterrichtsarchiv | 8 px | 8 px | — |
| Meine Module | 8 px | 8 px | — |
| Übersicht · Verwaltung | 8 px | 8 px | 24 px |
| Unterricht verwalten | — | — | — |
| Lehrmaterialien | — | 8 px | — |
| Benutzerverwaltung | — | — | — |
| Unterrichtsberichte | — | — | — |
| Arbeitsbereich · Dozent | 8 px | 8 px | 24 px |
| Meine Termine | 8 px | 8 px | — |

### Sayfa başlığı bloğu

| Bileşen | Görünüm | Örnek ve ölçülen değerler | Kazanan CSS kuralları |
| --- | --- | --- | --- |
| Üst etiket | Übersicht · Teilnehmer | — | — |
| Üst etiket | Nächster Unterricht | LERNBEREICH: `12px / 600 · #125b6c · 18.59 · 0px · 0px · 0px · 0px none #125b6c · rgba(0, 0, 0, 0)` | `.eyebrow` L21 (yazı boyutu, ağırlık, renk) |
| Üst etiket | Unterrichtsarchiv | LERNBEREICH: `12px / 600 · #125b6c · 18.59 · 0px · 0px · 0px · 0px none #125b6c · rgba(0, 0, 0, 0)` | `.eyebrow` L21 (yazı boyutu, ağırlık, renk) |
| Üst etiket | Meine Module | LERNBEREICH: `12px / 600 · #125b6c · 18.59 · 0px · 0px · 0px · 0px none #125b6c · rgba(0, 0, 0, 0)` | `.eyebrow` L21 (yazı boyutu, ağırlık, renk) |
| Üst etiket | Übersicht · Verwaltung | ADMINISTRATION: `12px / 600 · #125b6c · 18.59 · 0px · 0px · 0px · 0px none #125b6c · rgba(0, 0, 0, 0)` | `.eyebrow` L21 (yazı boyutu, ağırlık, renk) |
| Üst etiket | Unterricht verwalten | — | — |
| Üst etiket | Lehrmaterialien | — | — |
| Üst etiket | Benutzerverwaltung | — | — |
| Üst etiket | Unterrichtsberichte | — | — |
| Üst etiket | Arbeitsbereich · Dozent | DOZENTENBEREICH: `12px / 600 · #125b6c · 18.59 · 0px · 0px · 0px · 0px none #125b6c · rgba(0, 0, 0, 0)` | `.eyebrow` L21 (yazı boyutu, ağırlık, renk) |
| Üst etiket | Meine Termine | DOZENTENBEREICH: `12px / 600 · #125b6c · 18.59 · 0px · 0px · 0px · 0px none #125b6c · rgba(0, 0, 0, 0)` | `.eyebrow` L21 (yazı boyutu, ağırlık, renk) |
| Sayfa başlığı | Übersicht · Teilnehmer | Willkommen im Campus.: `32px / 700 · #172e3b · 37.11 · 0px · 0px · 0px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.concept-intro h1` L506 (yazı boyutu, ağırlık, renk, margin) |
| Sayfa başlığı | Nächster Unterricht | Nächster Unterricht: `32px / 700 · #172e3b · 37.11 · 0px · 0px · 0px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.concept-intro h1` L506 (yazı boyutu, ağırlık, renk, margin) |
| Sayfa başlığı | Unterrichtsarchiv | Unterrichtsarchiv: `32px / 700 · #172e3b · 37.11 · 0px · 0px · 0px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.concept-intro h1` L506 (yazı boyutu, ağırlık, renk, margin) |
| Sayfa başlığı | Meine Module | Meine Module: `32px / 700 · #172e3b · 37.11 · 0px · 0px · 0px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.concept-intro h1` L506 (yazı boyutu, ağırlık, renk, margin) |
| Sayfa başlığı | Übersicht · Verwaltung | Akademieverwaltung: `32px / 700 · #172e3b · 37.11 · 0px · 0px · 0px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.concept-intro h1` L506 (yazı boyutu, ağırlık, renk, margin) |
| Sayfa başlığı | Unterricht verwalten | Unterricht verwalten: `32px / 700 · #172e3b · 37.11 · 0px · 0px · 0px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.concept-intro h1` L506 (yazı boyutu, ağırlık, renk, margin) |
| Sayfa başlığı | Lehrmaterialien | Lehrmaterialien: `32px / 700 · #172e3b · 37.11 · 0px · 0px · 0px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.concept-intro h1` L506 (yazı boyutu, ağırlık, renk, margin) |
| Sayfa başlığı | Benutzerverwaltung | Benutzerverwaltung: `32px / 700 · #172e3b · 37.11 · 0px · 0px · 0px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.concept-intro h1` L506 (yazı boyutu, ağırlık, renk, margin) |
| Sayfa başlığı | Unterrichtsberichte | Unterrichtsberichte: `32px / 700 · #172e3b · 37.11 · 0px · 0px · 0px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.concept-intro h1` L506 (yazı boyutu, ağırlık, renk, margin) |
| Sayfa başlığı | Arbeitsbereich · Dozent | Ihr Arbeitsbereich: `32px / 700 · #172e3b · 37.11 · 0px · 0px · 0px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.concept-intro h1` L506 (yazı boyutu, ağırlık, renk, margin) |
| Sayfa başlığı | Meine Termine | Meine Termine: `32px / 700 · #172e3b · 37.11 · 0px · 0px · 0px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.concept-intro h1` L506 (yazı boyutu, ağırlık, renk, margin) |
| Alt başlık | Übersicht · Teilnehmer | **△** Dein persönlicher Lernbereich. Wissen vertiefen, gemeinsam wachsen.: `14px / 400 · #52666e · 23.09 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0)` | `.concept-intro p` L507 (yazı boyutu, ağırlık, renk, margin) |
| Alt başlık | Nächster Unterricht | **△** Deine kommenden Termine.: `14px / 400 · #52666e · 23.09 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0)` | `.concept-intro p` L507 (yazı boyutu, ağırlık, renk, margin) |
| Alt başlık | Unterrichtsarchiv | **△** Aufzeichnungen nach Thema und Fach finden.: `14px / 400 · #52666e · 23.09 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0)` | `.concept-intro p` L507 (yazı boyutu, ağırlık, renk, margin) |
| Alt başlık | Meine Module | **△** Deine freigeschalteten Lernangebote.: `14px / 400 · #52666e · 23.09 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0)` | `.concept-intro p` L507 (yazı boyutu, ağırlık, renk, margin) |
| Alt başlık | Übersicht · Verwaltung | **△** Unterricht, Teilnehmer und Dozenten zentral organisieren.: `14px / 400 · #52666e · 23.09 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0)` | `.concept-intro p` L507 (yazı boyutu, ağırlık, renk, margin) |
| Alt başlık | Unterricht verwalten | — | — |
| Alt başlık | Lehrmaterialien | **△** PowerPoint-Präsentationen und Begleitmaterial für die zugewiesenen Dozenten bereitstellen.: `14px / 400 · #52666e · 46.19 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0)` | `.concept-intro p` L507 (yazı boyutu, ağırlık, renk, margin) |
| Alt başlık | Benutzerverwaltung | — | — |
| Alt başlık | Unterrichtsberichte | — | — |
| Alt başlık | Arbeitsbereich · Dozent | **△** Unterricht vorbereiten, Materialien abrufen und Berichte erfassen.: `14px / 400 · #52666e · 23.09 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0)` | `.concept-intro p` L507 (yazı boyutu, ağırlık, renk, margin) |
| Alt başlık | Meine Termine | **△** Termine kompakt und übersichtlich verwalten.: `14px / 400 · #52666e · 23.09 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0)` | `.concept-intro p` L507 (yazı boyutu, ağırlık, renk, margin) |

### İstatistik ve öğrenci dönem özeti

| Bileşen | Görünüm | Örnek ve ölçülen değerler | Kazanan CSS kuralları |
| --- | --- | --- | --- |
| İstatistik kartı | Übersicht · Teilnehmer | — | — |
| İstatistik kartı | Nächster Unterricht | — | — |
| İstatistik kartı | Unterrichtsarchiv | — | — |
| İstatistik kartı | Meine Module | — | — |
| İstatistik kartı | Übersicht · Verwaltung | Unterrichtstermine16: `15px / 400 · #172e3b · 110.80 · 12px · 24px · 0px · 1px solid #dce5e8 · #ffffff` | `.stat` L22 (radius, padding, border, zemin) |
| İstatistik kartı | Unterricht verwalten | — | — |
| İstatistik kartı | Lehrmaterialien | — | — |
| İstatistik kartı | Benutzerverwaltung | — | — |
| İstatistik kartı | Unterrichtsberichte | — | — |
| İstatistik kartı | Arbeitsbereich · Dozent | Nächster Termin1: `15px / 400 · #172e3b · 110.80 · 12px · 24px · 0px · 1px solid #dce5e8 · #ffffff` | `.stat` L22 (radius, padding, border, zemin) |
| İstatistik kartı | Meine Termine | — | — |
| İstatistik etiketi | Übersicht · Teilnehmer | — | — |
| İstatistik etiketi | Nächster Unterricht | — | — |
| İstatistik etiketi | Unterrichtsarchiv | — | — |
| İstatistik etiketi | Meine Module | — | — |
| İstatistik etiketi | Übersicht · Verwaltung | Unterrichtstermine: `12px / 600 · #52666e · 18.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0)` | `.stat > span` L23 (yazı boyutu, ağırlık, renk) |
| İstatistik etiketi | Unterricht verwalten | — | — |
| İstatistik etiketi | Lehrmaterialien | — | — |
| İstatistik etiketi | Benutzerverwaltung | — | — |
| İstatistik etiketi | Unterrichtsberichte | — | — |
| İstatistik etiketi | Arbeitsbereich · Dozent | Nächster Termin: `12px / 600 · #52666e · 18.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0)` | `.stat > span` L23 (yazı boyutu, ağırlık, renk) |
| İstatistik etiketi | Meine Termine | — | — |
| İstatistik rakamı | Übersicht · Teilnehmer | — | — |
| İstatistik rakamı | Nächster Unterricht | — | — |
| İstatistik rakamı | Unterrichtsarchiv | — | — |
| İstatistik rakamı | Meine Module | — | — |
| İstatistik rakamı | Übersicht · Verwaltung | 16: `32px / 700 · #172e3b · 36.80 · 0px · 0px · 0px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.stat > strong` L24 (yazı boyutu, ağırlık, renk) |
| İstatistik rakamı | Unterricht verwalten | — | — |
| İstatistik rakamı | Lehrmaterialien | — | — |
| İstatistik rakamı | Benutzerverwaltung | — | — |
| İstatistik rakamı | Unterrichtsberichte | — | — |
| İstatistik rakamı | Arbeitsbereich · Dozent | 1: `32px / 700 · #172e3b · 36.80 · 0px · 0px · 0px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.stat > strong` L24 (yazı boyutu, ağırlık, renk) |
| İstatistik rakamı | Meine Termine | — | — |
| Dönem özeti satırı | Übersicht · Teilnehmer | **△** Freigeschaltete Module2: `14px / 400 · #435d65 · 63.80 · 0px · 13px 0px · 0px · karma; sol 0px none #435d65 · rgba(0, 0, 0, 0)`<br>**△** Verfügbare Aufzeichnungen1: `14px / 400 · #435d65 · 62.80 · 0px · 13px 0px · 0px · 0px none #435d65 · rgba(0, 0, 0, 0)` | `.concept-mini` L354 (radius, border)<br>`.concept-mini` L535 (yazı boyutu, ağırlık, renk, padding)<br><br>`.concept-mini:last-child` L354 (radius, border)<br>`.concept-mini` L535 (yazı boyutu, ağırlık, renk, padding) |
| Dönem özeti satırı | Nächster Unterricht | — | — |
| Dönem özeti satırı | Unterrichtsarchiv | — | — |
| Dönem özeti satırı | Meine Module | — | — |
| Dönem özeti satırı | Übersicht · Verwaltung | — | — |
| Dönem özeti satırı | Unterricht verwalten | — | — |
| Dönem özeti satırı | Lehrmaterialien | — | — |
| Dönem özeti satırı | Benutzerverwaltung | — | — |
| Dönem özeti satırı | Unterrichtsberichte | — | — |
| Dönem özeti satırı | Arbeitsbereich · Dozent | — | — |
| Dönem özeti satırı | Meine Termine | — | — |
| Dönem satırı etiketi | Übersicht · Teilnehmer | Freigeschaltete Module: `12px / 600 · #52666e · 18.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0)` | `.summary-stat > span` L23 (yazı boyutu, ağırlık, renk) |
| Dönem satırı etiketi | Nächster Unterricht | — | — |
| Dönem satırı etiketi | Unterrichtsarchiv | — | — |
| Dönem satırı etiketi | Meine Module | — | — |
| Dönem satırı etiketi | Übersicht · Verwaltung | — | — |
| Dönem satırı etiketi | Unterricht verwalten | — | — |
| Dönem satırı etiketi | Lehrmaterialien | — | — |
| Dönem satırı etiketi | Benutzerverwaltung | — | — |
| Dönem satırı etiketi | Unterrichtsberichte | — | — |
| Dönem satırı etiketi | Arbeitsbereich · Dozent | — | — |
| Dönem satırı etiketi | Meine Termine | — | — |
| Dönem satırı rakamı | Übersicht · Teilnehmer | 2: `32px / 700 · #172e3b · 36.80 · 0px · 0px · 0px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.concept-mini.summary-stat > strong` L24 (yazı boyutu, ağırlık, renk) |
| Dönem satırı rakamı | Nächster Unterricht | — | — |
| Dönem satırı rakamı | Unterrichtsarchiv | — | — |
| Dönem satırı rakamı | Meine Module | — | — |
| Dönem satırı rakamı | Übersicht · Verwaltung | — | — |
| Dönem satırı rakamı | Unterricht verwalten | — | — |
| Dönem satırı rakamı | Lehrmaterialien | — | — |
| Dönem satırı rakamı | Benutzerverwaltung | — | — |
| Dönem satırı rakamı | Unterrichtsberichte | — | — |
| Dönem satırı rakamı | Arbeitsbereich · Dozent | — | — |
| Dönem satırı rakamı | Meine Termine | — | — |

### Kart ve bölüm başlığı

| Bileşen | Görünüm | Örnek ve ölçülen değerler | Kazanan CSS kuralları |
| --- | --- | --- | --- |
| Kart başlığı | Übersicht · Teilnehmer | Mein Lernprogramm: `20px / 600 · #172e3b · 40.00 · 0px · 0px · 0px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.dashboard-heading h2` L525 (yazı boyutu, ağırlık, renk, margin)<br>`.dashboard-panel .dashboard-heading h2` L527 (yükseklik) |
| Kart başlığı | Nächster Unterricht | — | — |
| Kart başlığı | Unterrichtsarchiv | — | — |
| Kart başlığı | Meine Module | — | — |
| Kart başlığı | Übersicht · Verwaltung | Nächste Aufgaben: `20px / 600 · #172e3b · 40.00 · 0px · 0px · 0px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.dashboard-heading h2` L525 (yazı boyutu, ağırlık, renk, margin)<br>`.dashboard-panel .dashboard-heading h2` L527 (yükseklik) |
| Kart başlığı | Unterricht verwalten | — | — |
| Kart başlığı | Lehrmaterialien | Einführung in die Quellenkunde: `20px / 600 · #172e3b · 40.00 · 0px · 0px · 0px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.dashboard-heading h2` L525 (yazı boyutu, ağırlık, renk, margin)<br>`.teacher-card .dashboard-heading h2` L527 (yükseklik) |
| Kart başlığı | Benutzerverwaltung | Demo Verwaltung: `20px / 600 · #172e3b · 40.00 · 0px · 0px · 0px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.dashboard-heading h2` L525 (yazı boyutu, ağırlık, renk, margin)<br>`.teacher-card .dashboard-heading h2` L527 (yükseklik) |
| Kart başlığı | Unterrichtsberichte | Einführung in die Quellenkunde: `20px / 600 · #172e3b · 40.00 · 0px · 0px · 0px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.dashboard-heading h2` L525 (yazı boyutu, ağırlık, renk, margin)<br>`.teacher-card .dashboard-heading h2` L527 (yükseklik) |
| Kart başlığı | Arbeitsbereich · Dozent | Nächster zugewiesener Unterricht: `20px / 600 · #172e3b · 40.00 · 0px · 0px · 0px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.dashboard-heading h2` L525 (yazı boyutu, ağırlık, renk, margin)<br>`.dashboard-panel .dashboard-heading h2` L527 (yükseklik) |
| Kart başlığı | Meine Termine | — | — |
| Bölüm başlığı | Übersicht · Teilnehmer | Bibliothek · Neueste Aufzeichnungen: `20px / 600 · #172e3b · 26.00 · 0px · 0px · 0px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.dashboard-heading h2` L525 (yazı boyutu, ağırlık, renk, margin) |
| Bölüm başlığı | Nächster Unterricht | Weitere Termine: `20px / 600 · #172e3b · 26.00 · 0px · 0px · 0px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.dashboard-heading h2` L525 (yazı boyutu, ağırlık, renk, margin) |
| Bölüm başlığı | Unterrichtsarchiv | — | — |
| Bölüm başlığı | Meine Module | — | — |
| Bölüm başlığı | Übersicht · Verwaltung | Unterrichtstermine: `20px / 600 · #172e3b · 26.00 · 0px · 0px · 0px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.dashboard-heading h2` L525 (yazı boyutu, ağırlık, renk, margin) |
| Bölüm başlığı | Unterricht verwalten | — | — |
| Bölüm başlığı | Lehrmaterialien | — | — |
| Bölüm başlığı | Benutzerverwaltung | — | — |
| Bölüm başlığı | Unterrichtsberichte | — | — |
| Bölüm başlığı | Arbeitsbereich · Dozent | Unterrichtsberichte: `20px / 600 · #172e3b · 26.00 · 0px · 0px · 0px · 0px none #172e3b · rgba(0, 0, 0, 0)` | `.dashboard-heading h2` L525 (yazı boyutu, ağırlık, renk, margin) |
| Bölüm başlığı | Meine Termine | — | — |

### Eylem düğmeleri

| Bileşen | Görünüm | Örnek ve ölçülen değerler | Kazanan CSS kuralları |
| --- | --- | --- | --- |
| Satır içi eylem | Übersicht · Teilnehmer | — | — |
| Satır içi eylem | Nächster Unterricht | — | — |
| Satır içi eylem | Unterrichtsarchiv | — | — |
| Satır içi eylem | Meine Module | — | — |
| Satır içi eylem | Übersicht · Verwaltung | 0 offen: `14px / 600 · #125b6c · 36.00 · 8px · 0px 12px · 0px · 1px solid #788b92 · #ffffff · min 72px`<br>1 offen: `14px / 600 · #125b6c · 36.00 · 8px · 0px 12px · 0px · 1px solid #788b92 · #ffffff · min 72px`<br>14 offen: `14px / 600 · #125b6c · 36.00 · 8px · 0px 12px · 0px · 1px solid #788b92 · #ffffff · min 72px` | `button` L135 (border)<br>`#content button` L635 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`#content button:not(.primary):not(.dashboard-link):not(.danger):not(:disabled)` L636 (renk, zemin) |
| Satır içi eylem | Unterricht verwalten | — | — |
| Satır içi eylem | Lehrmaterialien | — | — |
| Satır içi eylem | Benutzerverwaltung | — | — |
| Satır içi eylem | Unterrichtsberichte | — | — |
| Satır içi eylem | Arbeitsbereich · Dozent | — | — |
| Satır içi eylem | Meine Termine | — | — |
| Primary | Übersicht · Teilnehmer | Aufzeichnung öffnen: `14px / 600 · #ffffff · 40.00 · 8px · 0px 12px · 0px · 1px solid #125b6c · #125b6c` | `.actions a` L24 (ağırlık)<br>`.recording-link` L635 (yazı boyutu, yükseklik, radius, padding)<br>`#content .recording-link` L640 (renk, border, zemin) |
| Primary | Nächster Unterricht | Live teilnehmen: `14px / 600 · #ffffff · 40.00 · 8px · 0px 12px · 0px · 1px solid #125b6c · #125b6c` | `.actions a` L24 (ağırlık)<br>`.recording-link` L635 (yazı boyutu, yükseklik, radius, padding)<br>`#content .recording-link` L640 (renk, border, zemin) |
| Primary | Unterrichtsarchiv | Aufzeichnung öffnen: `14px / 600 · #ffffff · 40.00 · 8px · 0px 12px · 0px · 1px solid #125b6c · #125b6c` | `.actions a` L24 (ağırlık)<br>`.recording-link` L635 (yazı boyutu, yükseklik, radius, padding)<br>`#content .recording-link` L640 (renk, border, zemin) |
| Primary | Meine Module | — | — |
| Primary | Übersicht · Verwaltung | Unterricht verwalten: `14px / 600 · #ffffff · 40.00 · 8px · 0px 12px · 0px · 1px solid #125b6c · #125b6c` | `#content button` L635 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`#content .primary:not(:disabled)` L640 (renk, border, zemin) |
| Primary | Unterricht verwalten | + Unterricht hinzufügen: `14px / 600 · #ffffff · 40.00 · 8px · 0px 12px · 0px · 1px solid #125b6c · #125b6c` | `#content button` L635 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`#content .primary:not(:disabled)` L640 (renk, border, zemin) |
| Primary | Lehrmaterialien | + Unterricht anlegen: `14px / 600 · #ffffff · 40.00 · 8px · 0px 12px · 0px · 1px solid #125b6c · #125b6c` | `#content button` L635 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`#content .primary:not(:disabled)` L640 (renk, border, zemin) |
| Primary | Benutzerverwaltung | Speichern: `14px / 600 · #ffffff · 40.00 · 8px · 0px 12px · 0px · 1px solid #125b6c · #125b6c` | `#content button` L635 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`#content .primary:not(:disabled)` L640 (renk, border, zemin) |
| Primary | Unterrichtsberichte | — | — |
| Primary | Arbeitsbereich · Dozent | Meine Termine: `14px / 600 · #ffffff · 40.00 · 8px · 0px 12px · 0px · 1px solid #125b6c · #125b6c`<br>Bericht bearbeiten: `14px / 600 · #ffffff · 40.00 · 8px · 0px 12px · 0px · 1px solid #125b6c · #125b6c` | `#content button` L635 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`#content .primary:not(:disabled)` L640 (renk, border, zemin) |
| Primary | Meine Termine | § kompakt · Aufzeichnung öffnen: `14px / 600 · #ffffff · 36.00 · 8px · 0px 12px · 0px · 1px solid #125b6c · #125b6c` | `.actions a` L24 (ağırlık)<br>`.recording-link` L635 (yazı boyutu, yükseklik, radius, padding)<br>`#content .recording-link` L640 (renk, border, zemin) |
| Secondary | Übersicht · Teilnehmer | Kopieren: `14px / 600 · #125b6c · 40.00 · 8px · 0px 12px · 0px · 1px solid #788b92 · #ffffff` | `button` L135 (border)<br>`#content button` L635 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`#content button:not(.primary):not(.dashboard-link):not(.danger):not(:disabled)` L636 (renk, zemin) |
| Secondary | Nächster Unterricht | — | — |
| Secondary | Unterrichtsarchiv | Kopieren: `14px / 600 · #125b6c · 40.00 · 8px · 0px 12px · 0px · 1px solid #788b92 · #ffffff` | `button` L135 (border)<br>`#content button` L635 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`#content button:not(.primary):not(.dashboard-link):not(.danger):not(:disabled)` L636 (renk, zemin) |
| Secondary | Meine Module | — | — |
| Secondary | Übersicht · Verwaltung | § kompakt · Begleitmaterial zur Quellenkunde herunterladen: `14px / 600 · #125b6c · 36.00 · 8px · 0px 12px · 0px · 1px solid #788b92 · #ffffff` | `button` L135 (border)<br>`#content button` L635 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`#content button:not(.primary):not(.dashboard-link):not(.danger):not(:disabled)` L636 (renk, zemin) |
| Secondary | Unterricht verwalten | § kompakt · Begleitmaterial zur Quellenkunde herunterladen: `14px / 600 · #125b6c · 36.00 · 8px · 0px 12px · 0px · 1px solid #788b92 · #ffffff` | `button` L135 (border)<br>`#content button` L635 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`#content button:not(.primary):not(.dashboard-link):not(.danger):not(:disabled)` L636 (renk, zemin) |
| Secondary | Lehrmaterialien | Herunterladen: `14px / 600 · #125b6c · 40.00 · 8px · 0px 12px · 0px · 1px solid #788b92 · #ffffff` | `button` L135 (border)<br>`#content button` L635 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`#content button:not(.primary):not(.dashboard-link):not(.danger):not(:disabled)` L636 (renk, zemin) |
| Secondary | Benutzerverwaltung | — | — |
| Secondary | Unterrichtsberichte | — | — |
| Secondary | Arbeitsbereich · Dozent | Herunterladen: `14px / 600 · #125b6c · 40.00 · 8px · 0px 12px · 0px · 1px solid #788b92 · #ffffff` | `button` L135 (border)<br>`#content button` L635 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`#content button:not(.primary):not(.dashboard-link):not(.danger):not(:disabled)` L636 (renk, zemin) |
| Secondary | Meine Termine | § kompakt · Kopieren: `14px / 600 · #125b6c · 36.00 · 8px · 0px 12px · 0px · 1px solid #788b92 · #ffffff` | `button` L135 (border)<br>`#content button` L635 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`#content button:not(.primary):not(.dashboard-link):not(.danger):not(:disabled)` L636 (renk, zemin) |
| Ghost | Übersicht · Teilnehmer | Alle Module: `14px / 600 · #125b6c · 40.00 · 8px · 0px 12px · 0px · 0px none #125b6c · rgba(0, 0, 0, 0)` | `#content .dashboard-link` L307 (renk, border, zemin)<br>`#content button` L635 (yazı boyutu, ağırlık, yükseklik, radius, padding) |
| Ghost | Nächster Unterricht | — | — |
| Ghost | Unterrichtsarchiv | — | — |
| Ghost | Meine Module | — | — |
| Ghost | Übersicht · Verwaltung | — | — |
| Ghost | Unterricht verwalten | — | — |
| Ghost | Lehrmaterialien | — | — |
| Ghost | Benutzerverwaltung | — | — |
| Ghost | Unterrichtsberichte | — | — |
| Ghost | Arbeitsbereich · Dozent | Alle Berichte: `14px / 600 · #125b6c · 40.00 · 8px · 0px 12px · 0px · 0px none #125b6c · rgba(0, 0, 0, 0)` | `#content .dashboard-link` L307 (renk, border, zemin)<br>`#content button` L635 (yazı boyutu, ağırlık, yükseklik, radius, padding) |
| Ghost | Meine Termine | — | — |
| Hero eylemi | Übersicht · Teilnehmer | § hero düğmesi · Zum nächsten Unterricht: `14px / 600 · #125b6c · 40.00 · 8px · 0px 12px · 0px · 1px solid #788b92 · #ffffff`<br>§ hero bağlantısı · Live teilnehmen: `14px / 600 · #125b6c · 40.00 · 8px · 11px 16px · 0px · 1px solid #ffffff · #ffffff` | `button` L135 (border)<br>`#content button` L635 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`#content button:not(.primary):not(.dashboard-link):not(.danger):not(:disabled)` L636 (renk, zemin)<br>`#content .concept-hero .actions button` L642 (border)<br><br>`.actions a` L24 (ağırlık)<br>`.concept-hero .actions a.recording-link` L518 (padding)<br>`.recording-link` L635 (yazı boyutu, yükseklik, radius)<br>`#content .recording-link` L640 (border)<br>`#content .concept-hero .actions a.recording-link` L642 (renk, border, zemin) |
| Hero eylemi | Nächster Unterricht | § hero bağlantısı · Live teilnehmen: `14px / 600 · #125b6c · 40.00 · 8px · 11px 16px · 0px · 1px solid #ffffff · #ffffff` | `.actions a` L24 (ağırlık)<br>`.concept-hero .actions a.recording-link` L518 (padding)<br>`.recording-link` L635 (yazı boyutu, yükseklik, radius)<br>`#content .recording-link` L640 (border)<br>`#content .concept-hero .actions a.recording-link` L642 (renk, border, zemin) |
| Hero eylemi | Unterrichtsarchiv | — | — |
| Hero eylemi | Meine Module | — | — |
| Hero eylemi | Übersicht · Verwaltung | — | — |
| Hero eylemi | Unterricht verwalten | — | — |
| Hero eylemi | Lehrmaterialien | — | — |
| Hero eylemi | Benutzerverwaltung | — | — |
| Hero eylemi | Unterrichtsberichte | — | — |
| Hero eylemi | Arbeitsbereich · Dozent | — | — |
| Hero eylemi | Meine Termine | — | — |

### Form kontrolleri

| Bileşen | Görünüm | Örnek ve ölçülen değerler | Kazanan CSS kuralları |
| --- | --- | --- | --- |
| Select | Übersicht · Teilnehmer | — | — |
| Select | Nächster Unterricht | — | — |
| Select | Unterrichtsarchiv | Alle Fächer: `14px / 400 · #172e3b · 40.00 · 8px · 0px 36px 0px 12px · 0px · 1px solid #788b92 · #ffffff` | `select` L139 (yazı boyutu, yükseklik, radius, border, zemin)<br>`select` L140 (ağırlık, renk, yükseklik, padding) |
| Select | Meine Module | — | — |
| Select | Übersicht · Verwaltung | Verwaltung: `14px / 400 · #172e3b · 40.00 · 8px · 0px 36px 0px 12px · 0px · 1px solid #788b92 · #ffffff` | `select` L139 (yazı boyutu, yükseklik, radius, border, zemin)<br>`select` L140 (ağırlık, renk, yükseklik, padding)<br>`#campus-mode` L309 (margin) |
| Select | Unterricht verwalten | Verwaltung: `14px / 400 · #172e3b · 40.00 · 8px · 0px 36px 0px 12px · 0px · 1px solid #788b92 · #ffffff`<br>Alle Fächer: `14px / 400 · #172e3b · 40.00 · 8px · 0px 36px 0px 12px · 0px · 1px solid #788b92 · #ffffff` | `select` L139 (yazı boyutu, yükseklik, radius, border, zemin)<br>`select` L140 (ağırlık, renk, yükseklik, padding)<br>`#campus-mode` L309 (margin)<br><br>`select` L139 (yazı boyutu, yükseklik, radius, border, zemin)<br>`select` L140 (ağırlık, renk, yükseklik, padding) |
| Select | Lehrmaterialien | Verwaltung: `14px / 400 · #172e3b · 40.00 · 8px · 0px 36px 0px 12px · 0px · 1px solid #788b92 · #ffffff`<br>Unterricht auswählen: `14px / 400 · #172e3b · 40.00 · 8px · 0px 36px 0px 12px · 0px · 1px solid #788b92 · #ffffff` | `select` L139 (yazı boyutu, yükseklik, radius, border, zemin)<br>`select` L140 (ağırlık, renk, yükseklik, padding)<br>`#campus-mode` L309 (margin)<br><br>`select` L139 (yazı boyutu, yükseklik, radius, border, zemin)<br>`select` L140 (ağırlık, renk, yükseklik, padding) |
| Select | Benutzerverwaltung | Verwaltung: `14px / 400 · #172e3b · 40.00 · 8px · 0px 36px 0px 12px · 0px · 1px solid #788b92 · #ffffff` | `select` L139 (yazı boyutu, yükseklik, radius, border, zemin)<br>`select` L140 (ağırlık, renk, yükseklik, padding)<br>`#campus-mode` L309 (margin) |
| Select | Unterrichtsberichte | Verwaltung: `14px / 400 · #172e3b · 40.00 · 8px · 0px 36px 0px 12px · 0px · 1px solid #788b92 · #ffffff` | `select` L139 (yazı boyutu, yükseklik, radius, border, zemin)<br>`select` L140 (ağırlık, renk, yükseklik, padding)<br>`#campus-mode` L309 (margin) |
| Select | Arbeitsbereich · Dozent | — | — |
| Select | Meine Termine | Alle Fächer: `14px / 400 · #172e3b · 40.00 · 8px · 0px 36px 0px 12px · 0px · 1px solid #788b92 · #ffffff` | `select` L139 (yazı boyutu, yükseklik, radius, border, zemin)<br>`select` L140 (ağırlık, renk, yükseklik, padding) |
| Checkbox | Übersicht · Teilnehmer | — | — |
| Checkbox | Nächster Unterricht | — | — |
| Checkbox | Unterrichtsarchiv | — | — |
| Checkbox | Meine Module | — | — |
| Checkbox | Übersicht · Verwaltung | — | — |
| Checkbox | Unterricht verwalten | — | — |
| Checkbox | Lehrmaterialien | — | — |
| Checkbox | Benutzerverwaltung | § boş · input: `14px / 400 · #ffffff · 18.00 · 4px · 0px · 0px · 1px solid #788b92 · #ffffff`<br>§ işaretli · input: `14px / 400 · #ffffff · 18.00 · 4px · 0px · 0px · 1px solid #788b92 · #125b6c` | `input[type="checkbox"]` L394 (yazı boyutu, ağırlık, renk, yükseklik, radius, padding, margin, border, zemin)<br><br>`input[type="checkbox"]` L394 (yazı boyutu, ağırlık, renk, yükseklik, radius, padding, margin, border)<br>`input[type="checkbox"]:checked` L414 (zemin) |
| Checkbox | Unterrichtsberichte | — | — |
| Checkbox | Arbeitsbereich · Dozent | — | — |
| Checkbox | Meine Termine | — | — |

### Rozet, hesap rolü ve breadcrumb

| Bileşen | Görünüm | Örnek ve ölçülen değerler | Kazanan CSS kuralları |
| --- | --- | --- | --- |
| Durum / dosya rozeti | Übersicht · Teilnehmer | § onaylı · Aufzeichnung verfügbar: `12px / 600 · #16634e · 26.00 · 24px · 4px 9px · 0px · 0px none #16634e · #e1f3eb` | `.lesson-state` L47 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`.lesson-state[data-status="Bestätigt"]` L129 (renk, zemin) |
| Durum / dosya rozeti | Nächster Unterricht | § onaylı · Bestätigt: `12px / 600 · #16634e · 26.00 · 24px · 4px 9px · 0px · 0px none #16634e · #e1f3eb` | `.lesson-state` L47 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`.lesson-state[data-status="Bestätigt"]` L129 (renk, zemin) |
| Durum / dosya rozeti | Unterrichtsarchiv | § onaylı · Aufzeichnung verfügbar: `12px / 600 · #16634e · 26.00 · 24px · 4px 9px · 0px · 0px none #16634e · #e1f3eb` | `.lesson-state` L47 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`.lesson-state[data-status="Bestätigt"]` L129 (renk, zemin) |
| Durum / dosya rozeti | Meine Module | — | — |
| Durum / dosya rozeti | Übersicht · Verwaltung | § onaylı · Aufzeichnung verfügbar: `12px / 600 · #16634e · 26.00 · 24px · 4px 9px · 0px · 0px none #16634e · #e1f3eb` | `.lesson-state` L47 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`.lesson-state[data-status="Bestätigt"]` L129 (renk, zemin) |
| Durum / dosya rozeti | Unterricht verwalten | § onaylı · Aufzeichnung verfügbar: `12px / 600 · #16634e · 26.00 · 24px · 4px 9px · 0px · 0px none #16634e · #e1f3eb` | `.lesson-state` L47 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`.lesson-state[data-status="Bestätigt"]` L129 (renk, zemin) |
| Durum / dosya rozeti | Lehrmaterialien | § dosya türü · PPTX: `12px / 600 · #125b6c · 26.00 · 24px · 4px 9px · 0px · 0px none #125b6c · #e5f1f3` | `.file-format` L47 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`.file-format` L49 (renk, zemin) |
| Durum / dosya rozeti | Benutzerverwaltung | — | — |
| Durum / dosya rozeti | Unterrichtsberichte | — | — |
| Durum / dosya rozeti | Arbeitsbereich · Dozent | § dosya türü · PPTX: `12px / 600 · #125b6c · 26.00 · 24px · 4px 9px · 0px · 0px none #125b6c · #e5f1f3`<br>§ nötr · Erfasst: `12px / 600 · #4b6065 · 26.00 · 24px · 4px 9px · 0px · 0px none #4b6065 · #edf1f0` | `.file-format` L47 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`.file-format` L49 (renk, zemin)<br><br>`.lesson-state` L47 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`.lesson-state` L48 (renk, zemin) |
| Durum / dosya rozeti | Meine Termine | § onaylı · Aufzeichnung verfügbar: `12px / 600 · #16634e · 26.00 · 24px · 4px 9px · 0px · 0px none #16634e · #e1f3eb` | `.lesson-state` L47 (yazı boyutu, ağırlık, yükseklik, radius, padding)<br>`.lesson-state[data-status="Bestätigt"]` L129 (renk, zemin) |
| Hesap rolü | Übersicht · Teilnehmer | Teilnehmer: `13px / 500 · #52666e · 40.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0)` | `#account-role` L315 (yazı boyutu, ağırlık, renk, yükseklik) |
| Hesap rolü | Nächster Unterricht | Teilnehmer: `13px / 500 · #52666e · 40.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0)` | `#account-role` L315 (yazı boyutu, ağırlık, renk, yükseklik) |
| Hesap rolü | Unterrichtsarchiv | Teilnehmer: `13px / 500 · #52666e · 40.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0)` | `#account-role` L315 (yazı boyutu, ağırlık, renk, yükseklik) |
| Hesap rolü | Meine Module | Teilnehmer: `13px / 500 · #52666e · 40.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0)` | `#account-role` L315 (yazı boyutu, ağırlık, renk, yükseklik) |
| Hesap rolü | Übersicht · Verwaltung | Verwaltung: `13px / 500 · #52666e · 40.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0)` | `#account-role` L315 (yazı boyutu, ağırlık, renk, yükseklik) |
| Hesap rolü | Unterricht verwalten | Verwaltung: `13px / 500 · #52666e · 40.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0)` | `#account-role` L315 (yazı boyutu, ağırlık, renk, yükseklik) |
| Hesap rolü | Lehrmaterialien | Verwaltung: `13px / 500 · #52666e · 40.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0)` | `#account-role` L315 (yazı boyutu, ağırlık, renk, yükseklik) |
| Hesap rolü | Benutzerverwaltung | Verwaltung: `13px / 500 · #52666e · 40.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0)` | `#account-role` L315 (yazı boyutu, ağırlık, renk, yükseklik) |
| Hesap rolü | Unterrichtsberichte | Verwaltung: `13px / 500 · #52666e · 40.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0)` | `#account-role` L315 (yazı boyutu, ağırlık, renk, yükseklik) |
| Hesap rolü | Arbeitsbereich · Dozent | Dozent: `13px / 500 · #52666e · 40.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0)` | `#account-role` L315 (yazı boyutu, ağırlık, renk, yükseklik) |
| Hesap rolü | Meine Termine | Dozent: `13px / 500 · #52666e · 40.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0)` | `#account-role` L315 (yazı boyutu, ağırlık, renk, yükseklik) |
| Breadcrumb | Übersicht · Teilnehmer | Campus / Übersicht: `12px / 400 · #52666e · 0.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0) · none` | `main header>span` L502 (yazı boyutu, ağırlık, renk) |
| Breadcrumb | Nächster Unterricht | Campus / Nächster Unterricht: `12px / 400 · #52666e · 0.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0) · none` | `main header>span` L502 (yazı boyutu, ağırlık, renk) |
| Breadcrumb | Unterrichtsarchiv | Campus / Unterrichtsarchiv: `12px / 400 · #52666e · 0.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0) · none` | `main header>span` L502 (yazı boyutu, ağırlık, renk) |
| Breadcrumb | Meine Module | Campus / Meine Module: `12px / 400 · #52666e · 0.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0) · none` | `main header>span` L502 (yazı boyutu, ağırlık, renk) |
| Breadcrumb | Übersicht · Verwaltung | Campus / Übersicht: `12px / 400 · #52666e · 0.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0) · none` | `main header>span` L502 (yazı boyutu, ağırlık, renk) |
| Breadcrumb | Unterricht verwalten | Campus / Unterricht verwalten: `12px / 400 · #52666e · 0.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0) · none` | `main header>span` L502 (yazı boyutu, ağırlık, renk) |
| Breadcrumb | Lehrmaterialien | Campus / Lehrmaterialien: `12px / 400 · #52666e · 0.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0) · none` | `main header>span` L502 (yazı boyutu, ağırlık, renk) |
| Breadcrumb | Benutzerverwaltung | Campus / Benutzerverwaltung: `12px / 400 · #52666e · 0.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0) · none` | `main header>span` L502 (yazı boyutu, ağırlık, renk) |
| Breadcrumb | Unterrichtsberichte | Campus / Unterrichtsberichte: `12px / 400 · #52666e · 0.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0) · none` | `main header>span` L502 (yazı boyutu, ağırlık, renk) |
| Breadcrumb | Arbeitsbereich · Dozent | Campus / Arbeitsbereich: `12px / 400 · #52666e · 0.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0) · none` | `main header>span` L502 (yazı boyutu, ağırlık, renk) |
| Breadcrumb | Meine Termine | Campus / Meine Termine: `12px / 400 · #52666e · 0.00 · 0px · 0px · 0px · 0px none #52666e · rgba(0, 0, 0, 0) · none` | `main header>span` L502 (yazı boyutu, ağırlık, renk) |

## Ekran görüntüleri

Tüm görüntüler 1440 × 1000 CSS piksel, %100 yakınlaştırma ve DPR 1. Her görünüm rolün normal menüsünden açıldı. Yönetici önizleme modu ekran görüntülerinde kullanılmadı.

- [Übersicht · Teilnehmer](screenshots/teilnehmer-uebersicht.jpg)
- [Nächster Unterricht](screenshots/naechster-unterricht.jpg)
- [Unterrichtsarchiv](screenshots/unterrichtsarchiv.jpg)
- [Meine Module](screenshots/meine-module.jpg)
- [Übersicht · Verwaltung](screenshots/verwaltung-uebersicht.jpg)
- [Unterricht verwalten](screenshots/unterricht-verwalten.jpg)
- [Lehrmaterialien](screenshots/lehrmaterialien.jpg)
- [Benutzerverwaltung](screenshots/benutzerverwaltung.jpg)
- [Unterrichtsberichte](screenshots/unterrichtsberichte.jpg)
- [Arbeitsbereich · Dozent](screenshots/dozent-arbeitsbereich.jpg)
- [Meine Termine](screenshots/meine-termine.jpg)

## Kapsam ve kalan farklar

- Yönetici, eğitimci ve öğrenci rolleri sentetik. Safari, Firefox, fiziksel cihaz, gerçek hesaplarla giriş, yetki ve veri işlemleri ölçülmedi. Yükleme, indirme, Zoom aktarımı ve dosya silme test edilmedi.
- Lehrmaterialien alt başlığı iki satır olduğu için 46,19 px; tek satırlı alt başlıklar 23,09 px. Dönem özeti satırlarının sonuncusunda ayırıcı yok. Bu gerçek yükseklik farkları matriste işaretlendi.
- Tablo içi Primary/Secondary 36 px, standart düğmeler 40 px. Hero bağlantısı mevcut beyaz zemini ve padding değerlerini korur. Dosya türü ile onaylı ve nötr durum rozetlerinin renkleri anlamlarına göre farklıdır. Öğrenci dönemi istatistikleri mevcut panelin satırlarıdır.
- Checkbox kullanıcı kartında ve ayrıca yöneticinin Teilnehmer önizlemesinde kontrol edildi. Varsayılan boyut 18 × 18 px ve radius 4 px. Seçili durumda teal dolgu korunur.
- 390 px kontrolü masaüstü matrisine dahil değildir. Breadcrumb her görünümde görünür kaldı. Verwaltung Übersicht ve Unterricht verwalten görünümünde belge genişliği hem önce hem sonra 448 px ölçüldü. Diğer görünümler 390 px. Bu önceden mevcut mobil taşma bu bileşen çalışmasının kapsamı dışında kaldı. Doğal seçim menüsü ile ekran okuyucu çıktısı ölçülmedi.

