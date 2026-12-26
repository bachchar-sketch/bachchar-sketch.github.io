/* ---- bloc 1 ---- */
(function(){
  var root=document.documentElement,btn=document.getElementById('theme'),mats=[];
  function isDark(){var t=root.getAttribute('data-theme');return t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;}
  function accent(){return getComputedStyle(root).getPropertyValue('--accent').trim()||'#0f8b8d';}
  function recolor(){btn.textContent=isDark()?'☀️':'🌙';var c=accent();mats.forEach(function(m){m.color.set(c);});}
  function setTheme(t){root.setAttribute('data-theme',t);try{localStorage.setItem('theme',t);}catch(e){}recolor();}
  try{var s=localStorage.getItem('theme');root.setAttribute('data-theme',s==='light'?'light':'dark');}catch(e){root.setAttribute('data-theme','dark');}
  var body=document.body,busy=false,mascot=document.getElementById('mascot'),tip=document.getElementById('tip');
  tip.style.opacity=0;
  var sk=document.createElement('canvas');sk.id='sky';document.body.appendChild(sk);
  var sx=sk.getContext('2d'),SW=0,SH=0,sdpr=Math.min(devicePixelRatio,2),stars=[],clouds=[],shoots=[];
  function ssz(){SW=innerWidth;SH=innerHeight;sk.width=SW*sdpr;sk.height=SH*sdpr;sx.setTransform(sdpr,0,0,sdpr,0,0);}
  ssz();addEventListener('resize',ssz);
  function sstep(a,b,x){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);}
  for(var si=0;si<140;si++)stars.push({x:Math.random(),y:Math.random(),r:Math.random()*1.4+.4,p:Math.random()*6});
  for(var ci=0;ci<10;ci++)clouds.push({x:Math.random(),y:.05+Math.random()*.9,s:.6+Math.random()*.9,side:ci%2?1:-1,d:Math.random()*.25});
  function cloud(x,y,k,al){
    sx.save();sx.translate(x,y);sx.scale(k,k);sx.globalAlpha=al;
    [[0,0,70],[70,10,55],[-70,12,52],[35,-35,55],[-35,-30,50],[110,25,38],[-110,28,36]].forEach(function(c){
      var g=sx.createRadialGradient(c[0],c[1],0,c[0],c[1],c[2]);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.7,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');
      sx.fillStyle=g;sx.beginPath();sx.arc(c[0],c[1],c[2],0,6.283);sx.fill();});
    sx.restore();
  }
  /* Transition : la nuit tombe avec des étoiles filantes, ou des nuages passent et révèlent le jour */
  function playSky(toDark){
    var t0=performance.now(),DUR=2600,done=false;shoots=[];
    function frame(now){
      var p=Math.min(1,(now-t0)/DUR),cover=sstep(0,.38,p)*(1-sstep(.62,1,p));
      sx.clearRect(0,0,SW,SH);
      if(!done&&p>=.45){done=true;setTheme(toDark?'dark':'light');}
      if(toDark){
        var g=sx.createLinearGradient(0,0,0,SH);g.addColorStop(0,'#070b2e');g.addColorStop(1,'#2c2250');
        sx.globalAlpha=cover;sx.fillStyle=g;sx.fillRect(0,0,SW,SH);
        var t=now/1000;
        stars.forEach(function(s){sx.globalAlpha=cover*(.5+.5*Math.sin(t*3+s.p));sx.fillStyle='#fff';sx.beginPath();sx.arc(s.x*SW,s.y*SH,s.r,0,6.283);sx.fill();});
        if(Math.random()<.2&&p<.8)shoots.push({x:Math.random()*SW*1.2,y:-20,v:7+Math.random()*6,l:70+Math.random()*90});
        sx.lineCap='round';sx.lineWidth=2.2;
        shoots.forEach(function(s){s.x-=s.v*.55;s.y+=s.v;sx.globalAlpha=Math.min(1,.4+cover);
          var gr=sx.createLinearGradient(s.x,s.y,s.x+s.l*.5,s.y-s.l);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(1,'rgba(255,255,255,0)');
          sx.strokeStyle=gr;sx.beginPath();sx.moveTo(s.x,s.y);sx.lineTo(s.x+s.l*.5,s.y-s.l);sx.stroke();});
        shoots=shoots.filter(function(s){return s.y<SH+140;});
      }else{
        var g2=sx.createLinearGradient(0,0,0,SH);g2.addColorStop(0,'#7ec8f5');g2.addColorStop(1,'#ffe6c4');
        sx.globalAlpha=cover*.92;sx.fillStyle=g2;sx.fillRect(0,0,SW,SH);
        clouds.forEach(function(c){var off=(1-cover)*c.side*SW*(.7+c.d);cloud(c.x*SW+off+Math.sin(now/1600+c.d*9)*10,c.y*SH,c.s*Math.max(1.4,SW/700),Math.min(1,cover*1.4));});
      }
      sx.globalAlpha=1;
      if(p<1)requestAnimationFrame(frame);else{sx.clearRect(0,0,SW,SH);busy=false;}
    }
    frame(t0);
  }
  function pull(){if(busy)return;busy=true;playSky(!isDark());}
  btn.addEventListener('click',pull);mascot.addEventListener('click',pull);
  var pupils=[].slice.call(document.querySelectorAll('.pupil'));
  function look(x,y){pupils.forEach(function(p){var r=p.parentNode.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy)||1,k=Math.min(7,d/12);p.setAttribute('transform','translate('+(dx/d*k).toFixed(2)+' '+(dy/d*k).toFixed(2)+')');});}
  addEventListener('pointermove',function(e){look(e.clientX,e.clientY);});
  addEventListener('touchstart',function(e){var t=e.touches[0];look(t.clientX,t.clientY);},{passive:true});
  recolor();
})();

/* ---- bloc 2 ---- */
(function(){
  if(typeof THREE==='undefined')return;
  var cv=document.getElementById('hero3d'),st=document.getElementById('stage'),body=document.body,root=document.documentElement;
  var r=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true});r.setPixelRatio(Math.min(devicePixelRatio,2));r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
  var sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(38,1,.1,60);cam.position.set(0,.2,11);
  var CL=THREE.Color,nv=root.getAttribute('data-theme')==='light'?0:1;
  var amb=new THREE.AmbientLight(0xffffff,.72),dir=new THREE.DirectionalLight(0xfff1d0,.9);dir.position.set(4,3,5);dir.castShadow=true;dir.shadow.mapSize.set(2048,2048);dir.shadow.camera.left=-8;dir.shadow.camera.right=8;dir.shadow.camera.top=6;dir.shadow.camera.bottom=-6;dir.shadow.camera.near=1;dir.shadow.camera.far=30;dir.shadow.bias=-.0006;dir.shadow.radius=4;
  var lamp=new THREE.PointLight(0xffb45a,0,14),rim=new THREE.PointLight(0xa855f7,0,20),scr=new THREE.PointLight(0x8fb4ff,0,6);
  lamp.position.set(1.9,-.1,1.6);rim.position.set(-4,2,-2);scr.position.set(-.8,-.1,.9);
  [amb,dir,lamp,rim,scr].forEach(function(l){sc.add(l);});
  /* --- rendu plus réel : lumière d'ambiance réduite, ciel doux, ombres moelleuses, environnement réfléchissant --- */
  amb.intensity=.55;
  var hemi=new THREE.HemisphereLight(0xc3d4ff,0x2b2018,.3);
  var fill=new THREE.DirectionalLight(0xcfd8ff,.3);fill.position.set(-5,2.5,6);sc.add(fill);sc.add(hemi);
  dir.shadow.radius=4;dir.shadow.bias=-0.0004;dir.shadow.normalBias=.02;
  function mesh(g,c,x,y,z,s){var m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:c,roughness:.6}));m.position.set(x,y,z);if(s)m.scale.set(s[0],s[1],s[2]);return m;}
  var T=[];
  function tm(d,n){var t={m:new THREE.MeshStandardMaterial({color:d,roughness:.85}),d:new CL(d),n:new CL(n)};T.push(t);return t;}
  function tmesh(g,t,x,y,z){var m=new THREE.Mesh(g,t.m);m.position.set(x,y,z);return m;}

  /* ---- Mur avec fenêtre ---- */
  var WALL=tm(0xece3d3,0x1a1733),ws=new THREE.Shape();
  ws.moveTo(-14,-9);ws.lineTo(14,-9);ws.lineTo(14,9);ws.lineTo(-14,9);ws.lineTo(-14,-9);
  var hole=new THREE.Path();hole.moveTo(-.6,-.8);hole.lineTo(-.6,3);hole.lineTo(4.4,3);hole.lineTo(4.4,-.8);hole.lineTo(-.6,-.8);ws.holes.push(hole);
  var wall=tmesh(new THREE.ShapeGeometry(ws),WALL,0,0,-3.8);sc.add(wall);
  var FR=0xf4f0ea;
  [[5.4,.22,.4,1.9,3.05],[5.6,.26,.55,1.9,-.9],[.22,4.1,.4,-.66,1.1],[.22,4.1,.4,4.46,1.1],[.1,3.9,.2,1.9,1.1],[5,.1,.2,1.9,1.1]].forEach(function(f){sc.add(mesh(new THREE.BoxGeometry(f[0],f[1],f[2]),FR,f[3],f[4],-3.65));});

  /* ---- Ciel, soleil, lune, étoiles, nuages ---- */
  function sky(a,b){var c=document.createElement('canvas');c.width=4;c.height=256;var x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,4,256);return new THREE.CanvasTexture(c);}
  var dayP=new THREE.Mesh(new THREE.PlaneGeometry(6,4.8),new THREE.MeshBasicMaterial({map:sky('#6cc3f5','#fde7c6')}));dayP.position.set(1.9,1.1,-5.3);sc.add(dayP);
  var nightM=new THREE.MeshBasicMaterial({map:sky('#080b26','#3a2257'),transparent:true,opacity:0});
  var nightP=new THREE.Mesh(new THREE.PlaneGeometry(6,4.8),nightM);nightP.position.set(1.9,1.1,-5.25);sc.add(nightP);
  function disc(rad,col,x,y,z,op){var m=new THREE.Mesh(new THREE.CircleGeometry(rad,40),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op}));m.position.set(x,y,z);sc.add(m);return m;}
  var sunG=disc(.95,0xffe29a,3.3,2.3,-5.29,.3),sunD=disc(.5,0xffd56b,3.3,2.3,-5.28,1);
  var moonG=disc(.8,0xbcc6ff,3.2,2.3,-5.17,0),moonD=disc(.4,0xf3efe6,3.2,2.3,-5.15,0);
  var sp=new Float32Array(70*3);for(var i=0;i<70;i++){sp[i*3]=-.5+Math.random()*4.8;sp[i*3+1]=-.7+Math.random()*3.6;sp[i*3+2]=-5.2;}
  var sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));
  var starM=new THREE.PointsMaterial({color:0xffffff,size:.06,transparent:true,opacity:0});sc.add(new THREE.Points(sg,starM));
  var cloudM=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.62}),clouds=[];
  [[0,2.3,1],[1.8,1.6,.8],[3.1,2.7,.9]].forEach(function(c){
    var g=new THREE.Group();g.position.set(c[0],c[1],-5.1);g.scale.setScalar(c[2]);
    [[0,0,.45],[.5,.08,.35],[-.5,-.02,.33]].forEach(function(b){var m=new THREE.Mesh(new THREE.SphereGeometry(b[2],12,8),cloudM);m.position.set(b[0],b[1],0);m.scale.y=.6;g.add(m);});
    sc.add(g);clouds.push(g);
  });

  /* ---- Collines et arbres qui bougent ---- */
  var HILL=tm(0x72c47a,0x17302b),F1=tm(0x4fa760,0x1a3b32),F2=tm(0x2f8449,0x122b26),trees=[];
  [[.4,-1.2,-5,1],[3.2,-1.3,-4.9,1]].forEach(function(h){var m=tmesh(new THREE.SphereGeometry(1.9,24,16),HILL,h[0],h[1],h[2]);m.scale.set(2.2,1,.8);sc.add(m);});
  [[.3,-.5,-4.5,1.1,0],[1.3,-.7,-4.3,.8,1],[2.4,-.4,-4.6,1.25,2],[3.5,-.6,-4.4,.95,3],[4.1,-.5,-4.7,1.1,4]].forEach(function(a,i){
    var g=new THREE.Group();g.position.set(a[0],a[1],a[2]);g.scale.setScalar(a[3]);
    g.add(mesh(new THREE.CylinderGeometry(.12,.16,1,8),0x6b4a2f,0,.5,0));
    if(i%2){[[0,1.5,0,.8],[.45,1.2,.1,.5],[-.4,1.25,0,.55]].forEach(function(b){var m=new THREE.Mesh(new THREE.SphereGeometry(b[3],14,10),F1.m);m.position.set(b[0],b[1],b[2]);g.add(m);});}
    else{[[1.1,.8,1.3],[1.8,.6,1],[2.4,.45,.8]].forEach(function(b,k){var m=new THREE.Mesh(new THREE.ConeGeometry(b[1],b[2],10),k%2?F2.m:F1.m);m.position.y=b[0];g.add(m);});}
    sc.add(g);trees.push({g:g,p:a[4]});
  });

  /* ---- Bureau, ordinateur, mug, lampe, plante ---- */
  var DESK=tm(0xa06f47,0x5f4128);
  sc.add(tmesh(new THREE.BoxGeometry(7,.2,2.8),DESK,-1.1,-1.6,.9));sc.add(tmesh(new THREE.BoxGeometry(7,1.6,.2),DESK,-1.1,-2.4,2.2));sc.add(tmesh(new THREE.BoxGeometry(.2,1.6,2.8),DESK,2.4,-2.4,.9));
  var FLR=tm(0x8a6240,0x3a281c),floor=tmesh(new THREE.PlaneGeometry(40,24),FLR,0,-3.2,4);floor.rotation.x=-Math.PI/2;sc.add(floor);
  sc.add(mesh(new THREE.BoxGeometry(40,.3,.15),0xf1e9da,0,-3.05,-3.7));
  var lt=new THREE.Group();lt.position.x=-.8;sc.add(lt);
  lt.add(mesh(new THREE.BoxGeometry(2.3,.07,1.5),0xa9abb0,0,-1.46,.9));
  var hg=new THREE.Group();hg.position.set(0,-1.43,1.65);hg.rotation.x=-.25;lt.add(hg);
  hg.add(mesh(new THREE.BoxGeometry(2.3,1.2,.06),0x8f9199,0,.6,0));
  var lg=new THREE.Mesh(new THREE.CircleGeometry(.17,24),new THREE.MeshBasicMaterial({color:0xffffff}));lg.position.set(0,.62,.04);hg.add(lg);
  var mug=new THREE.Group();mug.position.set(.9,-1.3,1.3);sc.add(mug);
  mug.add(mesh(new THREE.CylinderGeometry(.22,.19,.4,20),0xf5f5f5,0,0,0));
  var hd=mesh(new THREE.TorusGeometry(.11,.03,8,16,Math.PI),0xf5f5f5,.22,0,0);hd.rotation.z=-Math.PI/2;mug.add(hd);
  var steam=[];for(var s=0;s<3;s++){var sm=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0}));sm.userData={o:s*.33};sc.add(sm);steam.push(sm);}
  sc.add(mesh(new THREE.CylinderGeometry(.3,.35,.1,20),0x2b2d31,1.9,-1.45,1.6));
  sc.add(mesh(new THREE.CylinderGeometry(.04,.04,1.5,8),0x2b2d31,1.9,-.7,1.6));
  var shade=mesh(new THREE.ConeGeometry(.5,.55,24,1,true),0x2b2d31,1.9,.12,1.6);shade.material.side=THREE.DoubleSide;sc.add(shade);
  var bulb=new THREE.Mesh(new THREE.SphereGeometry(.13,12,10),new THREE.MeshBasicMaterial({color:0xd9d2c0}));bulb.position.set(1.9,-.08,1.6);sc.add(bulb);
  sc.add(mesh(new THREE.CylinderGeometry(.32,.24,.45,16),0xc9774f,-3,-1.3,1.4));
  var plant=new THREE.Group();plant.position.set(-3,-1.08,1.4);sc.add(plant);
  [-.8,-.4,0,.4,.8].forEach(function(a){var piv=new THREE.Group();piv.rotation.z=a;var l=mesh(new THREE.SphereGeometry(.2,10,8),0x3f9a58,0,.4,0,[.5,2,.5]);piv.add(l);plant.add(piv);});

  /* ---- Personnage assis (qui te ressemble) ---- */
  var SK=0xcf9770,HD=0x5a5a43;
  var ch=new THREE.Group();ch.position.set(-.8,.35,0);sc.add(ch);
  ch.add(mesh(new THREE.SphereGeometry(1.7,32,24),HD,0,-2.3,0,[1.25,.95,.7]));
  ch.add(mesh(new THREE.CylinderGeometry(.38,.45,.7,16),0xd08560,0,-.95,0));
  var arm=new THREE.Group();arm.position.set(1.7,-1.1,0);ch.add(arm);
  arm.add(mesh(new THREE.CylinderGeometry(.28,.25,1.5,16),HD,0,-.75,0));arm.add(mesh(new THREE.SphereGeometry(.26,16,12),SK,0,-1.6,0));
  var head=new THREE.Group();head.position.y=.2;ch.add(head);
  head.add(mesh(new THREE.SphereGeometry(1,40,32),SK,0,0,0,[1,1.08,.96]));
  var sg2=new THREE.SphereGeometry(.22,16,12);
  head.add(mesh(sg2,SK,-1,-.05,0,[.6,1,.8]));head.add(mesh(sg2,SK,1,-.05,0,[.6,1,.8]));
  var hc=0x15110f;
  head.add(mesh(new THREE.SphereGeometry(1.06,32,20,0,Math.PI*2,0,Math.PI/2.6),hc,0,.12,-.04));
  for(var i2=0;i2<16;i2++){var ha=i2/16*Math.PI*2,hr=.55+.25*Math.sin(i2*2.3),hh=1.05+.12*Math.cos(i2*1.7);head.add(mesh(new THREE.SphereGeometry(.3,12,10),hc,Math.cos(ha)*hr,hh,Math.sin(ha)*hr*.9));}
  for(var j=0;j<5;j++)head.add(mesh(new THREE.SphereGeometry(.24,12,10),hc,-.6+j*.3,.62,.72));
  var eyes=new THREE.Group();head.add(eyes);var pup=[];
  [-.38,.38].forEach(function(x){
    var e=new THREE.Group();e.position.set(x,0,.9);
    e.add(mesh(new THREE.SphereGeometry(.2,24,16),0xffffff,0,0,0,[1,1.1,.5]));
    var p=mesh(new THREE.SphereGeometry(.1,16,12),0x14212b,0,0,.07);e.add(p);pup.push(p);eyes.add(e);
    var b=mesh(new THREE.BoxGeometry(.44,.07,.05),0x0d0a09,x,.28,.885);b.rotation.z=x<0?-.05:.05;head.add(b);
  });
  head.add(mesh(new THREE.SphereGeometry(.14,16,12),0xd08560,0,-.2,.97));
  var mo=mesh(new THREE.TorusGeometry(.2,.045,8,24,Math.PI),0x7a3f33,0,-.5,.9);mo.rotation.z=Math.PI;head.add(mo);
  head.add(mesh(new THREE.BoxGeometry(.4,.045,.05),0x2a1c16,0,-.31,.93));
  [-1,1].forEach(function(s2){head.add(mesh(new THREE.SphereGeometry(.1,12,10),0xffffff,s2*1.08,-.02,.1));head.add(mesh(new THREE.CylinderGeometry(.04,.04,.45,10),0xffffff,s2*1.1,-.28,.1));});
  var col=mesh(new THREE.TorusGeometry(.62,.2,12,28),0x4a4a36,0,-1.1,.1);col.rotation.x=1.35;ch.add(col);
  /* --- personnage moins cartoon + matières moins plastiques --- */
  eyes.scale.setScalar(.9);
  head.scale.setScalar(.88);head.position.y=.3;
  ch.add(mesh(new THREE.CylinderGeometry(.3,.34,.5,18),SK,0,-.72,.02));
  mo.scale.set(.92,.8,1);
  ch.traverse(function(o){if(o.isMesh&&o.material&&o.material.color){var h=o.material.color.getHex();
    if(h===0xcf9770||h===0xd08560){o.material.roughness=.66;o.material.metalness=0;}
    else if(o.material.roughness!=null){o.material.roughness=Math.max(o.material.roughness,.55);}}});
  /* --- ombre de contact au sol : ancre les objets --- */
  (function(){
    var c=document.createElement('canvas');c.width=c.height=128;var x=c.getContext('2d');
    var g=x.createRadialGradient(64,64,6,64,64,62);
    g.addColorStop(0,'rgba(0,0,0,.6)');g.addColorStop(.6,'rgba(0,0,0,.22)');g.addColorStop(1,'rgba(0,0,0,0)');
    x.fillStyle=g;x.fillRect(0,0,128,128);
    var t=new THREE.CanvasTexture(c);
    var p=new THREE.Mesh(new THREE.PlaneGeometry(13,7),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,opacity:.9}));
    p.rotation.x=-Math.PI/2;p.position.set(-1,-3.14,1.2);sc.add(p);
  })();

  /* ---- Chat noir 3D animé : jour = sur le rebord de la fenêtre ; nuit = endormi sur le bureau ---- */
  function smoothS(a,b,x){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);}
  var FURM=new THREE.MeshStandardMaterial({color:0x1b1b21,roughness:.5,emissive:0x08080c}),FUR2=new THREE.MeshStandardMaterial({color:0x2b2b33,roughness:.6,emissive:0x0a0a0e}),
      PINK=new THREE.MeshStandardMaterial({color:0x8a5560,roughness:.6}),EYEM=new THREE.MeshStandardMaterial({color:0xe3f23a,roughness:.3,emissive:0x9aae10,emissiveIntensity:.7}),
      PUPM=new THREE.MeshBasicMaterial({color:0x040404}),WHM=new THREE.MeshBasicMaterial({color:0xcfcfd8});
  function M2(g,m,x,y,z,sx,sy,sz){var o=new THREE.Mesh(g,m);o.position.set(x||0,y||0,z||0);if(sx!=null)o.scale.set(sx,sy==null?sx:sy,sz==null?sx:sz);return o;}
  function catTail(n,L,rad){
    var root=new THREE.Group(),cur=root,segs=[];
    for(var i=0;i<n;i++){var sg=new THREE.Group();if(i)sg.position.x=L;
      var r1=rad*(1-i/(n+1)*.55),r2=rad*(1-(i+1)/(n+1)*.55),m=M2(new THREE.CylinderGeometry(r1,r2,L*1.08,10),FURM,L/2,0,0);m.rotation.z=Math.PI/2;sg.add(m);
      if(i===n-1)sg.add(M2(new THREE.SphereGeometry(r2,10,8),FURM,L,0,0));
      cur.add(sg);segs.push(sg);cur=sg;}
    return {root:root,segs:segs};
  }
  function catHead(){
    var g=new THREE.Group(),H={g:g,eyes:[],pups:[],ears:[],wh:[]};
    g.add(M2(new THREE.SphereGeometry(.5,28,22),FURM,0,0,0,1.15,.95,1));
    [-1,1].forEach(function(s){
      g.add(M2(new THREE.SphereGeometry(.22,14,10),FURM,s*.34,-.13,.22,1,.8,.9));
      var ear=new THREE.Group();ear.position.set(s*.3,.42,0);ear.rotation.z=-s*.22;ear.userData.b=-s*.22;g.add(ear);
      ear.add(M2(new THREE.ConeGeometry(.19,.42,4),FURM,0,.2,0));ear.add(M2(new THREE.ConeGeometry(.11,.28,4),PINK,0,.17,.07,1,1,.5));H.ears.push(ear);
      var eg=new THREE.Group();eg.position.set(s*.21,.1,.4);g.add(eg);
      eg.add(M2(new THREE.SphereGeometry(.125,18,14),EYEM,0,0,0,1,1,.6));
      var pu=M2(new THREE.SphereGeometry(.1,12,10),PUPM,0,0,.07,.3,1,.4);eg.add(pu);H.eyes.push(eg);H.pups.push(pu);
      var wg=new THREE.Group();wg.position.set(s*.28,-.17,.42);g.add(wg);
      for(var k=0;k<3;k++){var w=M2(new THREE.BoxGeometry(.55,.008,.008),WHM,s*.27,(k-1)*.05,0);w.rotation.z=s*(.18-k*.18);wg.add(w);}H.wh.push(wg);
      var sm2=M2(new THREE.TorusGeometry(.055,.01,6,10,Math.PI),WHM,s*.055,-.22,.55);sm2.rotation.z=Math.PI;g.add(sm2);
    });
    g.add(M2(new THREE.SphereGeometry(.2,14,10),FUR2,0,-.15,.4,1.25,.8,.8));
    g.add(M2(new THREE.SphereGeometry(.055,10,8),PINK,0,-.07,.55,1.3,.8,.8));
    H.mouth=M2(new THREE.SphereGeometry(.11,12,10),new THREE.MeshBasicMaterial({color:0x4a1218}),0,-.25,.53,1,.001,.5);g.add(H.mouth);
    return H;
  }
  [-.35,4.15].forEach(function(x){sc.add(mesh(new THREE.BoxGeometry(.5,4.1,.3),0xd8c9ad,x,1.1,-3.55));});
  /* chat du jour (assis sur le rebord, grand) */
  var CHM=new THREE.MeshStandardMaterial({color:0xd9cdb8,roughness:1,emissive:0x1a1814}),CWD=new THREE.MeshStandardMaterial({color:0x6a4a30,roughness:.7}),LH=.62;
  var chair=new THREE.Group();chair.position.set(3.35,-3.2,-.2);chair.rotation.y=-.35;chair.scale.setScalar(.9);sc.add(chair);
  [[-.75,-.6],[.75,-.6],[-.75,.6],[.75,.6]].forEach(function(l){chair.add(M2(new THREE.CylinderGeometry(.08,.05,LH,10),CWD,l[0],LH/2,l[1]));});
  chair.add(M2(new THREE.BoxGeometry(1.8,.36,1.45),CHM,0,LH+.18,0));
  chair.add(M2(new THREE.SphereGeometry(1,24,16),CHM,0,LH+.4,.06,.86,.2,.68));
  var cb=M2(new THREE.SphereGeometry(1,24,16),CHM,0,LH+1.15,-.6,1,.95,.3);cb.rotation.x=-.12;chair.add(cb);
  [-1,1].forEach(function(s2){var ar=M2(new THREE.CylinderGeometry(.24,.24,1.35,16),CHM,s2*.98,LH+.78,0);ar.rotation.x=Math.PI/2;chair.add(ar);
    chair.add(M2(new THREE.SphereGeometry(.24,14,10),CHM,s2*.98,LH+.78,.68));chair.add(M2(new THREE.SphereGeometry(.24,14,10),CHM,s2*.98,LH+.78,-.68));
    chair.add(M2(new THREE.BoxGeometry(.4,.7,1.2),CHM,s2*.95,LH+.4,0));});
  var dc=new THREE.Group();dc.position.set(0,LH+.6,.05);chair.add(dc);
  var dcT=M2(new THREE.SphereGeometry(.6,26,20),FURM,0,.78,0,.95,1.3,.85);dc.add(dcT);
  [-1,1].forEach(function(s){dc.add(M2(new THREE.SphereGeometry(.42,18,14),FURM,s*.46,.3,-.05,.8,.7,.95));});
  var fl=[];[-1,1].forEach(function(s){var leg=new THREE.Group();leg.position.set(s*.22,.95,.3);dc.add(leg);
    leg.add(M2(new THREE.CylinderGeometry(.11,.09,.85,12),FURM,0,-.42,.08));leg.add(M2(new THREE.SphereGeometry(.13,12,10),FURM,0,-.86,.14,1,.65,1.4));fl.push(leg);});
  var DH=catHead();DH.g.position.set(0,1.58,.1);dc.add(DH.g);
  var DT=catTail(9,.22,.1);DT.root.position.set(.5,.2,-.25);dc.add(DT.root);
  /* chat de nuit (roulé en boule, endormi près du personnage) */
  var nc=new THREE.Group();nc.position.set(.05,LH+.6,.1);nc.rotation.y=-.35;chair.add(nc);
  var nB=M2(new THREE.SphereGeometry(.75,26,20),FURM,0,.34,0,1.15,.52,.95);nc.add(nB);
  nc.add(M2(new THREE.SphereGeometry(.45,18,14),FURM,-.5,.3,.3,1,.8,.9));
  var NH=catHead();NH.g.position.set(.8,.3,.35);NH.g.scale.setScalar(.82);NH.g.rotation.set(.35,-.3,-.35);nc.add(NH.g);
  nc.add(M2(new THREE.SphereGeometry(.17,12,10),FURM,.72,.1,.75,1,.7,1.5));nc.add(M2(new THREE.SphereGeometry(.17,12,10),FURM,1.0,.1,.55,1,.7,1.5));
  var NT=catTail(9,.22,.1);NT.root.position.set(-.9,.15,.1);nc.add(NT.root);
  var zzc=document.createElement('canvas');zzc.width=zzc.height=64;var zzx=zzc.getContext('2d');zzx.fillStyle='#fff';zzx.font='700 46px sans-serif';zzx.textAlign='center';zzx.textBaseline='middle';zzx.fillText('z',32,34);var ZT=new THREE.CanvasTexture(zzc);
  var zs=[];for(var zi=0;zi<3;zi++){var zp=new THREE.Sprite(new THREE.SpriteMaterial({map:ZT,transparent:true,opacity:0,depthWrite:false}));zp.userData={o:zi/3};sc.add(zp);zs.push(zp);}

  var DN=70,dp=new Float32Array(DN*3),dsd=[];for(var di=0;di<DN;di++){dp[di*3]=-4+Math.random()*8;dp[di*3+1]=-2+Math.random()*5;dp[di*3+2]=-1+Math.random()*3;dsd.push(Math.random()*6);}
  var dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(dp,3));
  var dm=new THREE.PointsMaterial({color:0xfff0c8,size:.05,transparent:true,opacity:0,depthWrite:false});sc.add(new THREE.Points(dg,dm));
  sc.traverse(function(o){if(o.isMesh&&!o.material.isMeshBasicMaterial){o.castShadow=true;o.receiveShadow=true;}});
  function size(){var w=st.clientWidth,h=st.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}
  size();addEventListener('resize',size);
  var nx=0,ny=0,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function look(x,y){nx=Math.max(-1,Math.min(1,(x-innerWidth/2)/(innerWidth/2)));ny=Math.max(-1,Math.min(1,(y-innerHeight/2)/(innerHeight/2)));}
  addEventListener('pointermove',function(e){look(e.clientX,e.clientY);});
  addEventListener('touchstart',function(e){look(e.touches[0].clientX,e.touches[0].clientY);},{passive:true});
  st.addEventListener('click',function(){document.getElementById('theme').click();});
  var cA=new CL(0xffffff),cB=new CL(0x6f7bb8),cD=new CL(0xfff1d0),cE=new CL(0x7d8cff),bD=new CL(0xd9d2c0),bN=new CL(0xfff3c4);
  function loop(t){
    t/=1000;
    nv+=((root.getAttribute('data-theme')==='light'?0:1)-nv)*.05;
    T.forEach(function(k){k.m.color.copy(k.d).lerp(k.n,nv);});
    amb.color.copy(cA).lerp(cB,nv);amb.intensity=.62-.26*nv;dir.color.copy(cD).lerp(cE,nv);dir.intensity=1.0-.4*nv;
    lamp.intensity=1.85*nv;rim.intensity=1.55*nv;scr.intensity=1.05*nv;bulb.material.color.copy(bD).lerp(bN,nv);
    nightM.opacity=nv;starM.opacity=nv*(.65+.35*Math.sin(t*3));
    sunD.material.opacity=1-nv;sunG.material.opacity=.3*(1-nv);moonD.material.opacity=nv;moonG.material.opacity=.25*nv;cloudM.opacity=.9*(1-nv);
    trees.forEach(function(k){k.g.rotation.z=Math.sin(t*1.3+k.p)*.035+Math.sin(t*3.1+k.p*2)*.01;});
    clouds.forEach(function(c){c.position.x+=.003;if(c.position.x>4.8)c.position.x=-1.6;});
    plant.rotation.z=Math.sin(t*1.6)*.05;
    steam.forEach(function(m){var p=(t*.35+m.userData.o)%1;m.position.set(.9+Math.sin(t*2+m.userData.o*9)*.05,-1.05+p*.9,1.3);m.material.opacity=(1-p)*.45;});
    head.rotation.y+=(nx*.6-head.rotation.y)*.08;head.rotation.x+=(ny*.4-head.rotation.x)*.08;
    ch.rotation.y+=(nx*.1-ch.rotation.y)*.05;
    pup.forEach(function(p){p.position.x+=(nx*.07-p.position.x)*.15;p.position.y+=(-ny*.06-p.position.y)*.15;});
    eyes.scale.y=(t%4>3.88)?.1:1;
    var ta=body.classList.contains('pulling')?2.5+.35*Math.sin(t*10):0;arm.rotation.z+=(ta-arm.rotation.z)*.12;
    ch.position.y=.35+(reduce?0:Math.sin(t*1.5)*.03);
    var day=1-nv,cu=t%14,yawn=smoothS(4,4.8,cu)*(1-smoothS(5.6,6.4,cu)),lick=smoothS(8,8.8,cu)*(1-smoothS(10.6,11.4,cu));
    /* chat du jour */
    dc.scale.setScalar(Math.max(.01,.8*day));dc.rotation.y=nx*.1;
    dcT.scale.y=1.3+(reduce?0:Math.sin(t*1.7)*.025);
    DH.g.rotation.y+=(nx*.55*(1-lick*.6)-DH.g.rotation.y)*.08;DH.g.rotation.x+=((ny*.3-yawn*.4+lick*.35)-DH.g.rotation.x)*.08;DH.g.rotation.z=Math.sin(t*.5)*.04+lick*.12;
    var eo=(1-.85*yawn)*((t%4.5>4.4)?.1:1);
    DH.eyes.forEach(function(e){e.scale.y=eo;});DH.pups.forEach(function(p){p.position.x=nx*.03;p.position.y=-ny*.025;p.scale.x=.25+.06*Math.sin(t*.7);});
    DH.mouth.scale.y=.001+yawn*1.5;
    DH.ears.forEach(function(e,i){var tw=Math.max(0,Math.sin(t*(1.3+i*.4)+i*3)-.85)*3;e.rotation.z=e.userData.b+(i?1:-1)*tw*.35;e.rotation.x=tw*.3;});
    DH.wh.forEach(function(w,i){w.rotation.z=Math.sin(t*3+i)*.03;});
    DT.segs.forEach(function(sg,i){sg.rotation.z=.2+Math.sin(t*1.8-i*.55)*.16*(i*.12+.5);});
    fl[1].rotation.x=-2.3*lick+Math.sin(t*14)*.08*lick;
    /* chat de nuit */
    nc.scale.setScalar(Math.max(.01,.7*nv));
    var br=Math.sin(t*1.5);nB.scale.y=.52+br*.03;nB.scale.x=1.15+br*.012;NH.g.rotation.x=.35+br*.015;
    var pk=smoothS(14.2,14.6,t%18)*(1-smoothS(15.4,15.8,t%18));NH.eyes.forEach(function(e){e.scale.y=.06+pk*.45;});
    NH.ears.forEach(function(e,i){var tw=Math.max(0,Math.sin(t*.9+i*2)-.9)*5;e.rotation.z=e.userData.b+(i?1:-1)*tw*.25;});
    NT.segs.forEach(function(sg,i){sg.rotation.y=-.32+Math.sin(t*1.2-i*.5)*.04+(i>5?Math.sin(t*2.5)*.1:0);});
    zs.forEach(function(z){var p=(t*.3+z.userData.o)%1;z.position.set(3.75+p*.3,-1.7+p*.9,.6);z.material.opacity=nv*Math.sin(p*Math.PI)*.8;z.scale.set(.3+.25*p,.3+.25*p,1);});
    dm.opacity=.55*(1-nv);for(var di2=0;di2<DN;di2++){dp[di2*3+1]+=.003+Math.sin(t+dsd[di2])*.0015;dp[di2*3]+=Math.sin(t*.4+dsd[di2])*.002;if(dp[di2*3+1]>3.2)dp[di2*3+1]=-2;}dg.attributes.position.needsUpdate=true;
    r.render(sc,cam);requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();

/* ---- bloc 3 ---- */
(function(){
  if(typeof THREE==='undefined')return;
  var root=document.documentElement;
  function accent(){return getComputedStyle(root).getPropertyValue('--accent').trim()||'#0f8b8d';}
  function scene(id,fov,z){
    var cv=document.getElementById(id),r=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true});
    r.setPixelRatio(Math.min(devicePixelRatio,2));
    var sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(fov,1,.1,50);cam.position.z=z;
    var o={cv:cv,r:r,sc:sc,cam:cam,on:false};
    function size(){var w=cv.parentNode.clientWidth,h=cv.parentNode.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(o.resize)o.resize();}
    new IntersectionObserver(function(e){o.on=e[0].isIntersecting;}).observe(cv);
    addEventListener('resize',size);o.size=size;return o;
  }
  // --- Sphères physiques ---
  var S=scene('stack3d',40,14);
  S.sc.add(new THREE.AmbientLight(0xffffff,.85));var dl=new THREE.DirectionalLight(0xffffff,.9);dl.position.set(3,5,8);S.sc.add(dl);
  var names=['Python','Flask','Scikit-learn','Java','SQL','Machine Learning','Chatbot','LaTeX','Data mining','HTML','CSS','Pandas','Analyse statistique','Matplotlib'],cols=[0xfde68a,0xbfdbfe,0xfbcfe8,0xfed7aa,0xbbf7d0,0xddd6fe,0xa5f3fc,0xfecaca,0xfef08a,0xfdba74,0x93c5fd,0xc4b5fd,0x86efac,0xf9a8d4],B=[],mp={x:99,y:99},hx=6,hy=5;
  names.forEach(function(n,i){
    var rad=n.length>9?1.05:.8,m=new THREE.Mesh(new THREE.SphereGeometry(rad,32,24),new THREE.MeshStandardMaterial({color:cols[i],roughness:.3}));
    var c=document.createElement('canvas');c.width=256;c.height=128;var x=c.getContext('2d');
    var ln=n.length>9&&n.indexOf(' ')>0?[n.slice(0,n.indexOf(' ')),n.slice(n.indexOf(' ')+1)]:[n],mxl=Math.max.apply(null,ln.map(function(q){return q.length;}));x.fillStyle='#14212b';x.font='700 '+Math.min(40,Math.floor(230/(mxl*.58)))+'px sans-serif';x.textAlign='center';x.textBaseline='middle';ln.forEach(function(q,qi){x.fillText(q,128,64+(qi-(ln.length-1)/2)*40);});
    var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthTest:false}));
    sp.scale.set(rad*2.1,rad*1.05,1);sp.position.z=rad+.05;m.add(sp);
    m.position.set((Math.random()-.5)*8,(Math.random()-.5)*5,0);S.sc.add(m);
    B.push({m:m,r:rad,vx:(Math.random()-.5)*.05,vy:(Math.random()-.5)*.05});
  });
  S.resize=function(){hy=Math.tan(S.cam.fov*Math.PI/360)*S.cam.position.z;hx=hy*S.cam.aspect;};
  S.size();
  function ptr(e){var b=S.cv.getBoundingClientRect();mp.x=((e.clientX-b.left)/b.width*2-1)*hx;mp.y=-((e.clientY-b.top)/b.height*2-1)*hy;}
  S.cv.addEventListener('pointermove',ptr);S.cv.addEventListener('pointerdown',ptr);
  S.cv.addEventListener('pointerleave',function(){mp.x=mp.y=99;});
  function physics(){
    B.forEach(function(b){
      var p=b.m.position,dx=p.x-mp.x,dy=p.y-mp.y,d=Math.hypot(dx,dy);
      b.vx+=(Math.random()-.5)*.004;b.vy+=(Math.random()-.5)*.004;
      if(d<3&&d>.001){var f=(3-d)*.012;b.vx+=dx/d*f;b.vy+=dy/d*f;}
      b.vx*=.99;b.vy*=.99;var s=Math.hypot(b.vx,b.vy);if(s>.2){b.vx*=.2/s;b.vy*=.2/s;}
      p.x+=b.vx;p.y+=b.vy;
      var ex=hx-b.r,ey=hy-b.r;
      if(p.x>ex){p.x=ex;b.vx*=-.8;}if(p.x<-ex){p.x=-ex;b.vx*=-.8;}
      if(p.y>ey){p.y=ey;b.vy*=-.8;}if(p.y<-ey){p.y=-ey;b.vy*=-.8;}
    });
    for(var i=0;i<B.length;i++)for(var j=i+1;j<B.length;j++){
      var a=B[i],c=B[j],dx=c.m.position.x-a.m.position.x,dy=c.m.position.y-a.m.position.y,d=Math.hypot(dx,dy),min=a.r+c.r;
      if(d<min&&d>.0001){
        var nx=dx/d,ny=dy/d,ov=(min-d)/2;
        a.m.position.x-=nx*ov;a.m.position.y-=ny*ov;c.m.position.x+=nx*ov;c.m.position.y+=ny*ov;
        var k=(a.vx-c.vx)*nx+(a.vy-c.vy)*ny;
        a.vx-=k*nx;a.vy-=k*ny;c.vx+=k*nx;c.vy+=k*ny;
      }
    }
  }
  function loop(){
    if(S.on){physics();S.r.render(S.sc,S.cam);}
    requestAnimationFrame(loop);
  }
  loop();
})();

/* ---- bloc 4 ---- */
(function(){
  var cv=document.getElementById('pill');if(!cv)return;
  var ctx=cv.getContext('2d'),W=0,H=0,dpr=Math.min(devicePixelRatio,2),on=false,mp=null,N=12,K=6,ropes=[],ready=false;
  var pill={x:0,y:0,vx:0,vy:0,a:0,s:1},hand={x:0,y:0},root=document.documentElement;
  function css(v){return getComputedStyle(root).getPropertyValue(v).trim();}
  function size(){
    var b=cv.parentNode;W=b.clientWidth;H=b.clientHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    if(!ready){ready=true;pill.x=W/2;pill.y=H/2-10;hand.x=W/2+50;hand.y=H/2+70;
      for(var k=0;k<K;k++){var r=[];for(var i=0;i<N;i++)r.push({x:pill.x,y:pill.y+i*8,px:pill.x,py:pill.y+i*8});ropes.push(r);}}
  }
  size();addEventListener('resize',size);
  new IntersectionObserver(function(e){on=e[0].isIntersecting;}).observe(cv);
  function pos(e){var b=cv.getBoundingClientRect();mp={x:e.clientX-b.left,y:e.clientY-b.top};}
  cv.addEventListener('pointermove',pos);
  cv.addEventListener('pointerdown',function(e){pos(e);pill.s=.9;});
  cv.addEventListener('pointerleave',function(){mp=null;});
  cv.addEventListener('click',function(){var m=document.getElementById('mail');if(m)m.click();});
  function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
  function frame(){
    requestAnimationFrame(frame);if(!on)return;
    var cx=W/2,cy=H/2-10,dark=root.getAttribute('data-theme')!=='light',col=css('--text')||'#000',bg=css('--bg')||'#fff';
    var ht=mp||{x:cx+50,y:cy+85};
    hand.x+=(ht.x-hand.x)*.25;hand.y+=(ht.y-hand.y)*.25;
    var tx=cx,ty=cy;
    if(mp){var f=Math.hypot(mp.x-pill.x,mp.y-pill.y)<130?.75:.4;tx=cx+(mp.x-cx)*f;ty=cy+(mp.y-cy)*f;}
    pill.vx+=(tx-pill.x)*.06;pill.vy+=(ty-pill.y)*.06;pill.vx*=.82;pill.vy*=.82;pill.x+=pill.vx;pill.y+=pill.vy;
    var ta=Math.max(-.5,Math.min(.5,pill.vx*.05+(mp?(mp.x-cx)/W*.5:0)));pill.a+=(ta-pill.a)*.12;pill.s+=(1-pill.s)*.15;
    ctx.clearRect(0,0,W,H);
    var ca=Math.cos(pill.a),sa=Math.sin(pill.a),pw=190,ph=58;
    var ax=pill.x+ca*50-sa*(ph/2-2),ay=pill.y+sa*50+ca*(ph/2-2),ex=hand.x,ey=hand.y+36;
    ctx.strokeStyle=col;ctx.lineWidth=1.8;ctx.lineCap='round';
    ropes.forEach(function(r,k){
      var o=k-(K-1)/2,sx=ax+ca*o*5,sy=ay+sa*o*5,fx=ex+o*2,fy=ey,
          L=Math.max(7,Math.hypot(fx-sx,fy-sy)/(N-1)*1.12);
      r[0].x=sx;r[0].y=sy;r[N-1].x=fx;r[N-1].y=fy;
      for(var i=1;i<N-1;i++){var p=r[i],vx=(p.x-p.px)*.96,vy=(p.y-p.py)*.96;p.px=p.x;p.py=p.y;p.x+=vx;p.y+=vy+.35;}
      for(var it=0;it<6;it++)for(var j=0;j<N-1;j++){
        var a=r[j],b=r[j+1],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,df=(d-L)/d/2;
        if(j>0){a.x+=dx*df;a.y+=dy*df;}if(j<N-2){b.x-=dx*df;b.y-=dy*df;}
      }
      ctx.beginPath();ctx.moveTo(r[0].x,r[0].y);
      for(var q=1;q<N-1;q++)ctx.quadraticCurveTo(r[q].x,r[q].y,(r[q].x+r[q+1].x)/2,(r[q].y+r[q+1].y)/2);
      ctx.lineTo(r[N-1].x,r[N-1].y);ctx.stroke();
    });
    ctx.save();ctx.translate(pill.x,pill.y);ctx.rotate(pill.a);ctx.scale(pill.s,pill.s);
    ctx.shadowColor='rgba(0,0,0,.4)';ctx.shadowBlur=24;ctx.shadowOffsetY=12;
    var g=ctx.createLinearGradient(0,-ph/2,0,ph/2);
    if(dark){g.addColorStop(0,'#ffffff');g.addColorStop(1,'#cfc8e0');}else{g.addColorStop(0,'#3a3a3f');g.addColorStop(1,'#000');}
    ctx.fillStyle=g;rr(-pw/2,-ph/2,pw,ph,ph/2);ctx.fill();ctx.shadowColor='transparent';
    ctx.strokeStyle=dark?'rgba(255,255,255,.6)':'rgba(255,255,255,.22)';ctx.lineWidth=1.5;rr(-pw/2+5,-ph/2+3,pw-10,ph-6,(ph-6)/2);ctx.stroke();
    ctx.fillStyle=dark?'#07060c':'#fff';ctx.font='700 22px Inter,system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText('collaborons\u00a0!',0,1);ctx.restore();
    ctx.save();ctx.translate(hand.x,hand.y);ctx.strokeStyle=col;ctx.fillStyle=bg;ctx.lineWidth=2;
    rr(-14,18,28,22,8);ctx.fill();ctx.stroke();rr(-4.5,0,9,28,4.5);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.moveTo(-6,26);ctx.lineTo(-6,34);ctx.moveTo(0,26);ctx.lineTo(0,34);ctx.moveTo(6,26);ctx.lineTo(6,34);ctx.stroke();ctx.restore();
  }
  frame();
})();

/* ---- bloc 5 ---- */
(function(){
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  var cv=document.createElement('canvas');cv.id='fx';document.body.appendChild(cv);
  var ctx=cv.getContext('2d'),dpr=Math.min(devicePixelRatio,2),W=0,H=0,N=10,K=4,mx=-99,my=-99,hx=-99,hy=-99,cur=null,ropes=[],root=document.documentElement;
  var vis=0,ax=0,ay=0,ox=0,oy=0,vx=0,vy=0,need=true,SEL='nav a,#theme,.btn,.mailbtn';
  var HB=['.....###..........','....#ooo#.........','....#ooo#.........','....#ooo#.........','....#ooo###.......','....#ooo#oo###....','....#ooo#oo#oo#...','....#ooo#oo#oo###.','....#ooo#oo#oo#oo#','.###ooooooooooooo#','.#ooooooooooooooo#','.#ooooooooooooooo#','.###oooooooooooo#.','....#ooooooooooo#.','....#ooooooooooo#.','....############..'];
  function drawHand(x,y,col,bg,tilt){
    var P=2;ctx.save();ctx.translate(x,y);ctx.rotate(tilt);ctx.translate(-6.5*P,0);
    for(var r=0;r<HB.length;r++)for(var c=0;c<HB[r].length;c++){var ch=HB[r].charAt(c);if(ch==='.')continue;ctx.fillStyle=ch==='#'?col:bg;ctx.fillRect(c*P,r*P,P,P);}
    ctx.restore();
  }
  function size(){W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);}
  size();addEventListener('resize',size);
  function css(v){return getComputedStyle(root).getPropertyValue(v).trim();}
  function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
  addEventListener('pointermove',function(e){
    mx=e.clientX;my=e.clientY;
    var t=e.target.closest?e.target.closest(SEL):null;
    if(t!==cur){
      if(cur){cur.style.transform='';cur.classList.remove('grab');}
      cur=t;ox=oy=vx=vy=0;need=true;
      if(cur)cur.classList.add('grab');
    }
  });
  addEventListener('scroll',function(){if(cur){cur.style.transform='';cur.classList.remove('grab');cur=null;ox=oy=vx=vy=0;need=true;}},{passive:true});
  function frame(){
    requestAnimationFrame(frame);
    hx+=(mx-hx)*.3;hy+=(my-hy)*.3;
    if(cur){
      var b=cur.getBoundingClientRect(),rcx=b.left+b.width/2-ox,rcy=b.top+b.height/2-oy;
      var tx=Math.max(-16,Math.min(16,(mx-rcx)*.25)),ty=Math.max(-10,Math.min(10,(my-rcy)*.25));
      vx+=(tx-ox)*.12;vy+=(ty-oy)*.12;vx*=.75;vy*=.75;ox+=vx;oy+=vy;
      var ang=Math.max(-6,Math.min(6,vx*1.2+(mx-rcx)*.01));
      cur.style.transform='translate('+ox.toFixed(1)+'px,'+oy.toFixed(1)+'px) rotate('+ang.toFixed(1)+'deg)';
      ax=rcx+ox;ay=rcy+oy+b.height/2-2;vis+=(1-vis)*.2;
      if(need){need=false;ropes=[];for(var k=0;k<K;k++){var r=[];for(var i=0;i<N;i++)r.push({x:ax,y:ay,px:ax,py:ay});ropes.push(r);}}
    }else vis+=(0-vis)*.12;
    ctx.clearRect(0,0,W,H);
    if(vis<.02||!ropes.length)return;
    var col=css('--text')||'#000',bg=css('--bg')||'#fff',ex=hx+8,ey=hy+32;
    ctx.globalAlpha=vis;ctx.strokeStyle=col;ctx.lineWidth=1.8;ctx.lineCap='round';
    ropes.forEach(function(r,k){
      var o=k-(K-1)/2,sx=ax+o*5,sy=ay,fx=ex+o*2,fy=ey,L=Math.max(6,Math.hypot(fx-sx,fy-sy)/(N-1)*1.12);
      r[0].x=sx;r[0].y=sy;r[N-1].x=fx;r[N-1].y=fy;
      for(var i=1;i<N-1;i++){var p=r[i],dx=(p.x-p.px)*.96,dy=(p.y-p.py)*.96;p.px=p.x;p.py=p.y;p.x+=dx;p.y+=dy+.35;}
      for(var it=0;it<6;it++)for(var j=0;j<N-1;j++){
        var a=r[j],c=r[j+1],ddx=c.x-a.x,ddy=c.y-a.y,d=Math.hypot(ddx,ddy)||1,df=(d-L)/d/2;
        if(j>0){a.x+=ddx*df;a.y+=ddy*df;}if(j<N-2){c.x-=ddx*df;c.y-=ddy*df;}
      }
      ctx.beginPath();ctx.moveTo(r[0].x,r[0].y);
      for(var q=1;q<N-1;q++)ctx.quadraticCurveTo(r[q].x,r[q].y,(r[q].x+r[q+1].x)/2,(r[q].y+r[q+1].y)/2);
      ctx.lineTo(r[N-1].x,r[N-1].y);ctx.stroke();
    });
    var m=ropes[1],AL=[],AR=[];
    for(var n=0;n<N;n++){var pa=m[Math.max(0,n-1)],pb=m[Math.min(N-1,n+1)],ddx=pb.x-pa.x,ddy=pb.y-pa.y,dd=Math.hypot(ddx,ddy)||1,w=16-5*n/(N-1);AL.push([m[n].x-ddy/dd*w,m[n].y+ddx/dd*w]);AR.push([m[n].x+ddy/dd*w,m[n].y-ddx/dd*w]);}
    ctx.lineWidth=1.6;
    [AL,AR].forEach(function(s){ctx.beginPath();s.forEach(function(p,n){if(n)ctx.lineTo(p[0],p[1]);else ctx.moveTo(p[0],p[1]);});ctx.stroke();});
    drawHand(hx,hy,col,bg,Math.max(-.35,Math.min(.35,(hx-ax)*.002)));
    ctx.globalAlpha=1;
  }
  frame();
})();

/* ---- bloc 6 ---- */
(function(){var lb=document.getElementById('lb'),im=lb.querySelector('img');
document.addEventListener('click',function(e){var t=e.target;if(t.matches&&t.matches('.pc img')){im.src=t.src;im.alt=t.alt;lb.classList.add('on');}else if(lb.classList.contains('on')){lb.classList.remove('on');}});
addEventListener('keydown',function(e){if(e.key==='Escape')lb.classList.remove('on');});})();
