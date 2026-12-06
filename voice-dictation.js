// Dictado real del navegador: el usuario revisa el texto antes de enviarlo.
let assistantRecognition = null;
let assistantDictationButton = null;

function startAssistantDictation(input) {
  if (!input || !currentAccount || !canModule('asistente')) return;
  if (caseState.voice === 'Deshabilitado') {
    notify('El servicio de voz está deshabilitado');
    return;
  }
  if (assistantRecognition) {
    assistantRecognition.stop();
    return;
  }

  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) {
    notify('Este navegador no admite dictado. Prueba con Chrome o Edge.');
    return;
  }

  const recognition = new Recognition();
  const button = input.closest('form')?.querySelector('[data-action="voice"]');
  const originalText = input.value.trim();
  let receivedText = false;
  let failed = false;
  recognition.lang = 'es-PE';
  recognition.interimResults = true;
  recognition.continuous = false;
  assistantRecognition = recognition;
  assistantDictationButton = button;

  if (button) {
    button.setAttribute('aria-pressed', 'true');
    button.setAttribute('aria-label', 'Detener dictado');
    button.title = 'Detener dictado';
    button.classList.add('is-listening');
  }

  recognition.onresult = event => {
    if (!input.isConnected) {
      recognition.stop();
      return;
    }
    const heard = Array.from(event.results, result => result[0].transcript).join(' ').trim();
    if (!heard) return;
    receivedText = true;
    input.value = [originalText, heard].filter(Boolean).join(' ');
    input.dispatchEvent(new Event('input', { bubbles: true }));
  };
  recognition.onerror = event => {
    failed = true;
    const message = {
      'not-allowed': 'Permite el acceso al micrófono para dictar.',
      'audio-capture': 'No se encontró un micrófono disponible.',
      'no-speech': 'No se detectó voz. Inténtalo de nuevo.',
      'network': 'No se pudo conectar al servicio de reconocimiento de voz.'
    }[event.error] || 'No se pudo reconocer la voz. Inténtalo de nuevo.';
    notify(message);
  };
  recognition.onend = () => {
    if (assistantRecognition !== recognition) return;
    assistantRecognition = null;
    if (assistantDictationButton?.isConnected) {
      assistantDictationButton.removeAttribute('aria-pressed');
      assistantDictationButton.setAttribute('aria-label', 'Dictar consulta');
      assistantDictationButton.title = 'Dictar consulta';
      assistantDictationButton.classList.remove('is-listening');
    }
    assistantDictationButton = null;
    if (input.isConnected && receivedText) {
      input.focus();
      notify('Transcripción lista. Revísala y pulsa Enviar.');
    } else if (!failed) {
      notify('Dictado detenido.');
    }
  };

  try {
    recognition.start();
  } catch (error) {
    assistantRecognition = null;
    button?.removeAttribute('aria-pressed');
    button?.classList.remove('is-listening');
    notify('No se pudo iniciar el micrófono. Revisa los permisos del navegador.');
  }
}

document.addEventListener('click', event => {
  if (!event.target.closest('#floating-chat-form [data-action="voice"]')) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  startAssistantDictation(document.getElementById('floating-question'));
}, true);
