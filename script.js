let inputText = document.querySelector(".input-text");
const select = document.querySelector(".language");
const buttonTranslation = document.querySelector(".button-translation");
const buttonMicrophon = document.querySelector(".button-microphon");
let output = document.querySelector("p");

async function translation() {
  const text = inputText.value.trim();
  if (!text) {
    alert("Por favor, digite um texto para traduzir.");
    return;
  }

  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=pt-BR|${select.value}`;
  // Correção: encodeURIComponent para proteger a URL
  // Melhoria: Uso de Template String (`)

  output.textContent = "Traduzindo...";
  buttonTranslation.disabled = true;

  try {
    const response = await fetch(url);
    // Boa prática: Checar se a resposta HTTP foi sucesso (200-299)

    if (!response.ok) {
      throw new Error("Erro na resposta da API");
    }

    const data = await response.json();

    // A API MyMemory às vezes retorna o texto principal em data.responseData.translatedText
    // Mas seu uso de matches[0] também funciona na maioria dos casos.

    output.innerText = data.matches[0].translation;
  } catch (error) {
    console.error("Erro na tradução:", error);
    output.innerText = "Erro ao traduzir. Tente novamente.";
  } finally {
    buttonTranslation.disabled = false;
    // O bloco 'finally' roda dando erro ou sucesso.
    // Garante que o botão seja reativado sempre.
  }
}

// --- FUNÇÃO DO MICROFONE (NOVA) ---
// Configuração da Web Speech API
const recognition = new (
  window.SpeechRecognition || window.webkitSpeechRecognition
)();
recognition.lang = "pt-BR"; // Define que vamos falar em Português
recognition.continuous = false; // Para de gravar assim que paramos de falar

// O que acontece quando o microfone "escuta" algo
recognition.onresult = (event) => {
  // Pega o texto transcrito da "nuvem" do navegador
  const transcript = event.results[0][0].transcript;

  // Joga o texto dentro do campo de input
  inputText.value = transcript;

  // (Opcional) Se quiser traduzir automaticamente assim que falar, descomente a linha abaixo:
};

// Tratamento de erros do microfone
recognition.onerror = (event) => {
  console.error("Erro no reconhecimento de voz:", event.error);
  alert("Erro ao usar o microfone. Verifique as permissões.");
};

buttonTranslation.addEventListener("click", translation);

buttonMicrophon.addEventListener("click", () => {
  // Muda visualmente o input para o usuário saber que está gravando
  inputText.placeholder = "Ouvindo... fale agora!";
  inputText.value = "";
  recognition.start();
});
