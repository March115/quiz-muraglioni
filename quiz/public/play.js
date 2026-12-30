let C={},S=null,off=0,shown='',lastSec=-1,lastRev=-1,fin=0,building='',nick=sessionStorage.getItem('nk')||'';
const app=$('#app'),tok=localStorage.qt||(localStorage.qt=(crypto.randomUUID?crypto.randomUUID():Math.random().toString(36).slice(2)+Date.now()));
connect(m=>{if(m.t==='cfg'){C=m;Snd.on=m.suoni!==false;document.body.classList.toggle('wt',m.testoTel);if(!nick&&!shown)view('join')}
 else if(m.t==='late')view('late');else if(m.t==='reset'){S=null;fin=0;document.body.style.background='';view('join')}
 else if(m.t==='state'){S=m;off=m.now-Date.now();draw()}},()=>nick&&send({t:'join',token:tok,nick}));
function view(id,fn){if(id===shown)return fn&&fn();const first=!shown;shown=id;app.classList.add('out');
 setTimeout(()=>{app.innerHTML=html(id);watchTear();bind(id);fn&&fn();requestAnimationFrame(()=>requestAnimationFrame(()=>app.classList.remove('out')))},first?0:350)}
function html(id){
 if(id==='join')return `<div class="carta"><div class="in"><p class="sub">${C.sottotitolo}</p><h1>${C.titolo}</h1><input id="ni" maxlength="16" placeholder="Il tuo nickname" autocomplete="off"></div></div>
  <button class="carta btn" id="en"><span class="in">Entra</span></button>`;
 if(id==='late')return `<div class="carta"><div class="in"><h1>Il quiz è già iniziato</h1><p>Non è possibile entrare a partita in corso. Attendi la prossima partita.</p></div></div>`;
 if(id==='wait')return `<div class="carta"><div class="in"><h1>Sei dentro, <span id="nk"></span></h1><p>Il quiz inizierà a breve. Tieni il telefono a portata di mano.</p><p id="pc"></p></div></div>`;
 if(id==='final'){const f=S.final,v=f.win?C.finali.vittoria:C.finali.sconfitta;document.body.style.background=`url(${v.immagine}) center/cover fixed`;
  return (f.win?'':ONDA.replace('class="acqua"','class="acqua alza"'))+`<div class="carta banner ${f.win?'':'scura'}"><div class="in"><h1>${v.scritta}</h1><p>Risposte corrette: ${f.c} su ${C.n}</p></div></div>`}
 return `<div><div class="hd"><span>Domanda ${p2(S.i+1)} / ${p2(S.n)}</span><span id="sc"></span></div><div class="bar"><i id="br"></i></div></div>
  <div class="carta qt"><div class="in" id="qt"></div></div><div class="grid">`+
  [0,1,2,3].map(k=>`<button class="carta tile t${k}" data-k="${k}"><span class="in"><span class="L">${L[k]}</span><span class="tx"></span></span></button>`).join('')+`</div><div class="cap" id="cap"></div>`}
function bind(id){if(id==='join'){const i=$('#ni');i.value=nick;const go=()=>{const v=i.value.trim();if(!v)return i.focus();nick=v;sessionStorage.setItem('nk',v);send({t:'join',token:tok,nick:v})};
  $('#en').onclick=go;i.onkeydown=e=>{if(e.key==='Enter')go()}}
 if(id==='q'){lastSec=-1;document.querySelectorAll('.tile').forEach(b=>b.onclick=()=>{const k=+b.dataset.k;if(S.phase!=='q'||S.mine!=null)return;S.mine=k;send({t:'ans',i:S.i,k});Snd.pick();if(navigator.vibrate)navigator.vibrate(15);live()})}}
function draw(){const ph=S.phase;
 if(ph==='lobby')return view('wait',()=>{$('#nk').textContent=S.nick;$('#pc').textContent=S.total+(S.total===1?' partecipante in attesa':' partecipanti in attesa')});
 if(ph==='final')return view('final',()=>{if(!fin){fin=1;S.final.win?Snd.win():Snd.lose()}});
 const id='q'+S.i;
 if(shown!==id){if(building!==id){building=id;shown='';view('q',()=>{shown=id;building='';live()})}return}
 live()}
function live(){if(shown[0]!=='q'||!S||!S.q)return;
 const q=S.q,r=S.phase==='reveal';$('#qt').textContent=q.testo;
 document.querySelectorAll('.tile').forEach((b,k)=>{b.querySelector('.tx').textContent=q.opzioni[k];b.disabled=r||S.mine!=null;
  if(k===S.mine&&!b.classList.contains('sel'))anim(b,'timbro');
  b.classList.toggle('sel',k===S.mine);b.classList.toggle('ok',r&&k===S.corretta);b.classList.toggle('dim',S.mine!=null&&k!==S.mine&&!(r&&k===S.corretta))});
 const c=$('#cap');if(!c)return;
 c.textContent=r?(S.mine==null?'Tempo scaduto':C.esito?(S.mine===S.corretta?'Risposta esatta':'Risposta sbagliata'):'Risposta registrata'):S.mine!=null?`Risposta registrata: ${L[S.mine]}`:'Tocca una risposta';
 if(r&&lastRev!==S.i){lastRev=S.i;anim(c,'timbro');if(C.esito&&S.mine!=null)S.mine===S.corretta?Snd.ok():Snd.no()}}
(function loop(){if(S&&S.phase==='q'&&$('#br')){const t=Math.max(0,(S.endsAt-Date.now()-off)/1000),sc=Math.ceil(t);$('#br').style.width=(100*t/S.dur)+'%';$('.bar').classList.toggle('crit',t<=5);
 if(sc!==lastSec){lastSec=sc;$('#sc').textContent=sc;anim($('#sc'),'pop');if(sc>0&&sc<=3&&S.mine==null&&navigator.vibrate)navigator.vibrate(30)}}
 requestAnimationFrame(loop)})();
