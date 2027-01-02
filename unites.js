/* Unité choisie par l'élève : commun aux automatismes, aux exercices et au brevet blanc. */
// ===== Choix de l'unité par l'élève (au lieu d'une unité écrite d'office) =====
var UQ=null;
function uN(u){return String(u==null?'':u).replace(/<sup>2<\/sup>/g,'²').replace(/<sup>3<\/sup>/g,'³').replace(/\s+/g,'')}
function uChoix(u){u=uN(u);var o=null,m=/^(mm|cm|dm|m|km)([²³]?)$/.exec(u);
  if(m){var b=m[1],p=m[2],nb={mm:'cm',cm:'m',dm:'m',m:'cm',km:'m'}[b];o=p===''?[u,b+'²',b+'³',nb]:p==='²'?[u,b,b+'³',nb+'²']:[u,b,b+'²',nb+'³']}
  else if(/^(mg|g|kg|t)$/.test(u))o=[u].concat(['g','kg','t','mg'].filter(function(x){return x!==u}));
  else if(/^(mL|cL|dL|L)$/.test(u))o=[u].concat(['mL','cL','L','m³'].filter(function(x){return x!==u}));
  else if(u==='km/h')o=['km/h','km','h','m/s'];else if(u==='m/s')o=['m/s','km/h','m','s'];
  else if(/^(h|min|s)$/.test(u))o=[u].concat(['h','min','s','km/h'].filter(function(x){return x!==u}));
  if(!o)return null;var v={};o=o.filter(function(x){if(v[x])return false;v[x]=1;return true}).slice(0,4);
  for(var i=o.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=o[i];o[i]=o[j];o[j]=t}return o}
function UN(q){if(!q.unit)return '';if(q.uc===undefined)q.uc=uChoix(q.unit);if(!q.uc)return '<span class="un">'+q.unit+'</span>';UQ=q;return '<span class="un" id="udisp">'+(q.ru||'?')+'</span>'}
function UCH(q,lock){if(!q.unit)return '';if(q.uc===undefined)q.uc=uChoix(q.unit);if(!q.uc||lock)return '';
  return '<div class="uch"><span class="ul">Unité :</span>'+q.uc.map(function(u){return '<button type="button" data-u="'+u+'"'+(q.ru===u?' class="on"':'')+'>'+u+'</button>'}).join('')+'</div>'}
// Une réponse donnée dans une autre unité de la même grandeur est convertie, puis vérifiée : 420 000 m = 420 km.
// Cela vaut aussi quand l'énoncé nomme l'unité (« Combien de minutes… » : 0,5 h est accepté), sauf si le but est de convertir.
// Nombre juste mais unité oubliée : la moitié des points (brevet blanc et devoir commun blanc).
var UF={mm:['L',1e-3],cm:['L',1e-2],dm:['L',0.1],m:['L',1],km:['L',1e3],
  'mm²':['A',1e-6],'cm²':['A',1e-4],'dm²':['A',1e-2],'m²':['A',1],'km²':['A',1e6],
  'mm³':['V',1e-9],'cm³':['V',1e-6],'dm³':['V',1e-3],'m³':['V',1],'km³':['V',1e9],mL:['V',1e-6],cL:['V',1e-5],dL:['V',1e-4],L:['V',1e-3],
  mg:['M',1e-3],g:['M',1],kg:['M',1e3],t:['M',1e6],s:['T',1],min:['T',60],h:['T',3600],'m/s':['S',1],'km/h':['S',1/3.6]};
var UM={mm:'millimètres',cm:'centimètres',dm:'décimètres',m:'mètres',km:'kilomètres',mL:'millilitres',cL:'centilitres',dL:'décilitres',L:'litres',mg:'milligrammes',g:'grammes',kg:'kilogrammes',t:'tonnes',s:'secondes',min:'minutes',h:'heures'};
function USAME(q){return uN(q.ru)===uN(q.unit)}
// réponse de l'élève convertie dans l'unité attendue (null si ce n'est pas la même grandeur)
function UCONV(q){var a=UF[uN(q.ru)],b=UF[uN(q.unit)],x=lire(q.rep);return !a||!b||a[0]!==b[0]||x==null?null:+(x*a[1]/b[1]).toPrecision(12)}
// question dont le but est de convertir : l'unité demandée est obligatoire
function UIMP(q){return /(^|[\s>])(Compléter|Convertir)[\s\u00a0]|km\/min/.test(String(q.q))}
function UCHK(q){var c=UCONV(q);return c!=null&&!!q.chk(c.toFixed(12).replace(/\.?0+$/,''))}
// réponse juste : bon nombre et bonne unité, ou valeur égale dans une autre unité
function UJUSTE(q){if(!q.uc||USAME(q))return !!q.chk(q.rep);return !UIMP(q)&&UCHK(q)}
// nombre juste, mais aucune unité choisie
function UOUBLI(q){return !!q.uc&&!q.ru&&!!q.rep&&!!q.chk(q.rep)}
// petite explication sur l'unité, à afficher seulement dans la correction
function UNOTE(q){try{if(!q.uc||!q.rep)return '';if(UOUBLI(q))return 'le nombre est juste, mais tu as oublié l\'unité : la moitié des points';if(!q.ru||USAME(q))return '';var u=uN(q.unit),c=UCONV(q);
  if(UCHK(q)&&UIMP(q))return 'la valeur est juste, mais il fallait convertir en '+(UM[u]||u);
  if(!UCHK(q)&&q.chk(q.rep))return 'le nombre est juste, mais pas l\'unité';
  if(c==null)return '';var r=Math.round(c*1e4)/1e4;return Math.abs(r-c)<1e-9*Math.max(1,Math.abs(c))?'= '+fmt(r)+' '+u:r?'≈ '+fmt(r)+' '+u:''}catch(e){return ''}}
// nombre tapé par l'élève, avec les espaces des milliers : 420000 -> 420 000
function UREP(s){s=String(s==null?'':s);return s.indexOf('/')>=0?s:s.replace(/^(−?)(\d{4,})/,function(m,a,b){return a+b.replace(/\B(?=(\d{3})+$)/g,'\u00a0')})}
function UNEED(q){if(!q.uc||q.ru)return true;var c=document.querySelector('.uch');if(c){c.classList.remove('shake');void c.offsetWidth;c.classList.add('shake')}return false}
function URT(q,brut){if(!q.uc)return q.unit;var n=brut?'':UNOTE(q);return (q.ru||'(sans unité)')+(n?' <small style="color:'+(UJUSTE(q)?'#1b5e20':'#8a5000')+'">('+n+')</small>':'')}
document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('.uch button');if(!b||!UQ)return;e.stopPropagation();UQ.ru=b.dataset.u;
  var d=document.getElementById('udisp');if(d)d.textContent=UQ.ru;document.querySelectorAll('.uch button').forEach(function(x){x.classList.toggle('on',x===b)});try{if(typeof maj==='function')maj()}catch(er){}},true);

// ===== Résultat exact : on ne demande pas d'arrondir =====
// Appelé à la création de chaque question. Si la valeur tombe juste à la précision demandée, la consigne d'arrondi est retirée
// et la réponse doit être exacte. o.exa : valeur non arrondie, quand o.val est déjà arrondi.
var ARX="(?:au (dixième|centième|centimètre|centime|degré|m²|cm³)|à (?:la minute|l'unité))(?: de (?:mètre|degré|km/h|kWh|cm²|cm³|cm|m²|m³))?(?: \\((?:au cm près|en m)\\))?";
function SANSARR(o){var q=String(o.q),m=new RegExp("[Aa]rrondi(?:e|r)? "+ARX).exec(q);if(!m||typeof o.val!=='number')return o;
  var d=m[1]==='dixième'?1:/^cent/.test(m[1]||'')?2:0,x=(o.exa==null?o.val:o.exa)*Math.pow(10,d);if(!(Math.abs(x-Math.round(x))<1e-7))return o;
  o.q=q.replace(new RegExp(" ?\\(arrondir "+ARX+"\\)"),'').replace(new RegExp(" Arrondir "+ARX+"\\."),'').replace(new RegExp(", arrondie? "+ARX),'');
  if(o.tol)o.tol=0;if(o.ex)o.ex=o.ex.replace('≈ <b>','= <b>');return o}
