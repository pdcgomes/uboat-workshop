// node leapstrip.cjs ROOT out seed [view side|front|quarter] [act] [W H] [t0 t1 n]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const [,,ROOT,out,seed='5',view='side',act='leap',W='440',H='300',t0='-1.3',t1='3.2',n='16']=process.argv;
const M={'.js':'text/javascript','.html':'text/html','.css':'text/css','.webp':'image/webp'};
const sv=http.createServer((q,r)=>{fs.readFile(path.join(ROOT,decodeURIComponent(q.url.split('?')[0])),(e,d)=>{r.writeHead(e?404:200,{'content-type':M[path.extname(q.url.split('?')[0])]||'x/y'});r.end(d)})}).listen(0,async()=>{
const b=await chromium.launch(),p=await b.newPage({viewport:{width:500,height:500}});p.on('pageerror',e=>console.log('page',e.message));p.on('console',m=>m.type()==='error'&&console.log(m.text().slice(0,300)));
await p.goto(`http://localhost:${sv.address().port}/bench.html#humpback,${act},${seed},rig`);await p.waitForFunction(()=>window.bench&&bench.src.count>100&&!bench.A.busy,null,{timeout:80000});console.log('loaded',process.uptime()|0);
const r=await p.evaluate(({view,W,H,t0,t1,n})=>{const{A,stage,src}=bench;A.playing=false;A.live=false;A.busy=true;stage.setLight('day');stage.grid=false;stage.sheet=true;stage.resize(W,H,1);stage.cam.clearViewOffset();stage.cam.aspect=W/H;stage.cam.fov=40;stage.orbit.update=()=>{};
const c=src.count,F=[];let top=0,ty=-1e9;for(let i=0;i<c;i++){const f=src.frame(i);const y=f.y;if(y>ty){ty=y;top=i}}
const a=src.frame(top),b0=src.frame(Math.max(0,top-50)),yaw=Math.atan2(-(a.z-b0.z),a.x-b0.x),f_=[Math.cos(yaw),0,-Math.sin(yaw)],s_=[Math.sin(yaw),0,Math.cos(yaw)],L=src.len;
const m=4,cv=document.createElement('canvas');cv.width=m*W;cv.height=Math.ceil(n/m)*H;const g=cv.getContext('2d'),ce=stage.r?stage.r.domElement:document.querySelector('canvas');const log=[];
for(let k=0;k<n;k++){const t=t0+(t1-t0)*k/(n-1),i=Math.max(0,Math.min(c-1,top+Math.round(t*60))),f=src.frame(i);const C=[a.x,2.2,a.z],d=view==='side'?[s_[0],.10,s_[2]]:view==='front'?[f_[0],.12,f_[2]]:[f_[0]*.7+s_[0]*.7,.12,f_[2]*.7+s_[2]*.7],R=L*2.05;
stage.draw(f,0,null,.016);stage.cam.position.set(C[0]+d[0]*R,C[1]+d[1]*R,C[2]+d[2]*R);stage.cam.up.set(0,1,0);stage.cam.lookAt(C[0],C[1]-.3,C[2]);stage.cam.near=.1;stage.cam.updateProjectionMatrix();stage.cam.updateMatrixWorld();stage.draw(f,0,null,.016);
g.drawImage(ce,(k%m)*W,(k/m|0)*H,W,H);g.fillStyle='#fff';g.font='15px sans-serif';g.fillText(t.toFixed(2)+' s',(k%m)*W+8,(k/m|0)*H+18);log.push(f.y.toFixed(1))}
return{u:cv.toDataURL('image/jpeg',.88),log,top,c,L,rig:!!src.rig}},{view,W:+W,H:+H,t0:+t0,t1:+t1,n:+n});fs.writeFileSync(out,Buffer.from(r.u.split(',')[1],'base64'));delete r.u;console.log(JSON.stringify(r),process.uptime()|0);await b.close();sv.close()});
