/* The real Firebase files with Google's own Firestore emulator and our firestore.rules.
   Needs Java and the emulator file: FS_JAR=/path/cloud-firestore-emulator.jar node emulator.test.js */
const {start,checks,until}=require('./lib'),{spawn}=require('child_process'),net=require('net'),path=require('path');
if(!process.env.FS_JAR){console.log('emulator: not run, FS_JAR is not set');process.exit()}
(async()=>{const T=checks('emulator');const e=spawn('java',['-jar',process.env.FS_JAR,'--port','8099','--rules',path.join(__dirname,'..','firestore.rules')],{stdio:'ignore'});await until(()=>new Promise(r=>{const s=net.connect(8099,'localhost',()=>{s.end();r(true)}).on('error',()=>r(false))}),20000);
const w=await start({real:true});w.st.patch=s=>s.replace('/* ================= boot ================= */',`window.__user=uid=>{FB.fs.useEmulator('localhost',8099,{mockUserToken:{sub:uid}});FB.user=null;onUser({uid,email:uid+'@x.co',metadata:{}})};
/* ================= boot ================= */`);
const open=async uid=>{const p=await w.device({go:false,bypassCSP:true});p.on('console',m=>/rror/.test(m.type())&&!/ERR_FAILED/.test(m.text())&&console.log('C',m.text().slice(0,200)));await p.goto(w.url);await p.waitForTimeout(400);
T('real files load',await p.evaluate(()=>firebase.SDK_VERSION)==='12.19.0');
await until(()=>p.evaluate(()=>S.sync.mode==='auth'));await p.waitForTimeout(600);await p.evaluate(uid=>{window.__user(uid)},uid);return p};
const a=await open('u-a');const say=p=>p.evaluate(()=>({mode:S.sync.mode,why:S.sync.reason,load:S.sync.loading,uns:[...C.unsynced],fail:[...C.failed],hab:S.habits.map(h=>h.name).join(),log:S.logs}));
await until(()=>a.evaluate(()=>S.sync.mode==='cloud'&&!S.sync.loading),12000);
await a.evaluate(()=>{S.ui.ob=null;S.all.main=normSlot({profile:{name:'نورة'},habits:[{id:'h1',name:'قراءة'},{id:'h2',name:'مشي'},{id:'h3',name:'ماء'}]});setActive('main');persistIds(docIdsOf('main'));render()});
T('saved for real',await until(()=>a.evaluate(()=>!C.unsynced.size&&C.srv.size===2),9000),await say(a));
const b=await open('u-a');T('second device reads it',await until(()=>b.evaluate(()=>S.habits.length===3),9000),await say(b));
const D='2026-12-15',v=(p,h)=>p.evaluate(([h,D])=>getVal(D,h),[h,D]),set=(p,h,x)=>p.evaluate(([h,x,D])=>{setVal(D,h,x);render()},[h,x,D]);
await set(a,'h1',1);T('live',await until(async()=>await v(b,'h1')===1,9000),await say(b));
await Promise.all([set(a,'h2',1),set(b,'h3',1)]);T('same moment both kept',await until(async()=>await v(a,'h3')===1&&await v(b,'h2')===1&&await v(a,'h2')===1&&await v(b,'h3')===1,12000),[await say(a),await say(b)]);
await set(b,'h1',0);T('untick',await until(async()=>await v(a,'h1')===0,9000));
await set(a,'h2',0);await set(a,'h3',0);T('emptied month goes',await until(async()=>await v(b,'h3')===0&&await v(b,'h2')===0,9000));
T('another account is refused',await a.evaluate(async()=>{try{await C.db.collection('users/u-b/data').get({source:'server'});return'read'}catch(e){return e.code}})==='permission-denied');
T('outside is refused',await a.evaluate(async()=>{try{await C.db.doc('other/x').set({x:1});return'ok'}catch(e){return e.code}})==='permission-denied');
T('no errors',!a.errs.length&&!b.errs.length,[a.errs,b.errs]);T.end();await w.close();e.kill();process.exit()})()
