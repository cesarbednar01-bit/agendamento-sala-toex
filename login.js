const formLogin = document.getElementById("formLogin");

formLogin.addEventListener("submit", function(event) {

  event.preventDefault();

  const usuario =
    document.getElementById("usuario").value.trim();

  const senha =
    document.getElementById("senha").value.trim();

  const usuarios = [

    {
      usuario: "admin",
      senha: "Toex@2026Adm",
      perfil: "admin"
    },

    {
      usuario: "recepcao",
      senha: "Recepcao@2026#",
      perfil: "recepcao"
    }

  ];

  const usuarioEncontrado = usuarios.find(
    item =>
      item.usuario === usuario &&
      item.senha === senha
  );

  if (usuarioEncontrado) {

    localStorage.setItem(
      "usuarioLogado",
      usuarioEncontrado.usuario
    );

    localStorage.setItem(
      "perfilUsuario",
      usuarioEncontrado.perfil
    );

    if (usuarioEncontrado.perfil === "admin") {

      window.location.href =
        "aprovacoes.html";

    } else {

      window.location.href =
        "index.html";

    }

  } else {

    alert(
      "Usuário ou senha inválidos."
    );

  }

});