import fs from 'node:fs';
const out=new URL('.',import.meta.url).pathname;
const add=(a,b)=>a.map((x,i)=>x+b[i]), sub=(a,b)=>a.map((x,i)=>x-b[i]), mul=(a,s)=>a.map(x=>x*s), dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0), cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], norm=a=>Math.sqrt(dot(a,a)), unit=a=>mul(a,1/norm(a));
const a=280,H=a*Math.sqrt(2/3),V=[[0,0,0],[0,a/Math.sqrt(3),H],[-a/2,-a/(2*Math.sqrt(3)),H],[a/2,-a/(2*Math.sqrt(3)),H]], C=[0,0,3*H/4];
const F=V.map((v,i)=>{let vs=V.filter((_,j)=>j!==i),p=mul(vs.reduce(add,[0,0,0]),1/3),n=unit(sub(p,C)),u=unit(sub(vs[1],vs[0])),w=cross(n,u);return {p,n,u,v:w,vs,xy:vs.map(q=>[dot(sub(q,p),u),dot(sub(q,p),w)])};});
const map=(f,p)=>add(f.p,add(mul(f.u,p[0]),add(mul(f.v,p[1]),mul(f.n,p[2]))));
const basis=(p,u,v,n)=>({p,u,v,n});
const B=[];
function box(name,f,size,color,kind){const [x,y,z]=size.map(v=>v/2),vs=[];for(const i of [-1,1])for(const j of [-1,1])for(const k of [-1,1])vs.push(map(f,[i*x,j*y,k*z]));const faces=[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]];return {name,f,size,color,kind,vs,faces,axes:[f.u,f.v,f.n],edges:[f.u,f.v,f.n]};}
function cyl(name,f,r,h,color,kind){let N=32,vs=[],faces=[],axes=[f.n],edges=[f.n],R=r/Math.cos(Math.PI/N);for(let z of [-h/2,h/2])for(let j=0;j<N;j++)vs.push(map(f,[R*Math.cos(j*2*Math.PI/N),R*Math.sin(j*2*Math.PI/N),z]));faces.push(Array.from({length:N},(_,j)=>j),Array.from({length:N},(_,j)=>j+N));for(let j=0;j<N;j++){let k=(j+1)%N;faces.push([j,k,k+N,j+N]);let e=unit(sub(vs[k],vs[j]));edges.push(e);axes.push(unit(cross(e,f.n)));}return {name,f,r,h,color,kind,vs,faces,axes,edges};}
function sep(A,B){let axes=[...A.axes,...B.axes];for(let e of A.edges)for(let f of B.edges){let t=cross(e,f);if(norm(t)>1e-7)axes.push(unit(t));}let max=-Infinity;for(let v of axes){let aa=A.vs.map(p=>dot(v,p)),bb=B.vs.map(p=>dot(v,p));let d=Math.max(Math.min(...aa)-Math.max(...bb),Math.min(...bb)-Math.max(...aa));max=Math.max(max,d);if(d>3)return d;}return max;}
function inside(b){return Math.min(...F.flatMap(f=>b.vs.map(p=>-dot(sub(p,f.p),f.n))));}
// All positions in mm. Motor and rotor are explicit packaging envelopes, not approved selections.
for(let i=0;i<4;i++){const f=F[i];B.push(cyl('Motor '+i,basis(map(f,[0,0,-25.55]),f.u,f.v,f.n),17,15.9,'#c59551','motor')); B.push(cyl('Wheel sweep '+i,basis(map(f,[0,0,-7.8]),f.u,f.v,f.n),50,5.6,'#f2c76b','sweep'));}
// One holder on each face, near four different vertices; cell length follows the inward median.
const vertexForFace=[1,2,3,0];
for(let i=0;i<4;i++){const f=F[i],vertex=V[vertexForFace[i]],d=unit(sub(f.p,vertex)),t=cross(f.n,d),center=add(add(vertex,mul(d,40+44.39/2)),mul(f.n,-12.6));B.push(box('Cell + holder '+i,basis(center,t,d,f.n),[20.7,44.39,22],'#579fba','battery'));}
const obstacles=[];
for(let i=0;i<4;i++){const f=F[i];obstacles.push(cyl('Bridge pad '+i,basis(map(f,[0,0,-16.8]),f.u,f.v,f.n),15,1.6,'#23715b','structure'));for(let j=0;j<3;j++){let th=j*2*Math.PI/3,U=add(mul(f.u,Math.cos(th)),mul(f.v,Math.sin(th))),W=cross(f.n,U);obstacles.push(box('Bridge arm '+i+'-'+j,basis(add(map(f,[0,0,-16.8]),mul(U,33.5)),U,W,f.n),[67,8,1.6],'#23715b','structure'));obstacles.push(cyl('Spacer '+i+'-'+j,basis(add(map(f,[0,0,-8.8]),mul(U,65)),f.u,f.v,f.n),2.5,14.4,'#999999','structure'));}}
// Search a corner suspension pocket using the genuine board XY size and a provisional 14mm loaded thickness.
let esc=null;
const vertex=V[2],n=unit(sub(vertex,C)),u=unit(cross([0,0,1],n)),v=cross(n,u);
outer:for(let mode=0;mode<3;mode++)for(let depth=55;depth<=130;depth+=5)for(let angle=0;angle<180;angle+=15)for(let off=-30;off<=30;off+=10)for(let off2=-30;off2<=30;off2+=10){let rad=angle*Math.PI/180,T=add(mul(u,Math.cos(rad)),mul(v,Math.sin(rad))),W=cross(n,T),U=mode===0?T:n,N=mode===0?n:(mode===1?T:W),VV=cross(N,U),p=add(sub(vertex,mul(n,depth)),add(mul(T,off),mul(W,off2))),b=box('BeagleConnect QuadESC',basis(p,U,VV,N),[60,48,14],'#424953','esc');if(inside(b)>=2&&[...B,...obstacles].every(o=>sep(b,o)>2)){esc=b;break outer;}}
if(!esc)throw Error('No valid ESC pocket found');B.push(esc);
// WiFi envelope placed on inside of face 2, with the RF region reserved at its perimeter.
let wifi=null;
for(let i of [2,0,3,1]){const f=F[i];for(let x=-105;x<=105&&!wifi;x+=5)for(let y=-100;y<=130&&!wifi;y+=5){const p=map(f,[x,y,-5]),b=box('WiFi board envelope',basis(p,f.u,f.v,f.n),[30,20,6],'#a395ba','wifi');if(inside(b)>1&&Math.hypot(x,y)>78&&[...B,...obstacles].every(o=>sep(b,o)>3))wifi=b;}if(wifi)break;}
if(!wifi)throw Error('No WiFi site');B.push(wifi);
let checks=[];for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++)checks.push({a:B[i].name,b:B[j].name,separation_mm:+sep(B[i],B[j]).toFixed(2)});
for(const b of B.filter(b=>['battery','esc','wifi'].includes(b.kind)))for(const o of obstacles)checks.push({a:b.name,b:o.name,separation_mm:+sep(b,o).toFixed(2)});
const failed=checks.filter(c=>c.separation_mm<=0);
if(failed.length)throw Error(JSON.stringify(failed));
const sourceTree=JSON.parse(fs.readFileSync(out+'source-snapshot.json','utf8'));
const baseArea=Math.sqrt(3)/4*a*a, frameArea=baseArea-Math.PI*62**2;
const bridgeArea=Math.PI*15**2+3*8*(67-15); // Conservative overlap-free area allocation.
const mass=[['4 face PCBs, 1.6 mm FR-4',4*frameArea*1.6*1.85/1000,'Calculated; gross triangular frame, before corner relief'],['4 recessed bridge PCBs, 1.6 mm',4*bridgeArea*1.6*1.85/1000,'Estimated area; includes center pad and three arms'],['4 polycarbonate windows, diameter 134 x 0.8 mm',4*Math.PI*67**2*.8*1.2/1000,'Calculated; strength/containment not validated'],['4 reference motors',4*57,'Manufacturer mass; maxon EC32 flat, benchmark only'],['4 steel rotor rims, OD100 / ID92 x 1.0 mm',4*Math.PI*(50**2-46**2)*1*7.85/1000,'Calculated; steel density assumed'],['4 rotor PCBs, LEDs and hubs',4*12,'Allocation; rotary power/data not selected'],['4 protected 18350 cells',4*24,'Manufacturer nominal; Keeppower P18350R'],['4 single-cell holders',4*6,'Allowance; weigh actual Keystone 1095'],['BeagleConnect QuadESC + WiFi',40,'Allowance; weigh populated boards'],['USB, charger, protection, IMUs, frame LEDs',25,'Allowance; circuits unselected'],['Corner joints, motor spacers, fasteners',45,'Allowance; mechanical design pending'],['Wire suspension, harness and edge links',20,'Allowance'],['Copper, solder and window spacers',18,'Allowance above FR-4 substrate estimate']];
const total=mass.reduce((s,x)=>s+x[1],0),minSep=Math.min(...checks.map(x=>x.separation_mm));
const data={revision:'R1 - packaging study, not a fabrication release',edge_mm:a,height_mm:H,inradius_mm:H/4,outer_faces:F,vertices:V,board_git_commit:sourceTree.sha,board_blob:sourceTree.tree.find(x=>x.path==='mainboard/mainboard.kicad_pcb').sha,board_xy:[60,48],board_thickness:1.62,parts:B,structure:obstacles,mass:mass.map(x=>({part:x[0],grams:+x[1].toFixed(1),basis:x[2]})),total_g:+total.toFixed(1),margin_g:+(1000-total).toFixed(1),envelope_min_separation_mm:minSep,checks,inside:B.map(b=>({part:b.name,shell_margin_mm:+inside(b).toFixed(2)}))};
fs.writeFileSync(out+'layout-data.json',JSON.stringify(data,null,2));
const matrix=f=>[[...f.u.map((_,i)=>[f.u[i],f.v[i],f.n[i],f.p[i]])],[0,0,0,1]].flat();
const scadM=f=>'multmatrix('+JSON.stringify(matrix(f))+')';
let scad=`// R1 packaging study. Millimetres. Actual source dimensions / provisional volumes distinguished in README.\n$fn=72;\nshow_covers=false;\nshow_sweeps=false;\nshow_electronics=true;\ncutaway=true;\nmodule tri_frame(pts){linear_extrude(1.6)difference(){scale((280-2*sqrt(3)*1.2)/280)polygon(pts);circle(r=62);}}\nmodule bridge(){linear_extrude(1.6)difference(){union(){circle(r=15);for(t=[0,120,240])rotate(t)translate([0,-4])square([67,8]);}circle(d=12);for(t=[90,210,330])rotate(t)translate([11,0])circle(d=3.2);}}\nmodule rotor(){difference(){cylinder(h=1,r=50);translate([0,0,-.1])cylinder(h=1.2,r=46);}linear_extrude(1.0)union(){circle(r=9);for(t=[0,90,180,270])rotate(t)translate([0,-2.5])square([46,5]);}}\n`;
F.forEach((f,i)=>{scad+=`// Face ${i}; outward normal ${JSON.stringify(f.n)}\n${scadM(f)} {\nif(!cutaway || ${i}!=1)color([.1,.4,.3])translate([0,0,-1.6])tri_frame(${JSON.stringify(f.xy)});\ncolor([.15,.5,.38])translate([0,0,-17.6])bridge();\nfor(t=[0,120,240])rotate([0,0,t])translate([65,0,-16])color("silver")difference(){cylinder(h=14.4,d=5);cylinder(h=15,d=2.5);}\ncolor([.7,.73,.76])translate([0,0,-8.6])rotor();color("silver")translate([0,0,-17.6])cylinder(h=13.8,d=4);\nif(show_covers)color([.6,.85,1,.18])translate([0,0,1])cylinder(r=67,h=.8);\n}\n`;});
B.forEach(b=>{let rgb=b.color.match(/\w\w/g).map(x=>parseInt(x,16)/255);if(b.kind==='sweep'){scad+=`if(show_sweeps)color([1,.65,0,.18])${scadM(b.f)}cylinder(h=${b.h},r=${b.r},center=true);\n`;}else scad+=`${['esc','wifi','battery'].includes(b.kind)?'if(show_electronics) ':''}color(${JSON.stringify(rgb)})${scadM(b.f)}${b.r?`cylinder(h=${b.h},r=${b.r},center=true)`:`cube(${JSON.stringify(b.size)},center=true)`};\n`;});
// Suspension paths run to all three incident face planes; routing and strain relief remain provisional.
for(let f of F.filter((_,i)=>i!==2)){let p=esc.f.p,q=sub(p,mul(f.n,dot(sub(p,f.p),f.n)));scad+=`color("gold")hull(){translate(${JSON.stringify(p)})sphere(r=.6);translate(${JSON.stringify(q)})sphere(r=.6);}\n`;}
fs.writeFileSync(out+'tetrahedron.scad',scad);
// Deterministic isometric vector drawing of the exact same 3D geometry.
const eye=unit([1,-1.7,.8]),right=unit(cross([0,0,1],eye)),up=cross(eye,right);
const proj=p=>{let v=sub(p,C);return [420+dot(v,right)*1.9,340-dot(v,up)*1.9];};
const path=vs=>vs.map((p,i)=>(i?'L':'M')+proj(p).map(x=>x.toFixed(2)).join(',')).join(' ')+'Z';
let polygons=[];function polygon(vs,fill,opacity=.8){polygons.push({z:dot(mul(vs.reduce(add,[0,0,0]),1/vs.length),eye),s:`<path d="${path(vs)}" fill="${fill}" fill-opacity="${opacity}" stroke="#233947" stroke-width="0.65"/>`});}
for(let f of F){ // Wire perimeter and motor bridge, preserve open circular aperture.
 for(let j=0;j<3;j++){let p=f.vs[j],q=f.vs[(j+1)%3],d1=unit(sub(f.p,p)),d2=unit(sub(f.p,q));polygon([p,q,add(q,mul(d2,12)),add(p,mul(d1,12))],'#26705b',.55);}
}
polygons=polygons.filter(p=>!p.s.includes('d="Z"'));
for(let b of [...B.filter(b=>b.kind!=='sweep'),...obstacles])for(let face of b.faces)polygon(face.map(i=>b.vs[i]),b.color,.95);
for(let f of F){let ring=[];for(let j=0;j<64;j++)ring.push(map(f,[50*Math.cos(j*Math.PI/32),50*Math.sin(j*Math.PI/32),-8]));polygon(ring,'#e8c56d',.22);for(let t=0;t<4;t++){let ang=t*Math.PI/2,d=[Math.cos(ang),Math.sin(ang)],p=[-d[1]*2.5,d[0]*2.5];polygon([p,add(mul(d,48),p),sub(mul(d,48),p),mul(p,-1)].map(p=>map(f,[...p,-8])),'#e8c56d',.9);}}
polygons.sort((x,y)=>x.z-y.z);
let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="840" height="780" viewBox="0 0 840 780"><rect width="840" height="780" fill="white"/><style>text{font-family:Arial,sans-serif;fill:#17313d}</style>${polygons.map(x=>x.s).join('')}`;
for(let i=0;i<4;i++){let p=proj(V[i]);svg+=`<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#17313d"/><text x="${p[0]+9}" y="${p[1]+5}" font-size="16">V${i}</text>`;}
svg+='<text x="24" y="34" font-size="18" font-weight="bold">Calculated geometry / open-frame inspection view</text><text x="24" y="60" font-size="13">Covers hidden. Cyan: loaded holder envelopes. Amber: motor / rotor envelopes.</text><text x="24" y="747" font-size="13">Cutaway: perimeter only. Full face outlines are in the dimensioned face plan.</text></svg>';
fs.writeFileSync(out+'assembly.svg',svg);
console.log(JSON.stringify({total,margin:1000-total,minSep,esc:esc.f,wifi:wifi.f,inside:data.inside},null,2));
