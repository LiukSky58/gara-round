/* Lettura del calendario gare: una colonna per mese, sotto ogni mese i giorni e, sotto ogni giorno, le gare. PDF creato al computer o Excel. */
const CAL=(()=>{'use strict';
const MESI='GENNAIO FEBBRAIO MARZO APRILE MAGGIO GIUGNO LUGLIO AGOSTO SETTEMBRE OTTOBRE NOVEMBRE DICEMBRE'.split(' ');
const PI=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/\s+/g,' ').trim();
const mese=t=>MESI.indexOf(PI(t).replace(/ ?(20)?\d\d$/,''));
const FESTA=/^(LUN|MAR|MER|GIO|VEN|SAB|DOM)[A-Zì]*\.? (\d{1,2}) (.+)$/,GS=['DOM','LUN','MAR','MER','GIO','VEN','SAB'],AP="['°ºª^’‘`´]?";
/* abbreviazioni scritte per esteso, con maiuscole e minuscole di chi le ha scritte */
const ABB={reg:'regionale',ind:'individuale',indiv:'individuale',camp:'campionato',ita:'italiano',ital:'italiano',prom:'promozionale',promoz:'promozionale',prov:'provinciale',naz:'nazionale',copp:'coppie',sel:'selettiva',selett:'selettiva',semif:'semifinale',er:'Emilia Romagna','e.r':'Emilia Romagna','e-r':'Emilia Romagna'};
const caso=(da,a)=>{const l=da.replace(/[^\p{L}]/gu,'');return l.length>1&&l===l.toUpperCase()?a.toUpperCase():l[0]===l[0].toUpperCase()?a.replace(/(^|\s)\p{L}/gu,x=>x.toUpperCase()):a};
const RAB=new RegExp('(^|[\\s(+/-])('+Object.keys(ABB).sort((a,b)=>b.length-a.length).map(k=>k.replace('.','\\.')).join('|')+')\\.?(?=$|[\\s)+/,:-])','gi');
function estendi(t){t=String(t).replace(/(^|[^\p{L}])([EÉÈeéè])['’`´]?(lite)(?!\p{L})/giu,(m,a,e,l)=>a+(e===e.toUpperCase()?'É':'é')+l);
 for(let k=0;k<2;k++)t=t.replace(RAB,(m,a,b)=>a+caso(b,ABB[b.toLowerCase()]));
 return t.replace(/((?:finale|selettiva|prova|gara|coppa)\s+)(italian)(o)\b/gi,(m,a,b,o)=>a+b+(o==='O'?'A':'a')).replace(/\s+/g,' ').trim()}
/* i campionati a prove: nome sempre uguale, e modulo di iscrizione per quelli che ce l'hanno */
const PROVE=[['BOX_COLPO','BOX COLPO',/^(BOX COLPO|COLPO)$/,1],['BOX','BOX',/^BOX$/,1],['COPPIE','COPPIE',/^COPPI[AE]$/,1],['INDIVIDUALE','INDIVIDUALE',/^INDIVIDUAL[EI]$/,1],['PROMOZIONALE','PROMOZIONALE',/^PROMOZIONAL[EI]$/,1],['REGIONALE','REGIONALE',/^(REGIONAL[EI]|REGIONALE BOX|BOX REGIONALE)$/,1],['TERZA','TERZA SERIE',/^(TERZA|III) SERIE$/,0],['ELITE','ÉLITE',/^(SERIE )?ELITE$/,0],['A3','A3',/^(SERIE )?A3$/,0]];
function campo(t){const x=estendi(t);let p=PI(x),num='',m;if(m=p.match(new RegExp('^(\\d{1,2})(?: ?'+AP.slice(0,-1)+'|[.)]| (?=[A-Z]))\\s*'))){num=String(+m[1]);p=p.slice(m[0].length)}else if(m=p.match(new RegExp('\\b(\\d{1,2}) ?'+AP+' ?PROVA\\b|\\bPROVA (?:N\\.? ?)?(\\d{1,2})\\b'))){num=String(+(m[1]||m[2]));p=p.replace(m[0],' ')}
 const se=p.match(/\b\d ?(?:\+|E|-|\/) ?\d ?SERIE\b/);if(se)p=p.replace(se[0],' ');p=p.replace(/\b(PROVA|CAMPIONATO|PROVINCIALE|TROTA LAGO|SQUADRE|EMILIA[ -]ROMAGNA|REGGIO EMILIA|DI|DEL|A)\b/g,' ').replace(/[^A-Z0-9]+/g,' ').trim();
 const c=PROVE.find(q=>q[2].test(p));return c?{c:c[0],g:c[3]?c[0]:'',t:c[1],num,se:se?se[0].toLowerCase():''}:{c:'',g:'',t:x,num:'',se:''}}
/* chi non ha il numero lo prende in ordine di data; dub = il numero che verrebbe c'è già dopo */
function numera(l){l=l.slice().sort((a,b)=>a.d.localeCompare(b.d));PROVE.forEach(([k])=>{const st=l.filter(e=>tipo(e)===k&&(e.num||!e.m));let p=0;st.forEach((e,i)=>{if(!e.num){e.num=String(p+1);e.aut=1;const d=st.slice(i+1).find(x=>x.num);if(d&&+d.num<=p+1||st.slice(0,i).some(x=>x.num===e.num))e.dub=1}p=+e.num})});return l}
const FORTE=new RegExp('^(\\d{1,2} ?'+AP+' ?(PROVA|IND|COPP|PROM|BOX|COLPO|TERZA|SERIE A|REG|ELITE|A3)|(ELITE|A[1-5]|REG[A-Z]*( EMILIA ROMAGNA)?|PROM[A-Z]*|SERIE [A-C]) ?[-–:]|(ELITE|A3|REGIONALE( EMILIA ROMAGNA)?|TERZA SERIE)$|SELETTIV|SEMIFINAL|FINALE|CAMP|MASTER|TROFEO|RADUNO|MEMORIAL|GARA)');
const DETT=/^(LAGO|LAGHI|LAGHETT|CAVA|BACINO|CAMPO GARA|PRESSO|ORG\b|ORGANIZZ|CON |\d ?['°ºª^’‘`´]? ?SERIE\b)/;
function tipo(e){if(e.g)return e.g;const p=PI(e.t);return/^ELITE/.test(p)?'ELITE':/^A3\b/.test(p)?'A3':/TERZA SERIE/.test(p)?'TERZA':/^(SELETTIV|SEMIFINAL)/.test(p)?'SELETTIVE':/^(FINALE|CAMP|MASTER)/.test(p)?'FINALI':'ALTRE'}
/* colonne = [{m:0-11,r:[testi dall'alto in basso]}] */
function interpreta(col,anno){const out=[];let lib=0,ok=0;
 col.forEach(({m,r})=>{let g=0,e=null,chiuso=true;const gg=new Date(Date.UTC(anno,m+1,0)).getUTCDate();
  r.forEach(t=>{t=String(t).replace(/\s+/g,' ').trim();if(!t||/\.(xlsx?|xlsm|pdf|docx?)$/i.test(t)||/^(pagina|pag\.?|page) ?\d+/i.test(t))return;const p=PI(t);let x;
   if(/^\d{1,2}$/.test(p)){g=+p;e=null;if(g>=1&&g<=gg){lib++;if(new Date(Date.UTC(anno,m,g)).getUTCDay()===0)ok++}return}
   if((x=p.match(FESTA))&&+x[2]<=31){g=+x[2];e=null;if(g<=gg){lib++;if(GS[new Date(Date.UTC(anno,m,g)).getUTCDay()]===x[1])ok++}return}
   if(g<1||g>gg)return;
   const q=PI(estendi(t));
   if(e&&DETT.test(p)&&!FORTE.test(q)){chiuso=true;
    if(/^ORG/.test(p))e.o=t.replace(/^org[a-z]*\.?\s*:?\s*/i,'');
    else if(x=t.match(/^(\d) ?\S? ?serie\s*[-–:]?\s*(.*)$/i)){if(x[2])e.l+=(e.l?', ':'')+x[2]+' ('+x[1]+'ª serie)'}
    else if(/^CON /.test(p))e.n=t;else if(!e.l)e.l=t;else e.l+=', '+t;return}
   if(e&&!chiuso&&!FORTE.test(q)){e.t+=' '+t;return}
   const s=t.match(/^(.{1,45}?)\s*[-–:]\s*((?:lago|laghi|cava|bacino).*)$/i);e={d:anno+'-'+String(m+1).padStart(2,'0')+'-'+String(g).padStart(2,'0'),t:s?s[1]:t,l:s?s[2]:'',o:'',n:''};chiuso=!!s;out.push(e)})});
 out.forEach(e=>{const q=campo(e.t);e.src=e.t;e.t=q.t;e.g=q.g;e.num=q.num;if(q.se)e.n=e.n?q.se+', '+e.n:q.se});
 return{gare:numera(out),lib,ok}}
function annoGiusto(col,anno){let b=null;for(let a=anno-6;a<=anno+6;a++){const r=interpreta(col,a);if(r.lib&&r.ok===r.lib&&(!b||Math.abs(a-anno)<Math.abs(b-anno)))b=a}return b}
const trovaAnno=(testi,nome)=>{for(const t of testi){const m=String(t).match(/\banno\s*(20\d\d)\b/i)||(/calendario|gare|stagione/i.test(t)&&String(t).match(/\b(20\d\d)\b/));if(m)return+m[1]}const m=String(nome||'').match(/20\d\d/);return m?+m[0]:0};
/* PDF: pagine = [[{x,y,w,s}]] con y verso il basso */
function daPagine(pag){const col=[],testi=[];
 pag.forEach(it=>{it=it.filter(i=>i.s.trim());testi.push(...righe(it));const H=it.filter(i=>mese(i.s)>=0);H.forEach(h=>{if(h.u)return;const R=H.filter(i=>Math.abs(i.y-h.y)<4).sort((a,b)=>a.x-b.x);R.forEach(i=>i.u=1);if(R.length<2)return;
  const giu=Math.min(1e9,...H.filter(i=>i.y>h.y+6).map(i=>i.y)),S=it.filter(i=>i.y>h.y+4&&i.y<giu-4),c=R.map(i=>i.x+i.w/2),conta={};S.forEach(i=>{if(!/^\d{1,2}$/.test(i.s.trim())){const k=Math.round(i.x);conta[k]=(conta[k]||0)+1}});
  /* bordo sinistro di ogni colonna: dove cominciano più testi; altrimenti dedotto dal titolo, che è centrato */
  const b=[];c.forEach((q,k)=>{const da=k?c[k-1]:-1e9,cand=Object.entries(conta).filter(([x])=>+x>da+5&&+x<=R[k].x+3).map(([x,n])=>[+x,n]).sort((u,v)=>v[1]-u[1]||u[0]-v[0]);const att=k?2*c[k-1]-b[k-1]:null,vic=att===null?cand[0]:cand.find(u=>Math.abs(u[0]-att)<10);b.push(vic?vic[0]-1.5:att===null?q-(c[1]-q)/2:att)});
  const fine=2*c[c.length-1]-b[b.length-1]+6;
  R.forEach((i,k)=>{const l=S.filter(q=>q.x>=b[k]-1&&q.x<(k<R.length-1?b[k+1]-1:fine));col.push({m:mese(i.s),r:righe(l)})})})});
 return{col,testi}}
function righe(l){l=l.slice().sort((a,b)=>a.y-b.y||a.x-b.x);const R=[];l.forEach(i=>{const u=R[R.length-1];if(u&&Math.abs(u.y-i.y)<4)u.i.push(i);else R.push({y:i.y,i:[i]})});return R.map(r=>r.i.sort((a,b)=>a.x-b.x).reduce((t,i,k,a)=>t+(k&&i.x-(a[k-1].x+a[k-1].w)>1?' ':'')+i.s,'').replace(/\s+/g,' ').trim())}
/* Excel: fogli = [[{colonna:valore}]] */
const ser=v=>new Date(Date.UTC(1899,11,30)+Math.floor(v)*864e5);
function daFogli(fogli){const col=[],testi=[];
 fogli.forEach(R=>{R.forEach(r=>Object.values(r).forEach(v=>typeof v==='string'&&v&&testi.push(v)));let H=null;const scritti=R.some(r=>Object.values(r).filter(v=>typeof v==='string'&&mese(v)>=0).length>1);
  const chiudi=()=>{if(H)H.forEach(h=>col.push({m:h.m,r:h.r}))};
  R.forEach(r=>{const h=[];Object.entries(r).forEach(([k,v])=>{const m=typeof v==='string'?mese(v):!scritti&&typeof v==='number'&&v>36000&&ser(v).getUTCDate()===1?ser(v).getUTCMonth():-1;if(m>=0)h.push({k:+k,m,r:[]})});
   if(h.length>1&&new Set(h.map(x=>x.m)).size===h.length&&h.every((x,j)=>!j||x.m>h[j-1].m)){chiudi();H=h.sort((a,b)=>a.k-b.k);return}
   if(!H)return;const per=new Map();Object.keys(r).map(Number).sort((a,b)=>a-b).forEach(k=>{let v=r[k];if(v===''||v==null)return;const h=H.filter(x=>x.k<=k).pop()||H[0];if(typeof v==='number')v=v>36000?String(ser(v).getUTCDate()):String(v);if(!per.has(h))per.set(h,[]);per.get(h).push(v)});
   per.forEach((v,h)=>v.join('\n').split(/\r?\n/).forEach(t=>h.r.push(t)))});chiudi()});
 return{col,testi}}
function chiudi({col,testi},nome,annoDef){if(!col.length)throw Error('Non trovo le colonne dei mesi');const a=trovaAnno(testi,nome)||annoDef,r=interpreta(col,a);if(!r.gare.length)throw Error('Non trovo gare sotto i mesi');return{anno:a,gare:r.gare,giusto:r.lib&&r.ok<r.lib*.8?annoGiusto(col,a)||-1:a}}
async function pagine(lib,buf,max=12){const d=await lib.getDocument({data:new Uint8Array(buf),isEvalSupported:false,useSystemFonts:false,disableFontFace:true,verbosity:0}).promise;try{const o=[];for(let n=1;n<=Math.min(d.numPages,max);n++){const p=await d.getPage(n),v=p.getViewport({scale:1}),t=await p.getTextContent();o.push(t.items.filter(i=>typeof i.str==='string').map(i=>{const q=v.convertToViewportPoint(i.transform[4],i.transform[5]);return{x:q[0],y:q[1],w:i.width,s:i.str}}))}return o}finally{d.destroy()}}
return{interpreta,daPagine,daFogli,chiudi,pagine,campo,estendi,numera,tipo,PI}})();
if(typeof module!=='undefined')module.exports=CAL;
