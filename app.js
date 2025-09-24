// ---------------------- CONFIGURAÇÕES ----------------------
const URL_GOOGLE_SHEET = "https://script.google.com/macros/s/AKfycbyyRUBNrRpt7bdygp7O36xwsdUPhFKUhdSLUrE0oeKg37vJ2FPxzFYwJtRguNdBNun2xg/exec";

// Usuários de exemplo
let usuarios = [
  {matricula: "123", senha: "123", nome: "Motorista 1"},
  {matricula: "master", senha: "master", nome: "Master"}
];

let usuarioLogado = null;

// ---------------------- LOGIN ----------------------
function login() {
  const matricula = document.getElementById("matricula").value;
  const senha = document.getElementById("senha").value;
  const user = usuarios.find(u => u.matricula === matricula && u.senha === senha);
  if(user){
    usuarioLogado = user;
    document.getElementById("login-container").style.display = "none";
    document.getElementById("app-container").style.display = "block";
    document.getElementById("user-info").innerText = usuarioLogado.nome;
    mostrarJornadas();
    if(usuarioLogado.matricula==="master"){
      document.getElementById("user-management").style.display="block";
      mostrarUsuarios();
    }
  } else { alert("Matrícula ou senha incorreta!"); }
}

// ---------------------- LOCAL STORAGE ----------------------
function getJornadas(){ return JSON.parse(localStorage.getItem("jornadas") || "[]"); }
function setJornadas(j){ localStorage.setItem("jornadas", JSON.stringify(j)); }

// ---------------------- GOOGLE SHEETS ----------------------
function enviarParaGoogleSheets(jornada){
  fetch(URL_GOOGLE_SHEET,{
    method:"POST",
    body: JSON.stringify(jornada),
    headers: {"Content-Type":"application/json"}
  }).then(res=>res.json()).then(data=>console.log("Enviado:",data)).catch(err=>console.error("Erro:",err));
}

// ---------------------- CAMPOS EDITÁVEIS ----------------------
function criarCampoEditavel(label, valor, tipo="text", icone=""){
  return `<p>${icone} <strong>${label}:</strong> <input type="${tipo}" value="${valor||""}" /></p>`;
}

// ---------------------- INICIAR JORNADA ----------------------
function iniciarJornada(){
  const novaJornada = {
    usuario: usuarioLogado.matricula,status:"Em andamento",
    nomeJornada:"",dataJornada:"",horaApresentacao:"",
    carro:"",horaSaidaGaragem:"",localEmbarque:"",destino:"",horaEmbarque:"",plataforma:"",
    horaSaidaPlataforma:"",parada:"",horaParada:"",kmParada:"",mediaConsumoAtual:"",horaSaidaParada:"",
    horaChegada:"",kmTotal:"",combustivelUsado:"",mediaConsumo:"",ocorrencia:"",horaChegadaGaragem:"",kmFinal:""
  };
  const jornadas = getJornadas();
  jornadas.push(novaJornada);
  setJornadas(jornadas);
  enviarParaGoogleSheets(novaJornada);
  mostrarJornadas();
  const container = document.getElementById("listaJornadas");
  const ultima = container.lastChild;
  ultima.querySelector(".aba-btn[data-fase='0']").click();
  alert("Nova jornada iniciada!");
}

// ---------------------- MOSTRAR JORNADAS ----------------------
function mostrarJornadas(filtro={}) {
  const container = document.getElementById("listaJornadas"); container.innerHTML="";
  let jornadas = getJornadas().filter(j=>j.usuario===usuarioLogado.matricula);
  if(filtro.data) jornadas = jornadas.filter(j=>j.dataJornada.includes(filtro.data));
  if(filtro.destino) jornadas = jornadas.filter(j=>j.destino.toLowerCase().includes(filtro.destino.toLowerCase()));
  if(filtro.carro) jornadas = jornadas.filter(j=>j.carro.toLowerCase().includes(filtro.carro.toLowerCase()));

  jornadas.forEach((j,index)=>{
    const t = document.getElementById("jornada-template").cloneNode(true);
    t.style.display="block"; t.id=`jornada-${index}`;
    t.querySelector(".jornada-titulo").innerText = j.nomeJornada || `Jornada ${index+1}`;
    t.querySelector(".status-jornada").innerText = j.status;

    const abas = t.querySelectorAll(".aba-btn");
    abas.forEach(btn=>btn.addEventListener("click",()=>{
      t.querySelectorAll(".conteudo-fase").forEach(cf=>cf.style.display="none");
      t.querySelector(`.conteudo-fase[data-fase="${btn.dataset.fase}"]`).style.display="block";
      abas.forEach(b=>b.classList.remove("active")); btn.classList.add("active");
    }));

    t.querySelector(`.conteudo-fase[data-fase="0"]`).innerHTML=
      `${criarCampoEditavel("Nome da Jornada",j.nomeJornada)}
       ${criarCampoEditavel("Data da Jornada",j.dataJornada,"date")}
       ${criarCampoEditavel("Hora de Apresentação",j.horaApresentacao,"time")}`;

    t.querySelector(`.conteudo-fase[data-fase="1"]`).innerHTML=
      `${criarCampoEditavel("Carro",j.carro,"text")}
       ${criarCampoEditavel("Hora Saída Garagem",j.horaSaidaGaragem,"time")}
       ${criarCampoEditavel("Local de Embarque",j.localEmbarque)}
       ${criarCampoEditavel("Destino",j.destino)}
       ${criarCampoEditavel("Hora de Embarque",j.horaEmbarque,"time")}
       ${criarCampoEditavel("Plataforma",j.plataforma)}`;

    t.querySelector(`.conteudo-fase[data-fase="2"]`).innerHTML=
      `${criarCampoEditavel("Saída Plataforma",j.horaSaidaPlataforma,"time")}
       ${criarCampoEditavel("Parada",j.parada)}
       ${criarCampoEditavel("Hora Parada",j.horaParada,"time")}
       ${criarCampoEditavel("KM Parada",j.kmParada,"number")}
       ${criarCampoEditavel("Média Consumo Atual",j.mediaConsumoAtual,"number")}
       ${criarCampoEditavel("Hora Saída Parada",j.horaSaidaParada,"time")}`;

    t.querySelector(`.conteudo-fase[data-fase="3"]`).innerHTML=
      `${criarCampoEditavel("Hora Chegada",j.horaChegada,"time")}
       ${criarCampoEditavel("KM Total",j.kmTotal,"number")}
       ${criarCampoEditavel("Combustível Usado",j.combustivelUsado,"number")}
       ${criarCampoEditavel("Média Consumo",j.mediaConsumo,"number")}
       ${criarCampoEditavel("Ocorrência",j.ocorrencia)}`;

    t.querySelector(`.conteudo-fase[data-fase="4"]`).innerHTML=
      `${criarCampoEditavel("Hora Chegada Garagem",j.horaChegadaGaragem,"time")}
       ${criarCampoEditavel("KM Final",j.kmFinal,"number")}`;

    const salvarBtn=document.createElement("button"); salvarBtn.innerText="Salvar Alterações";
    salvarBtn.onclick=()=>{ salvarAlteracoes(index,t); enviarParaGoogleSheets(getJornadas()[index]); };
    t.appendChild(salvarBtn);

    const finalizarBtn=document.createElement("button"); finalizarBtn.innerText="Finalizar Jornada";
    finalizarBtn.onclick=()=>{ finalizarJornada(index); enviarParaGoogleSheets(getJornadas()[index]); };
    t.appendChild(finalizarBtn);

    const exportBtn=document.createElement("button"); exportBtn.innerText="Exportar para CSV";
    exportBtn.onclick=()=>exportarCSV(index);
    t.appendChild(exportBtn);

    container.appendChild(t);
  });
}

// ---------------------- SALVAR ALTERAÇÕES ----------------------
function salvarAlteracoes(index, template){
  const inputs = template.querySelectorAll("input");
  let jornadas = getJornadas(); const j=jornadas[index];
  if(j.status==="Concluída"){ alert("Jornada concluída, não pode editar."); return; }
  inputs.forEach(input=>{
    const label=input.previousSibling.textContent.replace(":","").trim();
    j[label.replace(/\s+/g,"")] = input.value;
  });
  setJornadas(jornadas); mostrarJornadas();
  alert("Alterações salvas!");
}

// ---------------------- FINALIZAR ----------------------
function finalizarJornada(index){
  const jornadas=getJornadas(); jornadas[index].status="Concluída"; setJornadas(jornadas);
  mostrarJornadas(); alert("Jornada finalizada!");
}

// ---------------------- EXPORTAÇÃO ----------------------
function exportarCSV(index){
  const jornadas=getJornadas(); const j=jornadas[index];
  let csv="Campo,Valor\n"; for(const key in j){ if(key!=="usuario") csv+=`${key},${j[key]}\n`; }
  const blob=new Blob([csv],{type:"text/csv"}); const a=document.createElement("a");
  a.href=URL.createObjectURL(blob); a.download=`${j.nomeJornada.replace(/ /g,"_")||"jornada"}.csv`; a.click();
}
function exportarTodasJornadas(){
  const jornadas=getJornadas().filter(j=>j.usuario===usuarioLogado.matricula);
  let csv="Campo,Valor\n";
  jornadas.forEach((j,i)=>{
    csv+=`\n=== Jornada ${i+1} ===\n`;
    for(const key in j){ if(key!=="usuario") csv+=`${key},${j[key]}\n`; }
  });
  const blob=new Blob([csv],{type:"text/csv"}); const a=document.createElement("a");
  a.href=URL.createObjectURL(blob); a.download=`${usuarioLogado.matricula}_todas_jornadas.csv`; a.click();
}

// ---------------------- FILTROS ----------------------
function aplicarFiltro(){
  mostrarJornadas({
    data: document.getElementById("filtroData").value,
    destino: document.getElementById("filtroDestino").value,
    carro: document.getElementById("filtroCarro").value
  });
}
function resetFiltro(){
  document.getElementById("filtroData").value="";
  document.getElementById("filtroDestino").value="";
  document.getElementById("filtroCarro").value="";
  mostrarJornadas();
}

// ---------------------- USUÁRIOS MASTER ----------------------
function mostrarUsuarios(){
  const lista=document.getElementById("listaUsuarios"); lista.innerHTML="";
  usuarios.forEach((u,index)=>{
    const li=document.createElement("li");
    li.innerText=`${u.matricula} - ${u.nome}`;
    if(u.matricula!=="master"){
      const btn=document.createElement("button"); btn.innerText="Remover"; btn.onclick=()=>removerUsuario(index);
      li.appendChild(btn);
    }
    lista.appendChild(li);
  });
}
function adicionarUsuario(){
  const m=document.getElementById("novoUsuarioMatricula").value.trim();
  const n=document.getElementById("novoUsuarioNome").value.trim();
  const s=document.getElementById("novoUsuarioSenha").value.trim();
  if(!m||!n||!s){ alert("Preencha todos os campos!"); return; }
  if(usuarios.find(u=>u.matricula===m)){ alert("Matrícula já existe!"); return; }
  usuarios.push({matricula:m,nome:n,senha:s}); mostrarUsuarios(); alert("Usuário adicionado!");
}
function removerUsuario(index){ if(confirm("Tem certeza?")){ usuarios.splice(index,1); mostrarUsuarios(); } }
