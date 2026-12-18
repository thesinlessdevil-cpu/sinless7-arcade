const fs=require('fs');
const vm=require('vm');
const sharp=require('sharp');
const assert=require('assert');
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const rng=html.slice(html.indexOf('const shuffle='),html.indexOf('const esc='));
const logic=html.slice(html.indexOf('const LIT='),html.indexOf('function spotHud()')).replace('const B=els.map','globalThis.lastPick=pick; const B=els.map');
const context=vm.createContext({Math,mode:'spot',console});
vm.runInContext(rng+`\nconst S={clock:{start(){},pause(){}}}; const $=()=>({}); function spotHud(){};\n`+logic+`\nglobalThis.generate=(seed)=>{withSeed(seed,buildSpot);return {els:S.els,diffs:S.diffs,indices:lastPick};};globalThis.svgFor=(els)=>'<svg xmlns="http://www.w3.org/2000/svg" width="300" height="220" viewBox="0 0 300 220">'+DEFS+els.map(draw).join('')+'<rect y="205" width="300" height="15" fill="#070a18"/></svg>';globalThis.mutate=mutate;`,context);
async function pixels(els){return sharp(Buffer.from(context.svgFor(els))).ensureAlpha().raw().toBuffer()}
(async()=>{
 let weak=[],total=0,kinds={},dates=Number(process.argv[3]||183);
 for(let d=0;d<dates;d++){
   const date=new Date(Date.UTC(2026,11,16+d)).toISOString().slice(0,10);
   const {els,diffs,indices}=context.generate('spot'+date);
   assert.equal(indices.length,5,'five targets for '+date);
   for(let j=0;j<diffs.length;j++)for(let k=j+1;k<diffs.length;k++){
     const a=diffs[j],b=diffs[k];
     if(process.env.STRICT!== '0')assert(Math.hypot(a.x-b.x,a.y-b.y)>=a.r+b.r+8,'overlapping targets '+date);
   }
   const full=els.map((e,i)=>indices.includes(i)?context.mutate(e):e);
   const baseline=await pixels(full);
   for(let j=0;j<indices.length;j++){
     let i=indices[j], el=els[i], target=diffs[j], other=full.slice();
     other[i]=el;
     let changed=await pixels(other);let n=0,inHit=0,max=0;
     for(let y=0;y<220;y++)for(let x=0;x<300;x++){
       let k=(y*300+x)*4,diff=Math.max(Math.abs(baseline[k]-changed[k]),Math.abs(baseline[k+1]-changed[k+1]),Math.abs(baseline[k+2]-changed[k+2]));
       if(diff>=20){n++;if(Math.hypot(x-target.x,y-target.y)<=target.r+4)inHit++}
       max=Math.max(max,diff)
     }
     total++; kinds[el.k]=(kinds[el.k]||0)+1;
     if(inHit<8) weak.push({date,kind:el.k,target,n,inHit,max});
   }
 }
 console.log(JSON.stringify({dates,total,kinds,weak},null,2));
 if(weak.length && process.env.STRICT!=='0')process.exitCode=1;
})();
