const perfil =
localStorage.getItem("perfilUsuario");

if (perfil !== "admin") {

  alert(
    "Você não possui permissão para acessar esta página."
  );

  window.location.href = "index.html";

}

const listaPendentes = document.getElementById("listaPendentes");

let agendamentos =
  JSON.parse(localStorage.getItem("agendamentosSala")) || [];

function salvarLocalStorage() {
  localStorage.setItem(
    "agendamentosSala",
    JSON.stringify(agendamentos)
  );
}

function formatarData(data) {

  if (!data) return "-";

  const partes = data.split("-");

  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function carregarPendentes() {

  listaPendentes.innerHTML = "";

  const pendentes = agendamentos.filter(
    item => item.status === "pendente"
  );

  if (pendentes.length === 0) {

    listaPendentes.innerHTML = `
  <tr>
    <td colspan="8" class="vazio">
      Nenhum agendamento pendente.
    </td>
  </tr>
`;

    return;

  }

  pendentes.forEach((item) => {

    const indexOriginal = agendamentos.indexOf(item);

    const tr = document.createElement("tr");

    tr.innerHTML = `
  <td>${formatarData(item.data)}</td>
  <td>${item.inicio} às ${item.fim}</td>
  <td>${item.sala}</td>
  <td>${item.responsavel}</td>
  <td>${item.telefone || "-"}</td>
  <td>${item.setor}</td>
  <td>${item.assunto}</td>

  <td>
    <div class="acoes">

      <button
        class="btn-aprovar"
        onclick="aprovarAgendamento(${indexOriginal})">
        Aprovar
      </button>

      <button
        class="btn-reprovar"
        onclick="reprovarAgendamento(${indexOriginal})">
        Reprovar
      </button>

    </div>
  </td>
`;

    listaPendentes.appendChild(tr);

  });

}


function aprovarAgendamento(index) {

  agendamentos[index].status = "aprovado";

  salvarLocalStorage();

  const telefone = agendamentos[index].telefone;

  if (telefone) {

    const mensagem =
      `Olá ${agendamentos[index].responsavel},

Seu agendamento da ${agendamentos[index].sala} foi APROVADO com sucesso.

Data: ${formatarData(agendamentos[index].data)}
Horário: ${agendamentos[index].inicio} às ${agendamentos[index].fim}

A reunião está confirmada.

TOEX - Terminal Paranaguá`;

    const linkWhatsapp =
      `https://wa.me/55${telefone.replace(/\D/g, "")}?text=${encodeURIComponent(mensagem)}`;

    window.open(linkWhatsapp, "_blank");
  }

  carregarPendentes();

  alert("Agendamento aprovado com sucesso!");

}

function reprovarAgendamento(index) {

  const motivo = prompt("Informe o motivo da reprovação:");

  if (!motivo || motivo.trim() === "") {
    alert("É obrigatório informar uma justificativa.");
    return;
  }

  agendamentos[index].status = "reprovado";
  agendamentos[index].motivo = motivo;

  salvarLocalStorage();

  const telefone = agendamentos[index].telefone;

  if (telefone) {

    const mensagem =
`Olá ${agendamentos[index].responsavel},

Seu agendamento da ${agendamentos[index].sala} foi REPROVADO. 

Data: ${formatarData(agendamentos[index].data)}
Horário: ${agendamentos[index].inicio} às ${agendamentos[index].fim}

Motivo:
${motivo}

TOEX - Terminal Paranaguá`;

    const numeroLimpo = telefone.replace(/\D/g, "");

    const linkWhatsapp =
`https://wa.me/55${numeroLimpo}?text=${encodeURIComponent(mensagem)}`;

    console.log("Telefone:", numeroLimpo);
    console.log("Link:", linkWhatsapp);

    window.location.href = linkWhatsapp;
  } else {
    alert("Telefone não encontrado para envio do WhatsApp.");
  }

  carregarPendentes();

  alert("Agendamento reprovado com sucesso!");

}
function imprimirRelatorioCompleto() {

  const dataInicio =
    document.getElementById("dataInicio").value;

  const dataFim =
    document.getElementById("dataFim").value;

  let aprovados = agendamentos.filter(
    item => item.status === "aprovado"
  );

  let pendentes = agendamentos.filter(
    item => item.status === "pendente"
  );

  if (dataInicio && dataFim) {

    aprovados = aprovados.filter(item =>
      item.data >= dataInicio &&
      item.data <= dataFim
    );

    pendentes = pendentes.filter(item =>
      item.data >= dataInicio &&
      item.data <= dataFim
    );

  }

  const agora = new Date().toLocaleString();

  let html = `
  <html>
  <head>
    <title>Relatório Completo</title>

    <style>

      body{
        font-family: Arial, sans-serif;
        padding: 30px;
      }

      h1{
        text-align:center;
        color:#003b71;
      }

      h2{
        color:#003b71;
        margin-top:40px;
      }

      table{
        width:100%;
        border-collapse:collapse;
        margin-top:15px;
        margin-bottom:30px;
      }

      th, td{
        border:1px solid #ccc;
        padding:8px;
        text-align:left;
      }

      th{
        background:#003b71;
        color:white;
      }

      .info{
        text-align:center;
        margin-bottom:10px;
      }

    </style>

  </head>

  <body>

    <h1>Relatório de Agendamentos</h1>

    <div class="info">
      Gerado em: ${agora}
    </div>

    <div class="info">
      Período:
      ${dataInicio ? formatarData(dataInicio) : "Todos"}
      até
      ${dataFim ? formatarData(dataFim) : "Todos"}
    </div>

    <h2>Agendamentos Aprovados</h2>

    <table>

      <thead>
        <tr>
          <th>Data</th>
          <th>Horário</th>
          <th>Sala</th>
          <th>Responsável</th>
          <th>Telefone</th>
          <th>Setor</th>
          <th>Assunto</th>
        </tr>
      </thead>

      <tbody>
  `;

  aprovados.forEach(item => {

    html += `
      <tr>
        <td>${formatarData(item.data)}</td>
        <td>${item.inicio} às ${item.fim}</td>
        <td>${item.sala}</td>
        <td>${item.responsavel}</td>
        <td>${item.telefone || "-"}</td>
        <td>${item.setor}</td>
        <td>${item.assunto}</td>
      </tr>
    `;

  });

  html += `
      </tbody>

    </table>

    <h2>Agendamentos Pendentes</h2>

    <table>

      <thead>
        <tr>
          <th>Data</th>
          <th>Horário</th>
          <th>Sala</th>
          <th>Responsável</th>
          <th>Telefone</th>
          <th>Setor</th>
          <th>Assunto</th>
        </tr>
      </thead>

      <tbody>
  `;

  pendentes.forEach(item => {

    html += `
      <tr>
        <td>${formatarData(item.data)}</td>
        <td>${item.inicio} às ${item.fim}</td>
        <td>${item.sala}</td>
        <td>${item.responsavel}</td>
        <td>${item.telefone || "-"}</td>
        <td>${item.setor}</td>
        <td>${item.assunto}</td>
      </tr>
    `;

  });

  html += `
      </tbody>

    </table>

    <script>
      window.onload = function(){
        window.print();
      }
    <\/script>

  </body>
  </html>
  `;

  const win = window.open("", "_blank");

  win.document.write(html);

  win.document.close();

}

  

  carregarPendentes();