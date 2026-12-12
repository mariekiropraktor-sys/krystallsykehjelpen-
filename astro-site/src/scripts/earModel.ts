// @ts-nocheck
// Krystallmodellen som kan styres fra en film: bakre buegang (Epleys manøver,
// kind 'epley') eller horisontal buegang (BBQ-rull, kind 'hc'). Begge bruker
// samme tegning og fysikk: krystallene ruller mot det laveste punktet i ringen.
// Skriptet er hentet fra /svimmelhet/krystallsyke/hva-skjer-i-oret/ (2026-12-10)
// og jobber mot markupen i src/lib/earModelMarkup.ts (id-er prefikset «em-»).
// Kall initEarModel() én gang når markupen finnes på siden.
export function initEarModel(){
  // ---- Geometri (buegangens egen ramme, origo i ringens sentrum) ----
  var R=110, CX=240, CY=240, D=Math.PI/180;
  var A0=145, A1=-145, AMP=125;            // ampulleende, felles skank, ampulle (grader)
  var pts=[], len=[0];
  for(var a=A0;a>=A1;a-=0.5) pts.push([R*Math.cos(a*D),R*Math.sin(a*D)]);
  var ARC_END=pts.length-1, e=pts[ARC_END], i, t, u;
  for(i=1;i<=20;i++){t=i/20;pts.push([e[0]+(-106-e[0])*t,e[1]+(-40-e[1])*t])}
  for(i=1;i<=40;i++){t=i/40;u=1-t;pts.push([u*u*-106+2*u*t*-140+t*t*-126,u*u*-40+2*u*t*-4+t*t*30])}
  for(i=1;i<pts.length;i++) len.push(len[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  var TOTAL=len[len.length-1], L_ARC=len[ARC_END];
  var S_MIN=(A0-AMP+12)/360*2*Math.PI*R;   // cupula stenger: krystallene kommer ikke forbi
  var S0=(A0-90)/360*2*Math.PI*R;          // laveste punkt når man sitter
  function at(s){
    s=Math.max(0,Math.min(TOTAL,s));
    var lo=0,hi=len.length-1;
    while(hi-lo>1){var m=(lo+hi)>>1;if(len[m]<s)lo=m;else hi=m}
    var f=(s-len[lo])/((len[hi]-len[lo])||1);
    return [pts[lo][0]+(pts[hi][0]-pts[lo][0])*f,pts[lo][1]+(pts[hi][1]-pts[lo][1])*f];
  }
  function worldY(s,th){var p=at(s),r=th*D;return p[0]*Math.sin(r)+p[1]*Math.cos(r)}

  // ---- Tilstand ----
  // ear: 'bppv' eller 'normal'. loose: løse krystaller finnes. home: ført tilbake til utriculus.
  var st={side:1,eyePh:0,bCup:0,ear:'bppv',theta:0,s:S0,v:0,loose:true,home:false,entering:false,bRot:0,
          tw:null,release:0,quiet:0,queue:[],mode:'dh',busy:false,started:false,kind:'epley'};
  var G=450,F=7,LAT=350,EYE_LAG=700; // roligere krystaller enn på «Hva skjer i øret»; øynene reagerer litt etter at krystallene har begynt å rulle; // kortere forsinkelse enn på «Hva skjer i øret», så krystallene følger tyngdekraften mens filmen går

  function stepPhysics(dt){
    if(!st.loose||st.home||st.entering||st.frozen) return;
    if(st.s>L_ARC+4){ // inne i utriculus: krystallene synker ned mot macula
      st.v=55; st.s+=st.v*dt;
      if(st.s>=TOTAL){st.s=TOTAL;st.v=0;st.home=true}
      return;
    }
    var sl=(worldY(st.s+1.5,st.theta)-worldY(st.s-1.5,st.theta))/3;
    st.v+=(G*sl-F*st.v)*dt; st.s+=st.v*dt;
    if(st.s<S_MIN){st.s=S_MIN;st.v=Math.max(0,st.v)}
  }

  // ---- Eksponert for test i node ----
  
  // ---- DOM ----
  var $=function(id){return document.getElementById('em-'+id)};
  var SNS='http://www.w3.org/2000/svg';
  var canal=$('canal'),head=$('head'),crys=$('crys'),labels=$('labels'),scene=$('scene'),eye=$('eye');
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mk(tag,attrs,parent){var n=document.createElementNS(SNS,tag);for(var k in attrs)n.setAttribute(k,attrs[k]);parent.appendChild(n);return n}

  // otokonier som ligger fast på macula
  for(i=0;i<11;i++){var q=i/10,uu=1-q,x=uu*uu*-146+2*uu*q*-129+q*q*-105,y=uu*uu*10+2*uu*q*42+q*q*27;
    mk('rect',{x:(x-2.2).toFixed(1),y:(y-2.2).toFixed(1),width:4.4,height:4.4,rx:1,fill:'#fff',stroke:'#163875','stroke-width':1.2,transform:'rotate('+(i*37%90)+' '+x.toFixed(1)+' '+y.toFixed(1)+')'},$('oto'))}
  // løse krystaller (en klump)
  var OFF=[-9,-4.5,0,4.5,9],SZ=[3.6,3.2,4,3.3,3.7];
  var dots=OFF.map(function(o,i){return mk('circle',{r:SZ[i],fill:'#fff',stroke:'#1e4c96','stroke-width':1.8},crys)});
  // etiketter som holder seg vannrette mens modellen roterer
  var LAB=[
    {t:'Utriculus',p:[-124,-56],o:22},
    {t:'Macula',p:[-140,30],o:26},
    {t:'Ampulle',p:[R*Math.cos(AMP*D),R*Math.sin(AMP*D)],o:40},
    {t:'Bakre buegang',p:[R,0],o:30,id:'canal'},
    {t:'Felles skank',p:[-80,-158],o:18}
  ].map(function(l){l.el=mk('text',{},labels);l.el.textContent=l.t;return l});
  var cil=[];for(i=0;i<6;i++)cil.push(mk('line',{},$('cilia')));
  // forstørrelse av utriculus: sanseceller, geléhinne og otokonier
  for(i=0;i<12;i++){var cx0=24+i*19;mk('rect',{x:cx0-5,y:104,width:10,height:22,rx:4,fill:'var(--ivory)',stroke:'var(--navy)','stroke-width':1.2},$('uzCells'));
    mk('path',{d:'M'+(cx0-2)+' 104 V86 M'+cx0+' 104 V83 M'+(cx0+2)+' 104 V88',stroke:'var(--navy)','stroke-width':1.2,fill:'none'},$('uzCells'))}
  var FREE={6:[-28,-46],8:[10,-52],10:[34,-40]};
  for(i=0;i<16;i++){var ox=20+i*14.4,oy=i%2?66:71,fr=FREE[i];
    var oc=mk('rect',{x:ox,y:oy,width:11,height:8,rx:1.5,fill:'#fff',stroke:'var(--navy)','stroke-width':1.3,transform:'rotate('+((i*29)%40-20)+' '+(ox+5.5)+' '+(oy+4)+')'},$('uzOto'));
    if(fr){var g=document.createElementNS(SNS,'g');g.setAttribute('class','free');g.style.setProperty('--dx',fr[0]+'px');g.style.setProperty('--dy',fr[1]+'px');g.style.transformBox='fill-box';g.style.transformOrigin='center';$('uzOto').appendChild(g);g.appendChild(oc);oc.setAttribute('stroke','var(--navy2)')}}
  function loosen(on){$('uz').classList.toggle('loosen',on);
    $('uzTxt').textContent=on?'Noen krystaller har løsnet fra geléhinnen og flyter fritt i væsken. Det er disse som kan havne i en buegang.':'Krystallene ligger festet i en geléhinne over sansecellene. Når du heller på hodet, glir hinnen litt, og sansecellene merker det.'}

  var cupG=mk('g',{},canal),zd=$('zdots'),A_C=Math.cos(AMP*D),A_S=Math.sin(AMP*D),CF=[.3,.48,.66,.84];
  var cupDots=CF.map(function(f,i){return mk('circle',{r:i%2?3:3.4,fill:'#fff',stroke:'#1e4c96','stroke-width':1.6},cupG)});
  var zDots=CF.map(function(f,i){return mk('circle',{r:i%2?4:4.6,fill:'#fff',stroke:'#1e4c96','stroke-width':1.6},zd)});
  function drawCupDots(b){
    var on=st.ear==='cupu';cupG.style.display=zd.style.display=on?'':'none';if(!on)return;
    var k=-b*16,z=b*34;
    CF.forEach(function(f,i){var lx=15-30*f,ly=k*f-5.5,X=A_C*(lx+110)-A_S*ly,Y=A_S*(lx+110)+A_C*ly;
      cupDots[i].setAttribute('cx',X.toFixed(1));cupDots[i].setAttribute('cy',Y.toFixed(1));
      zDots[i].setAttribute('cx',(161-8*f+z*f).toFixed(1));zDots[i].setAttribute('cy',(104-70*f).toFixed(1))});
  }
  // øyet: langsom drift nedover og raskt rykk opp (oppadslående, vridd nystagmus)
  var iris2=$('iris2'),rotArrow=$('rotArrow'),fastArrow=$('fastArrow'),eyeLab=$('eyeLab'),eyeLab2=$('eyeLab2');
  for(var sp=0;sp<12;sp++){var ag=sp*30*D;mk('line',{x1:(6.5*Math.sin(ag)).toFixed(1),y1:(-6.5*Math.cos(ag)).toFixed(1),x2:(13*Math.sin(ag)).toFixed(1),y2:(-13*Math.cos(ag)).toFixed(1)},$('spokes'))}
  function drawEye(I){ // I: -1..1, fortegn = retning, størrelse = styrke
    var mag=Math.abs(I);
    if(mag<.08||reduce){var vor=-st.bRot*7;iris2.setAttribute('transform','translate(0 '+vor.toFixed(1)+')');fastArrow.setAttribute('opacity',0);rotArrow.setAttribute('opacity',0);
      eyeLab2.textContent='';eyeLab.textContent=Math.abs(st.bRot)>.08?'Holder blikket stødig':reduce&&mag>=.08?'Nystagmus':'Rolig';st.eyePh=0;return}
    st.eyePh+=(1+1.8*mag)*(st.eyeDt||.016);var u=st.eyePh%1,sgn=I>0?1:-1;
    var w=u<.8?u/.8:1-(u-.8)/.2;                 // 0→1 langsomt, 1→0 raskt
    var dirS=st.eyeDir?-st.eyeDir:st.side*sgn; // eyeDir (fra filmen): pila peker samme vei som hodet snus, 1 = mot høyre i bildet
    if(st.kind==='hc'){ // horisontal buegang: vannrett nystagmus, rykk samme vei som pila (hodet)
      var dh=st.eyeDir||st.side,AH=8*mag,x=dh*(AH-2*AH*w);
      iris2.setAttribute('transform','translate('+x.toFixed(1)+' 0)');
      fastArrow.setAttribute('opacity',(u>=.8?1:.35)*Math.min(1,mag*1.6));
      fastArrow.setAttribute('transform',dh>0?'rotate(90)':'rotate(-90)');
      rotArrow.setAttribute('opacity',0);
      eyeLab.textContent=dh>0?'Rykk mot høyre':'Rykk mot venstre';eyeLab2.textContent='';
      return;
    }
    var A=6*mag,T=30*mag,y=sgn*(-A+2*A*w),rot=dirS*(-T+2*T*w);
    iris2.setAttribute('transform','translate(0 '+y.toFixed(1)+') rotate('+rot.toFixed(1)+')');
    fastArrow.setAttribute('opacity',(u>=.8?1:.35)*Math.min(1,mag*1.6));
    fastArrow.setAttribute('transform',sgn>0?'':'rotate(180)');
    rotArrow.setAttribute('opacity',(u>=.8?1:.4)*Math.min(1,mag*1.6));rotArrow.setAttribute('transform',dirS>0?'':'scale(-1 1)');
    eyeLab.textContent=sgn>0?'Rykk oppover,':'Rykk nedover,';
    var hit=(sgn>0)===(st.side>0)?'høyre':'venstre';eyeLab2.textContent=st.ear==='cupu'&&sgn>0?'vridd mot '+hit+' øre':'vridd mot '+hit+' øre';
  }
  function cupulaPath(b){ // b: -1..1, positiv = bøyd bort fra utriculus
    var k=-b*16;
    $('cupula').setAttribute('d','M15 -6 Q2 '+(-6+k*0.6).toFixed(1)+' -15 '+(-5+k).toFixed(1)+' L-15 '+(5+k).toFixed(1)+' Q2 '+(6+k*0.6).toFixed(1)+' 15 6 Z');
    var z=b*34;
    $('zcup').setAttribute('d','M104 104 Q'+(106+z*0.4).toFixed(1)+' 70 '+(112+z).toFixed(1)+' 34 L'+(148+z).toFixed(1)+' 34 Q'+(154+z*0.4).toFixed(1)+' 70 156 104 Z');
    cil.forEach(function(c,i){var x0=110+i*8;c.setAttribute('x1',x0);c.setAttribute('y1',104);c.setAttribute('x2',(x0+z*0.45).toFixed(1));c.setAttribute('y2',80)});
  }
  function earMode(){return st.ear==='normal'?'n':st.ear==='cupu'?'c':'dh'}
  function rolling(){return st.loose&&!st.home&&!st.entering&&Math.abs(st.v)>5}
  function draw(){
    canal.setAttribute('transform','translate('+CX+' '+CY+') scale('+st.side+' 1) rotate('+st.theta.toFixed(2)+')');
    head.setAttribute('transform','translate(500 56) scale('+st.side+' 1) rotate('+st.theta.toFixed(2)+')');
    crys.style.display=st.loose?'':'none';
    dots.forEach(function(d,i){var p=st.home?[-130+OFF[i]*1.6,24-Math.abs(OFF[i])*0.3]:at(Math.max(S_MIN,Math.min(TOTAL,st.s+OFF[i])));d.setAttribute('cx',p[0].toFixed(1));d.setAttribute('cy',p[1].toFixed(1))});
    var r=st.theta*D,c=Math.cos(r),sn=Math.sin(r);
    LAB.forEach(function(l){var x=st.side*(l.p[0]*c-l.p[1]*sn),y=l.p[0]*sn+l.p[1]*c,m=Math.hypot(x,y)||1;
      l.el.setAttribute('x',(CX+x+x/m*l.o).toFixed(1));l.el.setAttribute('y',(CY+y+y/m*l.o+4).toFixed(1));
      l.el.setAttribute('text-anchor',x<-20?'end':x>20?'start':'middle')});
    var roll=rolling(),head_moving=Math.abs(st.bRot)>.08,cupN=st.bCup>.15;
    // Øynene: nystagmus starter litt etter at krystallene har begynt å rulle.
    var tnow=performance.now();if(roll){if(!st.eyeT0)st.eyeT0=tnow}else st.eyeT0=0;
    var eyeRoll=roll&&tnow-st.eyeT0>EYE_LAG;
    drawEye(eyeRoll?Math.min(1,Math.abs(st.v)/55)*(st.kind==='hc'?(st.v<0?1:.6):(st.v<0?-.6:1)):cupN?st.bCup:0);
    var b=roll?Math.max(-1,Math.min(1,st.v/45)):st.ear==='cupu'?Math.min(1,st.bCup+st.bRot*.3):st.bRot;
    drawCupDots(b);
    cupulaPath(b);
    eye.classList.toggle('nyst',eyeRoll||cupN);eye.classList.toggle('rev',eyeRoll&&st.v<0);eye.classList.toggle('weak',eyeRoll&&st.v<0);
    scene.classList.toggle('flowing',roll);scene.classList.toggle('rev',st.v<0);
    var za=$('zarrow');za.parentNode.classList.toggle('on',roll||head_moving);
    za.setAttribute('d',b>=0?'M196 75 h44 m-8 -6 l8 6 l-8 6':'M64 75 h-44 m8 -6 l-8 6 l8 6');
    $('eyeTxt').textContent=cupN?'Nystagmus med en gang. Den varer så lenge du ligger i samme stilling.':eyeRoll?(st.v>0?'Nystagmus: rykk oppover og vridd mot det nederste øret.':'Svakere nystagmus, motsatt vei.')
      :head_moving?'Øynene beveger seg motsatt av hodet og holder blikket stødig. Normal refleks.'
      :st.home?'Rolige. Krystallene er i utriculus.':'Rolige. Ingen nystagmus.';
    $('zTxt').textContent=cupN?'Krystallene gjør cupula tung. Tyngdekraften holder den bøyd så lenge du ligger, og hjernen får et vedvarende signal.':st.ear==='cupu'?'Krystallene sitter fast på cupula. Så lenge du sitter, står den nesten rett.':roll?(st.v>0?'Krystallene drar væsken bort fra utriculus og bøyer cupula. Sansecellene sender mer signal: hjernen tror hodet snurrer.':'Væsken strømmer mot utriculus. Cupula bøyes motsatt vei, og signalet blir svakere enn normalt.')
      :head_moving?'Hodet beveger seg. Væsken henger litt etter og bøyer cupula kort. Helt normalt.'
      :st.entering?'Krystallene kan ikke komme inn gjennom ampullen. Cupula stenger.'
      :'Cupula står rett. Sansecellene sender et jevnt hvilesignal.';
    return roll;
  }
  var LISTS={dh:'stepsDH',ep:'stepsEp',n:'stepsN',o:'stepsO',c:'stepsC',up:'stepsUp',cu:'stepsCu'};
  function steps(n){var list=$(LISTS[st.mode]);[].forEach.call(list.children,function(li){li.classList.toggle('on',n>0&&+li.dataset.s<=n)});
    var li=n>0&&list.querySelector('li[data-s="'+n+'"]');$('liveTxt').innerHTML=li?li.lastElementChild.innerHTML:'Trykk på en knapp under for å starte.'}
  var curStep=0;function upTo(n){if(n>curStep){curStep=n;steps(n)}if(st.mode==='o'&&n>=1)loosen(true)}
  function setMode(m){st.mode=m;curStep=0;for(var k in LISTS)$(LISTS[k]).hidden=k!==m;steps(0);
    $('stTitle').textContent={dh:st.home?'Krystallene er hjemme':'Hva skjer når du legger deg ned',ep:'Epleys manøver for '+(st.side>0?'høyre':'venstre')+' bakre buegang',n:'Et friskt øre',o:'Slik oppstår krystallsyke',c:'Krystaller fast på cupula',up:'Hva skjer når du setter deg opp',cu:'Når du setter deg opp igjen'}[m]}
  function press(b){['bSit','bLie','bEpley','bOrigin'].forEach(function(id){$(id).setAttribute('aria-pressed',id===b)})}
  function setEar(ear){
    st.ear=ear;st.tw=null;st.queue=[];st.busy=false;st.started=false;st.theta=0;st.v=0;st.bRot=0;st.entering=false;st.home=false;
    st.loose=ear==='bppv';st.s=S0;
    $('bNormal').setAttribute('aria-pressed',ear==='normal');$('bBppv').setAttribute('aria-pressed',ear==='bppv');$('bCupu').setAttribute('aria-pressed',ear==='cupu');st.bCup=0;
    $('bEpley').hidden=ear!=='bppv';$('bOrigin').hidden=ear!=='normal';
    press('bSit');setMode(earMode());loosen(ear!=='normal');$('headLab').textContent='Sitter';draw();
  }

  // ---- Bevegelser ----
  function rotate(to,label,dur){$('headLab').textContent=label;st.tw={from:st.theta,to:to,t0:performance.now(),dur:reduce?0:(dur||1100)};kick()}
  var raf=0,last=0;
  function kick(){if(!raf){last=performance.now();raf=requestAnimationFrame(loop)}}
  function loop(now){
    raf=0;var dt=Math.min(.05,(now-last)/1000)||.016;last=now;
    var omega=0;
    st.eyeDt=dt;
    if(st.tw){var k=st.tw.dur?Math.min(1,(now-st.tw.t0)/st.tw.dur):1,ee=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
      var prev=st.theta;st.theta=st.tw.from+(st.tw.to-st.tw.from)*ee;omega=(st.theta-prev)/dt;
      if(st.mode==='n')upTo(1);if((st.mode==='dh'||st.mode==='up')&&st.loose&&!st.home)upTo(1);if(st.mode==='cu')upTo(1);
      if(k>=1){st.tw=null;st.release=now+(reduce?0:LAT);st.quiet=0}}
    // cupula i et friskt øre: bøyes kort mens hodet roterer, retter seg opp når hodet står stille
    var target=reduce?0:Math.max(-1,Math.min(1,omega/170));
    st.bRot+=(target-st.bRot)*Math.min(1,dt/(st.tw?.12:.45));
    if(st.mode==='n'&&Math.abs(st.bRot)>.15)upTo(3);
    // kupulolitiasis: tung cupula bøyes av tyngdekraften så lenge stillingen holdes
    st.bCup=st.ear==='cupu'?.85*Math.max(0,Math.min(1,st.theta/120)):0;
    if(st.mode==='cu'&&st.tw&&st.bCup<.7)upTo(2);
    if(st.mode==='c'){if(st.tw)upTo(1);if(st.tw&&st.bCup>.05)upTo(2);if(st.bCup>.15)upTo(3)}
    if(st.entering){ // krystallene løsner og flyter mot felles skank
      if(now>=st.release){upTo(2);st.s-=(reduce?999:70)*dt;if(st.s<=L_ARC-6){st.s=L_ARC-6;st.entering=false;st.v=0;upTo(3)}}
    }else if(st.tw||now>=st.release){ // krystallene ruller også mens hodet snus, i stedet for å bli dratt med opp
      if(reduce&&st.loose&&!st.home){for(var n=0;n<2000;n++)stepPhysics(.01);st.v=0}else stepPhysics(dt);
      if((st.mode==='dh'||st.mode==='up')&&rolling()){if(!st.rollT)st.rollT=now;upTo(now-st.rollT<1100?2:3)}else if(!rolling())st.rollT=0;
    }
    var roll=draw();
    var settled=!st.tw&&!st.entering&&now>=st.release&&!roll&&Math.abs(st.bRot)<.05&&(!st.loose||st.home||Math.abs(st.v)<3);
    if(settled){st.quiet+=dt}else st.quiet=0;
    if(settled&&st.quiet>.35){
      if(((st.mode==='dh'||st.mode==='up')&&st.started&&st.loose&&!st.home)||st.mode==='n'||(st.mode==='c'&&st.bCup>.15))upTo(4);
      if(st.mode==='cu')upTo(3);
      if(st.queue.length){var nx=st.queue.shift();setTimeout(nx,reduce?0:700);return}
      st.busy=false;if(!(st.bCup>.15&&!reduce))return;
    }
    raf=requestAnimationFrame(loop);
  }
  function start(mode,btn){if(st.busy)return false;st.busy=true;st.started=true;press(btn);if(st.mode!==mode||mode!=='ep')setMode(mode);return true}

  $('bSit').addEventListener('click',function(){var m=st.ear==='cupu'?'cu':st.ear==='bppv'&&st.loose&&!st.home?'up':earMode();if(start(m,'bSit'))rotate(0,'Sitter')});
  $('bLie').addEventListener('click',function(){if(start(earMode(),'bLie'))rotate(120,'Ligger, hodet bakover')});
  $('bEpley').addEventListener('click',function(){
    if(!start('ep','bEpley'))return;
    var A=st.side>0?'høyre':'venstre',B=st.side>0?'venstre':'høyre';
    var seq=[[120,'Hodet bakover, mot '+A],[210,'Hodet vridd mot '+B],[300,B.charAt(0).toUpperCase()+B.slice(1)+' side, nesa ned'],[360,'Sitter']];
    function run(i){upTo(i+1);rotate(seq[i][0],seq[i][1]);
      st.queue=i<seq.length-1?[function(){run(i+1)}]:[function(){st.theta=0;st.busy=false;draw();$('stTitle').textContent='Krystallene er ført tilbake til utriculus'}]}
    if(Math.abs(st.theta)>1){rotate(0,'Sitter');st.queue=[function(){run(0)}]}else run(0);
  });
  $('bOrigin').addEventListener('click',function(){
    if(!start('o','bOrigin'))return;
    function detach(){st.loose=true;st.home=false;st.entering=true;st.s=TOTAL;st.v=0;upTo(1);st.release=performance.now()+(reduce?0:1200);
      st.queue=[function(){upTo(4);rotate(0,'Sitter');st.queue=[function(){st.ear='bppv';$('bNormal').setAttribute('aria-pressed',false);$('bBppv').setAttribute('aria-pressed',true);
        $('bEpley').hidden=false;$('bOrigin').hidden=true;st.busy=false;$('stTitle').textContent='Nå har du krystallsyke';}]}];kick()}
    if(Math.abs(st.theta-120)>1){rotate(120,'Ligger, hodet bakover');st.queue=[detach]}else detach();
  });
  $('bReset').addEventListener('click',function(){setEar(st.ear)});
  $('bNormal').addEventListener('click',function(){setEar('normal')});
  $('bBppv').addEventListener('click',function(){setEar('bppv')});
  $('bCupu').addEventListener('click',function(){setEar('cupu')});
  function setSide(sd){st.side=sd;$('bRight').setAttribute('aria-pressed',sd>0);$('bLeft').setAttribute('aria-pressed',sd<0);
    [].forEach.call(document.querySelectorAll('#em-root .lr'),function(e){e.textContent=sd>0?e.dataset.r:e.dataset.l});setEar(st.ear)}
  $('bRight').addEventListener('click',function(){setSide(1)});
  $('bLeft').addEventListener('click',function(){setSide(-1)});
  // Styring fra filmen: steg i Epleys manøver (0–3), start på nytt og side.
  // BBQ-rull (horisontal buegang): ryggliggende med nesa opp tilsvarer θ=70, så
  // krystallene ligger midt i buen. Hodet mot syk side (θ −20) sender dem mot
  // ampullen (kraftig nystagmus); deretter 90° om gangen mot frisk side til de
  // går ut av buegangen og tilbake i utriculus.
  var HC0=70,HC_SEQ=[[-20,'Hodet mot syk side'],[70,'Hodet rett opp'],[160,'Hodet mot frisk side'],[250,'På magen'],[340,'På siden']];
  // Gufoni: krystallene ligger i den bakre delen av buegangen mens man sitter
  // (tyngdekraften virker da nesten på tvers av buegangen, så de ligger stille).
  // Rask nedlegging på frisk side og nesa mot gulvet fører dem ut i utriculus.
  var GUF_SEQ=[[170,'På frisk side'],[260,'Nesa mot gulvet']],GUF_A=-30;
  function epGo(i,dur){
    var A=st.side>0?'høyre':'venstre',B=st.side>0?'venstre':'høyre';
    st.frozen=false;
    var seq=st.kind==='hc'?(st.seq==='gufoni'?GUF_SEQ:HC_SEQ):[[120,'Hodet bakover, mot '+A],[210,'Hodet vridd mot '+B],[300,B.charAt(0).toUpperCase()+B.slice(1)+' side, nesa ned'],[360,'Sitter']];
    if(!seq[i])return;
    if(st.mode!=='ep')setMode('ep');
    st.started=true;st.busy=true;st.queue=[];
    upTo(i+1);rotate(seq[i][0],seq[i][1],dur?dur*1000:0);
    if(st.kind!=='hc'&&i===3)st.queue=[function(){st.theta=0;st.busy=false;draw();$('stTitle').textContent='Krystallene er ført tilbake til utriculus'}];
  }
  function epReset(){st.queue=[];st.busy=false;setEar(st.ear);
    if(st.kind==='hc'){st.theta=HC0;st.s=(A0-(st.seq==='gufoni'?GUF_A:90-HC0))/360*2*Math.PI*R;st.v=0;st.frozen=st.seq==='gufoni';draw()}
    $('stTitle').textContent=st.kind==='hc'?'BBQ-rull, '+(st.side>0?'høyre':'venstre')+' horisontale buegang':'Epleys manøver, '+(st.side>0?'høyre':'venstre')+' bakre buegang';
    $('liveTxt').textContent='Start filmen, så viser modellen hva som skjer med krystallene i hvert steg.'}
  function setKind(k){st.kind=k;LAB.forEach(function(l){if(l.id==='canal')l.el.textContent=k==='hc'?'Horisontal buegang':'Bakre buegang'})}
  setEar('bppv');
  epReset();
  return {go:epGo,reset:epReset,side:function(sd){if(sd!==st.side)setSide(sd);epReset()},kind:function(k,q){if(k!==st.kind||(q||'')!==(st.seq||'')){st.seq=q||'';setKind(k);epReset()}},eyeDir:function(d){st.eyeDir=d||0}};
}
