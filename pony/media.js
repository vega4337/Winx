// Each WebP sheet holds up to 16 scans. Only decode pages visible in this collection.
const sheets=new Map()
function sheet(n){
 if(sheets.has(n))return sheets.get(n)
 const promise=new Promise((resolve,reject)=>{
  const im=new Image()
  im.onload=()=>resolve(im)
  im.onerror=()=>{sheets.delete(n);reject(new Error('Sheet '+n+' unavailable'))}
  im.src='pony/art/'+n+'.webp'
 })
 sheets.set(n,promise)
 if(sheets.size>5)sheets.delete(sheets.keys().next().value)
 return promise
}
function ponyImage(c,back=false){
 return '<pony-card role="img" aria-label="'+(back?c.backLabel:c.name+' '+c.number)+'" data-id="'+c.id+'" data-side="'+(back?'back':'art')+'"></pony-card>'
}
const visibleCards=new IntersectionObserver(entries=>{
 for(const entry of entries)if(entry.isIntersecting){
  visibleCards.unobserve(entry.target)
  entry.target.draw()
 }
},{rootMargin:'120px'})
class PonyCard extends HTMLElement{
 connectedCallback(){visibleCards.observe(this)}
 disconnectedCallback(){visibleCards.unobserve(this)}
 async draw(){
  if(!this.isConnected||this.firstChild)return
  const [n,x,y,w,h]=get(this.dataset.id)[this.dataset.side]
  try{
   const page=await sheet(n)
   if(!this.isConnected||this.firstChild)return
   const tile=document.createElement('canvas')
   tile.width=w;tile.height=h
   tile.getContext('2d').drawImage(page,x,y,w,h,0,0,w,h)
   this.append(tile)
  }catch{
   if(!this.isConnected)return
   this.textContent='Tap to reload'
   this.onclick=e=>{e.stopPropagation();this.onclick=null;this.textContent='';this.draw()}
  }
 }
}
customElements.define('pony-card',PonyCard)
function inspectPony(id,back){
 const full=$('zoom')
 full.innerHTML='<button onclick="this.parentElement.close()">Close</button>'+ponyImage(get(id),back)
 full.showModal()
 full.onclose=()=>full.replaceChildren()
}
