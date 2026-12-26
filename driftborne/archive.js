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
      <a class="mo-feature" href="#monolith"><img src="${thumb(monolith.cover)}" alt="">
        <span><small>Featured · ${monolith.operation}</small>${monolith.title} ↗</span></a>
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
// The Art of Survival shares the Archives catalogue, routes, viewer and allowlisted media.
const chapters = [
  ['opening','The Art of Survival'], ['origins','A fragmented universe'], ['visions','Two visions'],
  ['airframe','Airframe'], ['construction','Building a station'], ['inhabitants','Machines and inhabitants'],
  ['command','The command system'], ['lights','When the lights go out'], ['review','Apotheosis'],
  ['epilogue','One universe']
]
const roman = ['Prologue','I','II','III','IV','V','VI','VII','VIII','Epilogue']
const monolith = exhibits.find(e=>e.id==='monolith')
const prints = new Map([...monolith.photos,...monolith.history].map(([id,...spec])=>[id,spec]))
const pairsFor = group => monolith.comparisons.filter(pair=>pair[4]===group)
let leaveMonolith

function printImage(id, large=false) {
  const [cap,w,h] = prints.get(id)
  const responsive = large && w>1600 ? `srcset="${thumb(id)} 1600w, ${url(id)} ${w}w" sizes="100vw"` : ''
  return `<img width="${w}" height="${h}" style="aspect-ratio:${w}/${h}" ${responsive} ${id==='mo_arrival'?'fetchpriority="high"':'loading="lazy" decoding="async"'} src="${thumb(id)}" alt="${cap}">`
}
function printButton(id, label, content='', style='') {
  const [cap,w,h] = prints.get(id)
  return `<button class="plate ${style}" data-id="${id}" data-caption="${cap} · ${w} × ${h}" aria-label="${label||cap} · Enlarge${label?' · '+cap:''}">${content}<span>${label||cap}</span></button>`
}
const printsOf = (names,style='')=>`<div class="mo-prints ${style}">${names.split(' ').map(k=>printButton('mo_'+k,'',printImage('mo_'+k,k==='farewell'))).join('')}</div>`
function splitPrint([a,b,left,right,group,subject]){
  const [,w,h] = prints.get(a)
  return `<div class="mo-pair" style="--ratio:${w}/${h}">
    <div class="split">${printImage(b)}${printImage(a)}<i aria-hidden="true"></i>
      <input type="range" min="0" max="100" value="50" aria-label="${subject}. Reveal ${left} on the left or ${right} on the right" aria-valuetext="50% ${left}, 50% ${right}">
    </div>
    <div class="mo-legend">${printButton(a,left)}${printButton(b,right)}</div>
  </div>`
}
function study(group, label) {
  const pairs=pairsFor(group)
  return `<div class="mo-study" data-group="${group}" role="group" aria-label="${label}">
    ${pairs.length>1?`<div class="mo-choices">${pairs.map((p,i)=>`<button type="button" aria-pressed="${i===0}" data-pair="${i}">${p[5]}</button>`).join('')}</div>`:''}
    <div class="mo-stage" aria-live="polite">${splitPrint(pairs[0])}</div>
  </div>`
}
function chapter(i,headline=chapters[i][1]){
  return `<section class="mo-part" id="mo-${chapters[i][0]}" tabindex="-1" aria-labelledby="mo-h${i}">
    <div class="mo-kicker">${i<9?'Chapter ':''}${roman[i]}</div><h2 id="mo-h${i}">${headline}</h2>`
}
const swatches = paints=>`<ul class="mo-paints">${paints.map(([color,name])=>`<li><i style="background:#${color}"></i>${name}<small>#${color}</small></li>`).join('')}</ul>`

function survival(e) {
  return `
  <div id="mo-opening" class="mo-front" tabindex="-1">
    ${printImage(e.cover,true)}
    <div class="mo-cover">
      <div class="mo-kicker">${e.operation}</div>
      <h1>The Art of <br><em>Survival</em></h1>
      <p>${e.subtitle}</p>
      <div class="mo-door"><a href="#monolith/introduction">Enter exhibition ↓</a><a href="#monolith/film">Watch film · 01:19</a></div>
    </div>
    ${printButton(e.cover,'Orbital pass · 4K','','mo-enlarge')}
  </div>
  <div class="mo-index" role="navigation" aria-label="Exhibition chapters">
    <a href="#monolith">Monolith</a>
    <div class="mo-numbers">${chapters.slice(1).map(([id,title],i)=>`<a href="#monolith/${id}" aria-label="${roman[i+1]} · ${title}" title="${title}">${roman[i+1]}</a>`).join('')}</div>
    <label><span class="mo-sr">Go to chapter</span><select id="mo-jump">${chapters.map(([id,title],i)=>`<option value="${id}">${i?roman[i]+' · ':''}${title}</option>`).join('')}</select></label>
    <a href="#monolith/film">Film</a>
  </div>
  <div class="mo-lead" id="mo-introduction" tabindex="-1"><p>A door is a few pixels wide. On one side, four people are still breathing. On the other, the air is escaping.</p>
    <div><div class="mo-kicker">${e.status} · Independent review</div><p>Airframe is Driftborne’s selected artistic direction. ${e.integration}</p></div>
  </div>
  ${chapter(1)}
    <p>Driftborne could already grow a station, send a probe into orbit and put a crew to work. Each system had developed its own way of drawing the world. What would bring them together?</p>
    <p class="mo-note">Drag the divider or use the arrow keys. Select either label to inspect the full photograph.</p>
    ${study('origin','Original Driftborne and reviewed Airframe')}
    <p class="mo-caption">The same generated station at the same instant, in Godot 4.8. Watch the doors as you slide. Every opening stays put.</p>
    ${printsOf('oldhauler oldmachine olddrone oldprobe','four')}
    <div class="mo-columns"><h3>One deck, many scales</h3><p>A tiny pixel figure carried a font symbol past a sharply drawn machine. The probe had its own proportions and shading. Purple station windows gave way to teal mission controls. The mismatched edges and scales made it hard to judge the size of a hand, a tool or a door.</p></div>
  </section>
  ${chapter(2)}
    <p>Astra and Claude worked independently from the same starting point. Both began with a question about a wall. What should you see when the roof comes off?</p>
    <div class="mo-twins"><div><h3>Tideworks <small>Astra</small></h3>
      <p>A ship built for repair. Light enamel sits in a dark rubber seal. Twin orange tabs tell you where to pull. The same small releases turn up at the probe cradle. Mint readings stand clear of the blue steel.</p>
      ${swatches([['23323a','Seal'],['485a61','Deck'],['c3c6b7','Enamel'],['f47239','Release'],['6cf3d7','Signal']])}</div>
      <div><h3>Airframe <small>Claude</small></h3>
      <p>A pressure vessel in section. Look through the pale lining into a primed frame full of tanks and cable runs. Gold foil faces space. Across a room of muted metal, a pair of orange shoulders gives away the crew.</p>
      ${swatches([['2a2f30','Carbon'],['96a660','Primer'],['bdbbae','Liner'],['cf9a43','Foil'],['dd6a2c','Suit']])}</div>
    </div>
    ${study('visions','The two original Monolith studies')}
    <p class="mo-caption">Historical studies · Both playable submissions, with the same layout, camera, lighting mode and simulation step. In the quarters, one crew member is asleep.</p>
    <div class="mo-aside">${study('suits','The two crew designs')}<div><h3>Who’s at the door?</h3>
      <p>Tideworks gives the figure a broad helmet and a reflective visor. In the pressurised passages of Airframe the crew go bareheaded. You can see the different cuts of their hair.</p>
      <p class="mo-note">Two details from matching 4K photographs. At the junction, look for the way each suit frames a load of scrap.</p></div></div>
    <h3>A shift aboard Tideworks</h3>
    ${printsOf('tidelab tideflight tidealarm','three')}
    <details><summary>Open the sketchbooks · Six early directions</summary>
      <p>Astra staged three rooms in Godot. Kiln packed the wall with metalwork. Halo softened the corners. The third study put a replaceable cover over a dark recess.</p>
      ${printsOf('sketchkiln sketchhalo sketchtideworks','three')}
      <p>Claude tested three working kits on the same passages. The orange of Cassette and the amber lamps of Sodium lend warmth to the deck. In Airframe, that colour is available for a warning.</p>
      ${printsOf('cassette sodium airframe','three')}
    </details>
  </section>
  ${chapter(3)}
    <p>The owner chose Airframe. Its construction made sense from the hull down to a hinge. A common set of Blender models carried the same materials into the machines, the spacecraft and their portraits. Even the command windows looked built for this vessel.</p>
    ${printsOf('section','wide')}
    <div class="mo-columns"><h3>Seven materials <br>and signals</h3><p>Follow the gold edge. It stops where two rooms share a wall. Behind the foil, olive ribs carry the load. A pale liner faces the crew. The brightest painted line on the floor is a way home.</p></div>
    ${swatches([['96a660','Olive primer'],['bdbbae','Pressure liner'],['cf9a43','Thermal foil'],['2a2f30','Composite'],['b4b8b6','Machined metal'],['dd6a2c','Crew orange'],['c7d17c','Guidance']])}
    <p class="mo-caption">Paint samples before lighting. The lamp, viewing angle and finish change what reaches the eye.</p>
    <div class="mo-film" id="mo-film" tabindex="-1">
      <div class="mo-kicker">Exhibition film · 01:19 · Silent</div><h3>One shift</h3>
      <video controls playsinline muted preload="none" aria-label="${e.video[2]}" poster="${thumb(e.video[1])}"><source type="video/mp4" src="media/${e.video[0]}.mp4"></video>
      <div class="mo-cues">${[[0,'Approach'],[8,'Crew'],[19,'Build'],[33,'Command'],[44,'Launch'],[49.5,'Breach'],[63,'Blackout'],[71,'Pull back']].map(([t,name])=>`<button data-seek="${t}">${name}</button>`).join('')}</div>
      <p class="mo-caption">Twelve separate takes from the reviewed game. The camera follows scripted paths. Construction runs at 32× from 00:22, then 24× from 00:28 to 00:33. All other shots run at normal speed.</p>
      <div class="mo-still">${printButton(e.video[1],'Open film poster · 4K')}</div>
      <details><summary>Film description</summary><p>The camera closes in on a lit passage. A worker carries scrap past a workshop. Machines start up. A room takes shape beyond the wall. The mission planner opens a contact report. A probe leaves its clamps. A corridor turns red as the hull opens. White sparks mark the repair. Lamps fall to amber and go out. The camera pulls back until the crew disappear into the floor plan.</p></details>
    </div>
  </section>
  ${chapter(4,'Manufactured, cell by cell')}
    <p>Every station here began as a different floor plan. The simulation decides where a person can stand and which walls hold air. Artists supply the parts and the rules for joining them. Extend a room or open a door and the station assembles its new edges on the spot.</p>
    ${printsOf('cluster ring cross spine','two')}
    <div class="mo-columns"><h3>How a wall <br>turns a corner</h3><div>
      <p>Each quarter of a wall cell looks at the two neighbours beside it and the diagonal between them. Eleven shapes, rotated to fit, cover straight runs, corners and junctions. Pipes meet at hubs. Thick walls have room for tanks.</p>
      <p>Two sets of texture sheets, called atlases, store the paint and surface finish of these parts. As a lamp moves, the game reads the direction and roughness of each surface. A pipe catches a highlight while a rubber seal stays dull. In engineering, open grates break up the tread plate. Across the passage, warm panels line the bunks.</p>
    </div></div>
    <div class="mo-aside">${study('density','Texture density study')}<div><div class="mo-kicker">Specimen · Battery</div><h3>Count the bolts</h3>
      <p>One cell still measures 32 game units across. A texel is a point in the painted image. At 32 texels the treads blur. At 128 the fasteners resolve. Doubling that again costs four times the texture memory for a small gain in the bolt slots.</p>
      <p class="mo-note">Original Airframe test crops. The final kit uses 128 texels per cell for structure and 256 for people, drones and loose objects.</p></div></div>
    <h3>A new room opens</h3><p>A rectangular order goes out. Drones carry plate to the rim, finish the floor and open the new space to the crew. The wall rules run again each time the footprint changes.</p>
    ${study('build','A sandbox construction order')}
    ${printsOf('raise lay','two')}
    <p class="mo-caption">Intermediate stages of the same order. The sandbox was stocked for the build.</p>
  </section>
  ${chapter(5)}
    <p>At ordinary zoom a person occupies less than half the width of one cell. Find the orange shoulders. Then look at what those hands can carry.</p>
    ${printsOf('full','wide')}
    ${printsOf('walk haul install pilot eat work','six')}
    <p class="mo-caption">Six moments from the crew’s working day. The stride follows distance travelled. A carried part sits between the hands.</p>
    <div class="mo-columns"><h3>The machine shop</h3><p>Everything is drawn straight down. A rim overlaps a housing. A dark seam sets the housing above its skid. That small shadow gives a sense of height without hiding the deck behind the machine.</p></div>
    ${printsOf('fabricator refinery life_support battery cargo nutrient_processor solar bed probe_bay construction_bay park drone','four')}
    <div class="mo-aside">${study('kit','Probe fitting')}<div><div class="mo-kicker">Flight hardware</div><h3>From clamp to orbit</h3>
    <p>Look inside the cradle. Modules fill sockets on the probe. The same instruments rotate with it in flight. The warning mark on a damaged craft stays upright.</p>
    ${printsOf('damage depart','two')}</div></div>
    ${printsOf('flying','wide')}
    <p class="mo-caption">The fitting study stages the equipment and damage. The departure follows a launch order in the game.</p>
  </section>
  ${chapter(6)}
    <p>On the deck, chartreuse leads you through a passage. At the console, it tells you where the next keypress will land. One generated theme gives the title, toolbars and flight planner a common vocabulary.</p>
    ${study('command','Interface before and after')}
    <p class="mo-caption">Original and reviewed interfaces at 2560 × 1440. Each pair opens the same screen. The title artwork and panel layouts change with the design.</p>
    <h3>From an order to a record</h3><p>Choose a bay in the fleet list. The planner lists travel time and energy for each destination, then puts two prospects side by side. Once a probe returns, its flight record stays in the archive.</p>
    ${printsOf('fleet intel oracle archive','two')}
    <div class="mo-columns"><h3>Eight ways to <br>say “breach”</h3><p>A short task line had to fit beside a name and a number. IBM Plex Sans Condensed was the narrowest face that could also spell the crew’s names and set O₂. Its partner Plex Mono keeps the digits still as the clock runs.</p></div>
    ${printsOf('type-comparison lab-icons','two')}
    <p class="mo-caption">The type trial included Plex, Rajdhani, Barlow, Saira, Inter, Space Grotesk, B612 and Xolonium. The icon study shows how tools and warnings keep their outlines at several sizes.</p>
    <details><summary>Inside the interface · Parts, portraits and alerts</summary>
      <p>The same models supply the pictures on equipment lists and the objects on the deck. A common set of rows, meters and buttons carries the labels through each window. A triangle asks for attention. An octagon means act now.</p>
      ${printsOf('lab-pictures tools recipes lab-controls notice','two')}
    </details>
  </section>
  ${chapter(7)}
    <p>The first sign is a change in the pools of light. The next is a line of red running down one corridor.</p>
    ${study('alarm','Full power and emergency lighting')}
    <p class="mo-caption">R-HRC · A break in the path and an octagon point to the hole. When the main lights fail, the thin guidance strip still traces the turn.</p>
    ${printsOf('watch oxygen','two')}
    <h3>Five states of the same grid</h3><p>Follow the lamps from normal power through two stages of load shedding. A breach opens in the depleted station. The batteries empty while the alarm is still active.</p>
    ${study('power','R-HRC and Classic lighting at ordinary zoom')}
    <p class="mo-caption">Same camera at 1×. R-HRC carries light across nearby surfaces. Classic draws simpler pools from the same lamp positions. The breach advances the scene by twenty steps in both runs.</p>
    <h3>On the far side</h3>
    ${study('orbit','Exterior illumination at two orbital positions')}
    <p class="mo-caption">One bay at two staged positions in the same orbit. The planet cuts off direct sunlight. The lamps inside are still on.</p>
  </section>
  ${chapter(8)}
    <p>After the selection, Astra returned as an independent reviewer. The smallest changes mattered most in the dark.</p>
    <div class="mo-aside">${study('crew','Crew readability before and after review')}<div><h3>Read the person</h3>
      <p>Nova Walters is sleeping. The new row names the need, gives her sleep reading as 42% and adds a caution triangle. All four people still fit, at a cost of 59 display pixels.</p>
      <p class="mo-note">First Airframe and Apotheosis · Same crew, same instant. These crops keep the panel anchored at the bottom.</p></div></div>
    <div class="mo-aside">${study('beam','Classic flashlight before and after review')}<div><h3>Light the way</h3>
      <p>The torch was on in both photographs. Raising the light source by one cell let its cone reach the textured deck. The walls remain dark.</p>
      <p class="mo-note">Classic · Paused at 4× with identical light energy. The correction affects this lighting mode.</p></div></div>
    <h3>One press of Enter</h3><p>Focus the first crew card and press Enter. The highlight confirms the selection in the reviewed version. Keyboard focus also brings off-screen rows into view.</p>
    ${study('enter','Selection after pressing Enter')}
    <h3>Where the wall was</h3>
    ${study('patch','An intact, broken and patched wall')}
    <p class="mo-caption">Three stages in the reviewed build. The drill triggers a breach and a repair. Pressure tape marks a seal. The review also corrected a later case, when rebuilding the room removed the wall but left its tape behind.</p>
    <div class="mo-proof"><h3>What the review established</h3>
      <p>All 47 regression checks and all 23 simulation checks passed. The survey covered 120 generated stations and 100 altered ones. The interface was checked at five display sizes from 1080p through 4K.</p>
      <p>The new textures used about 26 MiB more memory. The menu took an extra 337 ms to appear. On a Massive station, median CPU time rose by about 0.063 ms per frame.</p>
      <p class="mo-note">Two checkpoint defects predate Monolith and remain open separately. These results cover the reviewed build.</p>
      <details><summary>Measurement conditions and limits</summary>
        ${table(e.measurements).replace('<div class="table">','<div class="table" tabindex="0" role="region" aria-label="Measured costs on a single RTX 4070">')}
        <p>Windows 11 · Core i5-14600KF · RTX 4070 · Godot 4.8 · Vulkan Forward+ · 2560 × 1440 · VSync off. The review compared three warm runs, each with 120 settling frames and 1,200 measured frames. Menu timing used six launches. Figures in the table are rounded. The CPU difference uses unrounded samples.</p>
        <p>These observations describe one computer. A second GPU and a standalone Windows executable remain untested. The review did not establish reliable continuation in every case.</p>
      </details>
      <details><summary>Photography, credits and related exhibitions</summary>
        <p>Driftborne · Tideworks by Astra. Airframe by Claude. Independent review, exhibition and film edit by Astra. The film revisits Claude’s camera paths with fresh recordings from Apotheosis. All photographs come from Godot 4.8. The colour strips are design samples.</p>
        <p>The original and redesigned gameplay comparisons share a generated layout, initial supplies, camera and lighting mode at step 900. The two independent submissions share those settings too. The title screen has no active station. Activity, flight, construction and lighting studies use separate runs. The early design rooms and interface specimens are labelled studies.</p>
        <p>The Archives presents the original game in historical screenshots. Earlier sprite authorship is incompletely documented. No source artwork or fonts are distributed here. IBM Plex © IBM Corp., Barlow © The Barlow Project Authors and Xolonium © Severin Meyer appear in the work under the SIL Open Font License 1.1.</p>
        <div class="mo-related">${e.links.map(([text,href])=>link(href.split('#')[1],text)).join('')}</div>
      </details>
    </div>
  </section>
  ${chapter(9)}
    <p>From here you can barely make out the station.<br>Inside, somebody is still walking the length of that corridor.</p>
    ${printsOf('farewell','wide last')}
  </section>`
}


function jumpMonolith(kind){
  const valid = chapters.some(c=>c[0]===kind) || kind==='film' || kind==='introduction'
  const node=document.getElementById('mo-'+(valid?kind:'opening'))
  if(!valid || kind==='opening') {
    window.scrollTo(0,0)
    main.focus({preventScroll:true})
  } else {
    node.focus({preventScroll:true})
    node.scrollIntoView({block:'start'})
  }
}
function mountMonolith() {
  const panel=$('.monolith')
  const jump=$('#mo-jump')
  const film=$('.mo-film video')
  const rail=[...panel.querySelectorAll('.mo-numbers a')]
  const parts=[...panel.querySelectorAll('.mo-part')]
  const selectors=panel.querySelectorAll('.mo-choices button')
  for(const button of selectors) button.onclick=()=>{
    const parent=button.closest('.mo-study')
    for(const choice of parent.querySelectorAll('.mo-choices button')) choice.setAttribute('aria-pressed',String(choice===button))
    const entry=pairsFor(parent.dataset.group)[button.dataset.pair]
    parent.querySelector('.mo-stage').innerHTML=splitPrint(entry)
  }
  for(const btn of panel.querySelectorAll('[data-seek]')) btn.onclick=()=>{
    film.currentTime=Number(btn.dataset.seek)
    film.play().catch(()=>film.focus())
  }
  jump.onchange=()=> {
    const target='#monolith/'+jump.value
    if(location.hash===target) jumpMonolith(jump.value)
    else location.hash=target
  }
  let previous=-1
  const mark=()=>{
    let n=parts.filter(el=>el.getBoundingClientRect().top<=Math.max(130,innerHeight*.28)).length
    if(window.innerHeight+scrollY>=document.documentElement.scrollHeight-4) n=parts.length
    if(previous===n)return
    previous=n
    jump.value=chapters[n][0]
    rail.forEach((a,i)=>i===n-1?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
  }
  addEventListener('scroll',mark,{passive:true})
  addEventListener('resize',mark)
  mark()
  leaveMonolith=()=>{
    removeEventListener('scroll',mark)
    removeEventListener('resize',mark)
    film.pause()
    leaveMonolith=null
  }
}


function room(e,t){
  if(e===monolith) return survival(e)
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
  const isShow=e===monolith
  if(leaveMonolith){
    if(isShow){
      $('#menu').open=false
      dialog.close()
      return jumpMonolith(kind)
    }
    leaveMonolith()
  }
  document.body.classList.toggle('mo-room',isShow)
  $('#mo-zoom').hidden=!isShow
  $('#viewer').tabIndex=isShow?0:-1
  const section = page==='evolution'?evolution(t):e?room(e,t):''
  const next = exhibits[(exhibits.indexOf(e)+1)%exhibits.length]
  document.title = 'Driftborne — '+(e?.title||(page==='evolution'?'The evolution of worlds':'The Archives'))
  $('#menu').open = false
  dialog.close()
  main.innerHTML = section?`<article class="wrap${isShow?' monolith':''}">${section}<div class="end">${link('exhibitions','All exhibitions')}${link(next.id,'Next · '+next.title)}</div></article>`:home()
  if(page==='evolution'){
    refresh(t,true)
    $('.controls').onchange = ev=>refresh(t,ev.target.id==='seed')
  }
  if(isShow){
    mountMonolith()
    jumpMonolith(kind)
    return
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
  $('#mo-zoom').setAttribute('aria-pressed','false')
  $('#viewer').scrollTo(0,0)
  image.src = $('#original').href = url(button.dataset.id)
  $('#caption').textContent = image.alt = button.dataset.caption||button.textContent
  if(!dialog.open) dialog.showModal()
}
main.oninput = ev=>{
  if(ev.target.type!=='range') return
  ev.target.parentElement.style.setProperty('--cut',ev.target.value+'%')
  const group=ev.target.closest('.mo-study')
  if(group){
    const labels=group.querySelectorAll('.mo-legend span')
    const pct=Number(ev.target.value)
    ev.target.setAttribute('aria-valuetext',pct+'% '+labels[0].textContent+', '+(100-pct)+'% '+labels[1].textContent)
  }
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
$('#mo-zoom').onclick = $('#viewer img').onclick = ()=>{
  const zoom=$('#viewer img').classList.toggle('zoom')
  $('#mo-zoom').setAttribute('aria-pressed',String(zoom))
  const port=$('#viewer')
  port.scrollTo((port.scrollWidth-port.clientWidth)/2,(port.scrollHeight-port.clientHeight)/2)
}
dialog.onkeydown = ev=>{
  if(ev.target.id==='viewer' && $('#viewer img').classList.contains('zoom')) return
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
