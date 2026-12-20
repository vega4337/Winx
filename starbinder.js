const pony=document.documentElement.dataset.game==='pony'
const storageKey=pony?'starbinder.pony':'starbinder'
const gameName=pony?'My Little Pony':'Winx Club'

const $=id=>document.getElementById(id),v=$('view'),d=$('pop'),pick=a=>a[Math.floor(Math.random()*a.length)]
const lookup=new Map(cards.map(c=>[c.id,c])),get=id=>lookup.get(id)
const sets=pony?ponySets:{
 all:{name:'All sets',fan:['BP-001','UGR-003','BP-002'],brand:'KAYOU  ✦  UPPER DECK'},
 magic:{name:'Magic Edition',fan:['BP-001','BP-003','BP-002'],brand:'KAYOU  ✦  SERIES 01'},
 daily:{name:'Daily Edition',fan:['UGR-002','UGR-005','UGR-001'],brand:'KAYOU  ✦  SERIES 01'},
 wnx:{name:'Circle of Power',fan:['WNX-W8','WNX-W31','WNX-W1'],brand:'UPPER DECK  ✦  2005'},
 fom:{name:'Friends of Magix',fan:['FOM-W25','FOM-W1','FOM-W7'],brand:'UPPER DECK  ✦  2005'}
}
const poolBySet=new Map(Object.keys(sets).map(key=>[key,[]]))
for(const c of cards){
 for(const k of c.sets)poolBySet.get(k).push(c)
 if(c.r!=='Sticker')poolBySet.get('all').push(c)
}
function selection(k){return poolBySet.get(k)}
function inSet(c,k){return k==='all'?c.r!=='Sticker':c.sets.includes(k)}
function options(current,binder=false){
 let result='',group=''
 for(const [k,t] of Object.entries(sets)){
  const n=selection(k).length
  if(!binder&&n<5)continue
  if(pony&&k!=='all'&&group!==t.brand){
   if(group)result+='</optgroup>'
   group=t.brand
   result+='<optgroup label="'+group+'">'
  }
  result+='<option value="'+k+'" '+(k===current?'selected':'')+'>'+t.name+' · '+n+'</option>'
 }
 return result+(group?'</optgroup>':'')
}
function nameOf(c){return c.sets.map(k=>sets[k].name).join(' / ')}
function numberOf(c){return pony?c.number:c.id.replace(/^D-/,'')}
function labelOf(c,k=s.edition){
 if(!pony)return c.id.startsWith('D-')?'Daily '+numberOf(c):c.id
 return (c.codes[c.sets.indexOf(k)-1]||c.number).replace(/^MLP-/,'')
}
// Keep photos intact. Only the on-screen frame trims the surrounding tabletop.
function photo(src,alt,[x,y,w,h],width=768,height=1024){
 const style='height:'+100*height/h+'%;width:'+100*width/w+'%;left:'+-100*x/w+'%;top:'+-100*y/h+'%'
 return '<span class="photo" style="aspect-ratio:'+(width===100?'5/7':w+'/'+h)+'"><img loading="lazy" decoding="async" alt="'+alt+'" style="'+style+'" src="'+src+'"></span>'
}
function art(c,large=false,nl=false){
 if(pony)return ponyImage(c)
 const title=c.name+' '+labelOf(c)
 if(c.box)return photo(nl?c.alt:c.art,title,nl?c.altBox:c.box)
 const src=large?c.art:(c.thumb||c.art)
 return '<img class="'+(c.wide?'wide':'portrait')+'" alt="'+title+'" decoding="async" loading="lazy" referrerpolicy="no-referrer" data-card="'+c.id+'" onerror="recoverArt(this)" src="'+src+'">'
}
function recoverArt(im){
 const c=get(im.dataset.card)
 const paths=[c.art,c.thumb,c.remote,c.remote?.replace(/\.webp$/,'.png')].filter(Boolean)
 const tried=im.dataset.tried?.split('|')||[]
 tried.push(im.getAttribute('src')); im.dataset.tried=tried.join('|')
 const next=paths.find(p=>!tried.includes(p))
 if(next){im.src=next;return}
 im.onerror=null;im.removeAttribute('src')
}
// Normalized photo bounds for each photographed back.
const backs={dar:[20.5,7.5,52,73],dfr:[12,20,72,76],mar:[17,5,64,88],bp:[11,6,78,79],
 mfr:[12,14,70,75],hr:[10,5,80,86],parallel:[26,18,44,55],qr:[21,17,56,56],
 zr:[18,9,64,66],ssr:[18,1,65,92],tr:[20,19,58,62],ur:[20,17,59,61]}
function reverse(c){
 if(pony&&c.back)return ponyImage(c,true)
 if(c.back==='upper')return photo('cards/upper/back.jpg','Upper Deck card back',[60,103,564,819])
 if(c.back)return photo('cards/backs/'+c.back+'.jpg','Kayou '+c.r+' back',backs[c.back],100,100)
 return '<div class=card-flip-back role=img aria-label="Original Starbinder game back"><span><strong>✦</strong>STARBINDER</span></div>'
}
let s={stars:15,owned:{},fav:[],packs:0},round=0
try{Object.assign(s,JSON.parse(localStorage[storageKey]||'{}'))}catch{}
if(!Object.hasOwn(sets,s.edition)||selection(s.edition).length<5)s.edition='all'
function save(){$('balance').textContent='✦ '+s.stars+' stars';try{localStorage[storageKey]=JSON.stringify(s)}catch{$('note').textContent='Saving unavailable in this browser'}}
function page(n){round++;document.querySelectorAll('nav button').forEach((b,i)=>b.classList.toggle('on',i===n));save();scrollTo(0,0)}
const day=()=>new Date().toDateString(),count=()=>selection('all').filter(c=>s.owned[c.id]).length
function home(){
 page(0)
 const set=sets[s.edition],pool=selection(s.edition),have=pool.filter(c=>s.owned[c.id]).length
 v.innerHTML=`<div class=hero><small>${set.brand}</small>
 <h1>${s.edition==='all'?gameName:set.name}</h1>
 <select id=edition aria-label="Pack set" onchange="s.edition=this.value;home()">${options(s.edition)}</select>
 <div class=fan>${set.fan.map(id=>art(get(id))).join('')}</div>
 <button class=cta onclick="${s.stars>=5?'pack()':'match()'}">${s.stars>=5?'Open pack　·　5 ✦':'Play Match to earn stars'}</button>
 <p>5 cards per pack · ${have===pool.length?'Set complete!':'At least one new card until you finish this set'}</p></div>
 <div class=panel><div class=row><b>${count()===selection('all').length?'Collection complete!':'My cards'}</b><b>${count()} / ${selection('all').length}</b></div>
 <progress value=${count()} max=${selection('all').length}></progress>
 ${s.edition==='all'?'':'<div class=row><b>'+set.name+'</b><b>'+have+' / '+pool.length+'</b></div><progress value='+have+' max='+pool.length+'></progress>'}
 <div class=row><span>${s.packs} packs opened</span><button onclick="binder(s.edition)">View binder →</button></div></div>
 <div class=panel><div class=row><b>Daily gift</b>${s.day===day()?'Claimed today ✓':'<button onclick="claim()">Collect 5 ✦</button>'}</div><p>Match pairs to earn packs. Each duplicate automatically turns into 1 star.</p></div>`
}
function claim(){if(s.day!==day()){s.day=day();s.stars+=5;home()}}
let pulls=[],idx=0
function drawPack(onDraw=reveal){if(s.stars<5)return;s.stars-=5;s.packs++;pulls=[];idx=0
let pool=selection(s.edition),weights=pony?{C:12,N:12,U:10,R:10,SR:7,SSR:5,UR:3,HR:4,SGR:2,LSR:2,SC:1,Promo:2,'Royal Rare':1}:{UGR:2,Winx:7,Magix:7,Power:7,Promo:7,SE:1,DSR:7,BP:1,CR:2,ZR:3,AR:4,UR:5,TR:6,HR:7,SSR:8,FR:9,SR:10,QR:11,R:12}
const unseen=pool.filter(c=>!s.owned[c.id])
 for(let i=0;i<5;i++){
  const choices=i===0&&unseen.length?unseen:pool
  const weight=c=>weights[c.r]??(pony?7:1)
  let ticket=Math.random()*choices.reduce((sum,c)=>sum+weight(c),0)
  const c=choices.find(c=>(ticket-=weight(c))<0)||choices[choices.length-1]
  pool=pool.filter(x=>x!==c)
  const fresh=!s.owned[c.id]
  if(!fresh)s.stars++
  s.owned[c.id]=1
  pulls.push({c,fresh})
 }
home();onDraw()}
function reveal(){let {c,fresh}=pulls[idx];d.innerHTML=`<small>CARD ${idx+1} / 5　·　${fresh?'NEW ✦':'DUPLICATE +1 ✦'}</small><div class="foil ${c.wide?'landscape':''}" onclick="nextCard()">${art(c,true)}</div><p>${c.name}　·　${labelOf(c)}</p><button class=cta onclick="nextCard()">${idx===4?'See pack':'Next card →'}</button>`;if(!d.open)d.showModal()}
function nextCard(){if(++idx<5)return reveal();d.close();v.innerHTML='<h2>'+ (count()===selection('all').length?'Collection complete!':pulls.filter(x=>x.fresh).length+' new cards')+'</h2><div class=grid>'+pulls.map(({c,fresh})=>tile(c,fresh?'New':' +1 ✦')).join('')+'</div><button class=cta onclick="home()">Back to packs</button>'}
function tile(c,label){return '<button onclick="detail(\''+c.id+'\')">'+art(c)+label+'</button>'}
function detail(id,showBack=false,nl=false){
 const c=get(id)
 const backLabel=pony?(c.backLabel||'Starbinder game back'):c.back==='upper'?'Shared Upper Deck back':c.back?(['bp','tr'].includes(c.back)?'Photographed card back':'Example back for this tier'):'Starbinder game back'
 const source=pony?null:showBack?(c.back==='upper'?'cards/upper/back.jpg':c.back?'cards/backs/'+c.back+'.jpg':null):(nl?c.alt:c.art)
 const caption=showBack?backLabel:nameOf(c)+(c.id==='CLOUD'?' · Starter tin':'')+(c.box&&c.id!=='WNX-P4'&&(!c.alt||nl)?' · Dutch':'')
 d.innerHTML=`<small>${c.name} · ${numberOf(c)}</small>
 <div class="foil ${(showBack?pony&&c.back&&c.back[3]>c.back[4]:c.wide)?'landscape':''}">${showBack?reverse(c):art(c,true,nl)}</div>
 <div class=caption>${caption}</div>
 <div class=card-actions>
 <button onclick="detail('${id}',${!showBack},${nl})">${showBack?'Show front':c.back?'Show back':'Show game back'}</button>
 ${c.alt&&!showBack?'<button id=language>'+(nl?'English':'Dutch')+'</button>':''}
 ${pony&&(!showBack||c.back)?'<button class=full onclick="inspectPony(\''+id+'\','+showBack+')">Full size ↗</button>':''}
 ${source?'<a class=full href="'+source+'" target="_blank" rel="noopener">Full size ↗</a>':''}
 </div>
 <button id=starCard>${s.fav.includes(id)?'♥ Favorited':'♡ Favorite'}</button> <button onclick="d.close()">Close</button>`
 if($('language'))$('language').onclick=()=>detail(id,false,!nl)
 $('starCard').onclick=()=>{
  s.fav=s.fav.includes(id)?s.fav.filter(x=>x!==id):s.fav.concat(id)
  save();detail(id,showBack,nl);if($('list'))filterCards(binderPage)
 }
 if(!d.open)d.showModal()
}
function binder(k='all'){
 page(1)
 v.innerHTML=`<h2 id=total></h2>
 <select id=collection aria-label="Binder set" onchange="filterCards()">${options(k,true)}</select>
 <div class=row><input id=q aria-label="Search cards" placeholder="Name or number" oninput="filterCards()">
 <select aria-label="Filter" id=f onchange="filterCards()">${['All','Owned','Missing','Favorites',...new Set(cards.map(c=>c.r))].map(x=>'<option>'+x+'</option>').join('')}</select></div><div class=paging id=pager></div><div id=list class=grid></div><div class=paging id=bottomPager></div>`
 filterCards()
}
let binderPage=0
function filterCards(target=0){
 const k=$('collection').value,pool=selection(k),f=$('f').value,q=$('q').value.trim().toLowerCase().replace(/^wfd01-/,'')
 $('total').textContent='My binder · '+pool.filter(c=>s.owned[c.id]).length+'/'+pool.length
 const filtered=pool.filter(c=>
  (!q||(c.name+' '+numberOf(c)+' '+c.id+' '+(c.codes||[]).join(' ')+' '+nameOf(c)).toLowerCase().replaceAll('&amp;','&').includes(q))&&
  (f==='All'||c.r===f||f==='Owned'&&s.owned[c.id]||f==='Missing'&&!s.owned[c.id]||f==='Favorites'&&s.fav.includes(c.id))
 )
 const size=pony?45:cards.length,pages=Math.ceil(filtered.length/size)
 binderPage=Math.max(0,Math.min(target,pages-1))
 const start=binderPage*size
 $('list').innerHTML=filtered.slice(start,start+size).map(c=>{
  const label=labelOf(c,k)
  return s.owned[c.id]?tile(c,label):'<div><div class=back>✧</div>'+label+'</div>'
 }).join('')||'<p class=empty>No cards found</p>'
 const pager=pages>1?`<button ${!binderPage?'disabled':''} onclick="turnPage(-1)">← Prev</button>
 <select aria-label="Binder page" onchange="turnPage(+this.value-binderPage)">${Array.from({length:pages},(_,i)=>'<option value="'+i+'" '+(i===binderPage?'selected':'')+'>'+(i+1)+' / '+pages+'</option>').join('')}</select>
 <button ${binderPage+1>=pages?'disabled':''} onclick="turnPage(1)">Next →</button>`:''
 $('pager').innerHTML=pager
 $('bottomPager').innerHTML=pager
}
function turnPage(delta){filterCards(binderPage+delta);$('total').scrollIntoView({block:'start'})}
function shuffle(a){for(let i=a.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function match(){page(2);let r=round,a=shuffle(selection('all').slice()).slice(0,6),deck=shuffle(a.concat(a)),first=null,lock=false,pairs=0,moves=0
if(pony)for(const c of a)sheet(c.art[0]).catch(()=>{})
v.innerHTML='<h2>'+(pony?'Pony':'Fairy')+' Match</h2><p id=status>Find 6 pairs to earn 5 stars.</p><div class="grid board">'+deck.map((_,i)=>'<button aria-label="Card '+(i+1)+'"><div class=back>✦</div></button>').join('')+'</div>'
let buttons=[...v.querySelectorAll('button')],back=buttons[0].innerHTML
buttons.forEach((b,i)=>b.onclick=()=>{if(lock||first===i||b.disabled)return;b.innerHTML=art(deck[i]);if(first===null){first=i;return}let j=first;first=null;moves++
if(deck[i]===deck[j]){pairs++;for(let x of [b,buttons[j]]){x.disabled=true;x.className='done'}}else{lock=true;setTimeout(()=>{b.innerHTML=buttons[j].innerHTML=back;lock=false},800)}
$('status').textContent=pairs+' / 6 pairs · '+moves+' moves'
if(pairs===6&&r===round){s.stars+=5;save();v.innerHTML='<h2>All six pairs in '+moves+' moves!</h2><p>You earned 5 stars.</p><button class=cta onclick="pack()">Open a pack · 5 ✦</button><p><button onclick="match()">Play again</button></p>'}})}
home()


// Draw in one coordinate system so the rip follows a fingertip at any size.
function packScene(canvas,cover,title){
 const g=canvas.getContext('2d'),W=240,H=364,cut=57
 const clamp=t=>Math.min(1,Math.max(0,t))
 function smooth(t){t=clamp(t);return t*t*(3-2*t)}
 function layer(w,h,draw){
  const c=document.createElement('canvas');c.width=w*2;c.height=h*2
  const p=c.getContext('2d');p.scale(2,2);draw(p);return c
 }
 function gradient(p,x,y,colors){
  const fill=p.createLinearGradient(0,0,x,y)
  colors.forEach((c,i)=>fill.addColorStop(i/(colors.length-1),c))
  return fill
 }
 function star(p,x,y,r){
  p.beginPath()
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,d=i%2?r*.26:r
   p.lineTo(x+d*Math.cos(a),y+d*Math.sin(a))
  }
  p.closePath();p.fill()
 }
 function crimp(p,y,h){
  p.fillStyle=gradient(p,W,0,['#9c437c','#ffe1b0','#e780a9','#fff4d9','#f29cc4','#a14789'])
  p.fillRect(0,y,W,h)
  for(let i=0;i<W;i+=4){
   p.fillStyle='#57114377';p.fillRect(i,y,1.6,h)
   p.fillStyle='#fff8';p.fillRect(i+1.6,y,.9,h)
  }
  p.fillStyle='#fff9';p.fillRect(0,y,240,1)
  p.fillStyle='#46123899';p.fillRect(0,y+h-2,240,2)
 }
 const sheen=['#18072ca6','#fff9','#fff1','#57103722','#fff4','#fff0','#fff1','#fff8','#24062caa']
 const seal=layer(W,cut+6,p=>{
  p.fillStyle=gradient(p,W,24,['#b95993','#ffdfbe','#ff93ae','#ffebca','#c87cae'])
  p.fillRect(0,0,W,cut+6);crimp(p,0,19)
  p.fillStyle='#521344';p.textAlign='center';p.font='bold 13px sans-serif'
  p.fillText('T E A R   H E R E',115,42)
  for(const x of [21,30,201,210]){
   p.beginPath();p.moveTo(x,30);p.lineTo(x+7,36);p.lineTo(x,42)
   p.lineWidth=2;p.strokeStyle='#651549';p.stroke()
  }
  p.setLineDash([5,4]);p.beginPath();p.moveTo(0,53);p.lineTo(W,53);p.lineWidth=1;p.stroke()
 })
 const body=layer(W,H,p=>{
  p.fillStyle='#712663';p.fillRect(0,0,W,H)
  if(cover?.naturalWidth){
   const [x,y,w,h]=cover.box||[0,0,cover.naturalWidth,cover.naturalHeight]
   const sw=Math.min(w,h/1.17),sh=sw*1.17
   p.drawImage(cover,x+(w-sw)/2,y+(h-sh)/2,sw,sh,0,54,W,W*1.17)
  }
  p.fillStyle=gradient(p,0,H,['#350935','#5e19568a','#0000','#0000','#28052ec9','#290a36'])
  p.fillRect(0,0,W,H)
  p.textAlign='center';p.shadowColor='#260523';p.shadowBlur=7
  p.fillStyle='#fff3c4';p.font='italic bold 32px Georgia,serif';p.fillText('Starbinder',120,96)
  p.font='italic bold 26px Georgia,serif';p.fillStyle='white';p.fillText(title,120,296,214)
  p.font='bold 11px sans-serif';p.fillStyle='#ffdfab';p.fillText(pony?'MY LITTLE PONY    ·    5 CARDS':'W I N X   C L U B    ·    5   C A R D S',120,319,202)
  p.shadowBlur=0
  p.fillStyle=gradient(p,W,0,sheen);p.fillRect(0,0,W,H)
  for(let i=0;i<12;i++){
   const x=(i*79)%240,y=i%2?335:54
   p.fillStyle=i%3?'#fff2':'#22083540'
   p.beginPath();p.moveTo(x-8,y);p.lineTo(x+9,y);p.lineTo(x+(i%4-2)*8,y+(i%2?-1:1)*(24+i*3));p.fill()
  }
  crimp(p,337,27)
 })
 const back=layer(208,292,p=>{
  p.beginPath();p.roundRect(1,1,206,290,12);p.clip()
  p.fillStyle=gradient(p,190,275,['#412564','#832e86','#311850','#552a7e']);p.fillRect(0,0,208,292)
  p.strokeStyle=gradient(p,208,200,['#fff8db','#d58cba','#ffe8ac','#f4b6ea'])
  for(const inset of [2,8,12]){
   p.lineWidth=inset===2?4:1;p.beginPath();p.roundRect(inset,inset,208-2*inset,292-2*inset,10);p.stroke()
  }
  p.fillStyle='#ffdeae'
  for(const x of [26,182])for(const y of [26,266])star(p,x,y,8)
  p.save();p.translate(104,132)
  for(let i=0;i<6;i++){
   p.rotate(Math.PI/6);p.beginPath();p.ellipse(0,0,78,44,0,0,Math.PI*2);p.stroke()
  }
  star(p,0,0,44);p.fillStyle='#fff';star(p,0,0,25);p.restore()
  p.textAlign='center';p.font='italic bold 22px Georgia,serif';p.fillStyle='#fff2d5';p.fillText('Starbinder',104,242)
 })
 const edge=x=>cut+1.8*Math.sin(x*.48)+1.1*Math.sin(x*1.24)+.85*Math.sin(x*.19)
 function wrapper(drop,opening,split){
  g.translate(200,273+drop*435);g.rotate(-.15*drop);g.translate(-120,-182)
  const lip=x=>edge(x)+opening*(7+23*Math.sin(Math.PI*x/W))*smooth((split*W-x+10)/28)
  g.beginPath();g.moveTo(0,edge(0))
  for(let x=0;x<=W;x+=2)g.lineTo(x,lip(x))
  g.lineTo(W,H);g.lineTo(0,H);g.closePath();g.clip()
  g.drawImage(body,0,0,W,H)
  if(opening>0){
   g.beginPath()
   for(let x=0;x<=W;x+=2)g.lineTo(x,lip(x))
   for(let x=W;x>=0;x-=2)g.lineTo(x,lip(x)+opening*(4+9*Math.sin(Math.PI*x/W)))
   g.fillStyle=gradient(g,W,0,['#90769f','#fffeff','#bfb4d7','#fff','#8d77a6','#fff0cf']);g.fill()
  }
 }
 // The loose end bends upward while the unbroken seal stays fixed.
 function strip(split,flight){
  if(flight===1)return
  const tip=W*split
  g.save();g.translate(80+flight*370,91-flight*115)
  g.translate(W,cut);g.rotate(flight*.6);g.translate(-W,-cut)
  for(let x=0;x<W;x+=2){
   const u=Math.max(0,(tip-x)/W),rise=80*u+18*Math.sin(u*Math.PI)
   const y=edge(x),fold=1-.25*Math.sin(u*Math.PI)
   const left=x+u*u*38,width=2.6-.63*u
   g.drawImage(seal,2*x,0,4,y*2,left,y-rise-y*fold,width,y*fold+1)
   if(u>0){
    g.fillStyle='rgba(255,255,255,'+(.48*Math.sin(u*8)**6)+')'
    g.fillRect(left,y-rise-y*fold,width,y*fold)
    g.fillStyle='#fff5d7';g.fillRect(left,y-rise-1,width,2)
   }
  }
  g.restore()
 }
 return function frame(split,t){
  const fly=smooth(t/.37),open=smooth(split*1.5),drop=smooth((t-.18)/.85)
  const lift=smooth((t-.05)/.72),fan=smooth((t-.48)/.53),flip=smooth((t-1.19)/.31)
  g.setTransform(canvas.width/400,0,0,canvas.height/540,0,0);g.clearRect(0,0,400,540)
  const glow=g.createRadialGradient(200,226,10,200,226,221)
  glow.addColorStop(0,'rgba(255,199,124,'+(.25+.7*open)+')');glow.addColorStop(1,'#f2a9ff00')
  g.fillStyle=glow;g.fillRect(0,0,400,540)
  g.save();g.translate(200,273+drop*435);g.rotate(-.15*drop);g.translate(-120,-182)
  g.fillStyle=gradient(g,W,0,['#ffedd1','#705682','#261637','#9989a6','#ffefd9'])
  g.fillRect(1,cut,W-2,H-cut-3);g.fillStyle='#170d2b';g.fillRect(6,cut+6,W-12,H-cut-14)
  g.restore()
  // The sleeve hides the stack until its torn front drops below the cards.
  for(const pos of [-2,2,-1,1,0]){
   const spread=fan*(1-flip),side=Math.abs(pos)
   g.save()
   if(side)g.globalAlpha=1-flip
   g.translate(200+pos*(2+24*spread),298-91*lift+52*fan+side*(3+13*spread))
   g.rotate(pos*.132*spread)
   if(!side)g.scale((1+.075*fan)*Math.cos(flip*Math.PI/2),1+.075*fan)
   g.shadowColor='#0c032877';g.shadowBlur=15;g.shadowOffsetY=5
   g.drawImage(back,-104,-146,208,292);g.restore()
  }
  g.save();wrapper(drop,open,split);g.restore()
  strip(split,fly)
  if(split>0&&split<1){g.fillStyle='#fff8cf';star(g,80+split*W,148,11)}
  if(t>0&&t<1.4){
   g.fillStyle='#fff2b8'
   for(let i=0;i<18;i++){
    const u=clamp((t-i%4*.072)/1.1)
    star(g,200+Math.sin(i*7.8)*(63+130*u),161+15*(i%6)-180*u+215*u*u,Math.sin(Math.PI*u)*(3+i%6))
   }
  }
 }
}
const wrap=$('wrap'),pouch=$('pouch'),soundButton=$('audioToggle')
let ctx,playing,voice,busy=false,drag=null,paint,split=0,run=0
function audioReady(){
 if(s.muted)return
 try{
  ctx??=new (window.AudioContext||window.webkitAudioContext)()
  if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{})
 }catch{}
}
// A continuous low-pass rustle, then a softly struck F major chord.
function soundtrack(samples,rate,tearTime){
 let air=0,velvet=0
 const chord=[349.23,440,523.25]
 for(let i=0;i<samples.length;i++){
  const t=i/rate
  let value=0
  if(t<tearTime+.23){
   air+=.29*(Math.random()*2-1-air)
   velvet+=.24*(air-velvet)
   const envelope=Math.sin(Math.PI*t/(tearTime+.23))**2
   value=.085*velvet*envelope*(.8+.17*Math.sin(42*t)+.12*Math.sin(69*t))
  }
  for(let n=0;n<chord.length;n++){
   const age=t-tearTime-.2-.19*n
   if(age<=0)continue
   const phase=2*Math.PI*chord[n]*age
   const tone=Math.sin(phase)+.16*Math.sin(2*phase)*Math.exp(-4*age)
   value+=tone*(.056-.006*n)*(1-Math.exp(-36*age))*Math.exp(-3.3*age)
  }
  samples[i]=value*Math.min(1,(samples.length-i-1)/(.12*rate))
 }
}
function quiet(){
 if(!playing)return
 const now=ctx.currentTime
 voice.gain.setTargetAtTime(0,now,.012)
 playing.stop(now+.08);playing=null
}
function playPack(tearTime){
 audioReady()
 if(!ctx||s.muted)return
 try{
  quiet()
  const rate=24000,buf=ctx.createBuffer(1,Math.ceil((tearTime+2)*rate),rate)
  soundtrack(buf.getChannelData(0),rate,tearTime)
  const source=ctx.createBufferSource()
  source.buffer=buf;voice=ctx.createGain()
  source.connect(voice).connect(ctx.destination)
  source.onended=()=>{if(playing===source)playing=null}
  source.start();playing=source
 }catch{} // Keep the pack usable if sound is unavailable.
}
function labelAudio(){soundButton.textContent=s.muted?'Sound off':'Sound on';soundButton.setAttribute('aria-pressed',String(!s.muted))}
soundButton.onclick=()=>{s.muted=!s.muted;save();labelAudio();if(s.muted)quiet();else audioReady()}
function pack(){
 if(s.stars<5||busy||wrap.open)return
 audioReady();labelAudio();drag=null;split=0
 $('openHint').textContent='Swipe right along the seal or tap to open'
 $('skipPack').textContent='Skip animation · 5 ✦'
 $('cancelPack').disabled=false
 const id=++run,set=sets[s.edition],cover=get(set.fan[2])
 const image=new Image()
 image.box=pony?cover.art.slice(1):cover.box
 function render(){
  if(id!==run||busy)return
  paint=packScene($('packet'),image,set.name)
  paint(split,0)
 }
 image.onload=render
 image.src=pony?'pony/art/'+cover.art[0]+'.webp':cover.thumb||cover.art
 render()
 wrap.showModal();pouch.focus()
}
$('cancelPack').onclick=()=>{if(!busy)wrap.close()}
wrap.oncancel=e=>{if(busy)e.preventDefault()}
function finish(){
 if(!busy)return
 busy=false;run++;wrap.close();reveal()
}
$('skipPack').onclick=()=>{if(busy){quiet();finish()}else tear(true)}
function tear(skip){
 if(busy||!wrap.open||s.stars<5)return
 busy=true;drag=null
 $('cancelPack').disabled=true
 $('skipPack').textContent='Show cards now'
 $('openHint').textContent='Opening your pack…'
 const id=run,from=split,duration=.55*(1-from)
 drawPack(()=>{
  if(skip)return finish()
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){playPack(.04);return finish()}
  // Load the first face behind the wrapper so it is ready for the flip.
  if(pony)for(const {c} of pulls)sheet(c.art[0]).catch(()=>{})
  else {const first=new Image();first.src=pulls[0].c.art}
  playPack(duration)
  let start
  function animate(now){
   if(!busy||id!==run)return
   start??=now
   const t=(now-start)/1000
   if(t>=duration+1.5)return finish()
   const u=duration?Math.min(1,t/duration):1
   paint(from+(1-from)*u*(2-u),Math.max(0,t-duration))
   requestAnimationFrame(animate)
  }
  requestAnimationFrame(animate)
 })
}
pouch.onpointerdown=e=>{
 if(busy||!e.isPrimary||e.button!==0)return
 audioReady();pouch.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX}
}
pouch.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 split=Math.min(1,Math.max(0,e.clientX-drag.x)/(.6*pouch.clientWidth))
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)paint(split,0)
 if(split>=.94)tear(false)
}
pouch.onpointercancel=e=>{
 if(drag?.id!==e.pointerId)return
 drag=null;split=0;paint(0,0)
}
pouch.onpointerup=e=>{if(drag?.id===e.pointerId)tear(false)}
pouch.onclick=()=>tear(false)
