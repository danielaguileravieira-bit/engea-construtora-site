const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#main-nav");

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const open = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!open));
    navigation.classList.toggle("is-open", !open);
  });
  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menuButton.setAttribute("aria-expanded", "false");
      navigation.classList.remove("is-open");
    });
  });
}

document.querySelectorAll("[data-mail-form]").forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const type = form.dataset.mailForm;
    const subject = type === "curriculo" ? "Candidatura de " + data.get("nome") : "Solicitação de orçamento — " + data.get("servico");
    const lines = Array.from(data.entries())
      .filter(([key]) => key !== "consentimento")
      .map(([key, value]) => key + ": " + value);
    if (type === "curriculo") lines.push("Currículo: anexar manualmente à mensagem antes de enviar.");
    const mailto = "mailto:contato@engeaconstrutora.com.br"
      + "?subject=" + encodeURIComponent(subject)
      + "&body=" + encodeURIComponent(lines.join("\n"));
    const status = form.querySelector(".form-status");
    status.textContent = type === "curriculo"
      ? "Seu aplicativo de e-mail vai abrir. Anexe o currículo à mensagem e envie."
      : "Seu aplicativo de e-mail vai abrir com os dados. Confira e envie a mensagem.";
    window.location.href = mailto;
  });
});

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

