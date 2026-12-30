const CATALOG={
 AR:{name:'Argentina',currency:'ARS',brands:{
  'YPF':['Nafta Súper','Infinia Nafta','Diesel 500','Infinia Diesel'],
  'Shell':['Fórmula Shell Súper','Shell V-Power Nafta','Shell Evolux Diesel','Shell V-Power Diesel'],
  'AXION energy':['AXION Súper','Quantium Nafta','AXION Diesel','Quantium Diesel X10'],
  'Puma Energy':['Puma Super','Max Premium','Puma Diesel','ION Puma Diesel'],
  'DAPSA':['Nafta Súper','Nafta Eco','Diésel'],
  'VOY con Energía':['Nafta Súper','Nafta Premium','Diésel','Diésel Max'],
  'Gulf':['Nafta Súper','Nafta Premium','Diésel (tipo según surtidor)'],
  'Refinor':['Nafta Súper','Refinor 97','Diésel (tipo según surtidor)']
 }},
 BO:{name:'Bolivia',currency:'BOB',brands:{'YPFB':['Gasolina Especial','Gasolina Especial +','Súper Etanol 92','Gasolina Premium','Gasolina Premium +','GUP 100','Diésel Oil']}},
 BR:{name:'Brasil',currency:'BRL',brands:{
  'Petrobras / Vibra':['Gasolina comum','Gasolina Petrobras Grid','Gasolina Petrobras Podium','Etanol comum','Etanol Petrobras Grid','Diesel S10','Diesel S500','Diesel Petrobras Grid'],
  'Ipiranga':['Original Gasolina','Ipimax Gasolina Aditivada','Ipimax Pro Gasolina Premium','Original Etanol','Ipimax Etanol Aditivado','Diesel S10','Diesel S500','Ipimax Diesel'],
  'Shell':['Gasolina comum','Shell V-Power','Shell V-Power Racing','Etanol comum','Shell V-Power Etanol','Diesel S10','Diesel S500','Shell V-Power Diesel']
 }},
 CL:{name:'Chile',currency:'CLP',brands:{
  'Copec':['Gasolina 93','Gasolina 95','Gasolina 97','Diésel'],
  'Shell':['Gasolina 93','Gasolina 95','Shell V-Power 97','Shell Diésel'],
  'Aramco':['Gasolina 93','Gasolina 95','Aramco ProForce 97','Diésel','Aramco ProForce Diesel']
 }},
 CO:{name:'Colombia',currency:'COP',brands:{
  'Terpel':['Gasolina corriente','Gasolina extra','GT Premium Corriente','GT Premium Extra','Diésel','GT Premium Diesel'],
  'Primax':['Gasolina corriente','Gasolina extra','Diésel'],
  'Texaco':['Gasolina corriente','Gasolina extra','Diésel con Techron'],
  'Shell':['Gasolina corriente','Gasolina extra','Diésel']
 }},
 EC:{name:'Ecuador',currency:'USD',brands:{
  'Primax':['Extra','Ecopaís','Super G-Prix','Diésel'],
  'Petróleos y Servicios (P&S)':['Extra','Ecopaís','Súper','Diésel'],
  'Petroecuador':['Extra','Extra con etanol (Ecopaís)','Súper','Diésel Premium'],
  'Terpel (red en transición)':['Extra','Ecopaís','Súper','Diésel']
 }},
 GY:{name:'Guyana',currency:'GYD',brands:{
  'GUYOIL':['Premium gasoline 95','Diésel (tipo según surtidor)'],
  'RUBIS':['Ultra Tec Gasoline','Ultra Tec Diesel'],
  'Sol':['Gasoline','Diesel']
 }},
 PY:{name:'Paraguay',currency:'PYG',brands:{
  'Petropar':['Kapé 88','Oikoite 93','Aratiri 97','Diésel (tipo según surtidor)'],
  'Copetrol':['Standard Aditivada','Supra Aditivada','Suprema Aditivada','Diesel GO S50','Diesel Elite S10','Alcohol'],
  'Shell':['Formula Regular','Formula Super','V-Power Nafta','Evolux Diésel','V-Power Diesel','Alcohol'],
  'Enex':['Nafta Eco 89+','Nafta Extra 94+','Nafta Super 97+','Diesel normal','Diésel Xtreme','Alcohol']
 }},
 PE:{name:'Perú',currency:'PEN',brands:{
  'Primax':['G-Regular','G-Premium G-Prix','Diésel B5','Diésel B5 S-50 (MAX-D)'],
  'Repsol':['G Regular','G Premium (Neotech)','Diésel'],
  'Petroperú':['Gasolina Regular','Gasolina Premium','Gasohol Regular','Gasohol Premium','Diésel']
 }},
 SR:{name:'Surinam',currency:'SRD',brands:{
  'GOw2':['Premium gasoline','Diesel'],
  'RUBIS':['Gasoline','Diesel'],
  'Sol':['Gasoline','Diesel']
 }},
 UY:{name:'Uruguay',currency:'UYU',brands:{
  'ANCAP':['Súper 95','Premium 97','Gasoil 50-S','Gasoil 10-S'],
  'AXION energy':['Súper 95','Premium 97','Gasoil 50-S','Gasoil 10-S'],
  'DISA':['Súper 95','Premium 97','Gasoil 50-S','Gasoil 10-S']
 }},
 VE:{name:'Venezuela',currency:'VES',brands:{'PDV / PDVSA':['Gasolina 91','Gasolina 95','Gasolina Súper Premium 97 (según estación)','Diésel']}}
};
const OTHER_BRAND='Otra bandera / sin identificar',OTHER_PRODUCT='Otro combustible / sin identificar';
const GENERIC_PRODUCTS=['Nafta / gasolina regular','Nafta / gasolina súper','Nafta / gasolina premium','Diésel','Etanol / alcohol'];
const countries=Object.keys(CATALOG).map(k=>[k,CATALOG[k].name]);
const countryOf=f=>Object.prototype.hasOwnProperty.call(CATALOG,f?.country)?f.country:'AR';
const currencyOf=f=>CATALOG[countryOf(f)].currency;
const brandOptions=(c,existing)=>[...new Set([...Object.keys(CATALOG[c].brands),OTHER_BRAND,...(existing?[existing]:[])])].map(b=>[b,b]);
const productOptions=(c,b,existing)=>[...new Set([...(CATALOG[c].brands[b]||GENERIC_PRODUCTS),OTHER_PRODUCT,...(existing?[existing]:[])])].map(p=>[p,p]);
