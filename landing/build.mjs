import {readFileSync,writeFileSync} from 'node:fs';
const read=name=>readFileSync('landing/'+name,'utf8');
const asset=(f,m)=>'data:'+m+';base64,'+readFileSync('public/'+f).toString('base64');
let html=read('index.html').replace('<html lang="ne">','<html lang="ne" data-preview>');
const css=(read('style.css')+'\n'+read('enhanced.css')+'\n'+read('animation.css')).replace(/url\((fonts\/[^)]+)\)/g,(_,f)=>'url("'+asset(f,'font/woff2')+'")');
html=html.replace(/<link rel="stylesheet" href="(?:style|enhanced|animation)\.css">/g,'').replace(/<script src="(?:preferences|script|animation)\.js" defer><\/script>/g,'');
for(const [f,m] of [['valley.webp','image/webp'],['cane.svg','image/svg+xml']]) html=html.replaceAll('"'+f+'"','"'+asset(f,m)+'"');
html=html.replace('</head>',()=>'<style>'+css+'</style></head>');
html=html.replace(/<a class="app-link" href="\/guide.html"[^>]*>.*?<\/a>/,'');
let script=read('script.js');
script=script.slice(0,script.indexOf('SaharaPrefs.connectLinks('))+String.raw`
const send=(action)=>{hush();parent.postMessage({saharaLanding:true,action,lang},'*')};
document.addEventListener('click',e=>{
 const link=e.target.closest('a');if(!link)return;
 const href=link.getAttribute('href')||'';
 if(link.classList.contains('auth-link')) {e.preventDefault();send(href.includes('register')?'register':'login');}
 else if(link.classList.contains('app-link')) {e.preventDefault();send('sample');}
 else if(href.startsWith('#')){e.preventDefault();document.getElementById(href.slice(1))?.scrollIntoView({behavior:reduced?'instant':'smooth'});}
},true);
window.addEventListener('pagehide',hush);
}
`;
html=html.replace('</body>',()=>'<script>'+read('preferences.js')+'\n'+(script+'\n'+read('animation.js')).replaceAll('</script','<\\/script')+'</script></body>');
writeFileSync('src/landing.generated.html',html);
