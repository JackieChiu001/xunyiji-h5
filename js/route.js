document.addEventListener('DOMContentLoaded', () => {
  const { chatMessages: initialMessages, sampleRoute } = window.DataModule;
  let messages = [...initialMessages];

  const chatList = document.getElementById('chatList');
  const chatArea = document.getElementById('chatArea');
  const chatInput = document.getElementById('chatInput');
  const sendBtn = document.getElementById('sendBtn');
  const voiceBtn = document.getElementById('voiceBtn');

  let isRecording = false;
  let recordTimer = null;

  function scrollToBottom() {
    setTimeout(() => {
      chatArea.scrollTop = chatArea.scrollHeight;
    }, 50);
  }

  function renderMessage(msg) {
    const row = document.createElement('div');
    if (msg.type === 'voice') {
      row.className = `msg-row ${msg.isUser ? 'user' : ''}`;
      if (msg.isUser) {
        row.innerHTML = `
          <div class="voice-bubble">
            <div class="wave-container">
              <div class="wave-bar"></div><div class="wave-bar"></div><div class="wave-bar"></div><div class="wave-bar"></div><div class="wave-bar"></div>
            </div>
            <span class="voice-dur">${msg.duration}"</span>
          </div>
        `;
      } else {
        row.innerHTML = `
          <div class="ai-avatar"><span class="avatar-text">寻</span></div>
          <div class="msg-content">
            <div class="voice-bubble" style="background:var(--color-gold);">
              <div class="wave-container">
                <div class="wave-bar"></div><div class="wave-bar"></div><div class="wave-bar"></div><div class="wave-bar"></div><div class="wave-bar"></div>
              </div>
              <span class="voice-dur">${msg.duration}"</span>
            </div>
          </div>
        `;
      }
    } else if (msg.type === 'text') {
      row.className = `msg-row ${msg.isUser ? 'user' : ''}`;
      if (msg.isUser) {
        row.innerHTML = `<div class="text-bubble">${msg.content}</div>`;
      } else {
        row.innerHTML = `
          <div class="ai-avatar"><span class="avatar-text">寻</span></div>
          <div class="msg-content"><div class="text-bubble">${msg.content}</div></div>
        `;
      }
    } else if (msg.type === 'card') {
      row.className = 'msg-row';
      const route = msg.route;
      let daysHtml = '';
      route.days.forEach(day => {
        let stopsHtml = '';
        day.stops.forEach((stop, idx) => {
          const isLast = idx === day.stops.length - 1;
          stopsHtml += `
            <div class="stop-item">
              <div class="stop-line" style="${isLast ? 'display:none;' : ''}"></div>
              <div class="stop-dot"></div>
              <div class="stop-info">
                <div class="stop-name">${stop.name}</div>
                <div class="stop-time">${stop.time} · ${stop.transport}</div>
              </div>
            </div>
          `;
        });
        daysHtml += `
          <div class="day-section">
            <div class="day-header">
              <div class="day-dot"></div>
              <span class="day-label">${day.day}</span>
              <span class="day-sub">${day.subtitle}</span>
            </div>
            <div class="stops-list">${stopsHtml}</div>
          </div>
        `;
      });
      row.innerHTML = `
        <div class="ai-avatar"><span class="avatar-text">寻</span></div>
        <div class="msg-content">
          <div class="route-card">
            <div class="route-head">
              <div class="route-title">${route.title}</div>
              <div class="route-subtitle">${route.subtitle}</div>
            </div>
            <div class="route-timeline">${daysHtml}</div>
            <div class="route-action">查看完整路线</div>
          </div>
        </div>
      `;
      const actionBtn = row.querySelector('.route-action');
      if (actionBtn) {
        actionBtn.addEventListener('click', () => App.showToast('路线详情开发中'));
      }
    }
    chatList.appendChild(row);
  }

  function renderAll() {
    chatList.innerHTML = '';
    messages.forEach(m => renderMessage(m));
    scrollToBottom();
  }

  function sendMessage(text) {
    if (!text.trim()) return;
    messages.push({ type: 'text', isUser: true, content: text });
    renderAll();
    chatInput.value = '';

    setTimeout(() => {
      const replies = [
        '好的，我正在为你规划非遗寻访路线...',
        '根据你的偏好，我推荐这条路线，串联了多个精选非遗点位 👇',
      ];
      messages.push({ type: 'text', isUser: false, content: replies[Math.floor(Math.random() * replies.length)] });
      renderAll();

      setTimeout(() => {
        messages.push({ type: 'card', isUser: false, route: sampleRoute });
        renderAll();
      }, 800);
    }, 600);
  }

  sendBtn.addEventListener('click', () => {
    sendMessage(chatInput.value);
  });

  chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage(chatInput.value);
  });

  let pressTimer;
  voiceBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    isRecording = true;
    voiceBtn.classList.add('recording');
    recordTimer = setTimeout(() => {
      if (isRecording) {
        const dur = Math.floor(Math.random() * 3) + 2;
        messages.push({ type: 'voice', isUser: true, duration: dur });
        renderAll();
        isRecording = false;
        voiceBtn.classList.remove('recording');
        setTimeout(() => {
          messages.push({ type: 'text', isUser: false, content: '收到你的语音消息，正在为你规划路线...' });
          renderAll();
          setTimeout(() => {
            messages.push({ type: 'card', isUser: false, route: sampleRoute });
            renderAll();
          }, 800);
        }, 500);
      }
    }, 800);
  });

  voiceBtn.addEventListener('touchend', () => {
    clearTimeout(recordTimer);
    if (isRecording) {
      isRecording = false;
      voiceBtn.classList.remove('recording');
    }
  });

  voiceBtn.addEventListener('mousedown', (e) => {
    e.preventDefault();
    isRecording = true;
    voiceBtn.classList.add('recording');
    recordTimer = setTimeout(() => {
      if (isRecording) {
        const dur = Math.floor(Math.random() * 3) + 2;
        messages.push({ type: 'voice', isUser: true, duration: dur });
        renderAll();
        isRecording = false;
        voiceBtn.classList.remove('recording');
        setTimeout(() => {
          messages.push({ type: 'text', isUser: false, content: '收到你的语音消息，正在为你规划路线...' });
          renderAll();
          setTimeout(() => {
            messages.push({ type: 'card', isUser: false, route: sampleRoute });
            renderAll();
          }, 800);
        }, 500);
      }
    }, 800);
  });

  voiceBtn.addEventListener('mouseup', () => {
    clearTimeout(recordTimer);
    if (isRecording) {
      isRecording = false;
      voiceBtn.classList.remove('recording');
    }
  });

  voiceBtn.addEventListener('click', (e) => {
    e.preventDefault();
  });

  renderAll();
  App.renderTabBar(1);
});
