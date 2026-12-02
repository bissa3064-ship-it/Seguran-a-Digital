let tentativas = parseInt(localStorage.getItem('tentativas') || '0');
let stream = null;
const SENHA_CORRETA = "Carimo@2006";

const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const contadorEl = document.getElementById('contador');
const lockscreen = document.getElementById('lockscreen');
const statusCam = document.getElementById('statusCam');
const led = document.getElementById('led');

contadorEl.innerText = `Tentativas: ${tentativas} / 3`;

setInterval(()=>{ 
  document.getElementById('hora').innerText = new Date().toLocaleString(); 
},1000);

// 1. Prepara câmera anti-furto com SUA permissão
async function prepararCamera(){
  try{
    stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:"user"}});
    video.srcObject = stream;
    statusCam.innerText = "Câmera anti-furto PRONTA - autorizada";
    statusCam.style.color = "#00ff00";
    led.classList.add('on');
  }catch(e){
    statusCam.innerText = "Câmera negada - foto não será tirada";
    statusCam.style.color = "red";
  }
}
prepararCamera();

// 2. Salva log tipo Wazuh
function logarEvento(tipo, detalhe){
  let logs = JSON.parse(localStorage.getItem('guardiao_logs') || '[]');
  logs.unshift({
    hora: new Date().toLocaleString(),
    tipo: tipo,
    detalhe: detalhe,
    ip: location.hostname
  });
  localStorage.setItem('guardiao_logs', JSON.stringify(logs.slice(0,50)));
}

// 3. Foto automática do intruso
function tirarFotoIntruso(){
  if(!stream){
    logarEvento("INTRUSAO_SEM_FOTO", "3 falhas mas sem permissão de câmera");
    alert("🚨 3 FALHAS DETECTADAS! (sem foto porque câmera negada)");
    return;
  }
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext('2d').drawImage(video,0,0);
  let data = canvas.toDataURL('image/png');

  document.getElementById('intruso').innerHTML = 
    `<p style="color:red;font-weight:bold">🚨 INTRUSO DETECTADO - Foto capturada!</p><img src="${data}">`;

  logarEvento("INTRUSAO", "3 falhas - foto capturada automaticamente");

  let fotos = JSON.parse(localStorage.getItem('guardiao_fotos') || '[]');
  fotos.unshift({hora: new Date().toLocaleString(), foto: data});
  localStorage.setItem('guardiao_fotos', JSON.stringify(fotos.slice(0,10)));

  alert("⛔ ALERTA WAZUH:\n3 tentativas falhas!\nFoto do intruso capturada e enviada para dashboard.");
}

// 4. Tentar desbloquear - SENHA CARIMO
function tentarDesbloquear(){
  const senha = document.getElementById('senha').value;
  
  if(senha === SENHA_CORRETA){
    logarEvento("LOGIN_OK", "Desbloqueio correto - Carimo");
    tentativas = 0;
    localStorage.setItem('tentativas','0');
    lockscreen.classList.add('liberada');
    alert("✅ Desbloqueado! Bem-vindo Carimo.");
    window.location.href = "dashboard.html";
  } else {
    tentativas++;
    localStorage.setItem('tentativas', tentativas.toString());
    contadorEl.innerText = `Tentativas: ${tentativas} / 3`;
    contadorEl.classList.add('alerta');
    lockscreen.classList.add('bloqueada');
    
    setTimeout(()=>{ contadorEl.classList.remove('alerta'); lockscreen.classList.remove('bloqueada'); },500);

    logarEvento("LOGIN_FALHA", `Tentativa ${tentativas} - senha errada`);

    if(tentativas >= 3){
      tirarFotoIntruso();
      tentativas = 0;
      localStorage.setItem('tentativas','0');
      contadorEl.innerText = `Tentativas: 0 / 3`;
    } else {
      alert(`❌ Senha errada! Tentativa ${tentativas}/3`);
    }
  }
  document.getElementById('senha').value = "";
}

document.getElementById('btnDesbloquear').onclick = tentarDesbloquear;
document.getElementById('senha').addEventListener('keypress', (e)=>{
  if(e.key === 'Enter') tentarDesbloquear();
});