let C={},S={},off=0,shown='';const stage=$('#stage'),key=new URLSearchParams(location.search).get('key')||'';
const fit=()=>stage.style.transform=`translate(-50%,-50%) scale(${Math.min(innerWidth/1920,innerHeight/1080)})`;addEventListener('resize',fit);fit();
connect(m=>{if(m.t==='cfg')C=m;else if(m.t==='denied')stage.innerHTML='<div class="final carta"><div class="in"><h1>Chiave host non valida</h1></div></div>';
 else if(m.t==='state'){S=m;off=m.now-Date.now();draw()}},()=>send({t:'host',key}));
function draw(){const id=S.phase==='reveal'?'q:'+S.i:S.phase+':'+S.i;
 if(id===shown)return live();const first=!shown;shown=id;stage.classList.add('out');
 setTimeout(()=>{build();live();requestAnimationFrame(()=>requestAnimationFrame(()=>stage.classList.remove('out')))},first?0:450)}
function build(){let h='';
 if(S.phase==='lobby')h=`<div class="lobby"><div class="carta tit"><div class="in"><p>${C.sottotitolo}</p><h1>${C.titolo}</h1></div></div>
  <div class="carta qrc"><div class="in"><img src="qr.svg" alt="QR code"><p>Inquadra il codice con il telefono</p></div></div>
  <div class="bottom"><div class="carta lc"><div class="in" id="lc"></div></div><div id="nk"></div>
  <button class="carta btn" id="go"><span class="in">Avvia il quiz</span></button></div></div>`;
 else if(S.phase==='final')h=`<div class="final carta"><div class="in"><h1>Il quiz è concluso</h1><p id="fs"></p>
  <button class="carta btn" id="nw"><span class="in">Nuova partita</span></button></div></div>`;
 else{const segs=Array.from({length:S.n},(_,k)=>`<div class="seg ${k<S.i?'done':k===S.i?'cur':''}"></div>`).join('');
  h=`<div class="top"><div class="carta lab"><div class="in">Domanda ${p2(S.i+1)} / ${p2(S.n)}</div></div>
  <div class="carta cnt"><div class="in"><b id="an"></b> su <b id="tt"></b> hanno risposto</div></div><div class="prog">${segs}</div>
  <svg class="ring" viewBox="0 0 120 120"><circle class="bg" cx="60" cy="60" r="52"/><circle id="arc" cx="60" cy="60" r="52"/><text id="sec" x="60" y="77" text-anchor="middle"></text></svg></div>
  <div class="carta quest"><div class="in" id="qt"></div></div><div class="opts">`+
  [0,1,2,3].map(k=>`<div class="opt" id="o${k}"><div class="carta tile t${k}"><span class="in"><span class="L">${L[k]}</span></span></div><div class="carta ot"><div class="in" id="ot${k}"></div></div></div>`).join('')+'</div>'}
 stage.innerHTML=h;watchTear();
 const go=$('#go');if(go)go.onclick=()=>send({t:'start'});const nw=$('#nw');if(nw)nw.onclick=()=>send({t:'reset'})}
function live(){
 if(S.phase==='lobby'){$('#lc').textContent=S.total+(S.total===1?' partecipante connesso':' partecipanti connessi');
  $('#go').disabled=!S.total;const nk=$('#nk');nk.replaceChildren(...S.nick.map(n=>Object.assign(document.createElement('span'),{textContent:n})))}
 else if(S.phase==='final')$('#fs').textContent=`${S.salvati} su ${S.total} partecipanti hanno salvato la città.`;
 else{$('#an').textContent=S.answered;$('#tt').textContent=S.total;$('#qt').textContent=S.q.testo;
  S.q.opzioni.forEach((t,k)=>{$('#ot'+k).textContent=t;const o=$('#o'+k);
   o.classList.toggle('dim',S.phase==='reveal'&&k!==S.corretta);o.classList.toggle('ok',S.phase==='reveal'&&k===S.corretta)})}}
// Timer circolare, allineato all'orologio del server
(function loop(){if(S.phase==='q'||S.phase==='reveal'){const a=$('#arc');
 if(a){const r=S.phase==='q'?Math.max(0,(S.endsAt-Date.now()-off)/1000):0;a.style.strokeDashoffset=326.7*(1-r/S.dur);$('#sec').textContent=Math.ceil(r)}}
 requestAnimationFrame(loop)})();
