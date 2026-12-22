const teams='Athletico-PR|Atlético-MG|Bahia|Corinthians|Coritiba|Cruzeiro|Flamengo|Fluminense|Fortaleza|Grêmio|Juventude|Mirassol|Novorizontino|Palmeiras|Red Bull Bragantino|Santos|São Paulo|Vasco da Gama|Vila Nova|Vitória|Athletic Club|Atlético-GO|Botafogo-RJ|Botafogo-SP|Ceará|Chapecoense|CRB|Criciúma|Cuiabá|Ferroviária|Goiás|Inter de Limeira|Internacional|Maringá|Náutico|Operário-PR|Remo|Santa Cruz|São Bernardo|Sport'.split('|'),codes='CAP CAM BAH COR CFC CRU FLA FLU FOR GRE JUV MIR NOV PAL RBB SAN SAO VAS VIL VIT ATH ACG BOT BSP CEA CHA CRB CRI CUI FER GOI INT SCI MAR NAU OPE REM STA SBC SPO'.split(' ')
const $=id=>document.getElementById(id),make=(tag,t='')=> {
  let e=document.createElement(tag);
  e.textContent=t;
  return e
}
let names=[],div=0,manual=0,mute=false,selected=new Set(),pairs=[],round,tl,ctx
try {
  let s=JSON.parse(localStorage.draw27);
  if(Array.isArray(s.names)&&s.names.every(n=>typeof n==='string'&&n.trim()))names=s.names;
  if([0,1,2].includes(s.div))div=s.div;
  manual=+!!s.manual;
  mute=!!s.mute
}
catch {
}
const pool=()=>teams.map((_,i)=>i).filter(i=>div===2||Math.floor(i/20)===div)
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
  e.src = teams[i] === 'Maringá' ? '../assets/maringa.svg' : '../assets/' + i + '.png';
  return e
}
function update() {
  $('count').textContent=selected.size+' / '+pool().length
  $('total').textContent=names.length
  $('hint').textContent=!names.length?'Adicione participantes para começar.':names.length>selected.size?'Selecione pelo menos '+names.length+' clubes.':names.length+' participantes • '+selected.size+' clubes'
  $('start').disabled=!names.length||names.length>selected.size
  $('sound').textContent=mute?'Som desligado':'Som ligado'
  for(let [id,v] of [['divisions',div],['modes',manual]])Array.from($(id).children).forEach((e,i)=> {
    e.classList.toggle('on',i===v);
    e.onclick=()=> {
      if(id==='modes') {
        manual=i;
        update()
      }
      else if(div!==i) {
        div=i;
        selectAll()
      }
    }
  })
  save()
}
function clubs() {
  $('clubs').replaceChildren()
  let grid
  for(let i of pool()) {
    if(i%20===0) {
      $('clubs').append(make('p',i?'SÉRIE B':'SÉRIE A'));
      grid=make('div');
      grid.className='grid';
      $('clubs').append(grid)
    }
    let e=make('button',teams[i]);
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
function tone(f) {
  try {
    if(mute)return;
    ctx??=new AudioContext();
    let o=ctx.createOscillator(),g=ctx.createGain();
    o.frequency.value=f;
    o.type='square';
    g.gain.value=.05;
    g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.25);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime+.26)
  }
  catch {
  }
}
$('sound').onclick=()=> {
  mute=!mute;
  update();
  tone(440)
}
$('full').hidden=!document.fullscreenEnabled
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
const label=()=>['Série A','Série B','Séries A e B'][div]+' • 2027'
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
    tone(320)
    if(!reduced)tl.fromTo(orb, {
      rotation:0
    }, {
      rotation:720,duration:2.6
    },0).to(orb.firstChild, {
      x:'-50%',y:'-65%',scale:3,duration:.65
    },2.6).to(orb.firstChild, {
      scale:4,opacity:0,duration:.45
    })
    tl.call(()=> {
      orb.hidden=true;
      r.append(logo(i),make('h1',teams[i]));
      tone(660)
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
  tl?.kill();
  show('results');
  $('summary').textContent=label()+' • '+pairs.length+' participantes';
  $('pairs').replaceChildren()
  for(let [n,i] of pairs) {
    let row=make('div');
    row.className='item';
    row.append(logo(i),make('span',n+' — '+teams[i]),make('b',i<20?'A':'B'));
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
  let t=[label(),...pairs.map(([n,i])=>n+' — '+teams[i])].join('\n');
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
selectAll();
people()

