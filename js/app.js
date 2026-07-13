function showToast(msg, duration = 2000) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = msg;
  document.body.appendChild(toast);
  requestAnimationFrame(() => {
    toast.classList.add('show');
  });
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => {
      if (toast.parentNode) toast.remove();
    }, 200);
  }, duration);
}

function renderTabBar(activeIndex) {
  const existing = document.querySelector('.tab-bar');
  if (existing) existing.remove();
  const tabBar = document.createElement('div');
  tabBar.className = 'tab-bar';
  tabBar.innerHTML = `
    <a class="tab-item" href="index.html"><span class="tab-text">发现</span></a>
    <a class="tab-item" href="route.html"><span class="tab-text">寻访</span></a>
    <a class="tab-item" href="profile.html"><span class="tab-text">我的</span></a>
  `;
  document.body.appendChild(tabBar);
  setActiveTab(activeIndex);
}

function setActiveTab(index) {
  const items = document.querySelectorAll('.tab-item');
  items.forEach((item, i) => {
    if (i === index) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });
}

window.App = { showToast, renderTabBar, setActiveTab, openVideoPlayer, openStoryPlayer, closeMediaPlayer, showSkeleton, hideSkeleton, showError };

// ═══════════ 骨架屏 & 错误态（B5 / C12） ═══════════
function showSkeleton(text = '加载中...') {
  hideSkeleton();
  const el = document.createElement('div');
  el.className = 'skeleton-overlay';
  el.id = 'appSkeleton';
  el.innerHTML = `<div class="skeleton-spinner"></div><div class="skeleton-text">${text}</div>`;
  document.body.appendChild(el);
}

function hideSkeleton() {
  const el = document.getElementById('appSkeleton');
  if (el) el.remove();
}

function showError(title = '加载失败', desc = '数据加载异常，请稍后重试', onRetry) {
  hideSkeleton();
  const existing = document.getElementById('appError');
  if (existing) existing.remove();
  const el = document.createElement('div');
  el.className = 'error-overlay';
  el.id = 'appError';
  el.innerHTML = `
    <div class="error-icon">📵</div>
    <div class="error-title">${title}</div>
    <div class="error-desc">${desc}</div>
    <button class="error-btn" id="appErrorRetry">重新加载</button>
    <button class="error-btn" id="appErrorHome" style="background:var(--color-bg-warm);color:var(--color-text-2);">返回首页</button>
  `;
  document.body.appendChild(el);
  document.getElementById('appErrorRetry').addEventListener('click', () => {
    el.remove();
    if (onRetry) onRetry();
    else location.reload();
  });
  document.getElementById('appErrorHome').addEventListener('click', () => {
    location.href = 'index.html';
  });
}

// ═══════════ 公共媒体播放器（视频/故事） ═══════════
// 真实工艺视频素材（CC0 免费可商用，来源 mixkit.co）
const CRAFT_VIDEOS = {
  weaving:     'https://assets.mixkit.co/videos/4480/4480-360.mp4',   // 织布机织造
  pottery:     'https://assets.mixkit.co/videos/32085/32085-720.mp4',  // 陶艺拉坯
  potteryPaint:'https://assets.mixkit.co/videos/13251/13251-720.mp4',  // 陶瓷上釉彩绘
  fabric:      'https://assets.mixkit.co/videos/11698/11698-720.mp4',  // 裁剪布料
  artPalette:  'https://assets.mixkit.co/videos/41611/41611-1080.mp4', // 艺术调色
};

// 根据非遗名称/类别智能匹配最贴合的工艺视频
function getVideoForICH(ich) {
  const text = (ich.name || '') + (ich.character || '') + (ich.category || '');
  if (/锦|绣|织|布|绸|缎|丝|纺/.test(text)) return CRAFT_VIDEOS.weaving;
  if (/陶|瓷|窑|瓦|罐|坛/.test(text)) return CRAFT_VIDEOS.pottery;
  if (/釉|彩|漆/.test(text)) return CRAFT_VIDEOS.potteryPaint;
  if (/竹|编|藤|草|纸|扇|伞/.test(text)) return CRAFT_VIDEOS.fabric;
  if (/画|绘|书|墨|笔|雕|刻|塑|木|石|金|银|铜/.test(text)) return CRAFT_VIDEOS.artPalette;
  // 按类别兜底
  if (ich.category === '传统手工艺') return CRAFT_VIDEOS.pottery;
  return CRAFT_VIDEOS.artPalette;
}

let _mediaModal = null;
let _storyPlaying = false;

function ensureMediaModal() {
  if (_mediaModal) return _mediaModal;
  _mediaModal = document.createElement('div');
  _mediaModal.id = 'appMediaModal';
  _mediaModal.className = 'app-media-modal';
  _mediaModal.innerHTML = `
    <div class="app-media-content" id="appMediaContent"></div>
  `;
  document.body.appendChild(_mediaModal);
  _mediaModal.addEventListener('click', (e) => {
    if (e.target === _mediaModal) closeMediaPlayer();
  });
  return _mediaModal;
}

function openVideoPlayer(ich) {
  if (!ich) return;
  const modal = ensureMediaModal();
  const content = document.getElementById('appMediaContent');
  content.innerHTML = `
    <div class="app-media-header">
      <span class="app-media-title">${ich.name} · 技艺视频</span>
      <button class="app-media-close" id="appMediaClose">✕</button>
    </div>
    <div class="app-media-body">
      <video id="appVideoPlayer" controls preload="auto" playsinline>
        <source src="${ich.videoUrl || getVideoForICH(ich)}" type="video/mp4">
        您的浏览器不支持视频播放
      </video>
    </div>
  `;
  modal.classList.add('show');
  document.getElementById('appMediaClose').addEventListener('click', closeMediaPlayer);
  const video = document.getElementById('appVideoPlayer');
  setTimeout(() => { video.play().catch(() => {}); }, 300);
}

function startStorySpeak(text, btn) {
  if (!('speechSynthesis' in window)) {
    showToast('浏览器不支持语音朗读');
    return false;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'zh-CN';
  utter.rate = 0.9;
  utter.onend = () => {
    _storyPlaying = false;
    if (btn) btn.textContent = '▶ 继续朗读';
  };
  utter.onerror = () => {
    _storyPlaying = false;
    if (btn) btn.textContent = '▶ 播放朗读';
  };
  window.speechSynthesis.speak(utter);
  _storyPlaying = true;
  if (btn) btn.textContent = '⏸ 暂停朗读';
  return true;
}

function pauseStorySpeak(btn) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  _storyPlaying = false;
  if (btn) btn.textContent = '▶ 继续朗读';
}

function openStoryPlayer(ich) {
  if (!ich) return;
  const modal = ensureMediaModal();
  const content = document.getElementById('appMediaContent');
  const storyText = ich.story || ich.fullDescription || ich.description || '故事加载中...';
  content.innerHTML = `
    <div class="app-media-header">
      <span class="app-media-title">${ich.name} · 技艺故事</span>
      <button class="app-media-close" id="appMediaClose">✕</button>
    </div>
    <div class="app-media-body story-body">
      <div class="app-story-text">${storyText}</div>
      <button class="app-story-play-btn" id="appStoryPlayBtn">⏸ 暂停朗读</button>
    </div>
  `;
  modal.classList.add('show');
  _storyPlaying = false;
  document.getElementById('appMediaClose').addEventListener('click', closeMediaPlayer);
  const playBtn = document.getElementById('appStoryPlayBtn');
  playBtn.addEventListener('click', () => {
    if (_storyPlaying) {
      pauseStorySpeak(playBtn);
    } else {
      startStorySpeak(storyText, playBtn);
    }
  });
  // 自动播放：弹窗由用户点击触发，处于用户交互上下文中
  setTimeout(() => { startStorySpeak(storyText, playBtn); }, 350);
}

function closeMediaPlayer() {
  if (!_mediaModal) return;
  const video = document.getElementById('appVideoPlayer');
  if (video) { video.pause(); video.currentTime = 0; }
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  _storyPlaying = false;
  _mediaModal.classList.remove('show');
}
