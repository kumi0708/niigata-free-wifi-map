import {matches,distanceKm} from './geo.mjs';
const $ = (id) => document.getElementById(id);
const scope = $('scope'), input = $('query'), locate = $('locate'), reset = $('reset'), list = $('facilities'), details = $('details');
const svg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3 8a14 14 0 0 1 18 0M6 12a9 9 0 0 1 12 0m-9 4a4 4 0 0 1 6 0"/><circle cx="12" cy="19.5" r="1" fill="currentColor"/></svg>';
let facilities=[], visible=[], sources={}, position=null, chosen=null, map, group, markers=new Map(), userMarker=null;
const point=(row)=>[row.lat,row.lon];
const hasPoint = (r) => Number.isFinite(r.lat) && Number.isFinite(r.lon);
const prefectureBounds = [[36.72,137.58],[38.56,139.93]];
const inScope = (r) => scope.value === 'all' || r.city === scope.value;
const scopeName = () => scope.value === 'all' ? '新潟県全体' : scope.value;
const fmtDate=(source)=>source.date.replace(/-/g,'/');

const icon = (selected)=>L.divIcon({className:'pin'+(selected?' selected':''),html:'<div class="wifi-marker">'+svg+'</div>',iconSize:[30,33],iconAnchor:[15,32],popupAnchor:[0,-19]});
const node=(tag, value, css)=>{const el=document.createElement(tag);el.textContent=value;if(css) el.className=css;return el;};
function status(message){$('status').textContent=message;}
function setMode(label){$('mode').textContent=label;}
function distanceLabel(r){const km=distanceKm(position,r); return km<1 ? Math.round(km*1000)+' m' : km.toFixed(1)+' km';}
function mapLink(r){
 const a=node('a','経路を開く ↗','external');
 a.href='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(hasPoint(r)?point(r).join(','):r.address+' '+r.name);
 a.target='_blank';a.rel='noopener noreferrer';return a;
}
function card(r, popup=false){
 const out=document.createElement('div');
 out.append(node(popup?'strong':'h3',r.name),node('p',r.address,'meta'),node('p','SSID: '+(r.ssid||'記載なし'),'meta'));
 if(!popup && r.phone){
   const phone=node('a',r.phone); const digits=r.phone.replace(/\D/g,'');
   if(digits){phone.href='tel:'+digits; const p=node('p','電話: ','meta');p.append(phone);out.append(p);}
 }
 if(!popup && r.notes) out.append(node('p',r.notes,'meta'));
 if(position && hasPoint(r)) out.append(node('p','現在地から直線 約'+distanceLabel(r),'meta'));
 if(!hasPoint(r)) out.append(node('p','有効な座標がないため地図には表示していません。','meta'));
 const source=sources[r.source];
 if(!popup && source){const link=node('a',source.name+' / '+fmtDate(source));link.href=source.url;link.target='_blank';link.rel='noopener noreferrer';const p=node('p','出典：','meta');p.append(link);out.append(p);}
 out.append(mapLink(r));return out;
}
function fit(rows){
 if(!map) return;
 if(scope.value==='all' && !input.value.trim()) {map.fitBounds(prefectureBounds,{padding:[14,14],animate:false});return;}
 rows=rows.filter(hasPoint);
 if(!rows.length) return;
 if(rows.length===1) map.setView(point(rows[0]),16,{animate:false});
 else map.fitBounds(L.latLngBounds(rows.map(point)),{padding:[30,32],maxZoom:15,animate:false});
}
function select(r,pan){
 const previous=chosen; chosen=r.id;details.hidden=false;details.replaceChildren(card(r));setMode('施設選択');
 for(const button of list.querySelectorAll('.facility')) button.setAttribute('aria-pressed',String(button.dataset.key===r.id));
 if(previous && previous!==r.id) markers.get(previous)?.setIcon(icon(false)).setZIndexOffset(0);
 markers.get(r.id)?.setIcon(icon(true)).setZIndexOffset(1000);
 if(!map) return;
 const marker=markers.get(r.id);
 if(!marker) return;
 if(pan) {
  map.setView(point(r),Math.max(map.getZoom(),16),{animate:false});
  if(group?.zoomToShowLayer) {group.zoomToShowLayer(marker,()=>{if(chosen===r.id) marker.openPopup();});return;}
 }
 marker.openPopup();
}
function render(zoom=false){
 const pool=facilities.filter(inScope);
 visible=pool.filter((r)=>matches(r,input.value));
 if(position) visible.sort((a,b)=>(hasPoint(a)?distanceKm(position,a):Infinity)-(hasPoint(b)?distanceKm(position,b):Infinity));
 if(!visible.some((r)=>r.id===chosen)){chosen=null;details.hidden=true;details.replaceChildren();}
 setMode(chosen?'施設選択':input.value.trim()?'検索結果':position?'現在地順':'全施設');
 $('mapScope').textContent=scopeName();
 $('count').textContent=visible.length+' / '+pool.length+' 件';
 const used=[...new Set(pool.map(r=>r.source))].map(key=>fmtDate(sources[key]));
 $('dataDate').textContent='データ基準日：'+used.join('・');
 $('total').textContent=String(visible.length).padStart(2,'0');
 list.replaceChildren();group?.clearLayers();markers=new Map();
 if(!visible.length) list.append(node('li','該当する施設がありません。別のキーワードをお試しください。','empty'));
 for(const r of visible){
   const li=document.createElement('li'),button=node('button',r.name,'facility');
   button.type='button';button.dataset.key=r.id;button.setAttribute('aria-pressed',String(chosen===r.id));
   button.append(node('small',(scope.value==='all'?r.city+'｜':'')+(r.address||'住所の記載なし')+(position&&hasPoint(r)?' · 直線 '+distanceLabel(r):'')+(!hasPoint(r)?' · 座標なし':'')));
   button.addEventListener('click',()=>select(r,true));li.append(button);list.append(li);
   if(group && hasPoint(r)){
    const marker=L.marker(point(r),{icon:icon(chosen===r.id),title:r.name,alt:r.name,riseOnHover:true,keyboard:true});
    marker.bindPopup(()=>card(r,true),{maxWidth:250,autoPanPaddingTopLeft:[42,12],autoPanPaddingBottomRight:[12,12]});marker.addTo(group);
    const applyLabel=()=>marker.getElement()?.setAttribute('aria-label',r.name);
    marker.on('add',applyLabel);applyLabel();
    marker.on('click',()=>select(r,false));markers.set(r.id,marker);
   }
 }
 if(zoom) fit(visible);
}
input.addEventListener('input',()=>render(true));
scope.addEventListener('change',()=>{chosen=null;details.hidden=true;details.replaceChildren();render(true);});
reset.addEventListener('click',()=>{
 input.value='';position=null;chosen=null;
 if(userMarker){map?.removeLayer(userMarker);userMarker=null;}
 locate.disabled=false;status('');render(true);
});
let locRequest=0;
reset.addEventListener('click',()=>{locRequest++;});
locate.addEventListener('click',()=>{
 if(!navigator.geolocation || !window.isSecureContext){status('現在地には、位置情報に対応したHTTPSページが必要です。');return;}
 const ticket=++locRequest;
 locate.disabled=true;status('現在地を取得中…');
 navigator.geolocation.getCurrentPosition(({coords})=>{
  if(ticket!==locRequest) return;
  position={lat:coords.latitude,lon:coords.longitude};locate.disabled=false;
  status('現在地からの直線距離で並べています。位置は保存しません。');render();
  if(!map)return;
  if(userMarker) map.removeLayer(userMarker);
  const closest=visible.find(hasPoint);
  const inside=closest&&distanceKm(position,closest)<=40;
  if(inside){
   userMarker=L.circleMarker(point(position),{radius:8,color:'#fff',weight:2,fillColor:'#1566d2',fillOpacity:1}).addTo(map).bindTooltip('現在地');
   if(closest) map.fitBounds([point(position),point(closest)],{padding:[40,40],maxZoom:15,animate:false});
  }else{
   status('選択中の地域を表示したまま、現在地からの直線距離で並べています。');
   fit(visible);
  }
 },(error)=>{
  if(ticket!==locRequest)return;
  locate.disabled=false;status(error.code===1?'位置情報の利用が許可されていません。検索や地図は引き続き使えます。':'現在地を取得できませんでした。検索や地図は引き続き使えます。');
 },{maximumAge:60000,timeout:12000});
});
async function init(){
 try{
  const res=await fetch('./data/niigata.json');if(!res.ok)throw Error('HTTP '+res.status);
  const payload=await res.json();facilities=payload.facilities;sources=payload.sources;
  scope.replaceChildren(new Option('新潟県全体','all'),...payload.municipalities.map(({name})=>new Option(name,name)));
  scope.value='新発田市';
  if(window.L){
   map=L.map('map',{minZoom:6,maxZoom:18,scrollWheelZoom:false}).setView([37.947,139.328],13);
   const tiles=L.tileLayer('https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png',{attribution:'<a href="https://maps.gsi.go.jp/development/ichiran.html">国土地理院</a>',maxZoom:18}).addTo(map);
   let loaded=0;tiles.on('tileload',()=>{loaded++;$('tiles-warning').hidden=true;});
   tiles.on('tileerror',()=>{if(!loaded)$('tiles-warning').hidden=false;});
   group=(L.markerClusterGroup?L.markerClusterGroup({disableClusteringAtZoom:17,showCoverageOnHover:false,maxClusterRadius:34,
    iconCreateFunction:(cluster)=>L.divIcon({className:'wifi-cluster',html:'<span class="cluster-count">'+cluster.getChildCount()+'</span>',iconSize:[38,38]})
   }):L.layerGroup()).addTo(map);
  }else $('tiles-warning').hidden=false;
  scope.disabled=input.disabled=locate.disabled=reset.disabled=false;status('');render(true);
 }catch(error){console.error(error);setMode('読込エラー');status('施設データを読み込めませんでした。ページを再読み込みしてください。');}
}
init();
