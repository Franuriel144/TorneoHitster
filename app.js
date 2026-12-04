const palettes={a:['#72e85e','#ed45aa','#f3e74b','#c879ed','#3fc9ef'],b:['#72e85e','#ed45aa','#f3e74b','#c879ed','#3fc9ef']};
let colors=palettes.a;
const assets={a:['solo-group','before-after','4-years','decade','2-years'],b:['title','year','artist','decade','3-years']};
const assetUrl=name=>'https://hitstergame.com/cdn/shop/files/Hitster_HTP_Bingo_'+name+'.png?v=1787558637&width=240';
const icons={a:[],b:[]}; for(const key of ['a','b']) assets[key].forEach(name=>{const img=new Image();img.src=assetUrl(name);img.onload=()=>draw();icons[key].push(img)});
const levels={a:['Grupo o solista','¿Antes del 2000?','4 años arriba o abajo','Década','2 años arriba o abajo'],b:['Título de la canción','Año exacto','Nombre del grupo o cantante','Década','3 años arriba o abajo']};
const short={a:['GRUPO / SOLISTA','ANTES DE 2000','± 4 AÑOS','DÉCADA','± 2 AÑOS'],b:['TÍTULO','AÑO EXACTO','ARTISTA','DÉCADA','± 3 AÑOS']};
let level='a',angle=0,spinning=false,audio;
const canvas=document.querySelector('#wheel'),ctx=canvas.getContext('2d'),spin=document.querySelector('#spin'),result=document.querySelector('#result');
function random(n){const limit=Math.floor(4294967296/n)*n;let a=new Uint32Array(1);do{crypto.getRandomValues(a)}while(a[0]>=limit);return a[0]%n}
function draw(){ctx.clearRect(0,0,800,800);ctx.save();ctx.translate(400,400);ctx.rotate(angle);for(let i=0;i<5;i++){let start=-Math.PI/2-Math.PI/5+i*2*Math.PI/5;ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,380,start,start+2*Math.PI/5);ctx.closePath();ctx.fillStyle='#08090b';ctx.fill();ctx.lineWidth=5;ctx.strokeStyle='#39393d';ctx.stroke();ctx.save();ctx.rotate(i*2*Math.PI/5);ctx.fillStyle=colors[i];ctx.fillRect(-38,-228,76,76);const img=icons[level][i];if(img.complete&&img.naturalWidth){ctx.drawImage(img,-65,-360,130,130)}ctx.restore()}ctx.beginPath();ctx.arc(0,0,383,0,Math.PI*2);ctx.lineWidth=12;ctx.strokeStyle='#eee';ctx.stroke();ctx.restore()}
function tone(freq,duration=0.05){if(!audio)return;let o=audio.createOscillator(),g=audio.createGain();o.frequency.value=freq;o.type='sine';g.gain.setValueAtTime(.08,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+duration)}
function update(){document.querySelector('#legend').innerHTML=levels[level].map((name,i)=>'<div class="legend-item"><span class="dot" style="background:'+colors[i]+'"></span>'+name+'</div>').join('');draw();preview()}
document.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{if(spinning)return;level=b.dataset.level;colors=palettes[level];document.querySelectorAll('[data-level]').forEach(x=>x.classList.toggle('active',x===b));result.textContent='PULSA EL CENTRO PARA GIRAR';update()});
spin.onclick=()=>{if(spinning || responseClock.open || spin.disabled)return;audio=audio||new AudioContext();audio.resume();spinning=true;spin.disabled=true;responseStart.disabled=true;result.textContent='GIRANDO...';let chosen=random(5),offset=(random(8001)/10000-.4)*(2*Math.PI/5),target=-chosen*2*Math.PI/5+offset,begin=angle,delta=((target-angle)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)+Math.PI*2*(6+random(3)),start=performance.now(),last=-1;function frame(now){let t=Math.min(1,(now-start)/6000),ease=1-Math.pow(1-t,4);angle=begin+delta*ease;draw();let tick=Math.floor(angle/(2*Math.PI/5));if(tick!==last){tone(600,0.035);last=tick}if(t<1)requestAnimationFrame(frame);else{angle%=Math.PI*2;spinning=false;result.innerHTML='<div class="winner" style="--winner:'+colors[chosen]+'"><img src="'+assetUrl(assets[level][chosen])+'" alt=""><strong>'+levels[level][chosen]+'</strong></div>';showRound(chosen);tone(660,.18);setTimeout(()=>tone(880,.3),180)}}requestAnimationFrame(frame)};
document.querySelector('#fullscreen').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.querySelector('#stage').requestFullscreen().catch(()=>{result.textContent='No se puede activar la pantalla completa en este navegador'})};
const format = document.querySelector('#format');

function card() {
  const size = Number(format.value);
  const palette = [...colors];
  if (size === 4) palette.splice(random(palette.length), 1);

  const cells = palette.flatMap(color => Array(size).fill(color));
  for (let i = cells.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }

  const squares = cells.map(color => `<div class="cell" style="background:${color}"></div>`).join('');
  return `<div class="bingo-card"><div class="grid" style="--size:${size}">${squares}</div><div class="answer"></div></div>`;
}

function preview() {
  document.querySelector('#preview').innerHTML = card();
}

format.onchange = preview;
document.querySelector('#shuffle').onclick=preview;
const quantity=document.querySelector('#quantity');function count(){let n=Number(quantity.value);document.querySelector('#sheet-count').textContent=Number.isInteger(n)&&n>=1&&n<=300?Math.ceil(n/3)+' hojas A4 · hasta 3 cartones por hoja':'Introduce un número entre 1 y 300'}quantity.oninput=count;
document.querySelector('#print').onclick=()=>{if(!quantity.reportValidity())return;let n=Number(quantity.value);if(!Number.isInteger(n)||n<1||n>300)return;let html='';for(let i=0;i<n;i++){if(i%3===0)html+='<div class="print-page">';html+='<div class="print-card">'+card()+'</div>';if(i%3===2||i===n-1)html+='</div>'}document.querySelector('#print-area').innerHTML=html;window.print()};
update();count();


const stage = document.querySelector('#stage');
const responseStart = document.querySelector('#response-start');
const responseClock = document.querySelector('#response-clock');
const seconds = document.querySelector('#seconds');
let clockFrame;

const roundOptions = document.querySelector('#round-options');
const roundStart = document.querySelector('#round-start');
const answers = {
  'solo-group': ['Grupo', 'Solista'],
  'before-after': ['Antes', 'Después'],
  '4-years': ['Año de publicación (±4 años)'],
  '2-years': ['Año de publicación (±2 años)'],
  '3-years': ['Año de publicación (±3 años)'],
  decade: ['Década de publicación'],
  title: ['Título de la canción'],
  year: ['Año exacto de publicación'],
  artist: ['Nombre del grupo o cantante']
};

function showRound(index) {
  const category = assets[level][index];
  const choices = answers[category];
  roundOptions.replaceChildren(result.firstElementChild.cloneNode(true));
  const prompt = document.createElement('p');
  prompt.className = 'answer-prompt';
  prompt.textContent = choices.join('  /  ');
  roundOptions.append(prompt);
  if (category === 'before-after') {
    const hint = document.createElement('p');
    hint.textContent = 'El año 2000 cuenta como «Después».';
    roundOptions.append(hint);
  }
  roundOptions.style.setProperty('--category', colors[index]);
  roundOptions.hidden = false;
  roundStart.hidden = false;
  responseClock.classList.add('awaiting-response');
  responseClock.showModal();
  roundStart.focus();
}

function startCountdown() {
  roundStart.hidden = true;
  responseClock.classList.remove('awaiting-response');
  const duration = Number(document.querySelector('#response-duration').value) * 1000;
  const deadline = performance.now() + duration;
  document.querySelector('#clock-close').focus();

  function tick() {
    const remaining = Math.max(0, deadline - performance.now());
    seconds.textContent = Math.ceil(remaining / 1000);
    responseClock.style.setProperty('--arc', (remaining / duration * 360) + 'deg');
    if (remaining > 0) clockFrame = requestAnimationFrame(tick);
    else responseClock.close();
  }
  tick();
}

responseClock.addEventListener('click', () => {
  if (!roundStart.hidden) startCountdown();
});

responseClock.addEventListener('cancel', event => {
  if (!roundStart.hidden) event.preventDefault();
});

responseStart.addEventListener('click', () => {
  if (document.fullscreenElement !== stage || spinning || responseClock.open) return;
  responseClock.showModal();
  startCountdown();
});

responseClock.addEventListener('close', () => {
  cancelAnimationFrame(clockFrame);
  roundOptions.hidden = true;
  roundStart.hidden = true;
  responseClock.classList.remove('awaiting-response');
  spin.disabled = spinning;
  responseStart.disabled = spinning;
});
document.querySelector('#clock-close').addEventListener('click', () => responseClock.close());
document.addEventListener('fullscreenchange', () => {
  const maximized = document.fullscreenElement === stage;
  responseStart.hidden = !maximized;
  document.querySelector('#fullscreen').textContent = maximized ? '⛶ Reducir' : '⛶ Ampliar';
  if (!maximized && responseClock.open) responseClock.close();
});
