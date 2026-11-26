import fs from "node:fs";
import path from "node:path";
function check(d){
 const errors=[];const f={};const used=new Set();
 if(d.sources.length<5)errors.push("來源少於 5 篇");
 for(const s of d.sources){for(const x of s.facts){if(f[x.id])errors.push("重複證據 ID "+x.id); f[x.id]=s.id;}}
 if(d.slides.length<12||d.slides.length>15)errors.push("頁數不符 12–15");
 d.slides.forEach((s,i)=>{if(!s.ids.length)errors.push(`第 ${i+1} 頁缺少證據`);for(const id of s.ids){if(!f[id])errors.push(`第 ${i+1} 頁不存在的證據 ${id}`);else used.add(f[id]);}if(s.ids.length>5)errors.push(`第 ${i+1} 頁超過五項重點`);if(s.quiz&&(!Number.isInteger(s.quiz.answer)||s.quiz.answer<0||s.quiz.answer>=s.quiz.choices.length))errors.push(`第 ${i+1} 頁答案超出範圍`);});
 for(const s of d.sources)if(!used.has(s.id))errors.push(`未覆蓋來源 ${s.id}`); return errors;
}
const root=process.cwd();const d=JSON.parse(fs.readFileSync("wiki/data.json","utf8"));const errors=check(d);let count=0;for(const s of d.sources){const raw=fs.readFileSync("raw/"+s.id+"-"+s.slug+".md","utf8");for(const f of s.facts){count++;for(const e of f.evidence)if(!raw.includes(e))errors.push("原文不存在 "+f.id);}}const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);for(const file of walk(root).filter(f=>f.endsWith(".html"))){const html=fs.readFileSync(file,"utf8");for(const m of html.matchAll(/(?:href|src)="([^"]+)"/g)){const [p,a]=m[1].split("#");if(/^https?:/.test(p))continue;const target=p?path.resolve(path.dirname(file),p):file;if(!fs.existsSync(target)){errors.push("連結不存在 "+file+" "+m[1]);continue;}if(a&&target.endsWith(".html")&&!fs.readFileSync(target,"utf8").includes('id="'+a+'"'))errors.push("錨點不存在 "+m[1]);}}console.log("來源 "+d.sources.length+"；證據 "+count+"；簡報 "+d.slides.length+"；錯誤 "+errors.length);if(errors.length){console.error(errors.join("\n"));process.exitCode=1;}
