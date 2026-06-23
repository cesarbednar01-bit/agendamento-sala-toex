import {
  db,
  collection,
  addDoc,
  getDocs,
  doc,
  deleteDoc
} from "./firebase.js";

const form = document.getElementById("formAgendamento");
const lista = document.getElementById("listaAgendamentos");
const totalAgendamentos = document.getElementById("totalAgendamentos");
const limparAgenda = document.getElementById("limparAgenda");

/* BLOQUEAR ACESSO SEM LOGIN */
if (!localStorage.getItem("usuarioLogado")) {
  window.location.href = "login.html";
}

let agendamentos = [];

async function salvarAgendamentoFirebase(agendamento) {

  await addDoc(
    collection(db, "agendamento"),
    agendamento
  );

}

async function carregarAgendamentosFirebase() {

  try {

    const snapshot =
      await getDocs(
        collection(db, "agendamento")
      );

    agendamentos = [];

    snapshot.forEach(docItem => {

      agendamentos.push({
        id: docItem.id,
        ...docItem.data()
      });

    });

    atualizarTabela();

  } catch (erro) {

    console.error(
      "Erro ao carregar agendamentos:",
      erro
    );

  }

}


/* FORMATAR DATA */
function formatarData(data) {
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

/* ATUALIZAR TABELA - MOSTRA SOMENTE APROVADOS */
function atualizarTabela() {
  lista.innerHTML = "";

  const aprovados = agendamentos.filter((item) => item.status === "aprovado");

  if (aprovados.length === 0) {
    lista.innerHTML = `
      <tr>
        <td colspan="8" class="vazio">
          Nenhum agendamento aprovado no momento.
        </td>
      </tr>
    `;
  } else {
    aprovados
      .sort((a, b) => {
        const dataA = new Date(`${a.data}T${a.inicio}`);
        const dataB = new Date(`${b.data}T${b.inicio}`);
        return dataA - dataB;
      })
      .forEach((item) => {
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
    <button class="btn-excluir" onclick="excluirAgendamento(${indexOriginal})">
      Excluir
    </button>
  </td>
`;

        lista.appendChild(tr);
      });
  }

  if (totalAgendamentos) {
    totalAgendamentos.textContent = aprovados.length;
  }
}

/* VALIDAR CONFLITO DE HORÁRIO */
function existeConflito(novo) {
  return agendamentos.some((item) => {
    if (item.status === "reprovado") return false;

    const mesmaSala = item.sala === novo.sala;
    const mesmaData = item.data === novo.data;

    const conflito = novo.inicio < item.fim && novo.fim > item.inicio;

    return mesmaSala && mesmaData && conflito;
  });
}

/* SUBMIT DO FORM */

if (form) {

  form.addEventListener("submit", async (event) => {

    event.preventDefault();

    const novoAgendamento = {

      responsavel:
        document.getElementById("responsavel").value.trim(),

      setor:
        document.getElementById("setor").value.trim(),

      telefone:
        document.getElementById("telefone").value.trim(),

      sala:
        document.getElementById("sala").value,

      data:
        document.getElementById("data").value,

      inicio:
        document.getElementById("inicio").value,

      fim:
        document.getElementById("fim").value,

      assunto:
        document.getElementById("assunto").value.trim(),

      status: "pendente"

    };

    if (novoAgendamento.inicio >= novoAgendamento.fim) {

      alert(
        "O horário final precisa ser maior que o horário inicial."
      );

      return;

    }

    if (existeConflito(novoAgendamento)) {

      alert(
        "Já existe uma solicitação ou agendamento aprovado para essa sala nesse horário."
      );

      return;

    }

    try {

      await salvarAgendamentoFirebase(
        novoAgendamento
      );

      await carregarAgendamentosFirebase();

      form.reset();

      alert(
        "Solicitação enviada com sucesso! Aguarde aprovação."
      );

    } catch (erro) {

      console.error(
        "Erro ao salvar agendamento:",
        erro
      );

      alert(
        "Erro ao salvar no Firebase."
      );

    }

  });

}


/* EXCLUIR AGENDAMENTO */
function excluirAgendamento(index) {
  if (confirm("Deseja excluir este agendamento?")) {
    agendamentos.splice(index, 1);

    atualizarTabela();
  }
}

/* LIMPAR AGENDA - LIMPA SOMENTE APROVADOS */
if (limparAgenda) {

  limparAgenda.addEventListener("click", () => {

    const aprovados = agendamentos.filter(
      item => item.status === "aprovado"
    );

    if (aprovados.length === 0) {
      alert("Não existem agendamentos aprovados para limpar.");
      return;
    }

    if (confirm("Deseja limpar todos os agendamentos aprovados?")) {

      agendamentos = agendamentos.filter(
        item => item.status !== "aprovado"
      );


      atualizarTabela();
    }

  });

}

/* CARROSSEL DE FOTOS */
let slideAtual = 0;

const slides = document.querySelectorAll(".slide");
const bolinhas = document.querySelectorAll(".bolinha");
const btnAnterior = document.querySelector(".anterior");
const btnProximo = document.querySelector(".proximo");

function mostrarSlide(index) {
  if (slides.length === 0) return;

  slides.forEach((slide) => {
    slide.classList.remove("ativo");
  });

  bolinhas.forEach((bolinha) => {
    bolinha.classList.remove("ativo");
  });

  slides[index].classList.add("ativo");

  if (bolinhas[index]) {
    bolinhas[index].classList.add("ativo");
  }
}

function proximoSlide() {
  if (slides.length === 0) return;

  slideAtual++;

  if (slideAtual >= slides.length) {
    slideAtual = 0;
  }

  mostrarSlide(slideAtual);
}

function slideAnterior() {
  if (slides.length === 0) return;

  slideAtual--;

  if (slideAtual < 0) {
    slideAtual = slides.length - 1;
  }

  mostrarSlide(slideAtual);
}

if (btnProximo) {
  btnProximo.addEventListener("click", proximoSlide);
}

if (btnAnterior) {
  btnAnterior.addEventListener("click", slideAnterior);
}

if (slides.length > 0) {
  mostrarSlide(slideAtual);
  setInterval(proximoSlide, 4000);
}

/* INICIALIZAR */
/* INICIALIZAR */
carregarAgendamentosFirebase();

function imprimirRelatorio() {

  const aprovados = agendamentos.filter(
    item => item.status === "aprovado"
  );

  if (aprovados.length === 0) {
    alert("Não existem agendamentos aprovados.");
    return;
  }

  let html = `
    <html>
    <head>
      <title>Relatório de Agendamentos</title>

      <style>

        body{
          font-family: Arial;
          padding:30px;
        }

        h1{
          text-align:center;
          color:#003b71;
        }

        table{
          width:100%;
          border-collapse:collapse;
          margin-top:20px;
        }

        th,td{
          border:1px solid #ddd;
          padding:10px;
          text-align:left;
        }

        th{
          background:#003b71;
          color:white;
        }

      </style>

    </head>

    <body>

      <h1>Relatório de Agendamentos Aprovados</h1>

      <p>
        Gerado em:
        ${new Date().toLocaleString()}
      </p>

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

const campoTelefone = document.getElementById("telefone");

if (campoTelefone) {

  campoTelefone.addEventListener("input", function (e) {

    let valor = e.target.value.replace(/\D/g, "");

    valor = valor.substring(0, 11);

    if (valor.length > 10) {

      valor = valor.replace(
        /^(\d{2})(\d{5})(\d{4}).*/,
        "($1) $2-$3"
      );

    } else if (valor.length > 6) {

      valor = valor.replace(
        /^(\d{2})(\d{4})(\d+).*/,
        "($1) $2-$3"
      );

    } else if (valor.length > 2) {

      valor = valor.replace(
        /^(\d{2})(\d+)/,
        "($1) $2"
      );

    } else if (valor.length > 0) {

      valor = valor.replace(
        /^(\d+)/,
        "($1"
      );

    }

    e.target.value = valor;

  });

}


window.imprimirRelatorio = imprimirRelatorio;
window.excluirAgendamento = excluirAgendamento;