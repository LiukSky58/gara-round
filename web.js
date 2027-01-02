/* Gara a Round – web app (iPhone e browser): salvataggio file, installazione, funzionamento offline */
(function(){
  window.__WEBAPP=true;
  var ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  window.__installata=function(){try{return navigator.standalone===true||matchMedia('(display-mode: standalone)').matches}catch(e){return false}};

  // PDF e backup: il file viene preparato, poi un tocco su "Salva o condividi" apre il menù di condivisione
  function aFile(o){
    var name=String(o.filename),type=/\.pdf$/i.test(name)?'application/pdf':'application/json';
    return new File([o.data],name,{type:type});
  }
  window.__puoCondividere=function(f){try{return !!(navigator.share&&navigator.canShare&&navigator.canShare({files:[f]}))}catch(e){return false}};
  window.__condividi=function(){
    var f=window.__lastFile;if(!f)return Promise.resolve('errore');
    try{return navigator.share({files:[f]}).then(function(){return 'ok'},function(e){return e&&e.name==='AbortError'?'annullato':'errore'})}
    catch(e){return Promise.resolve('errore')}
  };
  window.__scarica=function(){
    var f=window.__lastFile;if(!f)return;
    var u=URL.createObjectURL(f),a=document.createElement('a');a.href=u;a.download=f.name;
    document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},60000);
  };
  var downloads={save:function(o){return new Promise(function(res,rej){
    try{window.__lastFile=aFile(o);res({status:'ready'})}catch(e){rej({code:'unavailable',message:String(e&&e.message||e)})}
  })}};
  window.claude={use:function(n){return Promise.resolve(n==='downloads'?downloads:null)}};

  // chiede al sistema di non cancellare i dati salvati
  try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}

  // niente ingrandimento con due dita (Safari ignora maximum-scale)
  document.addEventListener('gesturestart',function(e){e.preventDefault()},{passive:false});

  // colore della barra del browser come la testata dell'app
  function tinta(){var m=document.querySelector('meta[name=theme-color]');if(m)m.content=document.documentElement.getAttribute('data-skin')==='dark'?'#0b0b0b':'#111111'}
  try{new MutationObserver(tinta).observe(document.documentElement,{attributes:true,attributeFilter:['data-skin']})}catch(e){}

  document.addEventListener('DOMContentLoaded',function(){
    tinta();
    var s=document.getElementById('sync');if(s)s.textContent='Dati salvati su questo dispositivo';
    // su iPhone, aperta da Safari e non ancora installata: spiega come metterla nella schermata Home
    var nascosto=false;try{nascosto=sessionStorage.getItem('gr-inst')==='1'}catch(e){}
    if(ios&&!window.__installata()&&!nascosto){
      var b=document.createElement('div');b.id='inst';b.setAttribute('role','note');
      b.innerHTML='<div><b>Installa l’app</b><span>Tocca <svg class="i" viewBox="0 0 24 24" aria-label="Condividi"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M8 10H5v11h14V10h-3"/></svg> nella barra di Safari e poi «Aggiungi alla schermata Home».</span></div><button type="button" class="ib" aria-label="Chiudi"><svg class="i"><use href="#i-x"/></svg></button>';
      b.querySelector('button').onclick=function(){b.remove();try{sessionStorage.setItem('gr-inst','1')}catch(e){}};
      document.body.appendChild(b);
    }
  });

  // funzionamento senza internet e aggiornamenti
  if(location.protocol==='https:'||location.hostname==='localhost'){
    window.addEventListener('load',function(){
      if(!('serviceWorker' in navigator))return;
      var c=!!navigator.serviceWorker.controller;
      navigator.serviceWorker.register('sw.js').catch(function(){});
      navigator.serviceWorker.addEventListener('controllerchange',function(){
        if(c&&window.__toast)window.__toast('App aggiornata: chiudila e riaprila per usare la nuova versione')});
    });
  }
})();
