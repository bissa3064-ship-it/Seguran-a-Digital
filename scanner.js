document.getElementById('btnScan').onclick = escanear;

function escanear(){
  const url=document.getElementById('urlInput').value.trim();
  const res=document.getElementById('resultado');
  const log=document.getElementById('log');
  if(!url) return alert("Cole um link");
  let nivel=0, motivos=[];
  if(url.startsWith('http://')){nivel+=2; motivos.push("⚠️ HTTP sem S");}
  if(url.includes('.apk')||url.includes('.exe')){nivel+=3; motivos.push("🚨 Executável");}
  if(url.match(/\.(tk|ml|ga|cf|buzz|top)$/)){nivel+=2; motivos.push("⚠️ Domínio de golpe");}
  if(url.includes('free-money')||url.includes('banco')){nivel+=3; motivos.push("🚨 Isca de golpe");}
  res.style.display='block';
  if(nivel>=4){res.style.background='#330000';res.style.border='1px solid red';res.style.color='red';res.innerHTML='🔴 PERIGO - NÃO CLIQUE!'; setTimeout(()=>alert('⛔ ALERTA: Link perigoso!\n'+motivos.join('\n')),300);}
  else if(nivel>=2){res.style.background='#331a00';res.style.border='1px solid orange';res.style.color='orange';res.innerHTML='🟡 SUSPEITO';}
  else{res.style.background='#003300';res.style.border='1px solid #0f0';res.style.color='#0f0';res.innerHTML='🟢 SEGURO';}
  log.innerText=motivos.join('\n')||'Nenhum padrão malicioso' + `\nURL:${url}\n${new Date().toLocaleString()}`;
}