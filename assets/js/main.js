(function(){
  var $=function(s,c){return (c||document).querySelector(s)},$$=function(s,c){return [].slice.call((c||document).querySelectorAll(s))};
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var store={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

  /* menus & popovers */
  var pairs=[['#sBtn','#searchbar'],['#aBtn','#aPanel']];
  function closeAll(ex){
    $$('.nav button.t[aria-expanded="true"]').forEach(function(b){if(b!==ex){b.setAttribute('aria-expanded','false');$('#'+b.getAttribute('aria-controls')).hidden=true;}});
    pairs.forEach(function(p){var b=$(p[0]);if(b!==ex){b.setAttribute('aria-expanded','false');$(p[1]).hidden=true;}});
  }
  $$('.nav button.t').forEach(function(b){var d=$('#'+b.getAttribute('aria-controls'));
    b.addEventListener('click',function(e){e.stopPropagation();var o=b.getAttribute('aria-expanded')==='true';closeAll(b);b.setAttribute('aria-expanded',String(!o));d.hidden=o;if(!o&&e.detail===0)d.querySelector('a').focus();});
    d.addEventListener('keydown',function(e){var l=$$('a',d),i=l.indexOf(document.activeElement);
      if(e.key==='ArrowDown'){e.preventDefault();l[(i+1)%l.length].focus();}
      if(e.key==='ArrowUp'){e.preventDefault();l[(i-1+l.length)%l.length].focus();}
      if(e.key==='Escape'){b.setAttribute('aria-expanded','false');d.hidden=true;b.focus();}});
  });
  pairs.forEach(function(p){var b=$(p[0]),t=$(p[1]);
    b.addEventListener('click',function(e){e.stopPropagation();var o=b.getAttribute('aria-expanded')==='true';closeAll(b);b.setAttribute('aria-expanded',String(!o));t.hidden=o;if(!o){var f=t.querySelector('input,button');f&&f.focus();}});
    t.addEventListener('click',function(e){e.stopPropagation();});
    t.addEventListener('keydown',function(e){if(e.key==='Escape'){b.setAttribute('aria-expanded','false');t.hidden=true;b.focus();}});
  });
  $('#aClose').addEventListener('click',function(){$('#aBtn').setAttribute('aria-expanded','false');$('#aPanel').hidden=true;$('#aBtn').focus();});
  document.addEventListener('click',function(){closeAll(null);});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')closeAll(null);});
  $('#burger').addEventListener('click',function(){var o=$('#nav').classList.toggle('open');this.setAttribute('aria-expanded',String(o));this.setAttribute('aria-label',o?'Close menu':'Open menu');});

  /* text size + accessibility modes */
  var scale=parseFloat(store.get('mojs2-scale'))||1, modes=(store.get('mojs2-modes')||'').split(',').filter(Boolean), st=$('#aStatus');
  function apply(){document.documentElement.style.setProperty('--scale',scale);document.body.className=modes.join(' ');
    $$('.agrid [data-m]').forEach(function(b){b.setAttribute('aria-pressed',String(modes.indexOf(b.dataset.m)>-1));});
    $$('.tsize button').forEach(function(b){b.setAttribute('aria-pressed',String(parseFloat(b.dataset.ts)===scale));});
    store.set('mojs2-scale',scale);store.set('mojs2-modes',modes.join(','));}
  $$('.tsize button').forEach(function(b){b.addEventListener('click',function(){scale=parseFloat(b.dataset.ts);apply();});});
  $$('.agrid [data-m]').forEach(function(b){b.addEventListener('click',function(){var m=b.dataset.m,i=modes.indexOf(m);
    if(i>-1)modes.splice(i,1);else{if(m==='hc'||m==='invert')modes=modes.filter(function(x){return x!=='hc'&&x!=='invert'});modes.push(m);}
    apply();st.textContent=b.textContent.trim()+(i>-1?' off':' on');});});
  $('#aReset').addEventListener('click',function(){scale=1;modes=[];apply();st.textContent='All accessibility settings reset';});
  apply();

  /* language toggle (demo) */
  $('#langBtn').addEventListener('click',function(){var hi=document.documentElement.lang!=='hi';document.documentElement.lang=hi?'hi':'en';
    $('.lockup .a').textContent=hi?'भारत सरकार':'Government of India';$('.lockup .b').textContent=hi?'जल शक्ति मंत्रालय':'Ministry of Jal Shakti';
    this.textContent=hi?'English':'हिन्दी';this.setAttribute('aria-label',hi?'English – Switch to English':'हिन्दी – Switch to Hindi');});

  /* hero carousel */
  var sl=$$('.hs'),cur=0,timer,playing=!reduce,dots=$('#dots'),box=$('.hero-box');
  sl.forEach(function(_,i){var d=document.createElement('button');d.className='dot';d.setAttribute('aria-label','Show slide '+(i+1));d.addEventListener('click',function(){go(i)});dots.appendChild(d);});
  function go(i){sl[cur].classList.remove('on');sl[cur].setAttribute('aria-hidden','true');cur=(i+sl.length)%sl.length;sl[cur].classList.add('on');sl[cur].removeAttribute('aria-hidden');
    $$('.dot',dots).forEach(function(d,j){d.setAttribute('aria-current',String(j===cur));});}
  function play(){clearInterval(timer);if(playing)timer=setInterval(function(){go(cur+1)},6000);
    var b=$('#hPause');b.setAttribute('aria-label',playing?'Pause slideshow':'Play slideshow');b.querySelector('use').setAttribute('href',playing?'#pause':'#play');}
  $('#hPrev').addEventListener('click',function(){go(cur-1)});$('#hNext').addEventListener('click',function(){go(cur+1)});
  $('#hPause').addEventListener('click',function(){playing=!playing;play();});
  box.addEventListener('mouseenter',function(){clearInterval(timer)});box.addEventListener('mouseleave',play);
  box.addEventListener('focusin',function(){clearInterval(timer)});box.addEventListener('focusout',play);
  go(0);play();

  /* news vertical carousel (JS-driven scroll so focused items stay visible) */
  var nv=$('#nview'),nt=$('#ntrack'),nPaused=reduce,nHold=false,pos=0;
  if(!reduce){ $$('.ni',nt).forEach(function(a){var c=a.cloneNode(true);c.setAttribute('aria-hidden','true');c.tabIndex=-1;nt.appendChild(c);}); }
  nt.style.position='static';
  function loopH(){var items=$$('.ni',nt),half=items.length/2;return items[half]?items[half].offsetTop-items[0].offsetTop:0;}
  function tick(){ if(!nPaused&&!nHold){ pos+=0.35; var h=loopH(); if(h&&pos>=h)pos-=h; nv.scrollTop=pos; } requestAnimationFrame(tick); }
  nv.addEventListener('mouseenter',function(){nHold=true});nv.addEventListener('mouseleave',function(){nHold=false;pos=nv.scrollTop});
  nv.addEventListener('focusin',function(){nHold=true});nv.addEventListener('focusout',function(){nHold=false;pos=nv.scrollTop});
  $('#nPause').addEventListener('click',function(){nPaused=!nPaused;pos=nv.scrollTop;this.setAttribute('aria-label',nPaused?'Play news scrolling':'Pause news scrolling');this.querySelector('use').setAttribute('href',nPaused?'#play':'#pause');});
  if(reduce){$('#nPause').hidden=true;nv.style.overflowY='auto';}
  requestAnimationFrame(tick);

  /* logo marquee: duplicate for seamless loop */
  var lt=$('#lt');if(!reduce)$$('li',lt).forEach(function(li){var c=li.cloneNode(true);c.setAttribute('aria-hidden','true');c.querySelector('img').alt='';lt.appendChild(c);});
})();
