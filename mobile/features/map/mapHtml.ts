import { LEAFLET_CSS, LEAFLET_JS } from './leafletSource';

/**
 * Self-contained map page (Leaflet + OpenStreetMap tiles, no API key; dark mode tints the tiles).
 * Native → page: window.setData({ places, user, center, selectedId, zoom, dark, interactive }).
 * Page → native: postMessage({ t: 'ready' | 'select', id }).
 * To switch to Google Maps later, replace only this module + PlaceMap (props stay the same).
 */
export function buildMapHtml(): string {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"/>
<style>${LEAFLET_CSS}
html,body,#map{margin:0;height:100%;width:100%;background:#0B1020}
.leaflet-control-attribution{font:9px sans-serif;background:rgba(255,255,255,.72)!important}
.dark-tiles{filter:invert(1) hue-rotate(200deg) brightness(.85) contrast(.9) saturate(.8)}
.pin{width:26px;height:26px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.45)}
.pin i{display:block;width:8px;height:8px;margin:7px;border-radius:50%;background:#fff}
.me{width:16px;height:16px;border-radius:50%;background:#0EA5E9;border:3px solid #fff;box-shadow:0 0 0 6px rgba(14,165,233,.28)}
</style></head><body><div id="map"></div>
<script>${LEAFLET_JS}</script>
<script>
(function(){
  var post=function(m){try{window.ReactNativeWebView.postMessage(JSON.stringify(m))}catch(e){}};
  var map=L.map('map',{zoomControl:false,attributionControl:true,preferCanvas:true}).setView([20.59,78.96],4);
  map.attributionControl.setPrefix(false);
  var tiles=null,tileDark=null,layer=L.layerGroup().addTo(map),meMarker=null,first=true;
  function setTiles(dark){
    if(tiles&&tileDark===dark)return; if(tiles)map.removeLayer(tiles); tileDark=dark;
    tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      {maxZoom:19,keepBuffer:4,updateWhenIdle:false,className:dark?'dark-tiles':'',
       attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
  }
  window.setData=function(d){
    setTiles(!!d.dark);
    var on=d.interactive!==false;
    ['dragging','touchZoom','doubleClickZoom','scrollWheelZoom','boxZoom','keyboard','tapHold'].forEach(function(h){if(map[h])on?map[h].enable():map[h].disable();});
    layer.clearLayers();
    var pts=[];
    (d.places||[]).forEach(function(p){
      var sel=p.id===d.selectedId;
      var icon=L.divIcon({className:'',html:'<div class="pin" style="background:'+(sel?'#8B5CF6':'#0284C7')+'"><i></i></div>',iconSize:[26,26],iconAnchor:[13,26]});
      var m=L.marker([p.lat,p.lon],{icon:icon,title:p.name,zIndexOffset:sel?1000:0}).addTo(layer);
      m.on('click',function(){post({t:'select',id:p.id})});
      pts.push([p.lat,p.lon]);
    });
    if(meMarker){map.removeLayer(meMarker);meMarker=null}
    if(d.user){meMarker=L.marker([d.user.lat,d.user.lon],{icon:L.divIcon({className:'',html:'<div class="me"></div>',iconSize:[16,16],iconAnchor:[8,8]}),interactive:false,zIndexOffset:2000}).addTo(map);}
    var c=d.center||(pts.length===1?{lat:pts[0][0],lon:pts[0][1]}:d.user);
    var z=d.zoom||14;
    if(pts.length>1){map.fitBounds(L.latLngBounds(pts.slice(0,20)).pad(0.15),{animate:!first,maxZoom:16,padding:[30,30]});}
    else if(c){map.setView([c.lat,c.lon],z,{animate:!first});}
    first=false;
  };
  post({t:'ready'});
})();
</script></body></html>`;
}
