const $=(s,r=document)=>r.querySelector(s),p2=n=>String(n).padStart(2,'0'),L='ABCD';
let sock;const send=m=>sock&&sock.readyState===1&&sock.send(JSON.stringify(m));
// Connessione WebSocket con riconnessione automatica
function connect(onMsg,onOpen){const open=()=>{sock=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host);
 sock.onopen=onOpen;sock.onmessage=e=>onMsg(JSON.parse(e.data));sock.onclose=()=>setTimeout(open,1500)};open()}
// Bordi strappati: poligono irregolare ricalcolato quando l'elemento cambia misura
function tear(e,a){const w=e.offsetWidth,h=e.offsetHeight;if(!w)return;let s=+(e.dataset.s||(e.dataset.s=1+Math.random()*1e6|0));
 const r=()=>(s=s*16807%2147483647)/2147483647,P=[];
 for(let x=0;x<=w;x+=16)P.push([x,r()*a]);for(let y=0;y<=h;y+=16)P.push([w-r()*a,y]);
 for(let x=w;x>=0;x-=16)P.push([x,h-r()*a]);for(let y=h;y>=0;y-=16)P.push([r()*a,y]);
 e.style.clipPath='polygon('+P.map(q=>q[0].toFixed(1)+'px '+q[1].toFixed(1)+'px').join(',')+')'}
const ro=new ResizeObserver(l=>l.forEach(x=>tear(x.target,x.target.classList.contains('in')?3:6)));
function watchTear(){document.querySelectorAll('.carta,.carta>.in').forEach(e=>{if(!e._w){e._w=1;ro.observe(e)}})}
// Riavvia un'animazione CSS su un elemento
function anim(el,c){if(!el)return;el.classList.remove(c);void el.offsetWidth;el.classList.add(c)}
// Onda d'acqua (usata sullo schermo host mentre scorre il tempo e sul telefono nella schermata di sconfitta)
const ONDA='<div class="acqua"><svg viewBox="0 0 2400 60" preserveAspectRatio="none"><path d="M0 30Q150 0 300 30T600 30T900 30T1200 30T1500 30T1800 30T2100 30T2400 30V60H0Z"/></svg><div class="mare"></div></div>';
// Suoni sintetizzati (nessun file audio). Si attivano dopo il primo tocco o clic sulla pagina.
const Snd={ctx:null,on:true,
 init(){try{this.ctx=this.ctx||new(window.AudioContext||window.webkitAudioContext)();if(this.ctx.state==='suspended')this.ctx.resume()}catch(e){}},
 t(f,d=.12,ty='sine',v=.15,at=0){if(!this.on||!this.ctx)return;const c=this.ctx,o=c.createOscillator(),g=c.createGain(),s=c.currentTime+at;
  o.type=ty;o.frequency.setValueAtTime(f,s);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+d);o.connect(g);g.connect(c.destination);o.start(s);o.stop(s+d+.05)},
 tick(){this.t(880,.07,'square',.05)},urgent(){this.t(1320,.09,'square',.08)},gong(){this.t(110,1.3,'sine',.3);this.t(165,1,'triangle',.12)},
 pick(){this.t(600,.06,'triangle',.1)},ok(){[523,659,784].forEach((f,k)=>this.t(f,.25,'triangle',.14,k*.1))},no(){[330,262].forEach((f,k)=>this.t(f,.35,'sawtooth',.07,k*.18))},
 win(){[523,659,784,1047].forEach((f,k)=>this.t(f,.4,'triangle',.15,k*.14))},lose(){[392,330,262,196].forEach((f,k)=>this.t(f,.5,'sawtooth',.07,k*.2))}};
addEventListener('pointerdown',()=>Snd.init());addEventListener('keydown',()=>Snd.init());
