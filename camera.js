let stream=null, autoInterval=null, autoLigada=false;
const video=document.getElementById('video');
const canvas=document.getElementById('canvas');
const statusEl=document.getElementById('status');

document.getElementById('btnIniciar').onclick = async ()=>{
  try{
    statusEl.innerText="Pedindo permissão...";
    stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:"user"}});
    video.srcObject=stream;
    statusEl.innerText="Câmera ATIVA - você está se vendo";
  }catch{
    statusEl.innerText="Permissão NEGADA";
    alert("Você negou a câmera");
  }
};

document.getElementById('btnFoto').onclick = ()=>{
  if(!stream) return alert("Ligue a câmera primeiro!");
  canvas.width=video.videoWidth; canvas.height=video.videoHeight;
  canvas.getContext('2d').drawImage(video,0,0);
  let img=document.createElement('img');
  img.src=canvas.toDataURL('image/png');
  img.style.width="100%"; img.style.marginTop="10px";
  document.getElementById('galeria').prepend(img);
};

document.getElementById('btnAuto').onclick = (e)=>{
  if(!stream) return alert("Ligue a câmera primeiro!");
  autoLigada=!autoLigada;
  if(autoLigada){
    autoInterval=setInterval(()=>document.getElementById('btnFoto').click(),5000);
    e.target.innerText="3. Automática [ON]"; e.target.style.background="red"; e.target.style.color="#fff";
  }else{
    clearInterval(autoInterval);
    e.target.innerText="3. Automática 5s [OFF]"; e.target.style.background="#0f0"; e.target.style.color="#000";
  }
};