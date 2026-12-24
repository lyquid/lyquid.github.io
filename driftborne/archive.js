const $ = s => document.querySelector(s)
const edition = new URL(import.meta.url).search
const [data, exhibits] = await Promise.all(['collection', 'exhibitions'].map(async name => {
  const request = await fetch(name+'.json'+edition)
  if (!request.ok) throw Error(name)
  return request.json()
})).catch(error => {
  $('#main').innerHTML = '<p class="wrap">The collection could not be loaded. <a href="">Try again</a></p>'
  throw error
})
const families = {
  ocean: ['Ocean','A spiral the size of a continent curls around a pinhole of blue. Look through the gaps for islands traced in turquoise.'],
  earth: ['Earth-like','Follow the pale shelves along the coast, then trace the rivers inland. Fronts curl across the temperate latitudes.'],
  jungle: ['Jungle','Humid air rises over dark green land. Short shadows reveal the height of the brightest cloud tops.'],
  ice: ['Ice','Low sunlight draws the ridges of the frozen surface into relief.'],
  moon: ['Moon-like','Overlapping impacts preserve a history of collisions on an airless surface.'],
  mars: ['Mars-like','A thin line of light separates the ochre highlands from the black sky.'],
  desert: ['Desert','At the edge of daylight, the contours of a dry landscape emerge from the sand.'],
  obsidian: ['Obsidian','Dark crust fractures along luminous seams. Look for traces of heat on the night side.']
}
const difficult = {ocean:[50853,'Zorquelesh Trench'],earth:[57628,'Sanghelios Null'],jungle:[45975,'Mirzor-7']}
const views = {disk:'Full disk',crescent:'Crescent',limb:'Atmospheric limb',polar:'Over the pole',coast:'Geography · clear sky',weather:'Low orbit',sunrise:'Sunrise',sunset:'Sunset',storm:'Cloud tops',clear:'Disk · clear sky'}
const pad = n => String(n).padStart(2,'0')
const url = id => 'media/'+data.plates[id]
const thumb = id => 'small/'+id+'.webp'
const hero = ['ocean_42_weather','earth_42_limb','jungle_42_sunrise','obsidian_42_limb']
const dialog = $('dialog')
const main = $('#main')
let photos = [], current, slide = 0
const link = (id,title) => '<a href="#'+id+'">'+title+' <span>↗</span></a>'
const action = (id,title) => '<a class="action" href="#'+id+'">'+title+' <span>→</span></a>'
const options = (values, selected) => Object.entries(values).map(([v,label]) =>
  `<option value="${v}" ${String(selected)===v?'selected':''}>${label}</option>`).join('')
const world = (t,s) => data.worlds.find(w=>w.type===t && w.seed===+s)
const select = (id,label,values,selected) => `<label>${label}<select id="${id}">${options(values,selected)}</select></label>`
const table = rows => `<div class="table"><table>${rows.map((row,i)=>`<tr>${row.map(cell=>i?`<td>${cell}</td>`:`<th>${cell}</th>`).join('')}</tr>`).join('')}</table></div>`
const familyLinks = (page,t,types) => `<div class="families">${types.map(f=>`<a class="${f===t?'active':''}" href="#${page}/${f}">${families[f][0]}</a>`).join('')}</div>`
function photo(id, label) {
  return `<button class="plate" data-id="${id}"><img loading="lazy" decoding="async" src="${thumb(id)}" alt=""><span>${label}</span></button>`
}
function gallery(rows) { return `<div class="grid">${rows.map(r=>photo(...r)).join('')}</div>` }
function movie(id,poster,label) {
  return `<figure class="movie ${id==='electric'?'station':''}"><video controls loop muted playsinline preload="none" poster="${thumb(poster)}" aria-label="${label}"><source src="media/${id}.mp4" type="video/mp4"></video><figcaption>${label}</figcaption></figure>`
}
function compare([a,b,left,right]){
  return `<div class="comparison"><div class="split" style="--cut:50%">
    <img alt="${right}" src="${url(b)}"><img alt="${left}" src="${url(a)}">
    <i aria-hidden="true"></i><input aria-label="Reveal more of ${left}" type="range" min="0" max="100" value="50">
    </div><div class="legend"><a target="_blank" rel="noopener" href="${url(a)}">${left} ↗</a><a target="_blank" rel="noopener" href="${url(b)}">${right} ↗</a></div></div>`
}
function home(){
  const [type,,view] = hero[slide].split('_')
  return `<section class="hero"><img class="sky" src="${thumb(hero[slide])}" fetchpriority="high" alt="${families[type][0]} · ${views[view]}">
    <div class="wrap"><div class="tag">Driftborne &nbsp; / &nbsp; Development museum</div>
      <h1>The Archives</h1><p>A photographic history of a universe in the making, from the storms below to the stations above.</p>
      ${action('observatory','Enter the Observatory')}
    </div>
    <div class="credit"><span>${world(type,42).name}<small>${families[type][0]} &nbsp; · &nbsp; Seed 42</small></span>
    <button data-slide="-1" aria-label="Previous featured world">←</button><button data-slide="1" aria-label="Next featured world">→</button></div>
    </section>
    <section class="wrap" id="exhibitions"><div class="tag">Permanent collection</div><h2>Exhibitions</h2>
    <div class="rooms">${exhibits.map((e,i)=>`<a href="#${e.id}"><img loading="lazy" src="${thumb(e.cover)}" alt=""><small>${pad(i+1)} &nbsp; / &nbsp; ${e.status}</small><h3>${e.title} ↗</h3><p>${e.description}</p></a>`).join('')}</div>
    <p class="fine">Captured in Driftborne with Godot 4.8. Integrated features belong to the game’s development line. Historical studies show earlier work. Experimental features are under review and may change.</p></section>`
}
function intro(e){
  return `<div class="intro"><small><a href="#exhibitions">Exhibitions</a> &nbsp; / &nbsp; ${e.operation} &nbsp; · &nbsp; ${e.status}</small><h1>${e.title}</h1><p>${e.description}</p></div>`
}
function planets(t){
  const wet = t in difficult
  const w = world(t,42)
  return familyLinks('observatory',t,Object.keys(families))+`
    <div class="duet">${movie(t,'spin_'+t,'One revolution · 12 s · accelerated time')}
    <div><small>${families[t][0]} &nbsp; / &nbsp; Seed 42</small><h2>${w.name}</h2><p>${families[t][1]}</p>
    <p>Every world is procedural. A seed shapes geography and weather. Driftborne’s Godot 4.8 renderer creates every image without photographic planetary textures.</p>
    ${action('evolution/'+(wet?t:'ocean'),'Compare generations')}</div></div>
    <small>Photographic plates &nbsp; / &nbsp; 4K</small>
    ${data.worlds.filter(v=>v.type===t).map(v=>`<section class="album"><h3>${v.name} <small>${families[t][0]} · Seed ${v.seed}</small></h3>
      ${gallery(v.views.map(k=>[t+'_'+v.seed+'_'+k, k==='limb' && !wet?'At the limb':views[k]]))}</section>`).join('')}
    <p class="fine">The same four seeds were photographed in each family. Holding the seed fixed while changing the classification can give different worlds the same generated name. Clear-sky studies switch off the clouds to reveal the terrain.</p>
    ${wet?`<h2>From the station</h2><p>${w.name} · ${families[t][0]} · Seed 42</p>${gallery(['small_station1','medium_station0','massive_station2'].map((v,i)=>[t+'_'+v,['Small station','Medium station','Massive station'][i]]))}`:''}
    <div class="end">${link('evolution','The evolution of worlds')}${link('engineering/'+(wet?t:'ocean'),'Cloud laboratory')}</div>`
}
function evolution(t){
  const seeds = data.worlds.filter(v=>v.type===t).map(v=>[v.seed,v.name+' · '+v.seed])
  const [id,name] = difficult[t]
  seeds.push([id,name+' · '+id+' (survey)'])
  return `<div class="intro"><small>${link('observatory/'+t,'Observatory')} &nbsp; / &nbsp; Genesis · Tempest · Integrated</small><h1>The evolution of worlds</h1>
    <p>Drag across the photograph. The camera, star, exposure and seed stay fixed. Genesis redraws the coast. Tempest changes the light inside the clouds.</p></div>`
    +action('cumulus/'+t,'Continue to Cumulus')+familyLinks('evolution',t,Object.keys(difficult))+
    `<div class="controls">${select('seed','World',Object.fromEntries(seeds),42)}<div id="view"></div>
    ${select('pair','Generations',{bc:'Genesis → Tempest',ab:'Original → Genesis',ac:'Original → Tempest'},'bc')}</div>
    <div id="comparison"></div><p class="fine">Original v26 is historical. Genesis v30 shapes the terrain at both cloud settings. Tempest powers the default Medium setting. Select a caption to open the original capture. The additional survey seed uses reduced settings, with no drainage or starfield in Tempest.</p>
    <div class="end">${link('observatory/'+t,'Return to the planets')}${link('engineering/'+t,'The engineering record')}</div>`
}
function refresh(t,reset=false){
  const s = +$('#seed').value
  const allowed = s===42?['weather','disk','limb','crescent','polar','clear','coast']:s===difficult[t][0]?['disk']:['weather','disk']
  if(reset) $('#view').innerHTML = select('angle','View',Object.fromEntries(allowed.map(k=>[k,views[k]])),allowed[0])
  const key = '_'+t+'_'+s+'_'+$('#angle').value
  const [a,b] = $('#pair').value
  const titles = {a:'Original · v26',b:'Genesis · v30',c:'Tempest'}
  $('#comparison').innerHTML = compare([a+key,b+key,titles[a],titles[b]])+gallery(['a','b','c'].map(k=>[k+key,titles[k]]))
}
function lab(t){
  const items = ['Coverage','Density','Regime','Cloud height','Edge erosion','Optical depth'].map((v,i)=>['field'+(i+1),v])
  const methods = ['A · Enhanced hybrid','B · Optical columns','C · Density volume','D · Occupancy bounds','E · Selective storms']
  return familyLinks('engineering',t,Object.keys(difficult))+`
    <div class="album"><small>${world(t,42).name} · ${families[t][0]} · Seed 42</small><h2>Inside a storm</h2>
    <p>Genesis places the storm. Tempest maps how much light passes through each column of cloud. Cumulus gives the towers height. Zenith lets players switch between Tempest at Medium and Cumulus at High. The five studies below show earlier research.</p>
    ${compare([t+'_method0',t+'_method1','Hybrid','Optical columns'])}
    ${gallery(methods.map((v,i)=>[t+'_method'+i,v]))}
    <details open><summary>Weather fields and illumination</summary>
    ${gallery(items.concat([['profiles','Packed volume and occupancy'],['clouds','Isolated clouds'],['direct','Direct light'],['shadow','Internal transmission'],['footprint','Surface shadows'],['without_air','Without atmosphere'],['composite','Final composition']]).map(([k,v])=>[t+'_'+k,v]))}</details>
    <details><summary>Geography, atmosphere and storage</summary>
    <p>The generator finds the nearest shore across a sphere, including across the map seam. That distance shapes shelves and coastal weather. A separate atmospheric shell scatters starlight along the line of sight, giving the horizon its luminous edge.</p>
    <p>The cloud volume test uses eight height samples. An occupancy map rules out empty samples. It does not measure distance to a cloud boundary. Across 18 matched captures the bounded and unbounded output hashes agreed. The Medium renderer uses optical columns and a relief map. Both are stored with the planet.</p>
    <h3>Esheshesh Trench · Ocean 42</h3><p>Column resolution studies. The largest map costs four times as much texture memory as the middle one.</p>
    ${gallery([['res2048','2K · 10.7 MiB'],['res4096','4K · 42.7 MiB'],['res8192','8K · 170.7 MiB']])}</details>
    <h2>One hundred skies</h2><p>The first four disks in each sheet use full generation at seeds 42, 0, 12345 and 1157524082. The remaining 96 start at 39200, adding 271 each time in reading order. Those survey disks use 768² fields, 2K clouds, a shared palette per family and omit rivers and stars.</p>
    ${gallery([['survey_ocean','Ocean'],['survey_earth','Earth-like'],['survey_jungle','Jungle']])}
    <h2>Rendering time</h2></div>`
}
function cloudViews(e,t){
  return t==='ocean'?e.clouds.poses:{...e.clouds.poses,storm:'Close pass',eye:'Above the low',oblique:'Across the low'}
}
function clouds(e,t) {
  const {cuts, diagnostics, samples} = e.clouds
  const poses = cloudViews(e,t)
  const seeds = Object.fromEntries([42,0,12345].map(s=>[s,world(t,s).name+' · '+s]))
  const photos = ['oblique','dusk','storm','weather','limb','disk'].map(k=>['cu_4k_'+t+'_42_'+k,poses[k]])
  const detail = Object.entries(samples).flatMap(([k,name])=>[['cu_sample_'+k,name],['cu_slice_'+k,name+' · vertical section']])
  return intro(e)+familyLinks('cumulus',t,Object.keys(difficult))+
    `<div id="sky-controls" class="controls">${select('planet','World · seed',seeds,42)}
    <div id="pose"></div><div id="before"></div><div id="after"></div></div>
    <div id="sky-pair"></div><p class="fine">Drag to compare. Open either caption for the full image. The camera, star and exposure stay fixed. These photographs show Cumulus before Zenith refined the High setting. Titan and the lettered prototypes are research tools. ${link('zenith','Compare the integrated Medium and High settings')}</p>
    <h2>Above the storm</h2><p>${world(t,42).name} · ${families[t][0]} · seed 42 · Cumulus in 4K</p>${gallery(photos)}
    <h2>At cloud level</h2><p>Ocean · seed 42. Six details cut directly from the 4K photographs. Watch how one summit casts a shadow across the next.</p>
    <div class="controls" id="cuts">${select('detail','Field of view',cuts,'wall')}
    ${select('versions','Compare',{ce:'Tempest → Cumulus',cr:'Tempest → Titan',re:'Titan → Cumulus'},'ce')}</div>
    <div id="cut-pair"></div>
    <div class="duet">${movie(...e.video)}<div><small>One turn &nbsp; / &nbsp; Ocean</small>
    <h2>The moving sky</h2><p>Watch the cloud banks drift across the islands. High ice moves separately from the denser clouds beneath it. The seed sets the geography and weather. All photographs come from Godot 4.8, without photographic textures.</p></div></div>
    <details class="cloud-lab" id="laboratory"><summary>Cloud laboratory · rendering and performance</summary>
    <h2>Titan</h2><p>Each ray passes through clouds that grow at different heights. A second ray traces a path towards the star. The towers above it can block the light. These four studies use longer calculations than the game can afford each frame.</p>
    ${gallery(['storm','oblique','weather','dusk'].map(k=>['cu_ref_'+k,poses[k]+' · reference · 4K']))}
    <h2>From the laboratory to orbit</h2><p>In the first comparison choose Ocean, seed 42, then the close pass or the oblique view to try every prototype. A and B shorten the rays. B also reduces the whole frame before enlarging it. C flattens the storm into a single surface. D restores depth but leaves bands on the slopes.</p>
    <p>Cumulus records thickness, height, exposure to open sky and a separate veil of ice. It rebuilds the cloud along the line of sight and checks for shadows as the light moves. The smallest edges still look softer than Titan’s.</p>
    ${table(e.measurements)}<p class="fine">${e.notes}</p>
    <h2>Profiles of a storm</h2><p>Ocean · seed 42. The first pair uses the planet’s weather. The next four isolate individual families. Each section cuts through the storm from the surface to the high ice, with height exaggerated.</p>
    ${gallery(detail)}<h2>Following the light</h2>${gallery(diagnostics)}
    </details><div class="end">${link('observatory/'+t,'Observatory')}${link('engineering/'+t,'Engineering Archives')}</div>`
}
function mountClouds(e,t) {
  const {models} = e.clouds
  const poses = cloudViews(e,t)
  function update(reset=false) {
    const seed = $('#planet').value
    if(reset) {
      const angles = seed==='42'?poses:{weather:poses.weather,disk:poses.disk}
      $('#pose').innerHTML = select('sky-angle','View',angles,Object.keys(angles)[0])
    }
    const key = t+'_'+seed+'_'+$('#sky-angle').value
    const id = m => seed!=='42' && ['a','b','c'].includes(m) ? m+'_'+key : 'cu_'+key+'_'+m
    const available = Object.fromEntries(Object.entries(models).filter(([m])=>data.plates[id(m)]))
    const left = $('#left-sky')?.value, right = $('#right-sky')?.value
    const a = available[left]?left:'c', b = available[right]?right:'e'
    if($('#left-sky')?.options.length!==Object.keys(available).length) {
      $('#before').innerHTML = select('left-sky','Left',available,a)
      $('#after').innerHTML = select('right-sky','Right',available,b)
    }
    $('#sky-pair').innerHTML = compare([id(a),id(b),models[a],models[b]])
  }
  $('#sky-controls').onchange = ev=>update(ev.target.id==='planet')
  update(true)
  function crop() {
    const [a,b] = $('#versions').value
    const stem = 'cu_'+$('#detail').value+'_'
    $('#cut-pair').innerHTML = compare([stem+a,stem+b,models[a],models[b]])
  }
  $('#cuts').onchange = crop
  crop()
}
function room(e,t){
  if(e.clouds) return clouds(e,t)
  const c = e.comparisons
  const feature = ['observatory','engineering'].includes(e.id)?action('cumulus/'+(t in difficult?t:'ocean'),'Cumulus · Inside the eyewall')+action('zenith','Zenith · Two skies, one storm'):''
  return intro(e)+feature+(e.id==='observatory'?planets(t):'')+(e.id==='engineering'?lab(t):'')+
    (c?`<div class="controls">${select('study','Comparison',c.map(v=>v[2]+' → '+v[3]),0)}</div><div id="studyview">${compare(c[0])}</div>`:'')+
    (e.video?movie(...e.video):'')+(e.photos?gallery(e.photos):'')+
    (e.measurements?table(e.measurements):'')+
    (e.notes?`<p class="fine">${e.notes}</p>`:'')+
    (e.legacy?'<h2>Scientific legacy</h2>'+e.legacy.map(text=>'<p>'+text+'</p>').join(''):'')+
    (e.history?`<h2>Historical studies</h2>`+gallery(e.history):'')+
    (e.links||[]).map(([title,href])=>`<a class="action" href="${href}">${title} ↗</a>`).join('')+
    (e.id==='engineering'?`<h2>A world resumed</h2><p>A fresh game saved its Ocean world at tick 97. A second process read the planet back in 2.01 seconds including session restoration, with the same weather phases before the next tick.</p>${gallery([['live','The Trilobite Trench · Ocean · seed tempest-1']])}`:'')
}
function render(){
  const [page,kind] = location.hash.slice(1).split('/')
  const e = exhibits.find(x=>x.id===page)
  const t = Object.hasOwn(page==='observatory'?families:difficult,kind)?kind:'ocean'
  const section = page==='evolution'?evolution(t):e?room(e,t):''
  const next = exhibits[(exhibits.indexOf(e)+1)%exhibits.length]
  document.title = 'Driftborne — '+(e?.title||(page==='evolution'?'The evolution of worlds':'The Archives'))
  $('#menu').open = false
  dialog.close()
  main.innerHTML = section?`<article class="wrap">${section}<div class="end">${link('exhibitions','All exhibitions')}${link(next.id,'Next · '+next.title)}</div></article>`:home()
  if(page==='evolution'){
    refresh(t,true)
    $('.controls').onchange = ev=>refresh(t,ev.target.id==='seed')
  }
  if(e?.clouds) mountClouds(e,t)
  if(e?.comparisons) $('#study').onchange = ev=>$('#studyview').innerHTML=compare(e.comparisons[ev.target.value])
  main.focus({preventScroll:true})
  if(page==='exhibitions') $('#exhibitions').scrollIntoView()
  else window.scrollTo(0,0)
}
function show(index){
  current = (index+photos.length)%photos.length
  const button = photos[current]
  const image = $('#viewer img')
  image.classList.remove('zoom')
  image.src = $('#original').href = url(button.dataset.id)
  $('#caption').textContent = image.alt = button.textContent
  if(!dialog.open) dialog.showModal()
}
main.oninput = ev=>{
  if(ev.target.type==='range') ev.target.parentElement.style.setProperty('--cut',ev.target.value+'%')
}
main.onclick = ev=>{
  const button = ev.target.closest('button')
  if(!button) return
  if(button.dataset.slide){
    slide = (slide+hero.length+Number(button.dataset.slide))%hero.length
    $('.hero').outerHTML = home().split('<section class="wrap"')[0]
    $('[data-slide="'+button.dataset.slide+'"]').focus({preventScroll:true})
  }else if(button.dataset.id){
    photos = [...main.querySelectorAll('.plate')]
    show(photos.indexOf(button))
  }
}
$('#close').onclick = ()=>dialog.close()
$('#prev').onclick = ()=>show(current-1)
$('#next').onclick = ()=>show(current+1)
$('#viewer img').onclick = ev=>ev.target.classList.toggle('zoom')
dialog.onkeydown = ev=>{
  if(ev.key==='ArrowRight') show(current+1)
  if(ev.key==='ArrowLeft') show(current-1)
}
$('#contents').innerHTML = exhibits.map(e=>link(e.id,e.title)).join('')+link('evolution','The evolution of worlds')
document.addEventListener('click',ev=>{
  if(!ev.target.closest('#menu summary')) $('#menu').open = false
  const anchor = ev.target.closest('a')
  if(anchor && anchor.hash && anchor.hash===location.hash) render()
})
addEventListener('hashchange',render)
if(location.search==='?preview=mobile' && self===top){
  document.body.innerHTML='<iframe title="Phone layout" width="390" height="844" style="border:0;display:block;margin:auto" src="./"></iframe>'
  $('iframe').src = './'+location.hash
}else render()
