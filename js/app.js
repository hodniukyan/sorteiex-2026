const teams='Athletico-PR|Atlético-MG|Bahia|Corinthians|Coritiba|Cruzeiro|Flamengo|Fluminense|Fortaleza|Grêmio|Juventude|Mirassol|Novorizontino|Palmeiras|Red Bull Bragantino|Santos|São Paulo|Vasco da Gama|Vila Nova|Vitória|Athletic Club|Atlético-GO|Botafogo-RJ|Botafogo-SP|Ceará|Chapecoense|CRB|Criciúma|Cuiabá|Ferroviária|Goiás|Inter de Limeira|Internacional|Maringá|Náutico|Operário-PR|Remo|Santa Cruz|São Bernardo|Sport'.split('|'),codes='CAP CAM BAH COR CFC CRU FLA FLU FOR GRE JUV MIR NOV PAL RBB SAN SAO VAS VIL VIT ATH ACG BOT BSP CEA CHA CRB CRI CUI FER GOI INT SCI MAR NAU OPE REM STA SBC SPO'.split(' ')
const $=id=>document.getElementById(id),make=(tag,t='')=> {
  let e=document.createElement(tag);
  e.textContent=t;
  return e
}

const leagues = [
  {id:'bra.1', name:'Série A', badge:'A'},
  {id:'bra.2', name:'Série B', badge:'B'},
  {id:'br', name:'Séries A e B'},
  {id:'eng.1', name:'Premier League', country:'Inglaterra', badge:'ING'},
  {id:'esp.1', name:'La Liga', country:'Espanha', badge:'ESP'},
  {id:'ger.1', name:'Bundesliga', country:'Alemanha', badge:'ALE'},
  {id:'ita.1', name:'Serie A', country:'Itália', badge:'ITA'},
  {id:'fra.1', name:'Ligue 1', country:'França', badge:'FRA'},
  {id:'eu', name:'Todas as 5 ligas'},
  {id:'all', name:'TODOS'},
  {id:'south', name:'América do Sul', south:true, logos:[5,2683,2675,2688,5264,4816]},
  ...southGroups
];
const clubsByIndex = teams.map((name, i) => ({
  league: i < 20 ? 'bra.1' : 'bra.2',
  logo: name === 'Maringá' ? 'maringa.svg' : i + '.png'
}));
for (const club of europeanClubs) {
  teams.push(club.name);
  codes.push(club.code);
  clubsByIndex.push({league:club.league, logo:'europa/' + club.id + '.png'});
}
for (const group of southGroups) {
  southAmericaElite[group.id].forEach((name, i) => {
    teams.push(name);
    codes.push(name.slice(0,3).toUpperCase());
    clubsByIndex.push({league:group.id, logo:'sul/' + group.logos[i] + '.png'});
  });
}
const europeanIds = new Set(europeanClubs.map(c => c.league));
const southIds = new Set(southGroups.map(g => g.id));
const leagueOf = i => leagues.find(l => l.id === clubsByIndex[i].league);
function pool(index = div) {
  const id = leagues[index].id;
  return clubsByIndex.flatMap(({league}, i) => {
    const brazil = league.startsWith('bra.');
    const include = id === 'br' ? brazil : id === 'eu' ? europeanIds.has(league) :
      id === 'south' ? southIds.has(league) : league === id;
    return id === 'all' || include ? [i] : [];
  });
}
let names=[],div=0,manual=0,mute=false,selected=new Set(),pairs=[],round,tl,ctx
try {
  let s=JSON.parse(localStorage.draw27);
  if(Array.isArray(s.names)&&s.names.every(n=>typeof n==='string'&&n.trim()))names=s.names;
  if(Number.isInteger(s.div) && leagues[s.div])div=s.div;
  manual=+!!s.manual;
  mute=!!s.mute
}
catch {
}

function save() {
  try {
    localStorage.draw27=JSON.stringify( {
      names,div,manual,mute
    })
  }
  catch {
  }
}
function logo(i) {
  let e=make('img');
  e.alt='';
  e.onerror=()=> {
    let a=make('strong',codes[i]);
    a.className='badge';
    e.replaceWith(a)
  }
  ;
  e.src = '../assets/' + clubsByIndex[i].logo;
  return e
}
function update() {
  $('count').textContent=selected.size+' / '+pool().length
  $('total').textContent=names.length
  $('hint').textContent=!names.length?'Adicione participantes para começar.':names.length>selected.size?'Selecione pelo menos '+names.length+' clubes.':names.length+' participantes • '+selected.size+' clubes'
  $('start').disabled=!names.length||names.length>selected.size
  $('sound').textContent=mute?'Som desligado':'Som ligado'
  if (!$('leagueMenu').hidden) {
    $('start').disabled = true;
    $('hint').textContent = 'Escolha uma liga para iniciar o sorteio.';
  }
  Array.from($('modes').children).forEach((button, i) => {
    button.classList.toggle('on', i === manual);
    button.onclick = () => { manual = i; update(); };
  });
  save()
}
function clubs() {
  $('clubs').replaceChildren()
  let grid, previousLeague
  for(let i of pool()) {
    const league = leagueOf(i);
    if (league !== previousLeague) {
      previousLeague = league;
      const title = league.country ? league.country + ' • ' + league.name : league.name;
      $('clubs').append(make('p', title.toUpperCase()));
      grid=make('div');
      grid.className='grid';
      $('clubs').append(grid)
    }
    let e=make('button',clubName(i));
    e.prepend(logo(i));
    e.className='team';
    e.setAttribute('aria-pressed',selected.has(i));
    e.onclick=()=> {
      selected.has(i)?selected.delete(i):selected.add(i);
      e.setAttribute('aria-pressed',selected.has(i));
      update()
    }
    ;
    grid.append(e)
  }
  update()
}
function selectAll() {
  selected=new Set(pool());
  clubs()
}
$('all').onclick=selectAll;
$('none').onclick=()=> {
  selected.clear();
  clubs()
}
function people() {
  $('people').replaceChildren();
  names.forEach((n,i)=> {
    let r=make('div'),edit=make('button','Editar'),del=make('button','×');
    r.className='item';
    del.setAttribute('aria-label','Remover '+n);
    del.onclick=()=> {
      names.splice(i,1);
      people()
    }
    ;
    edit.onclick=()=> {
      let v=prompt('Editar participante',n);
      if(v!==null)change([v.trim()],i)
    }
    ;
    r.append(make('span',n),edit,del);
    $('people').append(r)
  });
  update()
}
function change(list,i) {
  let a=names.slice();
  if(i==null)a.push(...list);
  else a[i]=list[0]
  if(!list.length||a.some(n=>!n)||new Set(a.map(n=>n.toLowerCase())).size!==a.length) {
    $('message').textContent='Confira se há nomes vazios ou repetidos.';
    return
  }
  names=a;
  $('message').textContent='';
  if(i==null)$('names').value='';
  people()
}
$('add').onclick=()=>change($('names').value.split('\n').map(n=>n.trim()).filter(Boolean))
$('names').onkeydown=e=> {
  if(e.key==='Enter'&&!e.shiftKey) {
    e.preventDefault();
    $('add').click()
  }
}
function shuffle(a) {
  a=[...a];
  for(let i=a.length-1;
  i>0;
  i--) {
    let j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]]
  }
  return a
}
function show(id) {
  for(let s of ['setup','stage','results'])$(s).hidden=s!==id;
  scrollTo(0,0)
}
const activeSounds = new Set();

function stopSounds() {
  for (const voice of activeSounds) voice.stop();
  activeSounds.clear();
}

function playNotes(notes, speed = 1) {
  if (mute) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const start = ctx.currentTime;
    for (const [offset, hz, duration, volume, wave] of notes) {
      const voice = ctx.createOscillator();
      const gain = ctx.createGain();
      const at = start + offset * speed;
      const end = at + duration * speed;
      voice.type = wave;
      voice.frequency.value = hz;
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(volume, at + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);
      voice.connect(gain).connect(ctx.destination);
      activeSounds.add(voice);
      voice.onended = () => activeSounds.delete(voice);
      voice.start(at);
      voice.stop(end);
    }
  } catch {
    // O sorteio continua mesmo sem suporte a áudio.
  }
}

function tone(hz) {
  playNotes([[0, hz, 0.25, 0.05, 'square']]);
}

// Batidas ocas de plástico: ataque de ruído e duas ressonâncias curtas.
function mixBalls(samples, rate, count) {
  const duration = samples.length / rate;
  function hit(time, level) {
    const first = Math.floor(time * rate);
    const end = Math.min(samples.length, first + Math.ceil(rate * 0.075));
    const pitch = 2 * Math.PI * (540 + Math.random() * 420);
    for (let i = first; i < end; i++) {
      const t = (i - first) / rate;
      const click = (Math.random() * 2 - 1) * Math.exp(-t * 620);
      const shell = Math.sin(pitch * t) + 0.55 * Math.sin(2.36 * pitch * t);
      samples[i] += level * (click + shell * Math.exp(-t * 90));
    }
  }
  for (let at = 0.015; at < duration - 0.10;) {
    const speed = 1 - at / duration;
    const level = (0.045 + Math.random() * 0.055) * (0.5 + speed * 0.5);
    hit(at, level);
    if (count > 1 && Math.random() < 0.55) hit(at + 0.019, level * 0.52);
    at += (0.038 + Math.random() * 0.066) * (1.65 - speed) * (count < 4 ? 1.6 : 1);
  }
}

function rollingSound(duration, count) {
  if (mute) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const rate = ctx.sampleRate;
    const buffer = ctx.createBuffer(1, Math.round(duration * rate), rate);
    mixBalls(buffer.getChannelData(0), rate, count);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.onended = () => activeSounds.delete(source);
    source.start();
    activeSounds.add(source);
  } catch {
    // A animação continua mesmo sem áudio.
  }
}
function revealSound(reduced) {
  // Arpejo de Ré maior com baixo e acorde final antes do nome.
  playNotes([
    [0,     146.83, 0.38, 0.14,  'triangle'],
    [0,     587.33, 0.19, 0.065, 'square'],
    [0.09,  739.99, 0.19, 0.06,  'square'],
    [0.18,  880,    0.22, 0.065, 'square'],
    [0.31,  293.66, 0.54, 0.13,  'triangle'],
    [0.31,  739.99, 0.42, 0.045, 'triangle'],
    [0.31, 1174.66, 0.52, 0.065, 'square'],
    [0.48, 1174.66, 0.39, 0.019, 'square']
  ], reduced ? 0.42 : 1);
}
$('sound').onclick=()=> {
  mute=!mute; if (mute) stopSounds();
  update();
  tone(440)
}
$('full').hidden=!document.fullscreenEnabled
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
function label() {
  const league = leagues[div];
  if (league.id === 'all') return 'Todos os clubes';
  if (league.south) return league.flag ? 'América do Sul • ' + league.name : league.name;
  if (div < 3) return league.name + ' • 2027';
  return (league.country || 'Europa') + ' • ' + league.name + ' • 2026/27';
}
function play() {
  if(round===pairs.length)return finish()
  let [n,i]=pairs[round++],orb=$('orb'),r=$('reveal'),p=$('player')
  $('progress').textContent=label()+' • '+round+' / '+pairs.length
  $('next').hidden=true;
  orb.hidden=false;
  orb.replaceChildren();
  r.replaceChildren();
  p.textContent=''
  try {
    let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
    tl=gsap.timeline( {
      onComplete:()=> {
        if(!manual)play();
        else {
          $('next').textContent=round===pairs.length?'Ver lista final':'Próxima bolinha';
          $('next').hidden=false
        }
      }
    })
    for(let j=0;
    j<Math.min(12,selected.size-round+1);
    j++) {
      let ball=make('i'),a=j*2.4,d=Math.sqrt(j/12)*39;
      ball.className='ball';
      ball.style.left=42+d*Math.cos(a)+'%';
      ball.style.top=42+d*Math.sin(a)+'%';
      orb.append(ball)
    }
    const spinDuration = 2.6;
    if (reduced) tone(320);
    else rollingSound(spinDuration, orb.childElementCount);
    if(!reduced)tl.fromTo(orb, {
      rotation:0
    }, {
      rotation:720,duration:spinDuration
    },0).to(orb.firstChild, {
      x:'-50%',y:'-65%',scale:3,duration:.65
    },spinDuration).to(orb.firstChild, {
      scale:4,opacity:0,duration:.45
    })
    tl.call(()=> {
      orb.hidden=true;
      r.append(logo(i),make('h1',clubName(i)));
      revealSound(reduced)
    },null,reduced?.1:4).fromTo(r, {
      opacity:0
    }, {
      opacity:1,duration:reduced?0:.6
    }).call(()=> {
      p.textContent=n;
      tone(880)
    },null,reduced?.5:5).to( {
    }, {
      duration:manual?.3:reduced?2:3
    })
  }
  catch {
    finish()
  }
}
$('start').onclick=()=> {
  let ids=shuffle(selected);
  pairs=shuffle(names).map((n,i)=>[n,ids[i]]);
  round=0;
  show('stage');
  play()
}
$('next').onclick=()=> {
  if(!$('next').hidden)play()
}
function finish() {
  stopSounds();
  tl?.kill();
  show('results');
  $('summary').textContent=label()+' • '+pairs.length+' participantes';
  $('pairs').replaceChildren()
  for(let [n,i] of pairs) {
    let row=make('div');
    row.className='item';
    row.append(logo(i),make('span',n+' — '+clubName(i)),make('b',leagueOf(i).badge));
    $('pairs').append(row)
  }
  $('fallback').hidden=true;
  $('copy').textContent='Copiar resultados'
}
$('skip').onclick=finish;
$('again').onclick=()=> {
  pairs=[];
  show('setup')
}
$('copy').onclick=async()=> {
  let t=[label(),...pairs.map(([n,i])=>n+' — '+clubName(i))].join('\n');
  try {
    await navigator.clipboard.writeText(t);
    $('copy').textContent='Copiado!'
  }
  catch {
    let f=$('fallback');
    f.hidden=false;
    f.value=t;
    f.select()
  }
}
// As opções mantêm os índices já salvos nas preferências.
const list = $('leagueList');
const buttons = [];
// TODOS mantém o índice salvo nas preferências, mas aparece no fim do menu.
const menuOrder = leagues.map((_,i) => i).filter(i => leagues[i].id !== 'all');
menuOrder.push(leagues.findIndex(l => l.id === 'all'));
let previewIndex = -1;
function clubName(i) {
  if (div === 9 && teams[i] === 'Athletic Club') return i < 40 ? 'Athletic Club (MG)' : 'Athletic Bilbao';
  return teams[i];
}
function leagueLogo(index) {
  const box = make('span');
  box.className = 'leagueLogo';
  const ids = {br:['bra.1','bra.2'], eu:['eng.1','esp.1','ger.1','ita.1','fra.1'], all:['bra.1','eng.1','esp.1','ger.1','ita.1','fra.1']};
  const id = leagues[index].id;
  const group = leagues[index];
  const logos = group.south ? group.logos.slice(0,6) : ids[id] || [id];
  if (logos.length > 1) box.classList.add('multi');
  for (const key of logos) {
    const image = make('img');
    image.alt = '';
    image.src = (group.south ? '../assets/sul/' : '../assets/ligas/') + key + '.png';
    box.append(image);
  }
  return box;
}
function highlight(index) {
  if (previewIndex === index) return;
  buttons[previewIndex]?.classList.remove('highlight');
  buttons[index].classList.add('highlight');
  previewIndex = index;
  const league = leagues[index];
  const region = league.south ? (league.flag ? 'América do Sul' : '9 países') : index < 3 ? 'Brasil • 2027' : index === 9 ? 'América do Sul e Europa' : (league.country || 'Europa') + ' • 2026/27';
  const info = make('span');
  info.append(make('small',region),make('strong',league.name),make('span',pool(index).length+' clubes  •  Entrar →'));
  $('preview').replaceChildren(leagueLogo(index),info);
}
function enterLeague(index) {
  const changed = index !== div;
  div = index;
  $('leagueMenu').hidden = true;
  $('clubPanel').hidden = false;
  $('clubTitle').textContent = label();
  if (changed || !$('clubs').childElementCount) selectAll();
  else update();
  $('backLeagues').focus({preventScroll:true});
  $('backLeagues').scrollIntoView({block:'nearest'});
}
menuOrder.forEach((index,position) => {
  const league = leagues[index];
  const button = make('button');
  button.className = 'leagueRow';
  const flag = make('span');
  flag.className = 'flag ' + league.id.split('.')[0];
  if (index === 9) flag.textContent = '◎';
  if (league.flag) {
    flag.style.background = 'url("../assets/sul/' + league.flag + '.png") center / cover';
  } else if (league.south) flag.textContent = '🌎';
  const country = league.south ? 'América do Sul' : league.country || (index < 3 ? 'Brasil' : index === 8 ? 'Europa' : 'América do Sul e Europa');
  button.setAttribute('aria-label',league.name+', '+country+', '+pool(index).length+' clubes');
  button.append(leagueLogo(index),make('span',league.name),make('span',pool(index).length),flag);
  button.onmouseenter = button.onfocus = () => highlight(index);
  button.onclick = () => enterLeague(index);
  button.onkeydown = event => {
    const last = leagues.length - 1;
    const target = {ArrowDown:Math.min(last,position+1),ArrowUp:Math.max(0,position-1),Home:0,End:last}[event.key];
    if (typeof target !== 'number') return;
    event.preventDefault();
    buttons[menuOrder[target]].focus();
  };
  buttons[index] = button;
  list.append(button);
});
$('preview').onclick = () => enterLeague(previewIndex);
$('backLeagues').onclick = () => {
  $('clubPanel').hidden = true;
  $('leagueMenu').hidden = false;
  buttons[div].focus();
  highlight(div);
  update();
};
highlight(div);
list.scrollTop = buttons[div].offsetTop - list.clientHeight / 2;
people();
