'use strict';
const modules=['Vorbereitungskurs – Einführung in die islamische Lehre','Modul 1 – Akîda, Ahlâk und Spiritualität','Modul 2 – Ilm al-Hâl I und Sîra I','Modul 3 – Ilm al-Hâl II und Sîra II','Modul 4 – Koranisches Wissen, Hadith und Sunna','Modul 5 – Islam in Europa und Einführung ins Koranlesen'];
let data=[],view='overview',admin=false,role=null,userId=null,profiles=[],reports={},files=[],enrollments=[],epoch=0,recovering=false;
const callbackHash=new URLSearchParams(location.hash.slice(1)),callbackQuery=new URLSearchParams(location.search);
let confirmingEmail=callbackHash.get('type')==='signup'||callbackQuery.get('type')==='signup';
const callbackError=callbackHash.get('error_code')||callbackQuery.get('error_code')||callbackHash.get('error')||callbackQuery.get('error');
const client=window.supabase?.createClient('https://yraovtkkfyeikhzwqqhj.supabase.co','sb_publishable_0JeGMJ8_FP2S4d3O21euXA__xET6Vts');
const redirect='https://qalam-campus-dev.qalam-wuerttemberg.pages.dev/campus/';
function check(result){if(result.error)throw result.error;return result.data}
function notify(e){console.error(e);alert('Vorgang fehlgeschlagen. Bitte erneut anmelden oder die Verwaltung kontaktieren.')}
const $=s=>document.querySelector(s), root=$('#content'),editor=$('#editor'),form=$('#form');
function el(tag,cls,txt){let e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
function add(parent,...children){parent.append(...children);return parent}
function button(txt,fn,cls){let b=el('button',cls,txt);b.type='button';b.addEventListener('click',fn);return b}
function today(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
function formatCampusDate(value){
 return value ? value.replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$3.$2.$1') : '';
}
/* Local exports: no new data access, no Zoom links or passwords in files. */
function downloadCampusFile(filename,content,type){
 const url=URL.createObjectURL(new Blob([content],{type})),a=el('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
}
function csvCell(value){let v=String(value??'');if(/^[\s\uFEFF]*[=+@-]|^[\t\r\n]/u.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'}
function reportCsv(rows){return '\uFEFF'+[['Datum','Thema','Dozent','Teilnehmerzahl','Bemerkungen'],...rows.map(r=>[formatCampusDate(r.date),r.topic,profiles.find(p=>p.id===r.teacher_id)?.full_name||data.find(d=>d.id===r.lesson_id)?.teacher||'',r.count,r.notes])].map(row=>row.map(csvCell).join(';')).join('\r\n')}
function icsText(v){return String(v??'').replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,')}
function utf8Size(c){const n=c.codePointAt(0);return n<128?1:n<2048?2:n<65536?3:4}
function foldIcs(line){let result='',bytes=0;for(const c of line){const n=utf8Size(c);if(bytes+n>75){result+='\r\n ';bytes=1}result+=c;bytes+=n}return result}
function calendarIcs(rows,now=new Date()){
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Qalam Campus//Unterricht//DE','CALSCALE:GREGORIAN','BEGIN:VTIMEZONE','TZID:Europe/Berlin','BEGIN:DAYLIGHT','DTSTART:19960331T020000','RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU','TZOFFSETFROM:+0100','TZOFFSETTO:+0200','TZNAME:CEST','END:DAYLIGHT','BEGIN:STANDARD','DTSTART:19961027T030000','RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU','TZOFFSETFROM:+0200','TZOFFSETTO:+0100','TZNAME:CET','END:STANDARD','END:VTIMEZONE'];
 const stamp=now.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
 for(const d of rows.filter(d=>d.published&&d.status==='Bestätigt'&&/^\d{4}-\d{2}-\d{2}$/.test(d.date))){
  const date=d.date.replace(/-/g,''),time=/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(d.time||'')?d.time.replace(':',''):null;
  lines.push('BEGIN:VEVENT','UID:'+icsText(d.id)+'@qalam-campus','DTSTAMP:'+stamp,time?'DTSTART;TZID=Europe/Berlin:'+date+'T'+time+'00':'DTSTART;VALUE=DATE:'+date,'SUMMARY:'+icsText(d.title),'DESCRIPTION:'+icsText('Modul '+d.module+' · '+(d.teacher||'')+(time?'':' · Uhrzeit noch offen; ganztägiger Platzhalter')),'END:VEVENT')
 }
 lines.push('END:VCALENDAR');return lines.map(foldIcs).join('\r\n')+'\r\n'
}
function calendarButton(rows){const available=rows.filter(d=>d.published&&d.status==='Bestätigt'&&d.date>=today());const b=button('Kalender herunterladen (.ics)',()=>downloadCampusFile('qalam-termine.ics',calendarIcs(available),'text/calendar;charset=utf-8'));b.disabled=!available.length;return b}
function reportExportButton(rows){const b=button('Berichte exportieren (CSV)',()=>downloadCampusFile('qalam-unterrichtsberichte.csv',reportCsv(rows),'text/csv;charset=utf-8'));b.disabled=!rows.length;return b}
function safeZoom(raw){try{let u=new URL(raw);return u.protocol==='https:'&&!u.username&&!u.password&&(u.hostname==='zoom.us'||u.hostname.endsWith('.zoom.us')||u.hostname==='zoom.com'||u.hostname.endsWith('.zoom.com'))?u.href:null}catch{return null}}
function link(txt,url){let a=el('a','',txt);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
function lesson(d){const card=el('article','lesson'),dt=new Date(d.date+'T12:00:00');const schedule=el('div','schedule');add(schedule,el('span','schedule-day',dt.toLocaleDateString('de-DE',{weekday:'short'})),el('strong','schedule-date',dt.toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'})),el('span','schedule-time',d.time?d.time+' Uhr':'Zeit offen'));const body=el('div','lessonbody');add(body,el('h3','',d.title),el('p','lecturer',d.teacher));const side=el('div','lesson-side'),actions=el('div','actions');const rec=safeZoom(d.recording),live=safeZoom(d.live);let label=d.status==='Bestätigt'?(rec?'Aufzeichnung verfügbar':d.date<today()?'Aufzeichnung ausstehend':'Bestätigt'):d.status==='Unbestätigt'?'Termin vorläufig':d.status;const state=el('span','lesson-state',label);state.dataset.status=d.status;side.append(state);if(admin){for(const f of files.filter(f=>f.lesson_id===d.id)){const download=button(f.title+' herunterladen',()=>downloadMaterial(f));download.title=download.textContent;actions.append(download,button('Datei entfernen',async()=>{if(!confirm('Datei entfernen?'))return;try{check(await client.storage.from('qalam-teaching').remove([f.object_path]));check(await client.from('campus_materials').delete().eq('id',f.id));await refresh()}catch(e){notify(e)}},'danger'))}actions.append(button('Material hinzufügen',()=>editMaterial(d)),button('Bearbeiten',()=>edit(d)),button('Entfernen',()=>{if(confirm('Diesen Unterricht wirklich entfernen?'))removeLesson(d.id)},'danger'))}else if(d.status==='Bestätigt'){if(rec){const open=link('Aufzeichnung öffnen',rec);open.className='recording-link';actions.append(open);if(d.password){const pass=el('div','recording-password');add(pass,el('span','muted','Passwort'),el('span','password',d.password),button('Kopieren',async()=>{try{await navigator.clipboard.writeText(d.password)}catch{alert('Bitte Passwort manuell kopieren.')}}));actions.append(pass)}}if(live&&d.date>=today()){const liveLink=link('Live teilnehmen',live);liveLink.className='recording-link';actions.append(liveLink)}}if(actions.childElementCount)side.append(actions);const cover=el('div','lesson-cover');cover.dataset.subject=/Sîra|Mekka|Offenbarung/i.test(d.title)?'sira':/Nafs/i.test(d.title)?'nafs':'fiqh';add(cover,el('span','cover-label','GRUNDLAGENKURS / MODUL '+d.module),el('span','cover-subject',cover.dataset.subject==='sira'?'Sîra':cover.dataset.subject==='nafs'?'Spiritualität':'Ilm al-Hâl'));return add(card,cover,schedule,body,side)}
function lessonList(rows){if(view==='admin'||admin)return compactLessonList(rows);if(view==='archive'||view==='overview')return campusRecordingList(rows);const list=el('div','lesson-list');rows.forEach(x=>list.append(lesson(x)));return list}
function section(title,rows){root.append(el('h2','',title));if(!rows.length)root.append(el('p','muted','Keine Termine vorhanden.'));if(rows.length)root.append(lessonList(rows))}
/* Student dashboard: derived exclusively from the authorized lesson snapshot. */
function dashboardNavigate(next){
  if(role!=='student'||!allowed.student.includes(next))return;
  view=next;render();window.scrollTo({top:0,behavior:'auto'});
  root.querySelector('h1')?.focus({preventScroll:true});
}
function dashboardHeading(title,action,target){
  const row=el('div','dashboard-heading');
  row.append(el('h2','',title));
  if(action)row.append(button(action,()=>dashboardNavigate(target),'dashboard-link'));
  return row;
}
function dashboardEmpty(title,description){
  return add(el('div','dashboard-empty'),el('strong','',title),el('p','muted',description));
}

/* The approved prototype's content structure, with real authorized data. */
function conceptIntro(category,title,description){
 const intro=el('div','concept-intro');
 if(category)intro.append(el('div','eyebrow',category));
 intro.append(el('h1','',title));
 if(description)intro.append(el('p','muted',description));
 root.append(intro);
}
function conceptHead(title,label,target){const h=el('div','dashboard-heading');h.append(el('h2','',title));if(label)h.append(button(label,()=>campusNavigate(target),'dashboard-link'));return h}
function conceptStats(values){const stats=el('div','stats');for(const [n,t] of values)stats.append(add(el('div','stat'),el('span','',t),el('strong','',n)));return stats}
function conceptUpcoming(rows){return rows.filter(d=>d.date>=today()&&!['Entfallen','Verschoben'].includes(d.status)).sort((a,b)=>a.date.localeCompare(b.date)||(a.time||'99:99').localeCompare(b.time||'99:99'))}
function conceptRecordings(rows){return rows.filter(d=>d.date<=today()&&d.status==='Bestätigt'&&safeZoom(d.recording)).sort((a,b)=>b.date.localeCompare(a.date)||(b.time||'').localeCompare(a.time||''))}
function conceptNext(d,readOnly=false){
 if(!d){const empty=el('section','concept-hero concept-hero-empty'),copy=el('div','concept-hero-copy');add(copy,el('div','eyebrow','NÄCHSTER UNTERRICHT'),el('h2','','Dein nächster Termin steht noch aus.'),el('p','','Sobald ein neuer Unterricht freigegeben wird, findest du ihn hier.'));const visual=add(el('div','concept-empty-visual'),campusIcon('upcoming'));visual.setAttribute('aria-hidden','true');return add(empty,copy,visual)}
 const day=new Date(d.date+'T12:00:00'),hero=el('section','concept-hero'),copy=el('div','concept-hero-copy');
 add(copy,el('div','eyebrow','NÄCHSTER UNTERRICHT · '+(d.module===0?'VORBEREITUNGSKURS':'MODUL '+d.module)),el('h2','',d.title),el('p','',(d.teacher||'Referent noch offen')+' · '+day.toLocaleDateString('de-DE',{weekday:'long'})+', '+(d.time?d.time+' Uhr':'Uhrzeit noch offen')));
 if(!d.published&&readOnly)copy.append(el('p','concept-hero-status','Entwurf · für Teilnehmer nicht sichtbar'));else if(d.status!=='Bestätigt')copy.append(el('p','concept-hero-status','Termin vorläufig'));
 const actions=el('div','actions');
 if(displayView()!=='upcoming')actions.append(button('Zum nächsten Unterricht',()=>campusNavigate('upcoming')));
 if(!readOnly&&d.status==='Bestätigt'&&safeZoom(d.live)){const a=link('Live teilnehmen',safeZoom(d.live));a.className='recording-link';actions.append(a)}
 copy.append(actions);
 const date=add(el('div','concept-hero-date'),el('span','',day.toLocaleDateString('de-DE',{month:'long'}).toUpperCase()),el('strong','',String(day.getDate()).padStart(2,'0')),el('span','',day.toLocaleDateString('de-DE',{weekday:'long'}).toUpperCase()));
 return add(hero,copy,date)
}
let attendance=[];
function attendanceEligible(d){return !previewAllowed()&&(admin||role==='teacher'&&d.teacher_id===userId)&&d.published&&d.status==='Bestätigt'&&d.date<=today()}
function attendanceCounts(rows,records){
 const ids=new Set(rows.filter(d=>d.published&&d.status==='Bestätigt'&&d.date<=today()).map(d=>d.id));
 const known=records.filter(r=>ids.has(r.lesson_id));
 const yes=known.filter(r=>r.attended===true).length,no=known.filter(r=>r.attended===false).length;
 return {yes,no,unknown:Math.max(0,ids.size-yes-no),percent:yes+no?Math.round(100*yes/(yes+no)):null}
}
function attendanceProgress(i,rows){
 const box=el('div','concept-module');box.append(el('strong','','Meine Anwesenheit'));
 if(attendance===null){box.append(el('p','muted','Anwesenheit derzeit nicht verfügbar.'));return box}
 const c=attendanceCounts(rows,attendance);
 if(c.percent!==null){const p=el('progress','concept-progress');p.max=100;p.value=c.percent;p.setAttribute('aria-label','Persönliche Teilnahmequote');box.append(p,el('p','',c.percent+' % · '+c.yes+' teilgenommen · '+c.no+' nicht teilgenommen'))}
 else box.append(el('p','muted','Noch keine Anwesenheit erfasst.'));
 if(c.unknown)box.append(el('p','muted',c.unknown+' Termine noch nicht erfasst.'));
 return box
}
async function openAttendance(d){
 if(!attendanceEligible(d))return;
 const token=epoch,uid=userId;
 try{
  const rows=check(await client.rpc('campus_attendance_roster',{lid:d.id}));
  if(token!==epoch||uid!==userId||!attendanceEligible(d))return;
  const dialog=el('dialog'),f=el('form');dialog.append(f);document.body.append(dialog);
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  add(f,el('h2','','Anwesenheit erfassen'),el('p','muted',d.title+' · '+formatCampusDate(d.date)));
  const controls=[];
  for(const row of rows){const label=el('label','',row.display_name),select=el('select');select.add(new Option('Bitte auswählen',''));select.add(new Option('Teilgenommen','true'));select.add(new Option('Nicht teilgenommen','false'));select.value=row.attended===null?'':String(row.attended);if(row.attended!==null)select.options[0].disabled=true;label.append(select);f.append(label);controls.push({row,select})}
  if(!rows.length)f.append(el('p','muted','Keine freigeschalteten Teilnehmer für dieses Modul.'));
  const save=button('Speichern',async()=>{},'primary');save.type='submit';save.disabled=!rows.length;
  const msg=el('p','muted');msg.setAttribute('role','status');f.append(msg,add(el('div','pair'),button('Abbrechen',()=>dialog.close()),save));
  f.addEventListener('submit',async e=>{e.preventDefault();if(token!==epoch||uid!==userId||!attendanceEligible(d)||save.disabled)return;
   const pending=controls.filter(({row,select})=>select.value!==''&&String(row.attended)!==select.value);
   if(!pending.length){dialog.close();return}
   save.disabled=true;
   try{for(const {row,select} of pending){const payload={lesson_id:d.id,student_id:row.student_id,attended:select.value==='true'};if(row.attended===null)check(await client.from('campus_attendance').insert(payload).select('lesson_id').single());else check(await client.from('campus_attendance').update({attended:payload.attended}).eq('lesson_id',d.id).eq('student_id',row.student_id).select('lesson_id').single());row.attended=payload.attended;select.options[0].disabled=true;}if(dialog.open)dialog.close()}
   catch(err){console.error(err);msg.textContent='Speichern nicht vollständig abgeschlossen. Bereits gespeicherte Einträge bleiben erhalten. Bitte erneut versuchen.';save.disabled=false}
  });
  dialog.showModal();
 }catch(e){if(token===epoch)notify(e)}
}
function conceptModule(i,rows,readOnly=false){
 const panel=el('div','concept-module'),lessons=rows.filter(d=>d.module===i),past=lessons.filter(d=>d.date<today()&&!['Entfallen','Verschoben'].includes(d.status)).length,total=lessons.filter(d=>!['Entfallen','Verschoben'].includes(d.status)).length;
 const title=modules[i].split(' – ').slice(1).join(' – ')||modules[i];
 add(panel,add(el('div','dashboard-module-row'),el('span','dashboard-module-number',String(i).padStart(2,'0')),add(el('div','dashboard-module-copy'),el('span','eyebrow','GRUNDLAGENKURS'),el('strong','',title),el('span','muted',(i===0?'Vorbereitungskurs':'Modul '+i)+' · Freigeschaltet'))));
 const progress=el('progress','concept-progress');progress.max=Math.max(total,1);progress.value=past;progress.setAttribute('aria-label','Vergangene Termine');
 if(total)panel.append(progress,el('p','muted',past+' von '+total+' Terminen vergangen · Terminstand'));else panel.append(el('p','muted','Noch keine veröffentlichten Termine.'));if(role==='student'&&!readOnly)panel.append(attendanceProgress(i,lessons));return panel
}
function conceptRecordingRows(rows,readOnly=false){
 if(!rows.length){const empty=el('div','concept-library-empty');return add(empty,add(el('div','recording-symbol'),campusIcon('archive')),add(el('div'),el('strong','','Noch keine Aufzeichnungen verfügbar'),el('p','muted','Freigegebene Unterrichtsvideos werden hier angezeigt.')))}
 return readOnly?previewLessonRows(rows,'archive'):campusRecordingList(rows)
}
function renderStudentDashboard(ordered,ids=enrollments.map(e=>e.module),readOnly=false){
 const accessible=[...new Set(ids)].filter(i=>Number.isInteger(i)&&i>=0&&i<modules.length).sort((a,b)=>a-b);
 const includeDrafts=readOnly&&previewAllowed()&&previewDrafts;const rows=ordered.filter(d=>(d.published||includeDrafts)&&accessible.includes(d.module)),upcoming=conceptUpcoming(rows),recordings=conceptRecordings(rows.filter(d=>d.published));
 conceptIntro(null,'Willkommen im Campus.','Dein persönlicher Lernbereich. Wissen vertiefen, gemeinsam wachsen.');
 root.append(conceptNext(upcoming[0],readOnly));
 const grid=el('div','concept-grid'),program=el('section','dashboard-panel'),semester=el('section','dashboard-panel');
 program.append(conceptHead('Mein Lernprogramm','Alle Module','modules'));
 for(const i of accessible)program.append(conceptModule(i,rows,readOnly));
 if(!accessible.length)program.append(dashboardEmpty('Noch kein Modul freigeschaltet','Die Verwaltung weist dir deine Module zu.'));
 semester.append(conceptHead('Dein Semester im Überblick'));
 for(const [label,n] of [['Freigeschaltete Module',accessible.length],['Kommende Termine',upcoming.length],['Verfügbare Aufzeichnungen',recordings.length]])semester.append(add(el('div','concept-mini summary-stat'),el('span','',label),el('strong','',n)));
 add(grid,program,semester);root.append(grid,conceptHead('Bibliothek · Neueste Aufzeichnungen','Zum Archiv','archive'),conceptRecordingRows(recordings.slice(0,3),readOnly));
}
function conceptStudentPage(page,rows,ids,readOnly=false){
 if(page==='overview'){renderStudentDashboard(rows,ids,readOnly);return}
 const includeDrafts=readOnly&&previewAllowed()&&previewDrafts;const permitted=rows.filter(d=>(d.published||includeDrafts)&&ids.includes(d.module));
 if(page==='modules'){conceptIntro('LERNBEREICH','Meine Module','Deine freigeschalteten Lernangebote.');const panel=el('section','dashboard-panel');for(const i of ids)if(modules[i])panel.append(conceptModule(i,permitted,readOnly));if(!ids.length)panel.append(dashboardEmpty('Noch kein Modul freigeschaltet','Die Verwaltung weist dir deine Module zu.'));root.append(panel);return}
 if(page==='upcoming'){conceptIntro('LERNBEREICH','Nächster Unterricht','Deine kommenden Termine.');const upcoming=conceptUpcoming(permitted);root.append(conceptNext(upcoming[0],readOnly));if(!readOnly)root.append(add(el('div','actions'),calendarButton(upcoming)));if(upcoming.length>1)root.append(conceptHead('Weitere Termine'),readOnly?previewLessonRows(upcoming.slice(1),'upcoming'):campusRecordingList(upcoming.slice(1)));return}
 conceptIntro('LERNBEREICH','Unterrichtsarchiv','Aufzeichnungen nach Thema und Fach finden.');
 conceptFilters(conceptRecordings(permitted.filter(d=>d.published)),matches=>conceptRecordingRows(matches,readOnly));
}
function conceptSubject(d){return /Sîra|Mekka|Offenbarung/i.test(d.title)?'Sîra':/Nafs|Spiritualität/i.test(d.title)?'Spiritualität':'Ilm al-Hâl'}
function conceptFilters(rows,renderer,extra){
 const bar=el('div','toolbar concept-filters'),search=el('input'),subject=el('select');search.placeholder='Thema oder Referent suchen';search.setAttribute('aria-label','Unterricht suchen');subject.setAttribute('aria-label','Fach');subject.add(new Option('Alle Fächer',''));for(const name of [...new Set(rows.map(conceptSubject))].sort())subject.add(new Option(name,name));bar.append(search,subject);if(extra)bar.append(extra);const results=el('div');root.append(bar,results);const show=()=>{const q=search.value.trim().toLocaleLowerCase('de-DE');const filtered=rows.filter(d=>[d.title,d.teacher||'',d.date].some(v=>v.toLocaleLowerCase('de-DE').includes(q))&&(!subject.value||conceptSubject(d)===subject.value));results.replaceChildren(renderer(filtered))};search.oninput=show;subject.onchange=show;show()
}
function conceptTeacherFiles(rows,readOnly=false){
 const panel=el('section','dashboard-panel concept-files');panel.append(conceptHead('Lehrmaterialien'));
 const items=files.filter(f=>rows.some(d=>d.id===f.lesson_id));if(!items.length)panel.append(el('p','muted','Noch keine Lehrmaterialien hinterlegt.'));
 for(const f of items){const d=rows.find(d=>d.id===f.lesson_id),desc=add(el('div','file-description'),el('span','file-format',(f.filename||'Datei').split('.').pop().toUpperCase()),add(el('div'),el('strong','',f.title),el('p','muted',d.title)));const row=add(el('div','file-row'),desc);if(!readOnly)row.append(button('Herunterladen',()=>downloadMaterial(f)));else row.append(el('span','muted','Vorschau'));panel.append(row)}return panel
}
function reportKey(lessonId,teacherId){return lessonId+':'+teacherId}
function reportFor(d){return reports[reportKey(d.id,d.teacher_id)]}
function conceptTeacherReports(rows,readOnly=false){
 const panel=el('section','dashboard-panel');for(const d of rows.filter(d=>d.date<=today()&&!['Entfallen','Verschoben'].includes(d.status))){const report=reportFor(d),left=add(el('div'),el('strong','',d.title),el('p','muted',formatCampusDate(d.date)+(report?' · '+report.count+' Teilnehmende':''))),right=el('div','actions');const status=report?'Erfasst':'Offen';
 const badge=el('span','lesson-state',status);
 badge.dataset.status=status;
 right.append(badge);if(!readOnly)right.append(button(report?'Bericht bearbeiten':'Bericht erfassen',()=>editReport(d),'primary'));panel.append(add(el('div','concept-mini'),left,right))}
 if(!panel.childElementCount)panel.append(el('p','muted','Noch keine fälligen Unterrichtsberichte.'));return panel
}
function conceptTeacherPage(page,rows,readOnly=false){
 const upcoming=conceptUpcoming(rows),next=upcoming[0],past=rows.filter(d=>d.date<=today()&&!['Entfallen','Verschoben'].includes(d.status)),materialCount=files.filter(f=>rows.some(d=>d.id===f.lesson_id)).length;
 if(page==='teacher'){conceptIntro('DOZENTENBEREICH','Ihr Arbeitsbereich','Unterricht vorbereiten, Materialien abrufen und Berichte erfassen.');root.append(conceptStats([[next?1:0,'Nächster Termin'],[materialCount,'Lehrmaterialien'],[past.filter(d=>!reportFor(d)).length,'Offene Berichte']]));const work=el('div','concept-grid'),nextPanel=el('section','dashboard-panel');nextPanel.append(conceptHead('Nächster zugewiesener Unterricht'));if(next){add(nextPanel,el('h3','dashboard-list-title',next.title),el('p','muted',formatCampusDate(next.date)+' · '+(next.time?next.time+' Uhr':'Zeit offen')+' · Modul '+next.module),button('Meine Termine',()=>campusNavigate('upcoming'),'primary'))}else nextPanel.append(el('p','muted','Noch kein kommender Termin zugewiesen.'));add(work,nextPanel,conceptTeacherFiles(rows,readOnly));root.append(work,conceptHead('Unterrichtsberichte','Alle Berichte','reports'),conceptTeacherReports(rows,readOnly));return}
 if(page==='materials'){conceptIntro('DOZENTENBEREICH','Lehrmaterialien','Dateien zu den zugewiesenen Unterrichtsterminen.');root.append(conceptTeacherFiles(rows,readOnly));return}
 if(page==='reports'){conceptIntro('DOZENTENBEREICH','Unterrichtsberichte','Unterrichtsberichte dokumentieren und einsehen.');if(!readOnly)root.append(add(el('div','actions'),reportExportButton(Object.values(reports).filter(r=>r.teacher_id===userId&&rows.some(d=>d.id===r.lesson_id)))));root.append(conceptTeacherReports(rows,readOnly));return}
 conceptIntro('DOZENTENBEREICH','Meine Termine','Termine kompakt und übersichtlich verwalten.');if(!readOnly)root.append(add(el('div','actions'),calendarButton(rows)));conceptFilters([...rows].sort((a,b)=>a.date.localeCompare(b.date)),matches=>readOnly?previewLessonRows(matches,'teacher'):compactLessonList(matches))
}

/* Concept 03: navigation and compact lesson library. All actions reuse existing authenticated handlers. */
const campusNavIcons={overview:'M3 10 12 3l9 7v11H3z M9 21v-8h6v8',upcoming:'M4 5h16v16H4z M7 3v4 M17 3v4 M4 10h16',archive:'M4 5h16v15H4z M8 5v15 M12 10h5 M12 14h5',modules:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',teacher:'M3 10 12 3l9 7v11H3z M9 21v-8h6v8',admin:'M4 5h16v16H4z M7 3v4 M17 3v4 M4 10h16',materials:'M3 5h7l2 3h9v12H3z',users:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M4 21v-2a8 8 0 0 1 16 0v2',reports:'M8 4H5v17h14V4h-3 M8 3h8v4H8z M8 11h8 M8 15h8'};
function campusIcon(key){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');p.setAttribute('d',campusNavIcons[key]||campusNavIcons.overview);svg.append(p);return svg}

/* Admin-only read-only role previews; never alter authenticated identity or permissions. */
let previewRole=null,previewView=null,previewModule=2,previewTeacher='',previewDrafts=false;
function previewAllowed(){return role==='admin'&&admin&&['student','teacher'].includes(previewRole)}
function displayRole(){return previewAllowed()?previewRole:role}
function displayView(){return previewAllowed()?previewView:view}
function updateCampusNav(){
 const current=displayRole(),active=displayView();
 const labels={student:{modules:'Meine Module'},teacher:{teacher:'Arbeitsbereich',upcoming:'Meine Termine'},admin:{overview:'Übersicht'}};
 const defaults={overview:'Übersicht',upcoming:'Nächster Unterricht',archive:'Unterrichtsarchiv',modules:'Meine Module',teacher:'Dozentenbereich',admin:'Unterricht verwalten',materials:'Lehrmaterialien',users:'Benutzerverwaltung',reports:'Unterrichtsberichte'};
 document.querySelectorAll('aside nav button').forEach(b=>{const label=labels[current]?.[b.dataset.view]||defaults[b.dataset.view];if(label)b.replaceChildren(campusIcon(b.dataset.view),document.createTextNode(label));b.hidden=!current||!allowed[current].includes(b.dataset.view);b.classList.toggle('active',b.dataset.view===active);if(b.dataset.view===active&&!b.hidden)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 document.querySelectorAll('aside nav .navlabel').forEach(p=>{let b=p.nextElementSibling,visible=false;while(b&&b.tagName==='BUTTON'){if(!b.hidden)visible=true;b=b.nextElementSibling}p.hidden=!visible});
 $('aside > .navlabel').hidden=!current||!allowed[current].some(v=>['overview','upcoming','archive','modules'].includes(v));
 campusMobileNav();
}
function selectCampusMode(next){
 if(role!=='admin'||!admin)return;
 previewRole=['student','teacher'].includes(next)?next:null;
 previewView=previewRole==='teacher'?'teacher':'overview';
 if(!previewRole)view='overview';
 document.querySelectorAll('dialog[open]').forEach(d=>d.close());
 render();window.scrollTo(0,0);
}
function previewLessonRows(rows,kind){
 const list=el('div','campus-recordings');
 for(const d of rows){const row=el('article','campus-recording'),icon=add(el('div','recording-symbol'),campusIcon(kind==='archive'?'archive':'upcoming')),info=add(el('div','recording-info'),el('h3','',d.title),el('p','muted',formatCampusDate(d.date)+' · '+(d.time?d.time+' Uhr':'Zeit offen')+' · '+(d.teacher||'')+' · Modul '+d.module)),side=el('div','lesson-side');side.append(el('span','lesson-state',!d.published&&previewRole==='student'?'Entwurf':d.status==='Bestätigt'&&safeZoom(d.recording)?'Aufzeichnung verfügbar':d.status));if(kind==='teacher'){side.append(el('span','muted',files.filter(f=>f.lesson_id===d.id).length+' Materialien · '+(reportFor(d)?'Bericht vorhanden':'Bericht offen')))}add(row,icon,info,side);list.append(row)}
 return rows.length?list:dashboardEmpty('Keine Einträge vorhanden','Für diese Auswahl sind noch keine passenden Termine hinterlegt.');
}

function renderRolePreview(){
 if(!previewAllowed())return;
 const isStudent=previewRole==='student',mode=isStudent?'Teilnehmer':'Dozent';
 const tools=el('section','preview-tools'),caption=add(el('div','preview-caption'),el('strong','','Vorschau · '+mode),el('span','muted','Nur Leseansicht'));
 const filter=el('select','preview-select');filter.setAttribute('aria-label',isStudent?'Modul für Vorschau':'Dozent für Vorschau');
 if(isStudent){modules.forEach((name,i)=>filter.add(new Option(name,String(i))));filter.value=String(previewModule);filter.onchange=()=>{previewModule=Number(filter.value);render()}}
 else{filter.add(new Option('Dozent auswählen',''));profiles.filter(p=>p.role==='teacher'&&p.status==='approved').forEach(p=>filter.add(new Option(p.full_name||p.email,p.id)));filter.value=previewTeacher;filter.onchange=()=>{previewTeacher=filter.value;render()}}
 add(tools,caption,filter);
 if(isStudent){const label=el('label','preview-drafts'),check=el('input');check.type='checkbox';check.checked=previewDrafts;check.onchange=()=>{const focused=document.activeElement===check;previewDrafts=check.checked;render();if(focused)root.querySelector('.preview-drafts input')?.focus({preventScroll:true})};add(label,check,document.createTextNode('Entwürfe anzeigen'));tools.append(label)}
 root.append(tools);
 if(isStudent&&previewDrafts)root.append(el('p','preview-explanation','Entwurfsansicht: Unveröffentlichte Termine sind nur für die Verwaltung sichtbar. Aufzeichnungen bleiben auf veröffentlichte Termine beschränkt.'));
 if(isStudent)conceptStudentPage(previewView,data,[previewModule],true);
 else conceptTeacherPage(previewView,data.filter(d=>!!previewTeacher&&d.teacher_id===previewTeacher),true);
}

function campusNavigate(next){if(!role)return;if(previewAllowed()){if(!allowed[previewRole].includes(next))return;previewView=next}else{if(!allowed[role].includes(next))return;view=next}render();window.scrollTo(0,0)}
function campusMobileNav(){
 const nav=$('#mobile-nav');if(!nav)return;nav.replaceChildren();nav.hidden=!role;if(!role)return;
 const current=displayRole(),active=displayView();const items=current==='student'?[['overview','Start'],['upcoming','Termine'],['archive','Archiv'],['modules','Module']]:current==='teacher'?[['teacher','Start'],['upcoming','Termine'],['materials','Material'],['reports','Berichte']]:[['overview','Start'],['admin','Unterricht'],['users','Nutzer'],['materials','Material'],['reports','Berichte']];
 for(const [key,label] of items){const b=button('',()=>campusNavigate(key));b.setAttribute('aria-label',label);b.classList.toggle('active',active===key);if(active===key)b.setAttribute('aria-current','page');add(b,campusIcon(key),el('span','',label));nav.append(b)}
}
function compactLessonList(rows){
 const wrap=el('div','campus-table'),table=el('table'),head=el('thead'),hr=el('tr');
 for(const t of ['Unterricht','Datum / Uhrzeit','Referent','Status','Aktionen'])hr.append(el('th','',t));head.append(hr);table.append(head);const tbody=el('tbody');
 for(const d of rows){const tr=el('tr'),original=lesson(d);const cell=(label,...children)=>{const td=el('td');td.dataset.label=label;td.append(...children);return td};
 const title=add(el('div','table-topic'),el('strong','',d.title),el('small','muted',(d.module===0?'Vorbereitungskurs':'Modul '+d.module)+(admin?' · '+(d.published?'Veröffentlicht':'Entwurf'):'')));
 const side=original.querySelector('.lesson-side'),state=side.querySelector('.lesson-state');let actions=side.querySelector('.actions');if(attendanceEligible(d)){if(!actions)actions=el('div','actions');actions.append(button('Anwesenheit',()=>openAttendance(d)))}
 add(tr,cell('Unterricht',title),cell('Termin',el('strong','',formatCampusDate(d.date)),el('small','muted',d.time?d.time+' Uhr':'Zeit offen')),cell('Referent',el('span','',d.teacher||'Offen')),cell('Status',state),cell('Aktionen',actions||el('span','muted','–')));tbody.append(tr)}
 table.append(tbody);wrap.append(table);return wrap
}
function campusRecordingList(rows){const list=el('div','campus-recordings');for(const d of rows){const original=lesson(d),row=el('article','campus-recording'),icon=add(el('div','recording-symbol'),campusIcon('archive')),info=add(el('div','recording-info'),el('h3','',d.title),el('p','muted',formatCampusDate(d.date)+' · '+(d.teacher||'')+' · Modul '+d.module)),side=original.querySelector('.lesson-side');add(row,icon,info,side);list.append(row)}return list}

function render(){root.replaceChildren();if(!role)return;$('#campus-quiz').hidden=previewAllowed();$('#campus-messages').hidden=previewAllowed();$('#campus-profile').hidden=previewAllowed();updateCampusNav();const breadcrumb=$('main header > span');if(breadcrumb){const selected=document.querySelector('aside nav button.active');breadcrumb.textContent='Campus / '+(selected?.textContent.trim()||'Übersicht')}const mode=$('#campus-mode');if(mode){
 mode.value=previewAllowed()?previewRole:'admin';
 const accountRole=$('#account-role');
 accountRole.hidden=admin&&mode.selectedOptions[0]?.textContent.trim()===accountRole.textContent;
}if(previewAllowed()){renderRolePreview();return}if(!allowed[role].includes(view))return;if(role==='student'){conceptStudentPage(view,data,enrollments.map(e=>e.module));return}if(role==='teacher'){conceptTeacherPage(view,data);return}if(view==='materials'){renderMaterials();return}if(view==='users'){renderUsers();return}if(view==='reports'){renderReports();return}let ordered=[...data].sort((a,b)=>a.date.localeCompare(b.date)),past=ordered.filter(x=>x.date<today()).reverse(),future=ordered.filter(x=>x.date>=today());if(view==='overview'&&role==='student'){renderStudentDashboard(ordered);return}
if(view==='overview'&&admin){conceptIntro('ADMINISTRATION','Akademieverwaltung','Unterricht, Teilnehmer und Dozenten zentral organisieren.');root.append(conceptStats([[data.length,'Unterrichtstermine'],[profiles.filter(p=>p.status==='pending').length,'Offene Freigaben'],[Object.keys(reports).length,'Unterrichtsberichte']]));const tasks=el('section','dashboard-panel');tasks.append(conceptHead('Nächste Aufgaben'));for(const [label,n,target] of [['Konten zur Freigabe prüfen',profiles.filter(p=>p.status==='pending').length,'users'],['Vergangene Termine ohne Aufzeichnung',past.filter(d=>d.status==='Bestätigt'&&!safeZoom(d.recording)).length,'admin'],['Unterricht ohne Lehrmaterial',data.filter(d=>!files.some(f=>f.lesson_id===d.id)).length,'materials']])tasks.append(add(el('div','campus-task'),el('span','',label),button(n+' offen',()=>campusNavigate(target))));root.append(tasks);const heading=el('div','dashboard-heading');add(heading,el('h2','','Unterrichtstermine'),button('Unterricht verwalten',()=>campusNavigate('admin'),'primary'));root.append(heading);if(data.length)root.append(compactLessonList(ordered));else root.append(el('p','muted','Noch keine Unterrichtstermine.'));return}if(view==='overview'){const hero=el('div','hero');add(hero,el('span','eyebrow','QALAM WÜRTTEMBERG · GRUNDLAGENKURS'),el('h1','','Willkommen im Campus.'),el('p','','Dein Unterricht, deine Termine und deine Aufzeichnungen an einem Ort. Lesen, Lernen, Leben.'));root.append(hero);root.append(conceptStats([[data.length,'Unterrichtstermine'],[past.length,'Vergangene Termine'],[data.filter(x=>x.status==='Bestätigt'&&safeZoom(x.recording)).length,'Aufzeichnungen']]));section('Nächster Unterricht',future.slice(0,1));section('Zuletzt im Archiv',past.slice(0,3));return}
if(view==='modules'){conceptIntro(null,'Modulübersicht');const list=el('div','modules');modules.forEach((m,i)=>{if(role==='student'&&!enrollments.some(e=>e.module===i))return;list.append(add(el('article','module'),el('span','tag',i===2?'Modulplan hinterlegt':'Lehrplan'),el('h3','',m)))});root.append(list);return}
let rows=view==='archive'?past:view==='upcoming'?future:ordered;conceptIntro(null,view==='archive'?'Unterrichtsarchiv':view==='upcoming'?'Nächster Unterricht':'Unterricht verwalten');if(view==='admin'){conceptFilters(rows,matches=>matches.length?compactLessonList(matches):dashboardEmpty('Keine passenden Termine','Passe die Suche oder den Filter an.'),button('+ Unterricht hinzufügen',()=>edit(),'primary'));return}const bar=el('div','toolbar'),search=el('input');search.placeholder='Thema, Referent oder Datum suchen';search.setAttribute('aria-label','Unterricht suchen');bar.append(search);if(admin)bar.append(button('+ Unterricht hinzufügen',()=>edit(), 'primary'));root.append(bar);const results=el('div');root.append(results);function show(){results.replaceChildren();let q=search.value.toLocaleLowerCase('de-DE');let matches=rows.filter(d=>[d.title,d.teacher,d.date].some(v=>v.toLocaleLowerCase('de-DE').includes(q)));if(!matches.length)results.append(el('p','muted','Keine passenden Termine.'));if(matches.length)results.append(lessonList(matches))}search.addEventListener('input',show);show()}

const allowed={student:['overview','upcoming','archive','modules'],teacher:['teacher','upcoming','materials','reports'],admin:['admin','materials','users','reports','overview','upcoming','archive','modules']};
const reportDialog=$('#report-editor'),reportForm=$('#report-form'),materialDialog=$('#material-editor'),materialForm=$('#material-form'),authDialog=$('#auth-editor'),authForm=$('#auth-form');
/* Campus messages and account tools: only authorized server rows, no local persistence. */
/* Voluntary knowledge practice; answers and scores are never persisted. */
function quizFeedback(q,index){return index===q.correct_index?'Richtig!':'Nicht richtig. Richtige Antwort: '+q.options[q.correct_index]}
async function openQuiz(){
 if(!role||previewAllowed())return;
 const token=epoch,uid=userId,writer=admin||role==='teacher';
 const d=el('dialog'),panel=el('div'),items=el('div','teacher-grid'),msg=el('p','muted');
 msg.setAttribute('role','status');d.append(panel);document.body.append(d);d.addEventListener('close',()=>d.remove(),{once:true});
 const valid=()=>d.open&&token===epoch&&uid===userId&&!previewAllowed();
 add(panel,el('h2','','Wissenstest'),el('p','muted','Freiwillig üben. Antworten und Ergebnisse werden nicht gespeichert.'),msg,items,button('Schließen',()=>d.close()));
 const filter=el('select');filter.setAttribute('aria-label','Unterricht');filter.add(new Option('Alle verfügbaren Unterrichtstermine',''));
 const lessons=data.filter(l=>writer||l.published);
 for(const l of lessons)filter.add(new Option(l.title+' · '+formatCampusDate(l.date),l.id));
 panel.insertBefore(filter,items);
 let questions=[];
 function show(){
 if(!valid())return;items.replaceChildren();
 const selected=questions.filter(q=>!filter.value||q.lesson_id===filter.value);
 msg.textContent=selected.length?'':'Noch keine Fragen vorhanden.';
 for(const q of selected){
 const card=el('article','teacher-card');add(card,el('p','muted',lessons.find(l=>l.id===q.lesson_id)?.title||''),el('h3','',q.question));
 if(writer){
 for(const [i,opt] of q.options.entries())card.append(el('p','',opt+(i===q.correct_index?' · Richtig':'')));
 card.append(el('p','muted',q.published?'Veröffentlicht':'Entwurf'),button('Bearbeiten',()=>editQuiz(q,load)),button(q.published?'Zurückziehen':'Veröffentlichen',async()=>{if(!valid())return;try{check(await client.from('campus_quiz_questions').update({published:!q.published}).eq('id',q.id).select('id').single());await load()}catch(e){notify(e)}}),button('Entfernen',async()=>{if(!valid()||!confirm('Frage wirklich entfernen?'))return;try{check(await client.from('campus_quiz_questions').delete().eq('id',q.id).select('id').single());await load()}catch(e){notify(e)}},'danger'));
 }else{
 const feedback=el('p','muted');feedback.setAttribute('role','status');
 const choices=el('div','actions');
 const buttons=q.options.map((opt,i)=>button(opt,()=>{if(!valid())return;feedback.textContent=quizFeedback(q,i);buttons.forEach(b=>b.disabled=true)}));
 choices.append(...buttons);card.append(choices,feedback,button('Erneut versuchen',()=>{feedback.textContent='';buttons.forEach(b=>b.disabled=false)}));
 }
 items.append(card)
 }
 }
 async function load(){try{const result=check(await client.from('campus_quiz_questions').select('*').order('id'));if(!valid())return;questions=result;show()}catch(e){if(valid()){console.error(e);msg.textContent='Wissenstest derzeit nicht verfügbar.'}}}
 filter.onchange=show;
 if(writer)panel.insertBefore(button('+ Frage erstellen',()=>editQuiz(null,load),'primary'),items);
 d.showModal();await load()
}
function editQuiz(q,reload){
 if(previewAllowed()||!(admin||role==='teacher'))return;
 const token=epoch,uid=userId,d=el('dialog'),f=el('form');d.append(f);document.body.append(d);d.addEventListener('close',()=>d.remove(),{once:true});
 const lesson=el('select');lesson.required=true;lesson.add(new Option('Unterricht auswählen',''));for(const l of data.filter(l=>admin||l.teacher_id===uid))lesson.add(new Option(l.title+' · '+formatCampusDate(l.date),l.id));lesson.value=q?.lesson_id||'';
 const question=el('textarea');question.required=true;question.maxLength=500;question.value=q?.question||'';
 add(f,el('h2','',q?'Frage bearbeiten':'Frage erstellen'),add(el('label','','Unterricht'),lesson),add(el('label','','Frage'),question));
 const options=Array.from({length:4},(_,i)=>{const a=el('input');a.required=true;a.maxLength=300;a.value=q?.options[i]||'';f.append(add(el('label','','Antwort '+(i+1)),a));return a});
 const correct=el('select');for(let i=0;i<4;i++)correct.add(new Option('Antwort '+(i+1),String(i)));correct.value=String(q?.correct_index??0);
 const msg=el('p','muted');msg.setAttribute('role','status');const save=el('button','primary','Speichern');save.type='submit';
 add(f,add(el('label','','Richtige Antwort'),correct),el('p','muted','Fragen werden als Entwurf gespeichert.'),msg,add(el('div','pair'),button('Abbrechen',()=>d.close()),save));
 f.addEventListener('submit',async e=>{e.preventDefault();if(token!==epoch||uid!==userId||previewAllowed()||!(admin||role==='teacher')||save.disabled)return;
 const payload={lesson_id:lesson.value,question:question.value.trim(),options:options.map(a=>a.value.trim()),correct_index:Number(correct.value),published:false};
 if(!payload.question||payload.options.some(a=>!a)||new Set(payload.options).size!==4){msg.textContent='Bitte vier unterschiedliche Antworten eingeben.';return}
 save.disabled=true;try{check(await(q?client.from('campus_quiz_questions').update(payload).eq('id',q.id).select('id').single():client.from('campus_quiz_questions').insert(payload).select('id').single()));d.close();await reload()}catch(err){console.error(err);msg.textContent='Speichern fehlgeschlagen.';save.disabled=false}
 });d.showModal()
}
async function openMessages(){
 if(!role||previewAllowed())return;
 const token=epoch,uid=userId;
 const dialog=el('dialog'),panel=el('div');dialog.append(panel);document.body.append(dialog);
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 const status=el('p','muted');status.setAttribute('role','status');
 const items=el('div','teacher-grid');
 add(panel,el('h2','','Mitteilungen'),status,items,button('Schließen',()=>dialog.close()));
 const valid=()=>token===epoch&&uid===userId&&dialog.open&&!previewAllowed();
 async function load(){
  status.textContent='Mitteilungen werden geladen …';
  try{
   const messages=check(await client.from('campus_messages').select('*').order('created_at',{ascending:false}));
   const reads=admin?[]:check(await client.from('campus_message_reads').select('message_id').eq('user_id',uid));
   if(!valid())return;items.replaceChildren();status.textContent=messages.length?'':'Noch keine Mitteilungen vorhanden.';
   const readIds=new Set(reads.map(r=>r.message_id));
   for(const m of messages){
    const card=el('article','teacher-card');add(card,el('h3','',m.title),el('p','muted',new Date(m.created_at).toLocaleDateString('de-DE',{timeZone:'Europe/Berlin'})),el('p','',m.body));
    if(admin){card.append(el('p','muted',(m.published?'Veröffentlicht':'Entwurf')+' · '+({all:'Alle',student:'Teilnehmer',teacher:'Dozenten',module:'Modul '+m.module}[m.audience])),button('Bearbeiten',()=>editMessage(m,load)),button(m.published?'Zurückziehen':'Veröffentlichen',async()=>{if(!valid())return;try{check(await client.from('campus_messages').update({published:!m.published}).eq('id',m.id).select('id').single());await load()}catch(e){notify(e)}}))}
    else if(readIds.has(m.id))card.append(el('p','muted','Gelesen'));
    else card.append(button('Als gelesen markieren',async()=>{if(!valid())return;try{check(await client.from('campus_message_reads').insert({message_id:m.id,user_id:uid}));await load()}catch(e){notify(e)}}));
    items.append(card)
   }
  }catch(e){if(valid()){console.error(e);status.textContent='Mitteilungen derzeit nicht verfügbar.'}}
 }
 if(admin)panel.insertBefore(button('+ Mitteilung erstellen',()=>editMessage(null,load),'primary'),items);
 dialog.showModal();await load()
}
function editMessage(m,reload){
 if(!admin||previewAllowed())return;const token=epoch,uid=userId;
 const dialog=el('dialog'),f=el('form');dialog.append(f);document.body.append(dialog);dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 const title=el('input');title.required=true;title.maxLength=160;title.value=m?.title||'';
 const body=el('textarea');body.required=true;body.maxLength=5000;body.rows=5;body.value=m?.body||'';
 const audience=el('select');for(const [v,t] of [['all','Alle'],['student','Teilnehmer'],['teacher','Dozenten'],['module','Modul']])audience.add(new Option(t,v));audience.value=m?.audience||'all';
 const moduleSelect=el('select');modules.forEach((v,i)=>moduleSelect.add(new Option(v,String(i))));moduleSelect.value=String(m?.module??2);
 const moduleLabel=add(el('label','','Modul'),moduleSelect);moduleLabel.hidden=audience.value!=='module';audience.onchange=()=>moduleLabel.hidden=audience.value!=='module';
 const save=el('button','primary','Speichern');save.type='submit';const msg=el('p','muted');msg.setAttribute('role','status');
 add(f,el('h2','',m?'Mitteilung bearbeiten':'Mitteilung erstellen'),add(el('label','','Titel'),title),add(el('label','','Mitteilung'),body),add(el('label','','Empfänger'),audience),moduleLabel,el('p','muted','Neue Mitteilungen werden zunächst als Entwurf gespeichert.'),msg,add(el('div','pair'),button('Abbrechen',()=>dialog.close()),save));
 f.addEventListener('submit',async e=>{e.preventDefault();if(token!==epoch||uid!==userId||!admin||previewAllowed()||save.disabled)return;save.disabled=true;const payload={title:title.value.trim(),body:body.value.trim(),audience:audience.value,module:audience.value==='module'?Number(moduleSelect.value):null,published:false};try{check(await(m?client.from('campus_messages').update(payload).eq('id',m.id).select('id').single():client.from('campus_messages').insert(payload).select('id').single()));dialog.close();await reload()}catch(err){console.error(err);msg.textContent='Speichern fehlgeschlagen.';save.disabled=false}});
 dialog.showModal()
}
async function openProfile(){
 if(!role||previewAllowed())return;const token=epoch,uid=userId;
 try{
 const p=check(await client.from('campus_profiles').select('full_name,email,role,status').eq('id',uid).single());
 if(token!==epoch||uid!==userId||previewAllowed())return;
 const dialog=el('dialog'),f=el('form');dialog.append(f);document.body.append(dialog);dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 const name=el('input');name.required=true;name.maxLength=200;name.value=p.full_name||'';
 const msg=el('p','muted');msg.setAttribute('role','status');const save=el('button','primary','Name speichern');save.type='submit';
 add(f,el('h2','','Mein Profil'),add(el('label','','Name'),name),el('p','',p.email),el('p','muted',{student:'Teilnehmer',teacher:'Dozent',admin:'Verwaltung'}[p.role]),msg,save,button('Passwort ändern',async()=>{if(token!==epoch||uid!==userId||previewAllowed())return;try{check(await client.auth.resetPasswordForEmail(p.email,{redirectTo:redirect}));msg.textContent='Ein Link zum Ändern des Passworts wurde angefordert.'}catch(e){console.error(e);msg.textContent='Passwort-Link konnte nicht angefordert werden.'}}),button('Schließen',()=>dialog.close()));
 f.addEventListener('submit',async e=>{e.preventDefault();if(token!==epoch||uid!==userId||previewAllowed()||save.disabled)return;save.disabled=true;try{check(await client.rpc('campus_change_own_name',{new_name:name.value.trim()}));msg.textContent='Name gespeichert.'}catch(e){console.error(e);msg.textContent='Name konnte nicht gespeichert werden.'}finally{save.disabled=false}});
 dialog.showModal()
 }catch(e){if(token===epoch)notify(e)}
}
let campusInstallPrompt=null;
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();campusInstallPrompt=event});
window.addEventListener('appinstalled',()=>{campusInstallPrompt=null;document.querySelector('#campus-install-status')?.replaceChildren('Campus wurde installiert.')});
function openCampusApp(){
 const d=el('dialog'),p=el('div');d.append(p);document.body.append(d);d.addEventListener('close',()=>d.remove(),{once:true});
 const installed=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 const status=el('p','muted',installed?'Campus läuft bereits als App.':'Campus kann auf dem Startbildschirm installiert werden.');status.id='campus-install-status';status.setAttribute('role','status');
 add(p,el('h2','','Campus App'),status);
 if(!installed&&campusInstallPrompt){const install=button('Campus installieren',async()=>{const prompt=campusInstallPrompt;if(!prompt)return;campusInstallPrompt=null;install.disabled=true;try{await prompt.prompt();const choice=await prompt.userChoice;status.textContent=choice.outcome==='accepted'?'Installation angenommen.':'Installation abgebrochen. Nutzen Sie bei Bedarf das Browser-Menü.'}catch(e){status.textContent='Bitte verwenden Sie das Browser-Menü zur Installation.'}},'primary');p.append(install)}
 if(!installed)add(p,el('p','','Android: In Chrome oder Edge das Browser-Menü öffnen und „App installieren“ oder „Zum Startbildschirm hinzufügen“ wählen.'),el('p','','iPhone: In Safari auf Teilen und anschließend „Zum Home-Bildschirm“ tippen.'));
 add(p,el('p','muted','Campus benötigt Internetzugang. Private Unterrichtsdaten werden nicht für Offline-Nutzung gespeichert.'),button('Schließen',()=>d.close()));d.showModal()
}
if('serviceWorker' in navigator&&window.isSecureContext){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).catch(error=>console.warn('Campus App Registrierung fehlgeschlagen',error)),{once:true})}
function showAccount(next){previewRole=null;previewView=null;previewTeacher='';previewDrafts=false;role=next;admin=role==='admin';if($('#mode-control'))$('#mode-control').hidden=!admin;$('.notice').hidden=!admin;document.body.classList.toggle('signed-out',!role);$('#login').hidden=!!role;$('aside').hidden=!role;$('main').hidden=!role;document.querySelectorAll('aside nav button').forEach(b=>b.hidden=!role||!allowed[role].includes(b.dataset.view));document.querySelectorAll('nav .navlabel').forEach(p=>{const b=p.nextElementSibling;p.hidden=!b||b.hidden});$('aside > .navlabel').hidden=!role||!allowed[role].includes('overview');if(!role){campusMobileNav();root.replaceChildren();document.querySelectorAll('dialog[open]').forEach(d=>d.close());$('#login-form').reset();return}$('#account-role').textContent={student:'Teilnehmer',teacher:'Dozent',admin:'Verwaltung'}[role];view=role==='admin'?'overview':allowed[role][0];render()}
function clearData(){attendance=[];data=[];profiles=[];reports={};files=[];enrollments=[];userId=null;showAccount(null)}
async function loadData(next,uid){const result=await Promise.all([client.from('campus_lessons').select('*').order('lesson_date'),client.from('campus_enrollments').select('*'),next==='admin'?client.from('campus_profiles').select('*').order('email'):Promise.resolve({data:[]}),next!=='student'?client.from('campus_reports').select('*'):Promise.resolve({data:[]}),next!=='student'?client.from('campus_materials').select('*'):Promise.resolve({data:[]})]);const [lessons,enr,people,reps,materials]=result.map(check);const attendanceResult=next==='student'?await client.from('campus_attendance').select('lesson_id,attended').eq('student_id',uid):{data:[]};if(attendanceResult.error)console.warn('Anwesenheit nicht verfügbar',attendanceResult.error);return {data:lessons.map(d=>({id:d.id,module:d.module,title:d.title,date:d.lesson_date,time:d.lesson_time?.slice(0,5)||'',teacher:d.teacher_name,teacher_id:d.teacher_id||'',status:d.status,recording:d.recording_url||'',password:d.recording_password||'',live:d.live_url||'',published:d.published})),enrollments:enr,profiles:people,reports:Object.fromEntries(reps.map(r=>[reportKey(r.lesson_id,r.teacher_id),{...r,date:r.report_date,count:r.attendance}])),files:materials,attendance:attendanceResult.error?null:attendanceResult.data}}
async function syncAccount(){const token=++epoch;clearData();if(recovering)return;try{const {data:sessionData}=await client.auth.getSession();if(!sessionData.session){if(confirmingEmail&&!callbackError){$('#auth-message').textContent='Der Bestätigungsstatus konnte nicht geprüft werden. Bitte melden Sie sich an.';confirmingEmail=false}return;}const u=check(await client.auth.getUser()).user;const profile=check(await client.from('campus_profiles').select('role,status').eq('id',u.id).single());if(token!==epoch)return;if(confirmingEmail&&u.email_confirmed_at){confirmingEmail=false;$('#login-error').textContent='';$('#auth-message').textContent=profile.status==='approved'?'Ihre E-Mail-Adresse wurde erfolgreich bestätigt. Sie können sich jetzt anmelden.':profile.status==='blocked'?'Ihre E-Mail-Adresse wurde bestätigt. Ihr Konto ist gesperrt.':'Ihre E-Mail-Adresse wurde erfolgreich bestätigt! Ihr Konto wartet noch auf die Freigabe durch die Verwaltung. Nach der Freigabe können Sie sich anmelden.';await client.auth.signOut();return}if(!u.email_confirmed_at||profile.status!=='approved'||!Object.hasOwn(allowed,profile.role)){$('#auth-message').textContent=profile.status==='blocked'?'Ihr Konto ist gesperrt.':u.email_confirmed_at?'Ihre E-Mail-Adresse ist bestätigt. Ihr Konto wartet auf die Freigabe durch die Verwaltung. Nach der Freigabe können Sie sich anmelden.':'Bitte bestätigen Sie zuerst Ihre E-Mail-Adresse.';await client.auth.signOut();return}const snapshot=await loadData(profile.role,u.id);if(token!==epoch)return;({data,profiles,reports,files,enrollments,attendance}=snapshot);userId=u.id;$('#auth-message').textContent='';showAccount(profile.role)}catch(e){if(token===epoch){clearData();$('#login-error').textContent='Anmeldung oder Datenzugriff fehlgeschlagen.';console.error(e)}}}
const accountCheckInterval = 15000;
let profileCheckEpoch;

async function revalidateAccount() {
  const token = epoch;
  if (!role || !userId || recovering || profileCheckEpoch === token) return;

  profileCheckEpoch = token;
  try {
    const { data: profile, error, status } = await client
      .from('campus_profiles')
      .select('role,status')
      .eq('id', userId)
      .maybeSingle();
    if (token !== epoch) return;
    if (error) {
      if (status === 401 || status === 403) await syncAccount();
      return;
    }
    if (profile?.status === 'blocked') {
      ++epoch;
      clearData();
      $('#auth-message').textContent = 'Ihr Konto ist gesperrt.';
      await client.auth.signOut({ scope: 'local' });
      return;
    }
    if (!profile || profile.status !== 'approved' || profile.role !== role) {
      await syncAccount();
    }
  } catch (error) {
    console.error('Kontostatus konnte nicht geprüft werden.', error);
  } finally {
    if (profileCheckEpoch === token) profileCheckEpoch = undefined;
  }
}

async function refresh(){const token=epoch,next=role,uid=userId;const snapshot=await loadData(next,uid);if(token!==epoch||uid!==userId)return;({data,profiles,reports,files,enrollments,attendance}=snapshot);render()}
document.querySelectorAll('aside nav button').forEach(b=>b.addEventListener('click',()=>campusNavigate(b.dataset.view)));
$('#campus-mode')?.addEventListener('change',e=>selectCampusMode(e.currentTarget.value));
$('#campus-home')?.addEventListener('click',e=>{e.preventDefault();if(!role)return;campusNavigate(displayRole()==='teacher'?'teacher':'overview')});
$('#login-form').addEventListener('submit',async e=>{e.preventDefault();const f=e.currentTarget;$('#login-error').textContent='';$('#auth-message').textContent='';confirmingEmail=false;try{check(await client.auth.signInWithPassword({email:f.elements.email.value.trim(),password:f.elements.password.value}));f.reset()}catch(e){$('#login-error').textContent='Anmeldung fehlgeschlagen. Bitte Zugangsdaten und E-Mail-Bestätigung prüfen.'}});
$('#campus-quiz').addEventListener('click',openQuiz);$('#campus-messages').addEventListener('click',openMessages);$('#campus-profile').addEventListener('click',openProfile);$('#campus-app').addEventListener('click',openCampusApp);
$('#logout').addEventListener('click',async()=>{++epoch;clearData();try{check(await client.auth.signOut())}catch(e){notify(e)}});
let authMode='register';
function authOpen(mode){authMode=mode;authForm.reset();$('#auth-error').textContent='';$('#auth-title').textContent={register:'Konto erstellen',forgot:'Passwort zurücksetzen',recover:'Neues Passwort festlegen'}[mode];for(const [field,visible] of [['name',mode==='register'],['email',mode!=='recover'],['password',mode!=='forgot']]){$('#auth-'+field+'-label').hidden=!visible;authForm.elements[field].required=visible}if(!authDialog.open)authDialog.showModal()}
$('#register').onclick=()=>authOpen('register');$('#forgot').onclick=()=>authOpen('forgot');
$('#auth-cancel').onclick=async()=>{authDialog.close();if(recovering){recovering=false;await client.auth.signOut();clearData()}};
authDialog.addEventListener('cancel',e=>{if(recovering)e.preventDefault()});
authForm.addEventListener('submit',async e=>{e.preventDefault();const f=e.currentTarget, email=f.elements.email.value.trim(),password=f.elements.password.value;try{if(authMode==='register'){check(await client.auth.signUp({email,password,options:{emailRedirectTo:redirect,data:{full_name:f.elements.name.value.trim()}}}));$('#auth-message').textContent='Falls für diese E-Mail-Adresse ein neues Konto angelegt werden kann, erhalten Sie eine Bestätigungs-E-Mail. Die Verwaltung muss Ihr Konto anschließend freigeben. Wenn Sie bereits ein Konto haben, melden Sie sich an oder nutzen Sie „Passwort vergessen?“.'}else if(authMode==='forgot'){check(await client.auth.resetPasswordForEmail(email,{redirectTo:redirect}));$('#auth-message').textContent='Falls das Konto existiert, erhalten Sie eine E-Mail.'}else{check(await client.auth.updateUser({password}));recovering=false;await client.auth.signOut();$('#auth-message').textContent='Passwort aktualisiert. Bitte erneut anmelden.'}authDialog.close();f.reset()}catch(e){$('#auth-error').textContent='Vorgang fehlgeschlagen. Bitte Angaben prüfen oder später erneut versuchen.'}});
function edit(d){if(!admin)return;form.reset();const select=form.elements.teacher_id;select.replaceChildren(new Option('Nicht zugewiesen',''));profiles.filter(p=>p.role==='teacher'&&p.status==='approved').forEach(p=>select.add(new Option(p.full_name||p.email,p.id)));for(const name of ['id','title','date','time','teacher','teacher_id','status','recording','password','live','module'])form.elements[name].value=d?.[name]??(name==='status'?'Unbestätigt':name==='date'?today():name==='module'?2:'');form.elements.published.checked=d?.published||false;editor.showModal()}
$('#cancel').onclick=()=>editor.close();
form.addEventListener('submit',async e=>{e.preventDefault();if(!admin)return;const d=Object.fromEntries(new FormData(form));for(const field of ['recording','live'])if(d[field]&&!safeZoom(d[field])){alert('Bitte eine gültige HTTPS-Adresse von Zoom eingeben.');return}const payload={module:Number(d.module),title:d.title.trim(),lesson_date:d.date,lesson_time:d.time||null,teacher_name:d.teacher.trim(),teacher_id:d.teacher_id||null,status:d.status,recording_url:d.recording||null,recording_password:d.password||null,live_url:d.live||null,published:form.elements.published.checked};try{check(await(d.id?client.from('campus_lessons').update(payload).eq('id',d.id).select().single():client.from('campus_lessons').insert(payload).select().single()));editor.close();await refresh()}catch(e){notify(e)}});
async function removeLesson(id){if(!admin)return;try{if(files.some(f=>f.lesson_id===id)){alert('Bitte zuerst die Lehrmaterialien entfernen.');return}check(await client.from('campus_lessons').delete().eq('id',id).select().single());await refresh()}catch(e){notify(e)}}
function editReport(d){if(role!=='teacher'||previewAllowed()||d.teacher_id!==userId)return;reportForm.reset();const r=reportFor(d);reportForm.elements.lesson.value=d.id;reportForm.elements.date.value=r?.date||d.date;reportForm.elements.topic.value=r?.topic||d.title;reportForm.elements.count.value=r?.count??'';reportForm.elements.notes.value=r?.notes||'';$('#report-topic').textContent=d.title;reportDialog.showModal()}
function editMaterial(d){if(!admin)return;materialForm.reset();materialForm.elements.lesson.value=d.id;materialDialog.showModal()}
async function downloadMaterial(f){try{const blob=check(await client.storage.from('qalam-teaching').download(f.object_path));const url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download=f.filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}catch(e){notify(e)}}
reportForm.addEventListener('submit',async e=>{e.preventDefault();if(role!=='teacher'||previewAllowed())return;const r=Object.fromEntries(new FormData(reportForm));if(!data.some(d=>d.id===r.lesson&&d.teacher_id===userId))return;try{check(await client.from('campus_reports').upsert({lesson_id:r.lesson,teacher_id:userId,report_date:r.date,topic:r.topic,attendance:Number(r.count),notes:r.notes,updated_at:new Date().toISOString()},{onConflict:'lesson_id,teacher_id'}));reportDialog.close();await refresh()}catch(e){notify(e)}});
$('#report-cancel').onclick=()=>reportDialog.close();$('#material-cancel').onclick=()=>materialDialog.close();
materialForm.addEventListener('submit',async e=>{e.preventDefault();if(!admin)return;const f=materialForm.elements.file.files[0],lesson=materialForm.elements.lesson.value,title=materialForm.elements.title.value.trim(),type=materialForm.elements.type.value;const ext=f?.name.split('.').pop().toLowerCase();const mime={pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation',pdf:'application/pdf',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'};if(!f||f.size>52428800||!Object.hasOwn(mime,ext)||(type==='PowerPoint'&&ext!=='pptx')){alert('Bitte passende Datei bis 50 MB auswählen.');return}const path=lesson+'/'+crypto.randomUUID()+'.'+ext;try{check(await client.storage.from('qalam-teaching').upload(path,f,{contentType:mime[ext],upsert:false}));try{check(await client.from('campus_materials').insert({lesson_id:lesson,title,object_path:path,filename:f.name}))}catch(e){await client.storage.from('qalam-teaching').remove([path]);throw e}materialDialog.close();await refresh()}catch(e){notify(e)}});
function renderMaterials(){if(!admin)return;conceptIntro(null,'Lehrmaterialien','PowerPoint-Präsentationen und Begleitmaterial für die zugewiesenen Dozenten bereitstellen.');const bar=el('div','toolbar'),select=el('select');select.setAttribute('aria-label','Unterricht auswählen');select.add(new Option('Unterricht auswählen',''));for(const d of data)select.add(new Option(formatCampusDate(d.date)+' · Modul '+d.module+' · '+d.title,d.id));const upload=button('+ Datei hochladen',()=>{const d=data.find(x=>x.id===select.value);if(d)editMaterial(d)},'primary');upload.disabled=true;select.onchange=()=>{upload.disabled=!select.value;show()};bar.append(select,upload,button('+ Unterricht anlegen',()=>edit(),'primary'));root.append(bar);const list=el('div','teacher-grid');root.append(list);function show(){list.replaceChildren();const rows=data.filter(d=>!select.value||d.id===select.value);if(!rows.length){list.append(el('p','muted','Noch keine Unterrichtstermine. Bitte zuerst einen Unterricht anlegen.'));return}for(const d of rows){const card=el('article','teacher-card');add(card,el('div','teacher-kicker',formatCampusDate(d.date)+' · Modul '+d.module),conceptHead(d.title),el('p','muted',d.teacher_id?'Dozentenkonto zugewiesen: '+d.teacher:'Noch kein Dozentenkonto zugewiesen.'));const fs=files.filter(f=>f.lesson_id===d.id);if(!fs.length)card.append(el('p','muted','Noch keine Lehrmaterialien.'));for(const f of fs){const row=el('div','file-row');const controls=el('div','actions');add(controls,button('Herunterladen',()=>downloadMaterial(f)),button('Entfernen',async()=>{if(!confirm('Datei entfernen?'))return;try{check(await client.storage.from('qalam-teaching').remove([f.object_path]));check(await client.from('campus_materials').delete().eq('id',f.id));await refresh()}catch(e){notify(e)}},'danger'));add(row,add(el('div','file-description'),el('span','file-format',f.filename.split('.').pop().toUpperCase()),el('strong','',f.title)),controls);card.append(row)}card.append(add(el('div','report-summary'),button('Dozent zuweisen / bearbeiten',()=>edit(d)),button('+ Material hinzufügen',()=>editMaterial(d),'primary')));list.append(card)}}show()}
function renderUsers(){conceptIntro(null,'Benutzerverwaltung');const grid=el('div','teacher-grid');for(const p of profiles){const card=el('article','teacher-card');add(card,conceptHead(p.full_name||p.email),el('p','muted',p.email));const roleSelect=el('select'),statusSelect=el('select');for(const [v,t] of [['student','Teilnehmer'],['teacher','Dozent'],['admin','Verwaltung']])roleSelect.add(new Option(t,v));for(const [v,t] of [['pending','Freigabe ausstehend'],['approved','Freigegeben'],['blocked','Gesperrt']])statusSelect.add(new Option(t,v));roleSelect.value=p.role;statusSelect.value=p.status;const fields=[];for(let i=0;i<6;i++){const c=el('input');c.type='checkbox';c.checked=enrollments.some(e=>e.user_id===p.id&&e.module===i);fields.push(c);card.append(add(el('label'),c,document.createTextNode(' '+modules[i])))}card.append(add(el('div','account-settings'),roleSelect,statusSelect));const save=button('Speichern',async()=>{try{if(p.id===userId)return;check(await client.from('campus_profiles').update({role:roleSelect.value,status:statusSelect.value}).eq('id',p.id).select().single());const old=enrollments.filter(e=>e.user_id===p.id).map(e=>e.module);const next=fields.flatMap((f,i)=>f.checked?[i]:[]);for(const i of old.filter(i=>!next.includes(i)))check(await client.from('campus_enrollments').delete().eq('user_id',p.id).eq('module',i));for(const i of next.filter(i=>!old.includes(i)))check(await client.from('campus_enrollments').insert({user_id:p.id,module:i}));await refresh()}catch(e){notify(e)}},'primary');if(p.id===userId){save.disabled=true;roleSelect.disabled=true;statusSelect.disabled=true;fields.forEach(f=>f.disabled=true)}card.append(save);grid.append(card)}root.append(grid)}
function renderReports(){if(!admin)return;conceptIntro(null,'Unterrichtsberichte');root.append(add(el('div','actions'),reportExportButton(Object.values(reports))));for(const r of Object.values(reports)){const card=el('article','teacher-card');add(card,conceptHead(r.topic),el('p','muted',formatCampusDate(r.date)+' · '+(profiles.find(p=>p.id===r.teacher_id)?.full_name||r.teacher_id)),el('strong','',r.count+' Teilnehmende'),el('p','',r.notes));root.append(card)}if(!Object.keys(reports).length)root.append(el('p','muted','Noch keine Berichte vorhanden.'))}
showAccount(null);
if(callbackError){confirmingEmail=false;$('#login-error').textContent='Dieser Link ist ungültig oder abgelaufen. Falls Sie Ihr Passwort zurücksetzen möchten, fordern Sie über „Passwort vergessen?“ einen neuen Link an. Falls Sie Ihre E-Mail-Adresse bestätigen möchten, wenden Sie sich an die Verwaltung.'}
if (!client) {
  $('#login-error').textContent = 'Anmeldedienst nicht verfügbar.';
  $('#login-form').querySelectorAll('button').forEach(button => button.disabled = true);
} else {
  client.auth.onAuthStateChange((event, session) => {
    if (event === 'PASSWORD_RECOVERY') {
      recovering = true;
      ++epoch;
      clearData();
      setTimeout(() => authOpen('recover'), 0);
    } else if (event === 'SIGNED_OUT') {
      ++epoch;
      clearData();
    } else if (event === 'INITIAL_SESSION' && !recovering) {
      setTimeout(syncAccount, 0);
    } else if (event === 'SIGNED_IN' && !recovering) {
      setTimeout(role && session?.user?.id === userId ? revalidateAccount : syncAccount, 0);
    } else if (event === 'TOKEN_REFRESHED' && role && !recovering) {
      setTimeout(revalidateAccount, 0);
    }
  });

  function revalidateVisibleAccount() {
    if (document.visibilityState === 'visible') void revalidateAccount();
  }

  window.addEventListener('focus', revalidateVisibleAccount);
  window.addEventListener('online', revalidateVisibleAccount);
  document.addEventListener('visibilitychange', revalidateVisibleAccount);
  setInterval(revalidateVisibleAccount, accountCheckInterval);
}
