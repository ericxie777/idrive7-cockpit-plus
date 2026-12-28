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
assert(maxY-minY+1>=20 && maxY-minY+1<=30,'compact lane arrow height: '+(maxY-minY+1));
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
const names=['guidance_turn_card','cluster_cid_lane','eta_pill','speed'];
const out=process.argv[2];
m.telemetry.media={active:true,playing:true,title:'音乐播放',artist:'示例歌手',totalSec:210,elapsedSec:70,frac:1/3,page:'media',bcStep:0};
cfg.turnCardNudgeY=0;
cfg.mediaPlate='none';cfg.belowSpeedPlate='none';cfg.rightWidgetMode='M';cfg.speedDisplayOffset='0';
const at=(cv,x,y)=>Array.from(cv.d.slice((y*cv.w+x)*4,(y*cv.w+x)*4+4));
function backdrop(day){
 const c=new Canvas(1920,720);c.clear(day?'#dce2dd':'#213044');
 const roads=day?'#b0bec9':'#40526c', roads2=day?'#f9fbfc':'#26384d',river=day?'#b2d9e8':'#203e5b';
 c.polyline([[30,297],[360,460],[730,360],[1170,470],[1500,280],[1920,350]],95,river);
 for(let i=-3;i<12;i++){const x=i*230;c.polyline([[x,0],[x+130,180],[x+55,400],[x+230,720]],24,roads);c.polyline([[x,0],[x+130,180],[x+55,400],[x+230,720]],17,roads2);}
 for(let i=0;i<4;i++){const y=150+i*145;c.polyline([[0,y],[420,y+60],[850,y-22],[1280,y+42],[1920,y-14]],20,roads);c.polyline([[0,y],[420,y+60],[850,y-22],[1280,y+42],[1920,y-14]],13,roads2);}
 c.polyline([[800,630],[885,510],[900,408],[1110,330],[1250,208],[1260,80]],17,day?'#258e63':'#2cc18c');
 for(let y=0;y<120;y++){const a=Math.round(255*(1-y/120));c.fillRect(0,y,1920,1,[4,8,13,a]);c.fillRect(0,719-y,1920,1,[4,8,13,a]);}
 return c;
}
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
 assert.strictEqual(lane.cv.w,t.cv.w);assert.strictEqual(lane.rect.y,t.rect.y+t.cv.h+4);
 assert.strictEqual(speed.cv.w,264);assert.strictEqual(speed.cv.h,108);
 assert(at(t.cv,0,0)[3]===0);
 const pix=at(t.cv,30,50);
 assert(theme==='day'?pix[0]>150:pix[0]<150,'theme plate polarity');
 const med=new Canvas(536,520);
 r._paintRightMedia(med,m.telemetry.media,null,1244,88,false,{isIce:true});
 assert.strictEqual(at(med,25,250)[3],0,'no additional media background');
 scene.blit(med,1244,88);
 if(out)fs.writeFileSync(path.join(out,theme==='day'?'EricCockpit-Day.png':'EricCockpit-Night.png'),scene.png(2));
 console.log('PASS '+theme+' actual render, 400px attached lane, 264px speed, no media plate');
}
m.cidVision.mapTheme='unknown';r.render(m,cfg,3100);assert(at(r.layers.guidance_turn_card.cv,30,50)[0]<150,'unknown retains night');
m.cidVision.lane.active=false;r.render(m,cfg,3500);assert(!r.layers.cluster_cid_lane.visible);
r.render(m,Object.assign({},cfg,{turnCardPlate:'none'}),4000);assert(r.layers.guidance_turn_card.cv.d[(10*400+10)*4+3]===0);
const settings=require(path.join(APP_DIR,'app.json')).settings;
for(const key of ['turnCardPlate','etaPillPlate','speedPlate']){
 const setting=settings.find(x=>x.key===key);assert.strictEqual(setting.default,'ios_glass');
 assert(setting.options.some(x=>x[0]==='ios_glass' && x[1]==='iOS27 Glass (Auto Day/Night)'));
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
 assert(theme==='day'?pix[0]>150:pix[0]<150,'preview must repaint resolved day/night glass');
}
m.layoutTarget=null;
r.render(m,previewCfg,7000);
assert(!r.layers.studio_0,'preview cleanup');
console.log('PASS studio preview day/night theme and cleanup');
r.close();
console.log('PASS: unknown theme retains prior, lane disappearance, original frameless option, theme defaults and labels');
