'use strict';
/**
 * test/run_tests.js - Automated verification suite for idrive7-cluster-plus (Cluster+).
 */

const assert = require('assert');
const EventEmitter = require('events');
const fs = require('fs');
const Module = require('module');
const net = require('net');
const os = require('os');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const APP_DIR = path.join(ROOT, 'apps', 'id7_cockpit_plus');
const VENDOR = path.join(ROOT, 'vendor', 'cauliflowermossgrape-idrive7-apps');
const KIT_RT = path.join(VENDOR, 'kit', 'runtime');
const VENDOR_FILES = {
    './cluster_render_client': path.join(VENDOR, 'apps', 'redline', 'cluster_render_client.js'),
    './redline_hud_nav': path.join(VENDOR, 'apps', 'redline', 'hud-nav.js'),
    './redline_nav': path.join(VENDOR, 'apps', 'redline', 'nav.js'),
    './jpeg_decoder': path.join(APP_DIR, 'jpeg_decoder.js'),
};

// Map ./kit/* and build-time vendor/npm modules just as kit/tools/build.py packages them
const origLoad = Module._load;
Module._load = function (req, parent, isMain) {
    if (req.startsWith('./kit/')) {
        return origLoad.call(this, path.join(KIT_RT, req.slice(6)), parent, isMain);
    }
    if (Object.prototype.hasOwnProperty.call(VENDOR_FILES, req)) {
        return origLoad.call(this, VENDOR_FILES[req], parent, isMain);
    }
    return origLoad.call(this, req, parent, isMain);
};
const {OverlayRenderer}=require(path.join(APP_DIR,'overlay_renderer'));
const units=require(path.join(APP_DIR,'units'));
const {setLanguage}=require(path.join(KIT_RT,'i18n'));
setLanguage('zh-CN');
const r=new OverlayRenderer({allowPanel:true});

const row=[{hi:false,follows:[],others:['LEFT']},{hi:false,follows:[],others:['LEFT']},{hi:true,follows:['STRAIGHT_ON'],others:[]},{hi:true,follows:['STRAIGHT_ON'],others:[]},{hi:true,follows:['STRAIGHT_ON'],others:['RIGHT']},{hi:false,follows:[],others:['RIGHT']},{hi:false,follows:[],others:['RIGHT']}];
const m={units:units.METRIC_PRESET,profile:{vehicleType:'ice',mode:'gas_warm',engineOn:true},telemetry:{speedKmh:68,stage:'D',driveMode:'comfort',hudNav:{routeActive:true,guide:'CAR_PLAY',hasLanes:false,turnDistMeters:300,show:{kind:'turn',dir:'RIGHT',dist:'300',unit:'m',road:'进入 龙井路'},eta:{text:'19:21',remainSec:1200,remainMeters:7800}}},cidVision:{daemonAlive:true,app:'amap',lane:{active:true,hash:'preview',w:120,h:32,rgba:Buffer.alloc(120*32*4),lanes:row}}};
const cfg={enabled:true,cidLaneMode:'both',amapLaneOutput:'redraw',turnCardTriggerM:'always',turnCardPlate:'ios_glass',etaPillPlate:'ios_glass',speedPlate:'ios_glass',belowSpeedPlate:'ios_glass',turnCardNudgeY:100,clusterSpeedOverlay:'on',clusterEtaPill:true};

const {Canvas}=require(path.join(KIT_RT,'canvas'));
const {drawHudLaneLayer}=require(path.join(APP_DIR,'hud_nav_renderer'));
const arrows=new Canvas(400,44);
drawHudLaneLayer(arrows,{lanes:row},{compactArrows:true});
let minY=44,maxY=-1;
for(let y=0;y<arrows.h;y++) for(let x=0;x<arrows.w;x++) {
 if(arrows.d[(y*arrows.w+x)*4+3]>40){minY=Math.min(minY,y);maxY=Math.max(maxY,y);}
}
assert(maxY-minY+1>=20 && maxY-minY+1<=34,'compact lane arrow height: '+(maxY-minY+1));
assert(Math.abs((minY+maxY)/2-22)<=2,'compact lane arrows centered');
console.log('PASS compact lane arrow pixels '+(maxY-minY+1)+'px');
for(const plate of ['ios_glass_day','ios_glass_night']){
 const etaCanvas=new Canvas(400,46), drawn=[];
 const origText=etaCanvas.text.bind(etaCanvas);
 etaCanvas.text=function(str,...args){drawn.push(str);return origText(str,...args);};
 r._paintClusterEtaPill(etaCanvas,m.telemetry.hudNav.eta,units.METRIC_PRESET,plate,1);
 assert(drawn.includes('19:21 到达   20分钟   7.8 公里'),JSON.stringify(drawn));
 assert(!drawn.some(t=>/[·|｜]/.test(t)),'ETA has no separators');
}
console.log('PASS ETA retains whitespace-only separation in both themes');
// Preserve the last published right-aligned speed layout, including its unit anchor.
let fixedUnitX;
for(const val of ['0','27','128','260']){
 const c=new Canvas(264,108), calls=[];
 const draw=c.text.bind(c); c.text=function(str,x,y,size,col,opts){calls.push({str,x});return draw(str,x,y,size,col,opts);};
 r._paintClusterSpeed(c,{value:val,unit:'km/h'},true,84,'ios_glass','map',false);
 const u=calls.find(x=>x.str==='km/h'); assert(u);
 if(fixedUnitX===undefined)fixedUnitX=u.x;
 assert.strictEqual(u.x,fixedUnitX,'unit anchor must stay fixed');
}
const {drawArrow}=require(path.join(VENDOR,'apps/redline/hud-nav'));
const basic=['STRAIGHT_ON','LEFT','RIGHT','SLIGHT_LEFT','SLIGHT_RIGHT','HARD_LEFT','HARD_RIGHT','UTURN_LEFT','UTURN_RIGHT'];
const maneuvers=basic.map(dir=>({kind:'turn',dir})).concat([
 {kind:'keep',dir:'LEFT'}, {kind:'keep',dir:'RIGHT'},
 {kind:'branch',dir:'FORK_LEFT'}, {kind:'branch',dir:'TRIPLE_FORK_STRAIGHT'},
 {kind:'branch',dir:'HIGHWAY_IN_RIGHT'}, {kind:'branch',dir:'HIGHWAY_OUT_RIGHT'},
 {kind:'branch',dir:'OVERPASS'}, {kind:'branch',dir:'UNDERPASS'},
 {kind:'lanechange',dir:'RIGHT'}, {kind:'roundabout',exit:2,exitAngle:90,side:'right'},
 {kind:'destination',dir:'LEFT',flag:true},{kind:'transport',dir:'FERRY'}
]);
for(const m of maneuvers){
 const c=new Canvas(72,72);
 drawArrow(c,m,36,36,.7,[255,255,255,255],[138,145,155,225],{panelBold:true});
 let count=0; for(let i=3;i<c.d.length;i+=4) if(c.d[i]>32) count++;
 assert(count>40,'missing maneuver '+JSON.stringify(m));
 for(let i=0;i<72;i++) assert(c.d[i*4+3]===0 && c.d[(71*72+i)*4+3]===0,'maneuver vertical clipping '+JSON.stringify(m));
}
for(const dir of basic){
 const c=new Canvas(400,44);
 drawHudLaneLayer(c,{lanes:[{hi:true,follows:[dir],others:[]}]},{compactArrows:true});
 assert(c.d.some((a,i)=>i%4===3&&a>100),'missing lane '+dir);
}
console.log('PASS fixed speed unit anchor and all 9 basic + special vector maneuvers');
const names=['guidance_turn_card','cluster_cid_lane','eta_pill','speed'];
const out=process.argv[2];
m.telemetry.media={active:true,playing:true,title:'音乐播放',artist:'示例歌手',totalSec:210,elapsedSec:70,frac:1/3,page:'media',bcStep:0};
cfg.turnCardNudgeY=0;
cfg.mediaPlate='none';cfg.belowSpeedPlate='none';cfg.rightWidgetMode='M';cfg.speedDisplayOffset='0';
const at=(cv,x,y)=>Array.from(cv.d.slice((y*cv.w+x)*4,(y*cv.w+x)*4+4));
function backdrop(day, route){
 const c=new Canvas(1920,720);c.clear(day?'#dce2dd':'#213044');
 const roads=day?'#b0bec9':'#40526c', roads2=day?'#f9fbfc':'#26384d',river=day?'#b2d9e8':'#203e5b';
 c.polyline([[30,297],[360,460],[730,360],[1170,470],[1500,280],[1920,350]],95,river);
 for(let i=-3;i<12;i++){const x=i*230;c.polyline([[x,0],[x+130,180],[x+55,400],[x+230,720]],24,roads);c.polyline([[x,0],[x+130,180],[x+55,400],[x+230,720]],17,roads2);}
 for(let i=0;i<4;i++){const y=150+i*145;c.polyline([[0,y],[420,y+60],[850,y-22],[1280,y+42],[1920,y-14]],20,roads);c.polyline([[0,y],[420,y+60],[850,y-22],[1280,y+42],[1920,y-14]],13,roads2);}
 if(route!==false)c.polyline([[800,630],[885,510],[900,408],[1110,330],[1250,208],[1260,80]],17,day?'#258e63':'#2cc18c');
 for(let y=0;y<120;y++){const a=Math.round(255*(1-y/120));c.fillRect(0,y,1920,1,[4,8,13,a]);c.fillRect(0,719-y,1920,1,[4,8,13,a]);}
 return c;
}
let fixedPlate;
for(const [idx,theme] of ['day','night'].entries()){
 m.cidVision.mapTheme=theme;
 r.render(m,cfg,1000+idx*1000);
 const scene=backdrop(theme==='day');
 for(const name of names){
  const l=r.layers[name];assert(l&&l.visible,name);
  scene.blit(l.cv,l.rect.x,l.rect.y);
  if(out)fs.writeFileSync(path.join(out,theme+'-'+name+'.png'),l.cv.png(2));
 }
 const t=r.layers.guidance_turn_card, lane=r.layers.cluster_cid_lane,speed=r.layers.speed;
 assert.strictEqual(t.cv.w,400);assert.strictEqual(t.cv.h,110);
 assert.strictEqual(lane.cv.w,t.cv.w);assert.strictEqual(lane.rect.y,t.rect.y+t.cv.h+2);
 assert.strictEqual(speed.cv.w,264);assert.strictEqual(speed.cv.h,108);
 assert(at(t.cv,0,0)[3]===0);
 const pix=at(t.cv,30,50);
 if(fixedPlate)assert.deepStrictEqual(Buffer.from(t.cv.d),fixedPlate,'day/night must produce identical glass and text');else fixedPlate=Buffer.from(t.cv.d);
 assert(at(t.cv,200,109)[3]>0 && at(lane.cv,200,0)[3]>0,'actual plate edge spacing is 2px');
 assert(pix[0]<100 && pix[3]>=140 && pix[3]<=165,'fixed smoke plate');
 const med=new Canvas(536,520);
 r._paintRightMedia(med,m.telemetry.media,null,1244,88,false,{isIce:true});
 assert.strictEqual(at(med,25,250)[3],0,'no additional media background');
 scene.blit(med,1244,88);
 if(out){
  fs.writeFileSync(path.join(out,theme==='day'?'EricCockpit-Day.png':'EricCockpit-Night.png'),scene.png(2));
  const nav=new Canvas(440,190);
  nav.blit(scene,20-t.rect.x,12-t.rect.y);
  fs.writeFileSync(path.join(out,theme==='day'?'EricCockpit-Nav-Day.png':'EricCockpit-Nav-Night.png'),nav.png(2));
 }
 console.log('PASS '+theme+' actual render, 400px attached lane, 264px speed, no media plate');
}
m.cidVision.mapTheme='unknown';r.render(m,cfg,3100);assert(at(r.layers.guidance_turn_card.cv,30,50)[0]<150,'unknown retains night');
m.cidVision.lane.active=false;r.render(m,cfg,3500);assert(!r.layers.cluster_cid_lane.visible);
r.render(m,Object.assign({},cfg,{turnCardPlate:'none'}),4000);assert(r.layers.guidance_turn_card.cv.d[(10*400+10)*4+3]===0);
const settings=require(path.join(APP_DIR,'app.json')).settings;
for(const key of ['turnCardPlate','etaPillPlate','speedPlate']){
 const setting=settings.find(x=>x.key===key);assert.strictEqual(setting.default,'ios_glass');
 assert(setting.options.some(x=>x[0]==='ios_glass' && x[1]==='iOS27 Glass'));
}
assert.strictEqual(settings.find(x=>x.key==='mediaPlate').default,'none');
assert.strictEqual(settings.find(x=>x.key==='belowSpeedPlate').default,'none');
m.telemetry.speedKmh=0;
m.layoutTarget='turn_card';
const previewCfg=Object.assign({},cfg,{clusterTurnCard:false,clusterEtaPill:false,cidLaneMode:'off'});
for(const [idx,theme] of ['day','night'].entries()){
 m.cidVision.mapTheme=theme;
 r.render(m,previewCfg,5000+idx*1000);
 const layer=r.layers.studio_0;
 assert(layer && layer.visible,'stationary layout preview exists');
 const pix=at(layer.cv,30,50);
 assert(pix[0]<100,'preview must keep dark glass');
}
m.layoutTarget=null;
r.render(m,previewCfg,7000);
assert(!r.layers.studio_0,'preview cleanup');
console.log('PASS studio preview fixed dark glass and cleanup');
// Gallery: every distinct panel vector family at production card dimensions.
if(out){
 const base = [
 ['直行','STRAIGHT_ON'],['左转','LEFT'],['右转','RIGHT'],
 ['轻微左转','SLIGHT_LEFT'],['轻微右转','SLIGHT_RIGHT'],['急左转','HARD_LEFT'],
 ['急右转','HARD_RIGHT'],['向左掉头','UTURN_LEFT'],['向右掉头','UTURN_RIGHT']
 ];
 const branches = [
 ['左侧支路','BRANCH_LEFT'],['右侧支路','BRANCH_RIGHT'],
 ['左侧汇入高速','HIGHWAY_IN_LEFT'],['右侧汇入高速','HIGHWAY_IN_RIGHT'],['直行汇入高速','HIGHWAY_IN_STRAIGHT'],
 ['左侧驶出高速','HIGHWAY_OUT_LEFT'],['右侧驶出高速','HIGHWAY_OUT_RIGHT'],['直行驶出高速','HIGHWAY_OUT_STRAIGHT'],
 ['二路分岔靠左','FORK_LEFT'],['二路分岔靠右','FORK_RIGHT'],
 ['三路分岔靠左','TRIPLE_FORK_LEFT'],['三路分岔直行','TRIPLE_FORK_STRAIGHT'],['三路分岔靠右','TRIPLE_FORK_RIGHT'],
 ['经过跨线桥','OVERPASS'],['经过下穿道路','UNDERPASS']
 ].map(([road,dir])=>({road,kind:'branch',dir}));
 const specials = [
 {kind:'keep',dir:'LEFT',road:'保持左侧'},{kind:'keep',dir:'RIGHT',road:'保持右侧'},
 {kind:'lanechange',dir:'LEFT',road:'向左变道'},{kind:'lanechange',dir:'RIGHT',road:'向右变道'}
 ];
 for(const side of ['right','left'])for(let exit=1;exit<=4;exit++)specials.push({kind:'roundabout',exit,side,road:(side==='right'?'右行':'左行')+'环岛 '+exit+'号出口'});
 specials.push({kind:'destination',dir:'LEFT',flag:true,road:'目的地在左侧'},{kind:'destination',dir:'CENTER',flag:true,road:'到达目的地'},{kind:'destination',dir:'RIGHT',flag:true,road:'目的地在右侧'},{kind:'destination',flag:false,stop:1,road:'途经点 1'},{kind:'transport',dir:'FERRY',road:'渡轮'},{kind:'transport',dir:'CAR_TRAIN',road:'汽车列车'},{kind:'follow',road:'沿路线行驶'});
 const geometry = [
 ['二路分岔左','TWO_WAY_FORK_TAKE_LEFT','LEFT'],['二路分岔右','TWO_WAY_FORK_TAKE_RIGHT','RIGHT'],
 ['三路分岔左','THREE_WAY_FORK_TAKE_LEFT','LEFT'],['三路分岔中','THREE_WAY_FORK_TAKE_CENTER','STRAIGHT_ON'],['三路分岔右','THREE_WAY_FORK_TAKE_RIGHT','RIGHT'],
 ['左出口驶出','EXIT_LEFT_TAKE_LEFT','LEFT'],['左出口留主路','EXIT_LEFT_TAKE_RIGHT','STRAIGHT_ON'],
 ['右出口留主路','EXIT_RIGHT_TAKE_LEFT','STRAIGHT_ON'],['右出口驶出','EXIT_RIGHT_TAKE_RIGHT','RIGHT'],
 ['左出口后分岔左','EXIT_LEFT_TWO_WAY_FORK_TAKE_LEFT_LEFT','LEFT'],['左出口后分岔右','EXIT_LEFT_TWO_WAY_FORK_TAKE_LEFT_RIGHT','LEFT'],
 ['右出口后分岔左','EXIT_RIGHT_TWO_WAY_FORK_TAKE_RIGHT_LEFT','RIGHT'],['右出口后分岔右','EXIT_RIGHT_TWO_WAY_FORK_TAKE_RIGHT_RIGHT','RIGHT']
 ].map(([road,geom,dir])=>({kind:'branch',road,geom,dir}));
 // Remaining 18 catalog geometries reuse the same five fork silhouettes.
 const forkVariants = [];
 for(const type of ['OVERPASS_LEFT','OVERPASS_RIGHT','UNDERPASS_LEFT','UNDERPASS_RIGHT','OVERPASS_LEFT_UNDERPASS_RIGHT','UNDERPASS_LEFT_OVERPASS_RIGHT'])for(const d of ['LEFT','RIGHT'])forkVariants.push({kind:'branch',dir:d,geom:'TWO_WAY_FORK_'+type+'_TAKE_'+d,road:'二路立交分岔'});
 for(const type of ['OVERPASS_CENTER','UNDERPASS_CENTER'])for(const d of ['LEFT','CENTER','RIGHT'])forkVariants.push({kind:'branch',dir:d==='CENTER'?'STRAIGHT_ON':d,geom:'THREE_WAY_FORK_'+type+'_TAKE_'+d,road:'三路立交分岔'});
 const card = v => {
  const c=new Canvas(400,110);
  assert(r._paintClusterTurnCard(c,Object.assign({dist:'300',unit:'m'},v),units.METRIC_PRESET,'ios_glass',1,'center',0));
  return c;
 };
 // Use the complete production lane layer, including its own glass and z-order.
 let clock=8000;
 const lane = rows => {
  m.layoutTarget=null;m.telemetry.speedKmh=68;
  m.cidVision.lane={active:true,hash:'gallery-'+clock,w:120,h:32,rgba:Buffer.alloc(120*32*4),lanes:rows};
  r.render(m,cfg,clock+=1000);
  assert(r.layers.cluster_cid_lane && r.layers.cluster_cid_lane.visible);
  return r.layers.cluster_cid_lane.cv;
 };
 const hi = (...follows)=>({hi:true,follows,others:[]});
 const lo = (...others)=>({hi:false,follows:[],others});
 const mixed = (follows,others)=>({hi:true,follows,others});
 const gallery = (file,items,pair) => {
  const tileH=pair?156:110,gap=13,pad=12;
  const sheet=new Canvas(3*400+2*gap+2*pad,Math.ceil(items.length/3)*(tileH+gap)+2*pad-gap);
  sheet.clear('#141a22');
  items.forEach((v,i)=>{
   const x=pad+(i%3)*(400+gap),y=pad+Math.floor(i/3)*(tileH+gap);
   sheet.blit(card(v),x,y);
   if(pair)sheet.blit(lane([hi(v.dir),lo(v.dir)]),x,y+112);
  });
  fs.writeFileSync(path.join(out,file),sheet.png(2));
 };
 gallery('EricCockpit-Arrows-Basic.png',base.map(([road,dir])=>({kind:'turn',road,dir})),true);
 gallery('EricCockpit-Arrows-Branches.png',branches,false);
 gallery('EricCockpit-Arrows-Special.png',specials,false);
 gallery('EricCockpit-Arrows-Geometry.png',geometry,false);
 forkVariants.forEach(card);
 const examples=[
 ['三直行与右转',[hi('STRAIGHT_ON'),hi('STRAIGHT_ON'),hi('STRAIGHT_ON'),lo('RIGHT')]],
 ['直行及左转',[mixed(['STRAIGHT_ON'],['LEFT']),hi('STRAIGHT_ON'),lo('RIGHT')]],
 ['直行及右转',[lo('LEFT'),hi('STRAIGHT_ON'),mixed(['STRAIGHT_ON'],['RIGHT'])]],
 ['左右转组合',[mixed(['LEFT'],['RIGHT']),mixed(['RIGHT'],['LEFT'])]],
 ['左转和掉头',[mixed(['LEFT'],['UTURN_LEFT']),mixed(['UTURN_LEFT'],['LEFT'])]],
 ['右转和掉头',[mixed(['RIGHT'],['UTURN_RIGHT']),mixed(['UTURN_RIGHT'],['RIGHT'])]],
 ['直行和掉头',[mixed(['STRAIGHT_ON'],['UTURN_LEFT']),mixed(['STRAIGHT_ON'],['UTURN_RIGHT'])]],
 ['三向车道',[mixed(['STRAIGHT_ON'],['LEFT','RIGHT']),hi('LEFT','STRAIGHT_ON','RIGHT')]],
 ['斜向与急转',[hi('SLIGHT_LEFT'),lo('HARD_LEFT'),hi('SLIGHT_RIGHT'),lo('HARD_RIGHT')]],
 ['八车道',[lo('UTURN_LEFT'),lo('LEFT'),hi('STRAIGHT_ON'),hi('STRAIGHT_ON'),hi('STRAIGHT_ON'),mixed(['STRAIGHT_ON'],['RIGHT']),lo('RIGHT'),lo('UTURN_RIGHT')]]
 ];
 const sheet=new Canvas(848,Math.ceil(examples.length/2)*100+12);sheet.clear('#141a22');
 examples.forEach(([label,rows],i)=>{
  const x=12+(i%2)*424,y=12+Math.floor(i/2)*100;
  sheet.text(label,x+200,y+25,23,'#ffffff',{align:'center',font:'map_semibold',literal:true});
  sheet.blit(lane(rows),x,y+37);
 });
 fs.writeFileSync(path.join(out,'EricCockpit-Arrows-Lanes.png'),sheet.png(2));
 console.log('PASS gallery: 9 basics, 15 branches, 19 special cases, 31 catalog geometries, 10 lane rows');
}
// Bottom vehicle metrics: only typography/normal ink changes. Existing warning thresholds and layout remain.
const vitalsNormal={oilTempC:96,coolantTempC:90,gearboxOilC:76,soc12:88,soc:78,hvSocPct:78,battTempC:26,v12:14.2,iatC:24};
const vitalsThresh={coldOilC:75,oilWarnC:118,coolantWarnC:108,gearboxWarnC:105};
const W='#ffffff', RED='#ef4444', BLUE='#5bc8ff', AMBER='#ffb347';
const vitalsR=new OverlayRenderer({allowPanel:true});
function vital(w,h,paint,colors,opts) {
 const cv=new Canvas(w,h), ink=[];
 const orig=cv.text.bind(cv);
 cv.text=function(str,x,y,size,color,options){
  if(typeof color==='string') ink.push({str,x,y,size,color,font:options.font});
  return orig(str,x,y,size,color,options);
 };
 paint(cv);
 assert.deepStrictEqual(ink.map(x=>x.color),colors,JSON.stringify(ink));
 assert(ink.every(x=>/^map_(medium|semibold)$/.test(x.font)),JSON.stringify(ink));
 assert(ink.every(x=>!String(x.str).includes('...')),'vitals text must not truncate: '+JSON.stringify(ink));
 let nonzero=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  if(!cv.d[(y*w+x)*4+3])continue;
  nonzero++;
  if(opts&&opts.cornerRight)assert(y>=33 && x>0,'corner-right safe pocket');
 }
 assert(nonzero>30);
 assert.strictEqual(cv.d[3],0,'no background panel');
 return cv;
}
const left=(t,mode,bev,u)=>vital(116,66,c=>vitalsR._paintCornerLeft(c,t,u,mode,vitalsThresh,bev),mode==='oil_cool'&&t.oilTempC===40?[BLUE,W]:mode==='oil_cool'&&t.oilTempC===118?[RED,RED]:mode==='oil_gbx'&&t.gearboxOilC===105?[W,RED]:[W,W]);
const right=(t,mode,color,u)=>vital(98,66,c=>vitalsR._paintCornerRight(c,t,u,mode,vitalsThresh),[color,W],{cornerRight:true});
const bevNormal=Object.assign({},vitalsNormal,{oilTempC:null,coolantTempC:null});
for(const lang of ['zh-CN','zh-TW','en']){
 setLanguage(lang);
 for(const u of [units.METRIC_PRESET,units.US_PRESET]){
  left(vitalsNormal,'oil_cool',false,u);
  left(vitalsNormal,'oil_gbx',false,u);
  left(bevNormal,'oil_cool',true,u);
  left(Object.assign({},vitalsNormal,{oilTempC:40}),'oil_cool',false,u);
  left(Object.assign({},vitalsNormal,{oilTempC:118,coolantTempC:108}),'oil_cool',false,u);
  left(Object.assign({},vitalsNormal,{gearboxOilC:105}),'oil_gbx',false,u);
  for(const mode of ['soc12','soc','batt','gbx','v12','iat'])right(vitalsNormal,mode,W,u);
  for(const [mode,key,val,col] of [
   ['soc12','soc12',39,RED],['soc12','soc12',40,AMBER],['soc12','soc12',55,W],
   ['soc','soc',10,RED],['soc','soc',20,AMBER],['soc','soc',21,W],
   ['batt','battTempC',-15,BLUE],['batt','battTempC',33,AMBER],['batt','battTempC',40,RED],
   ['gbx','gearboxOilC',105,RED],['v12','v12',12,AMBER]
  ])right(Object.assign({},vitalsNormal,{[key]:val}),mode,col,u);
  right({},'soc12',W,u);
  for(const soc of [10,20,78])vital(92,56,c=>vitalsR._paintHvSocGauge(c,soc),[W,soc<=10?RED:soc<=20?AMBER:W]);
  vital(51,50,c=>vitalsR._paintCabinTemp(c,24,u,'fan'),[W,W,W]);
  vital(51,50,c=>vitalsR._paintCabinTemp(c,24,u,'cooling'),[W,BLUE,'#7fb8e6']);
  vital(51,50,c=>vitalsR._paintCabinTemp(c,24,u,'heating'),[W,'#ff9f43','#d9924e']);
  for(const mode of ['oil_cool','oil_gbx'])vital(182,68,c=>vitalsR._paintMapLeft(c,vitalsNormal,u,mode,vitalsThresh),[W,W,W,W]);
  vital(182,68,c=>vitalsR._paintMapLeft(c,{oilTempC:40,coolantTempC:108},u,'oil_cool',vitalsThresh),[W,BLUE,W,RED]);
  for(const mode of ['soc12','soc','batt','gbx','v12','iat'])vital(228,74,c=>vitalsR._paintMapRight(c,'',vitalsNormal,u,mode,false,false,0,0,false,null,null),[W,W]);
 }
}
setLanguage('zh-CN');
if(out){
 const u=units.METRIC_PRESET;
 // Each sample is a production layer at its real pixel size, composited onto black for review.
 const sheet=new Canvas(720,380);sheet.clear('#080c11');
 const label=(str,x,y)=>sheet.text(str,x,y,18,'#aab4c0',{font:'map_medium',align:'left',literal:true});
 label('正常状态',20,30);
 label('机油 / 水温',20,65);sheet.blit(left(vitalsNormal,'oil_cool',false,u),20,72);
 label('机油 / 变速箱',250,65);sheet.blit(left(vitalsNormal,'oil_gbx',false,u),250,72);
 label('动力电池',480,65);sheet.blit(left(bevNormal,'oil_cool',true,u),480,72);
 const modes=['soc12','soc','batt','gbx','v12','iat'];
 modes.forEach((mode,i)=>{
  sheet.blit(right(vitalsNormal,mode,W,u),20+i*115,140);
 });
 label('状态提示（保留原配色）',20,245);
 sheet.blit(left(Object.assign({},vitalsNormal,{oilTempC:40}),'oil_cool',false,u),20,250);
 sheet.blit(left(Object.assign({},vitalsNormal,{oilTempC:118,coolantTempC:108}),'oil_cool',false,u),178,250);
 sheet.blit(right({soc12:49},'soc12',AMBER,u),336,250);
 sheet.blit(right({soc12:35},'soc12',RED,u),450,250);
 sheet.blit(vital(92,56,c=>vitalsR._paintHvSocGauge(c,78),[W,W]),590,265);
 fs.writeFileSync(path.join(out,'EricCockpit-Bottom-Vitals.png'),sheet.png(2));
}
vitalsR.close();
console.log('PASS bottom vehicle metrics, font/ink, original warning thresholds, 3 languages, metric/US, safe pocket');
// Below-speed panel/map and media typography. Test actual draw calls and pixels.
const typeR=new OverlayRenderer({allowPanel:true});
const CYAN='#38c7ff', SOFT='#9ec5eb', OEM_WHITE='#f2f5fa';
function paintBelow(w,rx,hero,heroCol,unitCol,sub,subCol,bolt,gear,l1,l2){
 const cv=new Canvas(w,84), ink=[];
 const orig=cv.text.bind(cv);
 cv.text=function(str,x,y,size,col,opt){
  if(typeof col==='string')ink.push({str,x,y,size,col,opt});
  return orig(str,x,y,size,col,opt);
 };
 typeR._paintBelowSpeed(cv,hero,heroCol,unitCol,sub,subCol,bolt,gear,!!gear,rx,l1,l2,'none');
 for(const a of ink){
  const tw=cv.textWidth(a.str,a.size,{font:a.opt.font}), x0=a.opt.align==='right'?a.x-tw:a.opt.align==='center'?a.x-tw/2:a.x;
  assert(x0>=-1&&x0+tw<=w+1,'below speed clipped '+JSON.stringify(a));
  assert(/^map_(medium|semibold)$/.test(a.opt.font));
 }
 const n=ink.map(a=>a.col);
 const charging=heroCol===CYAN&&hero.unit==='kW';
 const expected=[];
 if(l1)expected.push(heroCol===OEM_WHITE?W:heroCol,heroCol===CYAN?unitCol:W);
 if(l2)expected.push(bolt||charging||subCol===AMBER||subCol===RED?subCol:W);
 if(gear)expected.push(W);
 assert.deepStrictEqual(n,expected);
 if(l1)assert.strictEqual(ink[1].opt.font,'map_medium');
 return cv;
}
for(const lang of ['zh-CN','zh-TW','en']){
 setLanguage(lang);
 for(const [w,rx] of [[214,108],[204,84]])for(const u of [units.METRIC_PRESET,units.US_PRESET]){
  paintBelow(w,rx,units.formatFuelEff(8.6,false,u),OEM_WHITE,OEM_WHITE,'2100 RPM',OEM_WHITE,false,'D5',true,true);
  paintBelow(w,rx,units.formatEvEff(5.2,u),OEM_WHITE,SOFT,'32.0 kW',CYAN,false,'',true,true);
  paintBelow(w,rx,units.formatEvEff(5.2,u),CYAN,SOFT,'+12.4 kW',CYAN,true,'',true,true);
  paintBelow(w,rx,{value:'+22.0',unit:'kW',bolt:true},CYAN,SOFT,'CHARGING 16A',SOFT,false,'',true,true);
  paintBelow(w,rx,units.formatEvEff(5.2,u),OEM_WHITE,SOFT,'78.0 kW',AMBER,false,'',false,true);
  paintBelow(w,rx,units.formatFuelEff(8.6,false,u),OEM_WHITE,OEM_WHITE,'2100 RPM',OEM_WHITE,false,'',true,false);
 }
}
setLanguage('zh-CN');
const mediaSample={active:true,playing:true,title:'夜晚的海岸',artist:'示例歌手',album:'远方',totalSec:240,elapsedSec:60,frac:.25};
function paintMedia(album,isIce,playing,live){
 const c=new Canvas(536,520),ink=[];
 const orig=c.text.bind(c);
 c.text=function(str,x,y,size,col,opt){if(typeof col==='string')ink.push({str,col,font:opt.font});return orig(str,x,y,size,col,opt);};
 const data=Object.assign({},mediaSample,{playing});
 if(live){data.totalSec=null;data.elapsedSec=null;data.source='Radio';}
 typeR._paintRightMedia(c,data,null,1244,88,false,{isIce,showAlbum:album});
 assert.deepStrictEqual(ink.map(x=>x.col),[W,W].concat(album?[W]:[],[playing?W:AMBER]));
 assert.strictEqual(ink[0].font,'map_semibold');assert(ink.slice(1).every(x=>x.font==='map_medium'));
 const barColor=playing?(isIce?[255,100,40,255]:[69,214,255,255]):[255,179,71,255];
 if(!live)assert.deepStrictEqual(at(c,60,430),barColor);
 return c;
}
for(const album of [false,true])for(const ice of [false,true])for(const playing of [false,true]){paintMedia(album,ice,playing,false);paintMedia(album,ice,playing,true);}
if(out){
 const sheet=new Canvas(950,530);sheet.clear('#080c11');
 const label=(str,x,y)=>sheet.text(str,x,y,19,'#b6c1ce',{font:'map_medium',align:'left',literal:true});
 label('车速下方',20,30);
 const u=units.METRIC_PRESET;
 label('汽油车型',20,75);sheet.blit(paintBelow(214,108,units.formatFuelEff(8.6,false,u),OEM_WHITE,OEM_WHITE,'2100 RPM',OEM_WHITE,false,'D5',true,true),12,87);
 label('电动车型',20,205);sheet.blit(paintBelow(214,108,units.formatEvEff(5.2,u),OEM_WHITE,SOFT,'32.0 kW',CYAN,false,'',true,true),12,216);
 label('能量回收',20,335);sheet.blit(paintBelow(214,108,units.formatEvEff(5.2,u),CYAN,SOFT,'+12.4 kW',CYAN,true,'',true,true),12,346);
 label('多媒体 · 两行',270,30);label('多媒体 · 三行',610,30);
 // Copy the actual production artwork/text region; no mock typography.
 const crop=(src,x,y,w,h)=>{const c=new Canvas(w,h);for(let j=0;j<h;j++) c.d.set(src.d.subarray(((y+j)*src.w+x)*4,((y+j)*src.w+x+w)*4),j*w*4);return c;};
 // Complete 440px wide foreground at actual size: stack cards in separate output
 // to avoid scaling or clipping any text.
 const mediaSheet=new Canvas(900,520);mediaSheet.clear('#080c11');
 mediaSheet.text('两行',220,27,20,'#b6c1ce',{font:'map_medium',align:'center',literal:true});
 mediaSheet.text('三行',670,27,20,'#b6c1ce',{font:'map_medium',align:'center',literal:true});
 mediaSheet.blit(crop(paintMedia(false,true,true,false),0,0,440,520),0,0);
 mediaSheet.blit(crop(paintMedia(true,true,true,false),0,0,440,520),450,0);
 fs.writeFileSync(path.join(out,'EricCockpit-Media-Typography.png'),mediaSheet.png(2));
 const speedSheet=crop(sheet,0,0,244,450);
 fs.writeFileSync(path.join(out,'EricCockpit-BelowSpeed-Typography.png'),speedSheet.png(2));
}
typeR.close();
console.log('PASS below-speed panel/map typography, normal/regen/charge/alert ink, two/three-line media + ICE/EV/paused progress bar');
// Test actual decoded native protocol data, not CID screenshot-derived lanes.
const {decodeLanes}=require(path.join(APP_DIR,'nav_tracker'));
const {canDrawNativeRow}=require(path.join(APP_DIR,'hud_nav_renderer'));
const protocolRow=decodeLanes({rows:[{uid:'primary',distanceToDestination:5400,lanes:[
 {directionToFollow:'STRAIGHT_ON',isHighlighted:true},
 {directionToFollow:'STRAIGHT_ON',isHighlighted:true},
 {directionToFollow:'STRAIGHT_ON',isHighlighted:true},
 {directionToFollow:'RIGHT',isHighlighted:false}
]},{uid:'next',distanceToDestination:5300,lanes:[{directionToFollow:'LEFT',isHighlighted:true}]}]});
assert(canDrawNativeRow(protocolRow));assert.strictEqual(protocolRow.lanes[3].hi,false);
assert.strictEqual(settings.find(x=>x.key==='clusterNativeLaneRedraw').default,true);
const nr=new OverlayRenderer({allowPanel:true});
const nmodel={units:units.METRIC_PRESET,profile:{vehicleType:'ice',mode:'gas_warm',isEv:false,engineOn:true},telemetry:{speedKmh:55,stage:'D',driveMode:'comfort',hudNav:{routeActive:true,guide:'CAR_PLAY',hasLanes:true,routeEverHadNativeLanes:true,lanes:protocolRow,turnDistMeters:5400,show:{kind:'turn',dir:'STRAIGHT_ON',dist:'5.4',unit:'km',road:'进入 南国东路',lanes:protocolRow}}},cidVision:{daemonAlive:false,app:'unknown'}};
const nc={enabled:true,clusterTurnCard:true,turnCardTriggerM:350,turnCardPlate:'ios_glass',cidLaneMode:'both',amapLaneOutput:'cutout'};
let nt=1000;const hn=nmodel.telemetry.hudNav;
const visible=()=>Boolean(nr.layers.cluster_cid_lane&&nr.layers.cluster_cid_lane.visible);
const step=(cfg)=>nr.render(nmodel,Object.assign({},nc,cfg||{}),nt+=1000);
function checkNative(){
 step();assert(visible(),'native lane should show');assert.strictEqual(nr.lastSummary.clusterLaneSource,'native');
 const a=nr.layers.guidance_turn_card.rect,b=nr.layers.cluster_cid_lane.rect;
 assert.strictEqual(b.x,a.x);assert.strictEqual(b.w,a.w);assert.strictEqual(b.y,a.y+a.h+2);
}
for(const app of ['baidu','apple','google','unknown']){nmodel.cidVision.app=app;checkNative();}
hn.guide='ANDROID_AUTO';checkNative();
const snapshot=Buffer.from(nr.layers.cluster_cid_lane.cv.d);
// Stacked row's next direction must never replace/merge into current arrows.
hn.lanes=Object.assign({},protocolRow,{next:null});hn.show.lanes=hn.lanes;checkNative();
assert(snapshot.equals(Buffer.from(nr.layers.cluster_cid_lane.cv.d)));
hn.guide='CAR_PLAY';
if(out){
 for(const day of [true,false]){
  checkNative();
  const scene=backdrop(day),t=nr.layers.guidance_turn_card,l=nr.layers.cluster_cid_lane;
  scene.blit(t.cv,t.rect.x,t.rect.y);scene.blit(l.cv,l.rect.x,l.rect.y);
  const nav=new Canvas(440,190);nav.blit(scene,20-t.rect.x,12-t.rect.y);
  fs.writeFileSync(path.join(out,day?'EricCockpit-Native-Day.png':'EricCockpit-Native-Night.png'),nav.png(2));
 }
}
step({clusterNativeLaneRedraw:false});assert(!visible());
step({mapHostMode:'center_panel'});assert(!visible());
step({mapHostMode:'native'});assert(!visible());
step({clusterTurnCard:false});assert(!visible());
step({cidLaneMode:'off'});assert(!visible());
hn.routeEverHadNativeLanes=false;step();assert(!visible(),'do not treat injected/unknown data as genuine');
hn.routeEverHadNativeLanes=true;
nmodel.cidVision.app='amap';step({amapLaneOutput:'oem'});assert(!visible());step({amapLaneOutput:'off'});assert(!visible());
nmodel.cidVision.app='unknown';
hn.lanes={lanes:[{hi:true,follows:['UNKNOWN'],others:[]}]};hn.show.lanes=hn.lanes;step();assert(!visible(),'unknown directions never guessed');
hn.lanes={lanes:Array.from({length:9},()=>({hi:true,follows:['STRAIGHT_ON'],others:[]}))};hn.show.lanes=hn.lanes;step();assert(!visible(),'do not silently truncate native rows');
hn.lanes=protocolRow;hn.show.lanes=protocolRow;checkNative();
hn.hasLanes=false;hn.lanes=null;delete hn.show.lanes;step();assert(!visible(),'native clear hides immediately');
hn.hasLanes=true;hn.lanes=protocolRow;hn.show.lanes=protocolRow;checkNative();
hn.routeActive=false;step();assert(!visible(),'route end clears lane');
nr.close();console.log('PASS native protocol lane card, CarPlay/AA, primary row, no CID, native/center modes, opt-out, self-injection guard, unsupported row and clear');
r.close();
console.log('PASS: unknown theme remains dark, lane disappearance, original frameless option, theme defaults and labels');

// Optional fixed top-center badge. No asset files or vehicle coding.
const {M_BADGE_BASE}=require(path.join(APP_DIR,'overlay_renderer'));
assert.strictEqual(settings.find(x=>x.key==='clusterMBadge').default,false);
const badgeR=new OverlayRenderer({allowPanel:true});
const badgeModel={units:units.METRIC_PRESET,profile:{vehicleType:'ice',mode:'gas_warm',isEv:false,engineOn:true},telemetry:{speedKmh:55,stage:'D',driveMode:'comfort',hudNav:{routeActive:false,guide:'CAR_PLAY',hasLanes:true,routeEverHadNativeLanes:true,lanes:protocolRow,turnDistMeters:5400,show:{kind:'turn',dir:'STRAIGHT_ON',dist:'5.4',unit:'km',road:'进入 南国东路',lanes:protocolRow},eta:{text:'19:21',remainSec:1200,remainMeters:7800}}},cidVision:{daemonAlive:false,app:'unknown'}};
const badgeCfg={enabled:true,clusterMBadge:true,clusterTurnCard:true,turnCardTriggerM:'always',turnCardPlate:'ios_glass',cidLaneMode:'both',amapLaneOutput:'cutout'};
const order={};const origEnsure=badgeR._ensureOrLocal.bind(badgeR);
badgeR._ensureOrLocal=(n,o)=>{order[n]=o.z;return origEnsure(n,o);};
let bt=1000;
const badgeStep=(o)=>badgeR.render(badgeModel,Object.assign({},badgeCfg,o||{}),bt+=1000);
const isBadge=()=>Boolean(badgeR.layers.cluster_m_badge&&badgeR.layers.cluster_m_badge.visible);
const maxAlpha=(c)=>{let a=0;for(let i=3;i<c.d.length;i+=4)a=Math.max(a,c.d[i]);return a;};
badgeStep({clusterMBadge:false});assert(!isBadge());
badgeStep({clusterMBadge:undefined});assert(!isBadge());
badgeStep();assert(isBadge());
const badge=badgeR.layers.cluster_m_badge;
assert.deepStrictEqual(badge.rect,M_BADGE_BASE);assert.strictEqual(badge.rect.x+badge.rect.w/2,960);
assert.strictEqual(maxAlpha(badge.cv),255);assert.strictEqual(at(badge.cv,0,0)[3],0);assert.strictEqual(at(badge.cv,badge.cv.w-1,badge.cv.h-1)[3],0);
assert.deepStrictEqual(require(path.join(ROOT,'shared','visible')).check([Object.assign({id:'mBadge'},badge.rect)],'panel'),[]);
assert(!badgeR.layers.guidance_turn_card||!badgeR.layers.guidance_turn_card.visible);
function badgePreview(day,route){
 const scene=backdrop(day,route);
 const list=Object.keys(badgeR.layers).filter(n=>badgeR.layers[n].target==='panel'&&badgeR.layers[n].visible).sort((a,b)=>(order[a]||0)-(order[b]||0));
 for(const n of list){const l=badgeR.layers[n];scene.blit(l.cv,l.rect.x,l.rect.y);}
 const crop=new Canvas(520,190);crop.blit(scene,-700,0);return {scene,crop};
}
const idle=badgePreview(true,false);
// Assert the three colors, silver highlights and lower shading are actually drawn.
const rgb = (x,y)=>at(badge.cv,x,y);
const peak = rgb(18,11), low = rgb(12,27);
assert(peak[2]>peak[0] && peak[2]>low[2], 'blue metallic highlight');
const red=rgb(41,14);assert(red[0]>red[1]+40 && red[0]>red[2]+40, 'red stripe');
const silver=rgb(82,13), bottom=rgb(82,27);
assert(silver[0]>bottom[0] && silver[0]>225 && silver[3]===255, 'silver specular band');
const fullBadge=Buffer.from(badge.cv.d);
badgeModel.telemetry.hudNav.routeActive=true;badgeStep();assert(isBadge());
assert(badgeR.layers.guidance_turn_card.visible&&badgeR.layers.cluster_cid_lane.visible);
assert(order.cluster_m_badge<order.guidance_turn_card&&order.guidance_turn_card<order.cluster_cid_lane);
assert.deepStrictEqual(badge.rect,M_BADGE_BASE);assert.strictEqual(maxAlpha(badge.cv),175);
const dayBadge=badgePreview(true,true),nightBadge=badgePreview(false,true);
badgeStep({turnCardPlate:'none'});assert(isBadge());assert.strictEqual(maxAlpha(badge.cv),65);
badgeStep({turnCardNudgeX:500});assert(isBadge());assert.deepStrictEqual(badge.rect,M_BADGE_BASE);assert(fullBadge.equals(Buffer.from(badge.cv.d)));
badgeStep({clusterTurnCard:false});assert(isBadge());assert.strictEqual(maxAlpha(badge.cv),255);
badgeStep({mapHostMode:'native'});assert(!isBadge());badgeStep({mapHostMode:'center_panel'});assert(!isBadge());
badgeStep({clusterProfile:'safe_minimal'});assert(!isBadge());
badgeModel.telemetry.hudNav.popupSlot=true;badgeStep();assert(!isBadge());delete badgeModel.telemetry.hudNav.popupSlot;
badgeModel.profile.alert={id:'tpms',severity:'amber',label:'FL 28psi'};badgeStep();assert(!isBadge());delete badgeModel.profile.alert;
badgeModel.telemetry.carLocked=true;badgeStep();assert(!isBadge());delete badgeModel.telemetry.carLocked;
badgeModel.telemetry.huPowerOff=true;badgeStep();assert(!isBadge());delete badgeModel.telemetry.huPowerOff;
badgeModel.telemetry.mdriveActive=true;badgeStep();assert(!isBadge());delete badgeModel.telemetry.mdriveActive;
badgeModel.telemetry.hudNav.routeActive=false;badgeStep();assert(isBadge());assert(fullBadge.equals(Buffer.from(badge.cv.d)));
badgeStep({clusterMBadge:false});assert(!isBadge());badgeR.close();
if(out){
 const sheet=new Canvas(560,660);sheet.clear('#0a0e14');
 for(const [i,label,p] of [[0,'未导航',idle],[1,'白天导航',dayBadge],[2,'夜间导航',nightBadge]]){
  const y=i*220;sheet.text(label,20,y+23,18,'#d4dbe4',{font:'map_medium',align:'left',literal:true});sheet.blit(p.crop,20,y+29);
 }
 fs.writeFileSync(path.join(out,'EricCockpit-M-Badge-Preview.png'),sheet.png(2));
 fs.writeFileSync(path.join(out,'EricCockpit-M-Badge-FullView.png'),dayBadge.scene.png(2));
 const detail=new Canvas(440,222);detail.clear('#10151d');
 detail.text('放大轮廓与金属渐变',22,26,18,'#d4dbe4',{font:'map_medium',align:'left',literal:true});
 const zoom=new Canvas(352,128);badgeR._paintMBadge(zoom,255);detail.blit(zoom,44,36);
 detail.text('实际渲染尺寸',22,190,16,'#d4dbe4',{font:'map_medium',align:'left',literal:true});
 const actual=new Canvas(M_BADGE_BASE.w,M_BADGE_BASE.h);badgeR._paintMBadge(actual,255);detail.blit(actual,300,169);
 fs.writeFileSync(path.join(out,'EricCockpit-M-Badge-Metallic-Detail.png'),detail.png(2));
}
console.log('PASS optional M badge: default off, fixed anchor, genuine layer order, transparent vector, no route/route, low-glass ink, native/alert/power/M mode guards');
