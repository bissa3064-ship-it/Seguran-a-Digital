// CONFIG CARIMO - SENHA UNICA
const SENHA_UNICA = "Carimo@2006";
const USUARIO = "Carimo";

// LIVE piscando igual Wazuh Manager
setInterval(()=>{
  const live = document.getElementById('live');
  if(live){
    live.style.opacity = live.style.opacity === "0.3" ? "1" : "0.3";
  }
}, 800);

// BATERIA
if(navigator.getBattery){
  navigator.getBattery().then(b=>{
    const upd = ()=>{
      document.getElementById('bateria').innerText = Math.round(b.level*100) + "%";
    };
    upd();
    b.addEventListener('levelchange', upd);
  });
} else {
  document.getElementById('bateria').innerText = "100%";
}

function atualizarDashboard(){
  let logs = JSON.parse(localStorage.getItem('guardiao_logs') || '[]');
  let fotos = JSON.parse(localStorage.getItem('guardiao_fotos') || '[]');

  // conta
  let falhas = logs.filter(l => l.tipo.includes('FALHA')).length;
  let ok = logs.filter(l => l.tipo.includes('OK')).length;

  document.getElementById('totalFalhas').innerText = falhas;
  document.getElementById('totalOk').innerText = ok;
  document.getElementById('totalFotos').innerText = fotos.length;

  // tabela logs
  let html = "<tr><th>Hora</th><th>Evento</th><th>Detalhe</th></tr>";
  logs.forEach(l=>{
    // esconde sua senha no log
    let detalhe = (l.detalhe || "").toString().replaceAll(SENHA_UNICA, "***").replaceAll("Carimo@2006", "***");
    let classe = l.tipo.includes('FALHA') ? 'falha' : l.tipo.includes('OK') ? 'ok' : 'intruso';
    html += `<tr><td>${l.hora}</td><td class="${classe}">${l.tipo}</td><td>${detalhe}</td></tr>`;
  });
  document.getElementById('tabelaLogs').innerHTML = html;

  // galeria fotos
  let g = "";
  if(fotos.length === 0){
    g = "<small style='color:#666'>Nenhum intruso ainda - erre 3x no bloqueio</small>";
  } else {
    fotos.forEach(f=>{
      g += `<div class="foto-log" style="background:#000;padding:8px;border-radius:8px;margin-top:10px;border:1px solid red">
              <small>${f.hora} - Intruso bloqueado por ${USUARIO}</small>
              <img src="${f.foto}" style="width:100%;border-radius:6px;margin-top:5px;border:1px solid #333">
            </div>`;
    });
  }
  document.getElementById('galeriaFotos').innerHTML = g;
}

// atualiza a cada 2s igual Wazuh real
setInterval(atualizarDashboard, 2000);
atualizarDashboard();

// limpar logs - pede sua senha única
function limpar(){
  let check = prompt("Digite sua senha única para limpar (Wazuh GB):");
  if(check === SENHA_UNICA){
    if(confirm(`Apagar tudo? User: ${USUARIO}`)){
      localStorage.removeItem('guardiao_logs');
      localStorage.removeItem('guardiao_fotos');
      localStorage.removeItem('tentativas');
      location.reload();
    }
  } else if(check !== null){
    alert("⛔ Senha incorreta! Ação bloqueada.");
  }
}