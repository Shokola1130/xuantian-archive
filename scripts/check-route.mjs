import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const source=fs.readFileSync(new URL('../assets/site.js',import.meta.url),'utf8').split('// Final project: rule-based reading route.')[1];
class Element {
  constructor(){this.children=[];this.events={};this.hidden=false;this.value='';this.textContent='';}
  addEventListener(t,f){this.events[t]=f;}
  replaceChildren(){this.children=[];}
  append(a){this.children.push(a);}
}
const map=new Map();
const doc={querySelector(s){if(!map.has(s))map.set(s,new Element());return map.get(s)},createElement(){return new Element()}};
vm.runInNewContext(source.slice(source.indexOf('(() =>')), {document:doc});
const el=x=>doc.querySelector('#'+x), form=el('route-form');
const submit=(root,goal,focus)=>{el('root-choice').value=root;el('goal-choice').value=goal;el('focus-choice').value=focus;form.events.submit({preventDefault(){}})};
let count=0;
for(const [root,school] of Object.entries({'金':'青嵐劍宗','木':'丹霞谷','水':'聽潮閣','火':'丹霞谷','土':'厚土門','雷':'九霄雷宗','冰':'霜華宮','風':'青嵐劍宗'})){
 submit(root,'auto','techniques');assert.equal(el('route-sect').textContent,school);assert.equal(el('route-links').children.length,4);assert.match(el('route-note').textContent,/引氣/);count++;
}
submit('木','thunder','beasts');assert.equal(el('route-sect').textContent,'九霄雷宗');assert.match(el('route-note').textContent,/適性不同/);assert.equal(el('route-links').children.at(-1).children[0].href,'pages/spirit-beasts.html');count++;
submit('水','ice','elixirs');assert.equal(el('route-sect').textContent,'霜華宮');assert.doesNotMatch(el('route-note').textContent,/適性不同/);assert.equal(el('route-links').children.at(-1).children[0].href,'pages/elixirs.html');count++;
submit('unknown','auto','artifacts');assert.equal(el('route-sect').textContent,'先讀公開引氣教材');assert.equal(el('route-links').children.at(-1).children[0].href,'pages/artifacts.html');count++;
form.events.reset();assert.equal(el('route-sect').textContent,'等待選擇');assert.equal(el('route-links').children.length,0);count++;
console.log('PASS '+count+' route handler cases in Node VM, simulated DOM; not full browser.');
