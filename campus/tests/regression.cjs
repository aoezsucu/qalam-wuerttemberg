// Run from repository root: node campus/tests/regression.cjs
// No network, no credentials, no real participant data.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const dir=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(dir,f),'utf8');
const js=read('campus.js'),sw=read('sw.js'),html=read('index.html');
new Function(js);new Function(sw);
const extract=(name,next)=>{const a=js.indexOf('function '+name+'('),b=js.indexOf('function '+next+'(',a+1);assert(a>=0&&b>a);return js.slice(a,b).replace(/async\s*$/,'')};
const run=(names,source,bindings={})=>new Function(...Object.keys(bindings),source+';return ['+names.join(',')+']')(...Object.values(bindings));
const [csvCell,reportCsv,calendarIcs,foldIcs]=run(['csvCell','reportCsv','calendarIcs','foldIcs'],extract('formatCampusDate','calendarButton'),{profiles:[],data:[{id:'l',teacher_id:'new',teacher:'New teacher'}]});
assert.equal(csvCell('=1+1'),'"\'=1+1"');
assert.equal(csvCell('A"B'),'"A""B"');
assert(reportCsv([{date:'2026-12-01',topic:'Test',teacher_id:'old',lesson_id:'l',count:3,notes:''}]).includes('"old"'));
const lesson={id:'l',module:2,title:'Test',date:'2026-12-01',time:'10:00',teacher:'Dozent',status:'Bestätigt',published:true,live:'PRIVATE',password:'SECRET'};
const ics=calendarIcs([lesson,{...lesson,id:'draft',published:false},{...lesson,id:'cancel',status:'Entfallen'}],new Date('2026-12-01T00:00:00Z'));
assert(ics.includes('DTSTART;TZID=Europe/Berlin:20261201T100000'));assert(!/PRIVATE|SECRET|draft@|cancel@/.test(ics));assert(foldIcs('ü'.repeat(100)).split('\r\n').every(l=>Buffer.byteLength(l)<=75));
const [counts]=run(['attendanceCounts'],extract('attendanceCounts','attendanceProgress'),{today:()=> '2026-12-04'});
assert.deepEqual(counts([lesson,{...lesson,id:'b'},{...lesson,id:'c'},{...lesson,id:'d',status:'Entfallen'}],[{lesson_id:'l',attended:true},{lesson_id:'b',attended:false},{lesson_id:'d',attended:false}]),{yes:1,no:1,unknown:1,percent:50});
const [reportFor]=run(['reportFor'],extract('reportKey','conceptTeacherReports'),{reports:{'l:a':{count:4},'l:b':{count:7}}});
assert.equal(reportFor({id:'l',teacher_id:'a'}).count,4);assert.equal(reportFor({id:'l',teacher_id:'b'}).count,7);
const [feedback]=run(['quizFeedback'],extract('quizFeedback','openQuiz'));
assert.equal(feedback({correct_index:1,options:['A','B','C','D']},1),'Richtig!');assert(feedback({correct_index:1,options:['A','B','C','D']},0).endsWith('B'));
const manifest=JSON.parse(read('manifest.webmanifest'));assert.equal(manifest.scope,'./');assert.equal(manifest.start_url,'./');assert.equal(manifest.display,'standalone');for(const icon of manifest.icons){const svg=read(icon.src);assert(svg.includes('width="'+icon.sizes.split('x')[0]+'"'));assert(svg.includes('data:image/webp;base64,'))}
for(const id of ['campus-quiz','campus-messages','campus-profile','logout'])assert(html.includes('id="'+id+'"'));
assert.equal((html.match(/id="logout"/g)||[]).length,1);
assert(/<\/nav><button id="logout"[\s\S]*?<\/button><footer>/.test(html.slice(html.indexOf('<aside hidden>'),html.indexOf('</aside>'))));
assert(!/id="(?:account-role|campus-app)"/.test(html));
assert(!/account-role|campusInstallPrompt|beforeinstallprompt|openCampusApp|#campus-app/.test(js));
assert(js.includes("$('#logout').addEventListener('click'"));
assert(js.includes("client.auth.signOut()"));
assert(js.includes("serviceWorker.register('./sw.js'"));
assert(html.includes('id="campus-mode"'));
assert(!/caches\.open|cache\.put|cache\.add/.test(sw));assert(sw.includes("cache:'no-store'"));
console.log('Campus regression checks passed: syntax, CSV, ICS, attendance, report identity, quiz, manifest and service worker.');
