'use strict';
const KEY='bitacora-vehicular-v14', OLD_KEY='crv-bitacora-v1';
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const localDate=(d=new Date())=>new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);
const now=()=>localDate(), today=()=>now().slice(0,10);
const num=v=>v===null||v===undefined||String(v).trim()===''?null:(()=>{const n=Number(String(v).trim().replace(',','.'));return Number.isFinite(n)&&n>=0?n:null})();
const positive=v=>num(v)>0, good=v=>num(v)!==null, eq=(a,b)=>good(a)&&good(b)&&num(a)===num(b);
const validFactor=v=>typeof v==='number'&&Number.isFinite(v)&&v>0;
const fmt=(v,d=2)=>v==null||!Number.isFinite(v)?'—':v.toLocaleString('es-AR',{maximumFractionDigits:d});
const money=(v,c)=>v==null||!Number.isFinite(v)?'—':c+' '+fmt(v,2);
const rounded=(v,c)=>{const s=['CLP','PYG'].includes(c)?1:100;return Math.round((v+Number.EPSILON)*s)/s};
const co=r=>countryOf(r), cur=r=>currencyOf(r);
const FUEL_TYPES=['Nafta / gasolina','Diésel','Flex / etanol','Híbrido (combustible líquido)','Otro combustible líquido'];
const EXPENSES=['Service y lubricación','Fluidos y refrigeración','Neumáticos y gomería','Electricidad e iluminación','Frenos','Limpiaparabrisas','Mecánica general','Estacionamiento','Lavado y limpieza','Auxilio mecánico','VARIOS'];
const labels={fuel:'Combustible',toll:'Peaje',expense:'Gasto'};
function calibrationFactor(m1,m2,trip){return good(m1)&&good(m2)&&positive(trip)&&!eq(m1,m2)?Math.abs(num(m2)-num(m1))/num(trip):null}
function cost(r){return r?.type==='fuel'?(good(r.total)?num(r.total):good(r.liters)&&good(r.price)?rounded(num(r.liters)*num(r.price),cur(r)):null):num(r?.amount)}
function unitPrice(r){return positive(r.liters)&&cost(r)!==null?cost(r)/num(r.liters):null}
function vehicle(name='Honda CR-V 2011'){return{id:uid(),name,brand:'Honda',model:'CR-V',year:'2011',type:FUEL_TYPES[0],tank:'58',odo:'',plate:'',tires:'225/65 R17',pressureFront:'',pressureRear:'',factor:null,speed:null,promptSeen:false,prefs:{country:'AR'}}}
function newDB(){const v=vehicle();return{schema:14,vehicles:[v],selected:v.id,trips:[],records:[],maintenance:[],favorites:[],budgets:[],settings:{gps:true,lookup:false},lastBackup:null}}
function validDB(z){return z&&z.schema===14&&Array.isArray(z.vehicles)&&z.vehicles.length>0&&Array.isArray(z.trips)&&Array.isArray(z.records)&&Array.isArray(z.maintenance)&&Array.isArray(z.favorites)&&Array.isArray(z.budgets)&&z.vehicles.every(v=>v&&typeof v.id==='string'&&typeof v.name==='string')&&z.trips.every(t=>t&&typeof t.id==='string'&&z.vehicles.some(v=>v.id===t.vehicleId))&&z.records.every(r=>r&&typeof r.id==='string'&&['fuel','toll','expense'].includes(r.type)&&z.vehicles.some(v=>v.id===r.vehicleId)&&(!r.tripId||z.trips.some(t=>t.id===r.tripId&&t.vehicleId===r.vehicleId)))&&[z.vehicles,z.trips,z.records,z.maintenance,z.favorites,z.budgets].every(a=>a.every(r=>r&&typeof r.id==='string')&&new Set(a.map(r=>r.id)).size===a.length)}
function migrateLegacy(old){
 if(!old||!Array.isArray(old.trips)||!old.trips.length||!old.trips.every(t=>t&&Array.isArray(t.fuel)&&Array.isArray(t.tolls)))throw Error('Formato anterior inválido');
 const z=newDB(),v=z.vehicles[0],active=old.trips.find(t=>t.id===old.active);
 const legacyCal=old.calibration||[active,...old.trips.slice().reverse()].filter(Boolean).map(t=>({m1:t.m1,m2:t.m2,trip:t.trip,factor:calibrationFactor(t.m1,t.m2,t.trip)})).find(c=>validFactor(c.factor));
 v.factor=validFactor(legacyCal?.factor)?legacyCal.factor:null;v.calibration=legacyCal||null;v.promptSeen=!!old.calibrationPromptSeen||!!v.factor;
 const speedOf=t=>{const last=t?.measurements?.slice().reverse().find(m=>positive(m.speed)&&positive(m.gps)),dash=last?.speed??t?.speed??t?.speedDash,gps=last?.gps??t?.gps??t?.speedGPS;return positive(dash)&&positive(gps)?{dash,gps,factor:num(gps)/num(dash),points:[{dash:num(dash),gps:num(gps)}]}:null};
 const speedT=[active,...old.trips.slice().reverse()].filter(Boolean).map(speedOf).find(Boolean);if(speedT)v.speed=speedT;
 v.prefs={...v.prefs,...(old.preferences||{})};
 for(const t of old.trips){
  const id=String(t.id||uid()),hasData=t.fuel.length||t.tolls.length||good(t.start)||good(t.end)||t.departure||t.arrival||Object.keys(t).some(k=>!['id','name','fuel','tolls','checks','calFactor'].includes(k)&&t[k]!=null&&t[k]!=='');
  if(!hasData)continue;
  const start=num(t.start),end=num(t.end),factor=Object.hasOwn(t,'calFactor')?(validFactor(t.calFactor)?t.calFactor:null):calibrationFactor(t.m1,t.m2,t.trip)||null;
  const trip={id,vehicleId:v.id,name:String(t.name||'Viaje anterior'),start,end,departure:t.departure||t.fuel[0]?.date||'',arrival:t.arrival||'',status:end!==null?'closed':start!==null||t.fuel.length?'active':'draft',factor,speedFactor:speedOf(t)?.factor??null,speedCalibration:speedOf(t),legacy:t};
  z.trips.push(trip);
  for(const f of t.fuel){const r={...f,id:uid(),vehicleId:v.id,tripId:id,type:'fuel',country:co(f),currency:cur(f),odo:num(f.odo),liters:num(f.liters),price:num(f.price),total:good(f.total)?num(f.total):good(f.price)&&good(f.liters)?num(f.price)*num(f.liters):null,full:!!f.full,date:f.date||trip.departure||'',factor,location:{name:f.station||'',route:'',city:'',province:'',confirmed:!!f.station}};z.records.push(r)}
  for(const f of t.tolls)z.records.push({...f,id:uid(),vehicleId:v.id,tripId:id,type:'toll',country:co(f),currency:cur(f),amount:num(f.amount),date:f.date||trip.departure||''});
 }
 // Keep old metadata even for blank or unusual records. The v1 storage is never overwritten.
 z.legacy=old;
 const open=z.trips.filter(t=>t.status==='active');const preferred=open.find(t=>t.id===old.active)||open.at(-1);
 for(const t of open)if(t!==preferred)t.status='paused';
 v.odo=latestOdo(z,v.id)??'';return z;
}
function vehicleRecords(z,vid,type){return z.records.filter(r=>r.vehicleId===vid&&(!type||r.type===type))}
function latestOdo(z,vid){const v=z.vehicles.find(x=>x.id===vid);const vals=[num(v?.odo),...vehicleRecords(z,vid).map(r=>num(r.odo)),...z.trips.filter(t=>t.vehicleId===vid).flatMap(t=>[num(t.start),num(t.end)])].filter(x=>x!==null);return vals.length?Math.max(...vals):null}
function tripRecords(z,t){return z.records.filter(r=>r.tripId===t.id)}
function sortedFuel(rs){return rs.filter(r=>r.type==='fuel').map((r,i)=>({r,i})).sort((a,b)=>(num(a.r.odo)??Infinity)-(num(b.r.odo)??Infinity)||String(a.r.date||'').localeCompare(String(b.r.date||''))||a.i-b.i).map(a=>a.r)}
function intervals(rs,factorOverride=undefined){
 const a=sortedFuel(rs),result=[];let anchor=-1;
 // Each later full establishes a new independent anchor, even after an incomplete interval.
 for(let i=0;i<a.length;i++){
  const r=a[i];if(!r.full||!good(r.odo))continue;
  if(anchor>=0){
   const batch=a.slice(anchor+1,i+1),before=a[anchor],raw=num(r.odo)-num(before.odo);
   const factor=factorOverride===undefined?(validFactor(r.factor)?r.factor:1):(validFactor(factorOverride)?factorOverride:1);
   const litres=batch.reduce((s,x)=>s+(num(x.liters)??0),0);
   const valid=raw>0&&litres>0&&batch.every(x=>positive(x.liters)&&good(x.odo));
   if(valid)result.push({from:before,to:r,raw,km:raw*factor,litres,rate:raw*factor/litres,batch,factor,calibrated:factorOverride===undefined?validFactor(r.factor):validFactor(factorOverride)});
  }
  anchor=i;
 }return result
}
function aggregateSegments(segs){const km=segs.reduce((s,r)=>s+r.km,0),litres=segs.reduce((s,r)=>s+r.litres,0);return{km,litres,rate:litres>0?km/litres:null}}
function groups(rs){let m={};for(const r of rs){const c=cur(r),v=cost(r),g=m[c]||=( {currency:c,fuel:0,toll:0,expense:0,total:0,unknown:0,litres:0});if(v===null)g.unknown++;else{g[r.type]+=v;g.total+=v}if(r.type==='fuel')g.litres+=num(r.liters)??0}return Object.values(m)}
function tripStats(z,t){
 const rs=tripRecords(z,t),fs=sortedFuel(rs),segs=intervals(rs,t.factor),a=aggregateSegments(segs);
 const last=Math.max(num(t.start)??0,...rs.map(r=>num(r.odo)).filter(x=>x!==null),num(t.end)??0);
 const raw=good(t.start)?Math.max(0,(good(t.end)?num(t.end):last)-num(t.start)):null;
 const km=raw===null?null:raw*(validFactor(t.factor)?t.factor:1);
 const from=fs.findLastIndex(r=>r.full&&eq(r.odo,t.start)),to=fs.findLastIndex(r=>r.full&&eq(r.odo,t.end));
 const full=good(t.end)&&from>=0&&to>from&&raw>0&&fs.slice(from+1,to+1).every(r=>positive(r.liters)&&good(r.odo));
 const batch=full?fs.slice(from+1,to+1):[],used=full?batch.reduce((s,r)=>s+num(r.liters),0):null;
 const expenses=groups(rs), replacement=full&&batch.every(r=>cost(r)!==null)?groups(batch):null;
 const rate=full&&used>0?km/used:a.rate;
 return{km,raw,rate,measuredKm:full?km:a.km,used:full?used:a.litres||null,full:!!full,calibrated:validFactor(t.factor),bought:fs.reduce((s,r)=>s+(num(r.liters)??0),0),expenses,replacement,segs};
}
function estimate(v,z){const rs=vehicleRecords(z,v.id,'fuel'),seg=intervals(rs),avg=aggregateSegments(seg);return{...avg,count:seg.length}}
function dueStatus(r,odo,date=today()){const km=good(r.dueOdo)&&good(odo)?num(r.dueOdo)-num(odo):null;const days=r.dueDate?Math.ceil((Date.parse(r.dueDate+'T00:00:00')-Date.parse(date+'T00:00:00'))/86400000):null;return{km,days,level:(km!==null&&km<=0)||(days!==null&&days<=0)?'bad':(km!==null&&km<=1000)||(days!==null&&days<=30)?'warning':'good'}}
function addMonths(d,m){let a=new Date(d+'T12:00:00');let day=a.getDate();a.setDate(1);a.setMonth(a.getMonth()+m);let last=new Date(a.getFullYear(),a.getMonth()+1,0).getDate();a.setDate(Math.min(day,last));return localDate(a).slice(0,10)}
function stationKey(r){const l=r.location||{};return l.osmId?'osm:'+l.osmId:[co(r),r.brandOther||r.brand||'',l.name||'',l.route||'',l.city||'',l.province||''].map(x=>String(x).trim().toLowerCase()).join('|')}
function locationText(l){return [l?.name,l?.route,l?.city,l?.province].filter(Boolean).join(' · ')}
function budgetCalc(b){const km=num(b.km),rate=num(b.rate),p=num(b.price),margin=num(b.margin)??0;if(km===null||!(rate>0)||p===null)return null;let liters=km/rate,base=liters*p+(num(b.tolls)??0)+(num(b.extras)??0);return{km,liters,fuel:liters*p,base,total:base*(1+margin/100),currency:cur(b)}}
