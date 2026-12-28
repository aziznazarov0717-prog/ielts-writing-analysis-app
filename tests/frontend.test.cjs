const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const zlib = require('node:zlib');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname,'../index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
class Elem {
  constructor(tag,text=''){this.tag=tag;this.textContent=text;this.children=[];this.attrs={};this.classList={add(){},remove(){},toggle(){}};this.nodeType=1;this.listeners={};this.dataset={};}
  append(...items){this.children.push(...items)}
  replaceChildren(...items){this.children=items;this.textContent=''}
  setAttribute(k,v){this.attrs[k]=v;if(k.startsWith('data-'))this.dataset[k.slice(5)]=v}
  addEventListener(k,v){this.listeners[k]=v}
  querySelectorAll(){return []}
  get text(){return this.textContent+' '+this.children.map(x=>x.text||'').join(' ')}
  find(test){return test(this)?this:this.children.map(x=>x.find(test)).find(Boolean)}
}
const fixture=()=>({l:'en',b:'IELTSWritinganalysisbot',h:[['a',2,'2026-12-20',5.5,5,6,5,6],['b',1,'2026-12-21',7,7,7,7,7],['c',2,'2026-12-22',6,6,6,6,6]],f:{id:'c',t:2,dt:'2026-12-22',o:6,wc:260,c:Array.from({length:4},()=>[6,'Reason','Izoh']),mf:['Priority'],sm:['Verdict'],tf:[['Fix 1']],s:[['Strength']],e:[['articles','old','new','why']],pl:[['Plan']],w:[['Word']],p:[1,'','Paragraph'],pn:['Note'],rv:{p:'a',c:[['fixed','Improved draft']]}},o:{r2:5000,off:20,fo:true,ffo:10,p1:9000,p2:12000},m:[['articles',2]],k:[['articles','old','new','why'],['other','another','correct']]});
async function run(p,options={}){
  const app=new Elem('root','Loading…');
  const doc={createElement:t=>new Elem(t),createElementNS:(_,t)=>new Elem(t),createTextNode:t=>new Elem('#text',t),getElementById:()=>app,body:new Elem('body'),documentElement:new Elem('html')};
  const d=options.raw??(p===undefined?'':zlib.deflateRawSync(Buffer.from(JSON.stringify(p))).toString('base64url'));
  const location={search:d?'?d='+d:'',reload(){}};
  const window={scrollTo(){},Telegram:options.telegram?{WebApp:options.telegram}:undefined};
  const ctx=vm.createContext({window,document:doc,location,localStorage:{getItem:()=>options.storage??'',setItem(){}},URLSearchParams,atob,Uint8Array,Blob,DecompressionStream,Response,TextDecoder,setTimeout,clearTimeout});
  await vm.runInContext(source,ctx);
  return {app,ctx,doc,location,eval:code=>vm.runInContext(code,ctx),click:(text)=>{const b=app.find(e=>e.tag==='button'&&e.text.includes(text));assert.ok(b,'Button missing: '+text);b.listeners.click();}};
}
test('valid report, priority and verdict visible, correct same-task delta',async()=>{const r=await run(fixture());assert.match(r.app.text,/Estimated task band/);assert.match(r.app.text,/0.5 vs previous check of this task/);assert.match(r.app.text,/not an official IELTS result/);assert.match(r.app.text,/Priority/);assert.ok(r.app.find(e=>e.tag==='details'&&e.text.includes('Verdict')&&Object.hasOwn(e.attrs,'open')));assert.match(r.app.text,/Improved draft/);});
test('different task not compared',async()=>{const p=fixture();p.h.shift();const r=await run(p);assert.doesNotMatch(r.app.text,/previous check of this task/);});
test('no payload shows bot recovery',async()=>{const r=await run(undefined);assert.match(r.app.text,/Open this page/);r.click('Open bot');assert.match(r.location.href,/t.me\/IELTSWritinganalysisbot/);});
test('malformed data, missing criteria, and invalid scores recover without crash',async()=>{for(const p of [{l:'en'}, {...fixture(),f:{id:'c',t:2,o:6}}, {...fixture(),f:{...fixture().f,o:12}}, {...fixture(),h:[['bad',3,'2026-12-22',6,6,6,6,6]]}]){const r=await run(p);assert.match(r.app.text,/could not be loaded/);assert.doesNotMatch(r.app.text,/Estimated task band/);}});
test('invalid compressed payload recovers',async()=>{const r=await run(undefined,{raw:'garbage'});assert.match(r.app.text,/could not be loaded/);});
test('oversized encoded payload recovers',async()=>{const r=await run(undefined,{raw:'A'.repeat(262145)});assert.match(r.app.text,/could not be loaded/);});
test('valid zero and quarter score preserved, numeric strings accepted',async()=>{const p=fixture();p.f.o='6.25';p.f.c[0][0]=0;const r=await run(p);assert.match(r.app.text,/6.25/);assert.equal(r.eval('D.f.c[0][0]'),0);});
test('invalid stored target ignored, valid target loaded',async()=>{for(const storage of ['99','4.25','7junk','3.5'])assert.equal((await run(fixture(),{storage})).eval('D.target'),null);assert.equal((await run(fixture(),{storage:'7.5'})).eval('D.target'),7.5);});
test('empty history with valid feedback and empty progress',async()=>{const p=fixture();p.h=[];const r=await run(p);assert.match(r.app.text,/Estimated task band/);r.click('Progress');assert.match(r.app.text,/No checks yet/);});
test('history filters by task; changing task updates target status and count',async()=>{const r=await run(fixture(),{storage:'7'});r.click('Progress');assert.match(r.app.text,/Best: 6.0 · Checks: 2/);assert.match(r.app.text,/1.0 to go/);r.click('Task 1');assert.match(r.app.text,/Target reached/);assert.equal(r.eval('progressTask'),1);assert.match(r.app.text,/another essay|one more essay/);});
test('invalid dates not displayed verbatim, optional incomplete prices and rows safe',async()=>{const p=fixture();p.h[2][2]='not-a-date';p.f.dt='not-a-date';p.f.e=[null,1,['articles','a','b']];p.o={fo:true,ffo:20};const r=await run(p);assert.match(r.app.text,/Date unavailable/);assert.match(r.app.text,/Some optional report details/);assert.doesNotMatch(r.app.text,/not-a-date|undefined|NaN/);assert.match(r.app.text,/Check a new essay/);});
test('localized navigation, error state and disclaimer',async()=>{for(const [l,feedback,disclaimer] of [['uz','Fikr-mulohaza','rasmiy IELTS natijasi emas'],['ru','Разбор','не официальный результат IELTS']]){const p=fixture();p.l=l;const r=await run(p);assert.equal(r.doc.documentElement.attrs.lang,l);assert.ok(r.app.text.includes(feedback));assert.ok(r.app.text.includes(disclaimer));}});
test('rewrite and new check both available within Telegram; cloud errors fall back',async()=>{let url;const telegram={platform:'android',initData:'',ready(){},expand(){},isVersionAtLeast:()=>true,setHeaderColor(){},CloudStorage:{getItem:(_,cb)=>cb('error'),setItem(){}},MainButton:{setParams(){},onClick(){},offClick(){}},openTelegramLink:u=>url=u,close(){}};const r=await run(fixture(),{telegram,storage:'7'});assert.equal(r.eval('D.target'),7);r.click('Rewrite this essay');assert.match(url,/start=rw_c$/);r.click('Check a new essay');assert.match(url,/start=new$/);});
test('cloud callback timeout falls back to local target',async()=>{const telegram={platform:'android',initData:'',isVersionAtLeast:()=>true,CloudStorage:{getItem(){}}};const r=await run(fixture(),{telegram,storage:'6.5'});assert.equal(r.eval('D.target'),6.5);});
test('practice progress survives tab switches, unique understood count',async()=>{const r=await run(fixture());r.click('Mistakes');r.click('Show answer');r.click('Got it');assert.match(r.app.text,/Marked understood: 1/);r.click('Feedback');r.click('Mistakes');assert.match(r.app.text,/Marked understood: 1/);r.click('Show answer');r.click('Again');r.click('Show answer');r.click('Got it');assert.match(r.app.text,/Marked understood: 1/);});
test('revision of different task not presented as comparable',async()=>{const p=fixture();p.f.rv.p='b';const r=await run(p);assert.doesNotMatch(r.app.text,/Improved draft/);});
