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
