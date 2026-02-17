/**
 * ALUFORCE CHAT WIDGET — JavaScript (GitHub Pages / Static Version)
 * Widget flutuante com BOB IA — 100% client-side, sem servidor
 */

(function () {
  'use strict';

  // ==================== ESTADO ====================
  const W = {
    user: null,
    odId: 'local_conv',
    isOpen: false,
    isLoggedIn: false,
    isRecording: false,
    mediaRecorder: null,
    audioChunks: [],
    recStartTime: null,
    recTimer: null,
    typingTimeout: null,
    unreadCount: 0,
    pendingTopic: null,
    isSupportMode: false,
    msgCounter: 0,
  };

  // Helper: gerar ID único
  function uid() { return 'msg_' + Date.now() + '_' + (++W.msgCounter); }

  // ==================== EMOJIS ====================
  const EMOJIS = [
    '😀','😃','😄','😁','😅','😂','🤣','😊','😇','🙂','😉','😍','🥰','😘',
    '😋','😛','😜','😝','🤗','🤔','😐','😏','😔','😴','😷','🤒','😎','🤓',
    '😕','😟','😮','😲','😳','🥺','😢','😭','😤','😡','💀','💩','🤖','👋',
    '🤚','✋','👌','✌️','🤞','🤟','🤘','👍','👎','✊','👊','👏','🙌','🤝',
    '🙏','💪','❤️','🧡','💛','💚','💙','💜','💔','❣️','💯','✅','❌','⚠️',
    '📦','📄','💰','📊','🏭','🛒','📱','💻','🔐','🔥','⭐','🌟','✨','💫',
  ];

  // Bot avatar SVG inline (não depende de arquivo externo)
  const BOB_AVATAR = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" style="stop-color:#0088cc"/><stop offset="100%" style="stop-color:#00b4d8"/></linearGradient></defs><circle cx="50" cy="50" r="50" fill="url(#g)"/><text x="50" y="62" text-anchor="middle" font-family="Arial,sans-serif" font-size="36" font-weight="bold" fill="white">🤖</text></svg>`);

  // ==================== INICIALIZAÇÃO ====================
  document.addEventListener('DOMContentLoaded', init);

  function init() {
    // Setar avatares BOB
    document.querySelectorAll('.afw-bob-avatar').forEach(img => { img.src = BOB_AVATAR; });
    document.querySelectorAll('img[alt="BOB"]').forEach(img => {
      if (!img.src || img.src.includes('BobAI.png')) img.src = BOB_AVATAR;
    });

    initFab();
    initLogin();
    initChat();
    initEmojis();
    initAudio();
    initFileUpload();
    initAttachMenu();
    initSupport();
    initModal();
    initTooltip();
    initTheme();

    // Mostrar tooltip após 3 segundos
    setTimeout(() => {
      const tip = $('afw-tooltip');
      if (tip && !W.isOpen) tip.classList.remove('hidden');
    }, 3000);
  }

  // ==================== FAB ====================
  function initFab() {
    $('afw-fab').addEventListener('click', toggleWidget);
  }

  function toggleWidget() {
    W.isOpen = !W.isOpen;
    const win = $('afw-window');
    const fab = $('afw-fab');
    const tip = $('afw-tooltip');

    if (W.isOpen) {
      win.classList.remove('hidden');
      fab.classList.add('open');
      tip.classList.add('hidden');
      W.unreadCount = 0;
      updateBadge();
      if (W.isLoggedIn) {
        scrollBottom();
        $('afw-msg-input').focus();
      }
    } else {
      win.classList.add('hidden');
      fab.classList.remove('open');
    }
  }

  function updateBadge() {
    const badge = $('afw-fab-badge');
    if (W.unreadCount > 0) {
      badge.textContent = W.unreadCount > 9 ? '9+' : W.unreadCount;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }

  // ==================== TOOLTIP ====================
  function initTooltip() {
    $('afw-tooltip-close').addEventListener('click', (e) => {
      e.stopPropagation();
      $('afw-tooltip').classList.add('hidden');
    });
  }

  // ==================== LOGIN ====================
  function initLogin() {
    $('afw-login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('afw-user-name').value.trim();
      if (!name) return;
      doLogin(name);
    });

    document.querySelectorAll('.afw-topic').forEach(btn => {
      btn.addEventListener('click', () => {
        const topic = btn.dataset.topic;
        const nameInput = $('afw-user-name');
        if (!nameInput.value.trim()) {
          nameInput.focus();
          W.pendingTopic = topic;
          return;
        }
        W.pendingTopic = topic;
        doLogin(nameInput.value.trim());
      });
    });
  }

  function doLogin(name) {
    W.user = { name };
    W.isLoggedIn = true;

    $('afw-welcome').classList.add('hidden');
    $('afw-chat').classList.remove('hidden');

    // Mensagem de boas-vindas do BOB
    setTimeout(() => {
      const welcomeContent = `Olá, **${name}**! 👋

Eu sou o **BOB**, o assistente virtual da **Aluforce**! 🤖

Estou aqui para te ajudar com qualquer dúvida sobre o sistema Aluforce ERP. Pode me perguntar sobre:

📦 **Vendas** - Pedidos, orçamentos, comissões
🛒 **Compras** - Pedidos de compra, cotações
💰 **Financeiro** - Contas, fluxo de caixa
📄 **NF-e** - Notas fiscais eletrônicas
👥 **RH** - Holerite, férias, ponto
🏭 **PCP** - Produção e estoque
📱 **App/WhatsApp** - Acesso mobile

Se eu não conseguir te ajudar, posso te transferir para nosso **suporte humano**! 

Como posso te ajudar hoje? 😊`;

      renderMessage({
        id: uid(),
        sender: 'bob',
        senderName: 'BOB',
        type: 'text',
        content: welcomeContent,
        timestamp: new Date(),
        status: 'delivered'
      });
      scrollBottom();
    }, 600);

    setTimeout(() => {
      scrollBottom();
      $('afw-msg-input').focus();

      if (W.pendingTopic) {
        setTimeout(() => {
          sendText(W.pendingTopic);
          W.pendingTopic = null;
        }, 1500);
      }
    }, 300);
  }

  // ==================== CHAT ====================
  function initChat() {
    const input = $('afw-msg-input');
    const btnSend = $('afw-btn-send');
    const btnMic = $('afw-btn-mic');

    input.addEventListener('input', () => {
      autoResize(input);
      const hasText = input.value.trim().length > 0;
      btnSend.classList.toggle('hidden', !hasText);
      btnMic.classList.toggle('hidden', hasText);
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendText();
      }
    });

    btnSend.addEventListener('click', () => sendText());
    $('afw-btn-minimize').addEventListener('click', toggleWidget);
  }

  function sendText(customText) {
    const input = $('afw-msg-input');
    const content = customText || input.value.trim();
    if (!content) return;

    // Renderizar mensagem do usuário
    renderMessage({
      id: uid(),
      sender: 'user',
      senderName: W.user?.name || 'Eu',
      type: 'text',
      content,
      timestamp: new Date(),
      status: 'sent'
    });

    if (!customText) input.value = '';
    autoResize(input);
    $('afw-btn-send').classList.add('hidden');
    $('afw-btn-mic').classList.remove('hidden');
    scrollBottom();
    $('afw-support-bar').classList.add('hidden');

    // BOB responde
    handleBobResponse(content);
  }

  // ==================== LÓGICA DO BOB (client-side) ====================
  function handleBobResponse(userMessage) {
    // Mostrar "digitando..."
    $('afw-typing').classList.remove('hidden');
    scrollBottom();

    // Verificar se quer transferir para suporte
    const transferKeywords = ['transferir', 'suporte', 'humano', 'atendente', 'pessoa', 'falar com alguém', 'falar com alguem', 'sim, transferir', 'quero suporte', 'atendimento humano'];
    const msgLower = userMessage.toLowerCase();
    const wantsTransfer = transferKeywords.some(k => msgLower.includes(k));

    const delay = 1200 + Math.random() * 800;

    setTimeout(() => {
      $('afw-typing').classList.add('hidden');

      if (wantsTransfer) {
        renderMessage({
          id: uid(),
          sender: 'bob',
          senderName: 'BOB',
          type: 'text',
          content: `Entendido! 🔄

Nesta versão de demonstração, o **suporte humano não está disponível** (é uma versão estática para portfólio).

Na versão completa com servidor Node.js + Socket.IO, o sistema possui:
• 🎧 **Fila de espera** com posição em tempo real
• 👨‍💻 **Painel de atendente** dedicado
• 🔄 **Transferência automática** BOB → Humano
• 💬 **Chat em tempo real** via WebSocket

Enquanto isso, posso te ajudar com qualquer dúvida sobre o Aluforce! O que você precisa? 😊`,
          timestamp: new Date(),
          status: 'delivered'
        });
        scrollBottom();
        return;
      }

      const response = getBobResponse(userMessage);
      renderMessage({
        id: uid(),
        sender: 'bob',
        senderName: 'BOB',
        type: 'text',
        content: response.message,
        timestamp: new Date(),
        status: 'delivered'
      });
      scrollBottom();

      // Se não encontrou resposta, sugerir suporte
      if (response.type === 'no_answer') {
        setTimeout(() => {
          $('afw-support-bar').classList.remove('hidden');
          scrollBottom();
        }, 500);
      }

      // Notificar se widget está fechado
      if (!W.isOpen) {
        W.unreadCount++;
        updateBadge();
        showNotif(stripMd(response.message || '').substring(0, 80));
      }
      playSound();
    }, delay);
  }

  // ==================== RENDERIZAR MENSAGEM ====================
  function renderMessage(msg) {
    const wrapper = $('afw-messages-inner');
    const div = document.createElement('div');

    const isSent = msg.sender === 'user';
    const isSystem = msg.type === 'system' || msg.sender === 'system';
    const isBot = msg.sender === 'bob';

    div.className = `afw-msg ${isSystem ? 'system' : isSent ? 'sent' : 'received'}`;
    div.setAttribute('data-mid', msg.id);

    const time = fmtTime(msg.timestamp);
    const html = fmtContent(msg.content || '');

    if (isSystem) {
      div.innerHTML = `<div class="afw-msg-bubble"><div class="afw-msg-text">${html}</div><div class="afw-msg-meta"><span class="afw-msg-time">${time}</span></div></div>`;
    } else if (msg.type === 'audio') {
      const aid = 'aud_' + msg.id;
      div.innerHTML = `<div class="afw-msg-bubble">
        ${!isSent ? `<div class="afw-msg-sender"><img src="${BOB_AVATAR}" alt="BOB"> ${isBot ? 'BOB' : msg.senderName}</div>` : ''}
        <div class="afw-audio-msg">
          <button class="afw-audio-play" onclick="window._afwToggleAudio('${aid}',this)"><i class="fas fa-play"></i></button>
          <div class="afw-audio-wave">${genWave()}</div>
          <span class="afw-audio-dur">${fmtDur(msg.metadata?.duration || 0)}</span>
          <audio id="${aid}" src="${msg.content}" preload="metadata"></audio>
        </div>
        <div class="afw-msg-meta"><span class="afw-msg-time">${time}</span>${isSent ? '<span class="afw-msg-status"><i class="fas fa-check-double"></i></span>' : ''}</div>
      </div>`;
    } else if (msg.type === 'image') {
      div.innerHTML = `<div class="afw-msg-bubble">
        ${!isSent ? `<div class="afw-msg-sender"><img src="${BOB_AVATAR}" alt="BOB"> ${isBot ? 'BOB' : msg.senderName}</div>` : ''}
        <img src="${msg.content}" class="afw-msg-image" onclick="window._afwOpenModal('${msg.content}','image')" alt="Imagem">
        <div class="afw-msg-meta"><span class="afw-msg-time">${time}</span>${isSent ? '<span class="afw-msg-status"><i class="fas fa-check-double"></i></span>' : ''}</div>
      </div>`;
    } else if (msg.type === 'file') {
      const icon = fileIcon(msg.metadata?.originalName || 'file');
      const fname = msg.metadata?.originalName || 'Arquivo';
      div.innerHTML = `<div class="afw-msg-bubble">
        ${!isSent ? `<div class="afw-msg-sender"><img src="${BOB_AVATAR}" alt="BOB"> ${isBot ? 'BOB' : msg.senderName}</div>` : ''}
        <div class="afw-file-msg">
          <div class="afw-file-icon"><i class="fas fa-${icon}"></i></div>
          <div class="afw-file-info">
            <div class="afw-file-name">${fname}</div>
            <div class="afw-file-size">${fmtSize(msg.metadata?.size || 0)}</div>
          </div>
        </div>
        <div class="afw-msg-meta"><span class="afw-msg-time">${time}</span>${isSent ? '<span class="afw-msg-status"><i class="fas fa-check-double"></i></span>' : ''}</div>
      </div>`;
    } else {
      div.innerHTML = `<div class="afw-msg-bubble">
        ${!isSent ? `<div class="afw-msg-sender"><img src="${BOB_AVATAR}" alt="BOB"> ${isBot ? 'BOB' : msg.senderName}</div>` : ''}
        <div class="afw-msg-text">${html}</div>
        <div class="afw-msg-meta"><span class="afw-msg-time">${time}</span>${isSent ? '<span class="afw-msg-status"><i class="fas fa-check-double"></i></span>' : ''}</div>
      </div>`;
    }

    wrapper.appendChild(div);
  }

  // ==================== ÁUDIO ====================
  function initAudio() {
    $('afw-btn-mic').addEventListener('click', startRec);
    $('afw-audio-cancel').addEventListener('click', cancelRec);
    $('afw-audio-send').addEventListener('click', stopAndSendRec);
  }

  async function startRec() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      W.mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm;codecs=opus' });
      W.audioChunks = [];
      W.mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) W.audioChunks.push(e.data); };
      W.mediaRecorder.start();
      W.isRecording = true;
      W.recStartTime = Date.now();

      $('afw-input-bar').classList.add('hidden');
      $('afw-audio-bar').classList.remove('hidden');
      W.recTimer = setInterval(updateRecTime, 1000);
      updateRecTime();
    } catch (e) {
      showNotif('⚠️ Permissão de microfone negada');
    }
  }

  function cancelRec() {
    if (W.mediaRecorder && W.mediaRecorder.state !== 'inactive') {
      W.mediaRecorder.stop();
      W.mediaRecorder.stream.getTracks().forEach(t => t.stop());
    }
    W.isRecording = false;
    W.audioChunks = [];
    clearInterval(W.recTimer);
    $('afw-input-bar').classList.remove('hidden');
    $('afw-audio-bar').classList.add('hidden');
  }

  function stopAndSendRec() {
    if (!W.mediaRecorder || W.mediaRecorder.state === 'inactive') return;
    W.mediaRecorder.onstop = () => {
      const dur = Math.round((Date.now() - W.recStartTime) / 1000);
      const blob = new Blob(W.audioChunks, { type: 'audio/webm' });
      const url = URL.createObjectURL(blob);

      // Renderizar mensagem de áudio localmente
      renderMessage({
        id: uid(),
        sender: 'user',
        senderName: W.user?.name,
        type: 'audio',
        content: url,
        metadata: { duration: dur },
        timestamp: new Date(),
        status: 'sent'
      });
      scrollBottom();

      // BOB responde ao áudio
      handleBobAudioResponse();

      W.mediaRecorder.stream.getTracks().forEach(t => t.stop());
    };
    W.mediaRecorder.stop();
    W.isRecording = false;
    clearInterval(W.recTimer);
    $('afw-input-bar').classList.remove('hidden');
    $('afw-audio-bar').classList.add('hidden');
  }

  function handleBobAudioResponse() {
    $('afw-typing').classList.remove('hidden');
    scrollBottom();

    setTimeout(() => {
      $('afw-typing').classList.add('hidden');
      renderMessage({
        id: uid(),
        sender: 'bob',
        senderName: 'BOB',
        type: 'text',
        content: `Recebi seu áudio! 🎙️

Para garantir que eu entenda sua dúvida com precisão, me diga por texto sobre qual assunto é sua dúvida:

📦 **Vendas** — Pedidos, orçamentos, faturamento
🛒 **Compras** — Pedidos, cotações, fornecedores
💰 **Financeiro** — Contas a pagar/receber, fluxo de caixa
📄 **NF-e / NFS-e** — Emissão, cancelamento, correção
👥 **RH** — Holerite, férias, ponto eletrônico
🏭 **Produção** — Ordens, estoque, BOM

Me diga e eu elaboro uma resposta completa! 😊`,
        timestamp: new Date(),
        status: 'delivered'
      });
      scrollBottom();
      playSound();
    }, 1500);
  }

  function updateRecTime() {
    if (!W.recStartTime) return;
    const s = Math.round((Date.now() - W.recStartTime) / 1000);
    $('afw-rec-time').textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  // Audio player (global)
  window._afwToggleAudio = function (id, btn) {
    const audio = document.getElementById(id);
    if (!audio) return;
    if (audio.paused) {
      document.querySelectorAll('audio').forEach(a => { if (a.id !== id) { a.pause(); a.currentTime = 0; } });
      document.querySelectorAll('.afw-audio-play').forEach(b => { b.innerHTML = '<i class="fas fa-play"></i>'; });
      audio.play();
      btn.innerHTML = '<i class="fas fa-pause"></i>';
      audio.onended = () => { btn.innerHTML = '<i class="fas fa-play"></i>'; };
    } else {
      audio.pause();
      btn.innerHTML = '<i class="fas fa-play"></i>';
    }
  };

  // ==================== FILE UPLOAD (local preview) ====================
  function initFileUpload() {
    ['afw-file-input', 'afw-photo-input'].forEach(inputId => {
      $(inputId).addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        handleLocalFile(file);
        e.target.value = '';
      });
    });
  }

  function handleLocalFile(file) {
    const isImg = /\.(jpg|jpeg|png|gif|webp|bmp)$/i.test(file.name) || file.type.startsWith('image/');

    if (isImg) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        renderMessage({
          id: uid(),
          sender: 'user',
          senderName: W.user?.name,
          type: 'image',
          content: ev.target.result,
          metadata: { originalName: file.name, size: file.size },
          timestamp: new Date(),
          status: 'sent'
        });
        scrollBottom();
        // BOB responde
        handleBobFileResponse(file.name);
      };
      reader.readAsDataURL(file);
    } else {
      renderMessage({
        id: uid(),
        sender: 'user',
        senderName: W.user?.name,
        type: 'file',
        content: '#',
        metadata: { originalName: file.name, size: file.size, mimetype: file.type },
        timestamp: new Date(),
        status: 'sent'
      });
      scrollBottom();
      handleBobFileResponse(file.name);
    }
  }

  function handleBobFileResponse(fileName) {
    $('afw-typing').classList.remove('hidden');
    scrollBottom();

    setTimeout(() => {
      $('afw-typing').classList.add('hidden');
      renderMessage({
        id: uid(),
        sender: 'bob',
        senderName: 'BOB',
        type: 'text',
        content: `Recebi o arquivo **${fileName}**! 📎

Na versão completa com servidor, eu processaria esse arquivo e poderia te ajudar com base no conteúdo.

Por enquanto, me conte por texto qual é sua dúvida e eu te ajudo! 😊`,
        timestamp: new Date(),
        status: 'delivered'
      });
      scrollBottom();
      playSound();
    }, 1200);
  }

  // ==================== ATTACH MENU ====================
  function initAttachMenu() {
    const btn = $('afw-btn-attach');
    const menu = $('afw-attach-menu');

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      menu.classList.toggle('hidden');
      $('afw-emoji-picker').classList.add('hidden');
    });

    $('afw-attach-file').addEventListener('click', () => {
      menu.classList.add('hidden');
      $('afw-file-input').click();
    });

    $('afw-attach-photo').addEventListener('click', () => {
      menu.classList.add('hidden');
      $('afw-photo-input').click();
    });

    $('afw-attach-screenshot').addEventListener('click', () => {
      menu.classList.add('hidden');
      captureScreenshot();
    });

    document.addEventListener('click', (e) => {
      if (!menu.contains(e.target) && e.target !== btn && !btn.contains(e.target)) {
        menu.classList.add('hidden');
      }
    });
  }

  // ==================== SCREENSHOT ====================
  async function captureScreenshot() {
    try {
      const widgetWindow = $('afw-window');
      const fab = $('afw-fab');
      widgetWindow.style.visibility = 'hidden';
      fab.style.visibility = 'hidden';

      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { mediaSource: 'screen', cursor: 'always' },
        audio: false
      });

      const track = stream.getVideoTracks()[0];
      await new Promise(r => setTimeout(r, 300));

      let blob;
      try {
        const imageCapture = new ImageCapture(track);
        const bitmap = await imageCapture.grabFrame();
        const canvas = document.createElement('canvas');
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        canvas.getContext('2d').drawImage(bitmap, 0, 0);
        blob = await new Promise(r => canvas.toBlob(r, 'image/png'));
      } catch (e) {
        const video = document.createElement('video');
        video.srcObject = stream;
        video.autoplay = true;
        await new Promise(r => { video.onloadedmetadata = r; });
        await new Promise(r => setTimeout(r, 500));
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext('2d').drawImage(video, 0, 0);
        blob = await new Promise(r => canvas.toBlob(r, 'image/png'));
      }

      stream.getTracks().forEach(t => t.stop());
      widgetWindow.style.visibility = '';
      fab.style.visibility = '';

      if (blob) {
        showScreenshotPreview(blob);
      }
    } catch (e) {
      $('afw-window').style.visibility = '';
      $('afw-fab').style.visibility = '';
      if (e.name !== 'NotAllowedError') {
        showNotif('⚠️ Não foi possível capturar a tela');
      }
    }
  }

  function showScreenshotPreview(blob) {
    const url = URL.createObjectURL(blob);
    const overlay = document.createElement('div');
    overlay.className = 'afw-screenshot-preview';
    overlay.innerHTML = `
      <div class="afw-screenshot-header">
        <span><i class="fas fa-desktop"></i> Captura de Tela</span>
        <div class="afw-screenshot-actions">
          <button class="afw-screenshot-btn cancel" id="afw-ss-cancel"><i class="fas fa-times"></i> Cancelar</button>
          <button class="afw-screenshot-btn send" id="afw-ss-send"><i class="fas fa-paper-plane"></i> Enviar</button>
        </div>
      </div>
      <div class="afw-screenshot-img-wrap">
        <img src="${url}" alt="Screenshot">
      </div>
    `;

    $('afw-chat').appendChild(overlay);

    overlay.querySelector('#afw-ss-cancel').addEventListener('click', () => {
      URL.revokeObjectURL(url);
      overlay.remove();
    });

    overlay.querySelector('#afw-ss-send').addEventListener('click', () => {
      renderMessage({
        id: uid(),
        sender: 'user',
        senderName: W.user?.name,
        type: 'image',
        content: url,
        metadata: { originalName: 'screenshot.png' },
        timestamp: new Date(),
        status: 'sent'
      });
      scrollBottom();
      overlay.remove();
      handleBobFileResponse('screenshot.png');
    });
  }

  // ==================== SUPORTE ====================
  function initSupport() {
    $('afw-btn-support').addEventListener('click', () => {
      sendText('Quero falar com suporte humano');
    });
    $('afw-btn-yes-support').addEventListener('click', () => {
      $('afw-support-bar').classList.add('hidden');
      sendText('Sim, quero suporte humano');
    });
    $('afw-btn-no-support').addEventListener('click', () => {
      $('afw-support-bar').classList.add('hidden');
      sendText('Não, obrigado. Vou tentar reformular minha pergunta.');
    });
  }

  // ==================== EMOJIS ====================
  function initEmojis() {
    const grid = $('afw-emoji-grid');
    EMOJIS.forEach(e => {
      const s = document.createElement('span');
      s.className = 'afw-emoji-item';
      s.textContent = e;
      s.addEventListener('click', () => {
        const inp = $('afw-msg-input');
        inp.value += e;
        inp.focus();
        inp.dispatchEvent(new Event('input'));
      });
      grid.appendChild(s);
    });

    $('afw-btn-emoji').addEventListener('click', (e) => {
      e.stopPropagation();
      $('afw-emoji-picker').classList.toggle('hidden');
      $('afw-attach-menu').classList.add('hidden');
    });

    document.addEventListener('click', (e) => {
      const picker = $('afw-emoji-picker');
      if (!picker.contains(e.target) && e.target !== $('afw-btn-emoji')) {
        picker.classList.add('hidden');
      }
    });
  }

  // ==================== MODAL (Imagem + PDF) ====================
  let modalZoom = 1;

  function initModal() {
    $('afw-modal-bg').addEventListener('click', closeModal);
    $('afw-modal-close').addEventListener('click', closeModal);

    $('afw-modal-zoom-in').addEventListener('click', () => {
      modalZoom = Math.min(modalZoom + 0.25, 3);
      applyModalZoom();
    });

    $('afw-modal-zoom-out').addEventListener('click', () => {
      modalZoom = Math.max(modalZoom - 0.25, 0.25);
      applyModalZoom();
    });

    $('afw-modal-content').addEventListener('wheel', (e) => {
      e.preventDefault();
      modalZoom = Math.max(0.25, Math.min(3, modalZoom + (e.deltaY > 0 ? -0.1 : 0.1)));
      applyModalZoom();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });
  }

  function applyModalZoom() {
    const img = $('afw-modal-img');
    const pdf = $('afw-modal-pdf');
    if (!img.classList.contains('hidden')) img.style.transform = `scale(${modalZoom})`;
    if (!pdf.classList.contains('hidden')) pdf.style.transform = `scale(${modalZoom})`;
  }

  window._afwOpenModal = function (src, type) {
    const img = $('afw-modal-img');
    const pdf = $('afw-modal-pdf');
    const dl = $('afw-modal-download');
    modalZoom = 1;

    if (type === 'pdf') {
      img.classList.add('hidden'); img.style.transform = '';
      pdf.classList.remove('hidden'); pdf.src = src; pdf.style.transform = '';
      dl.href = src;
    } else {
      pdf.classList.add('hidden'); pdf.src = ''; pdf.style.transform = '';
      img.classList.remove('hidden'); img.src = src; img.style.transform = '';
      dl.href = src;
    }

    $('afw-modal').classList.remove('hidden');
  };

  function closeModal() {
    $('afw-modal').classList.add('hidden');
    $('afw-modal-img').style.transform = '';
    $('afw-modal-pdf').src = '';
    $('afw-modal-pdf').style.transform = '';
    modalZoom = 1;
  }

  // ==================== NOTIFICAÇÕES ====================
  function showNotif(text) {
    const n = $('afw-notif');
    if (W.isOpen) return;
    $('afw-notif-text').textContent = text;
    n.classList.remove('hidden');
    setTimeout(() => n.classList.add('hidden'), 6000);

    const closeBtn = $('afw-notif-close');
    if (closeBtn) closeBtn.onclick = () => n.classList.add('hidden');
  }

  function playSound() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.connect(g); g.connect(ctx.destination);
      osc.frequency.value = 800; osc.type = 'sine'; g.gain.value = 0.04;
      osc.start();
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      osc.stop(ctx.currentTime + 0.25);
    } catch (e) { }
  }

  // ==================== TEMA ====================
  function initTheme() {
    const savedTheme = localStorage.getItem('afw-theme') || 'light';
    applyTheme(savedTheme);

    const btnBrand = $('afw-theme-toggle');
    if (btnBrand) btnBrand.addEventListener('click', toggleTheme);

    const btnChat = $('afw-btn-theme-chat');
    if (btnChat) btnChat.addEventListener('click', toggleTheme);
  }

  function toggleTheme() {
    const widget = $('aluforce-widget');
    const isDark = widget.classList.contains('afw-dark');
    applyTheme(isDark ? 'light' : 'dark');
  }

  function applyTheme(theme) {
    const widget = $('aluforce-widget');
    const iconBrand = $('afw-theme-icon');
    const iconChat = $('afw-theme-icon-chat');

    if (theme === 'dark') {
      widget.classList.add('afw-dark');
      if (iconBrand) iconBrand.className = 'fas fa-sun';
      if (iconChat) iconChat.className = 'fas fa-sun';
    } else {
      widget.classList.remove('afw-dark');
      if (iconBrand) iconBrand.className = 'fas fa-moon';
      if (iconChat) iconChat.className = 'fas fa-moon';
    }

    localStorage.setItem('afw-theme', theme);
  }

  // ==================== HELPERS ====================
  function $(id) { return document.getElementById(id); }

  function scrollBottom() {
    const c = $('afw-messages');
    if (c) setTimeout(() => { c.scrollTop = c.scrollHeight; }, 50);
  }

  function autoResize(el) {
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 100) + 'px';
  }

  function fmtTime(ts) {
    return new Date(ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }

  function fmtDur(s) {
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function fmtSize(b) {
    if (b === 0) return '0 B';
    const k = 1024, sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(b) / Math.log(k));
    return parseFloat((b / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }

  function fmtContent(t) {
    t = t.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    t = t.replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
    t = t.replace(/\n/g, '<br>');
    return t;
  }

  function stripMd(t) {
    return t.replace(/\*\*/g, '').replace(/\n/g, ' ');
  }

  function genWave() {
    let b = '';
    for (let i = 0; i < 28; i++) b += `<div class="bar" style="height:${Math.random() * 16 + 3}px"></div>`;
    return b;
  }

  function fileIcon(name) {
    const ext = name.split('.').pop().toLowerCase();
    const map = { pdf: 'file-pdf', doc: 'file-word', docx: 'file-word', xls: 'file-excel', xlsx: 'file-excel', zip: 'file-archive', rar: 'file-archive' };
    return map[ext] || 'file';
  }

})();
