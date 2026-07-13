document.addEventListener('DOMContentLoaded', () => {
  const DM = window.DataModule;

  App.showSkeleton('加载非遗详情...');

  function init() {
    App.hideSkeleton();
    const id = DM.getQueryParam('id') || 3;
    const ich = DM.getICHById(parseInt(id));

    if (!ich) {
      App.showError('未找到该非遗', '可能链接已失效，请返回重新选择', () => { location.href = 'index.html'; });
      return;
    }

    document.getElementById('coverImage').src = ich.image;
    document.getElementById('coverWatermark').textContent = ich.character;
    const levelTag = document.getElementById('levelTag');
    levelTag.textContent = ich.levelText;
    levelTag.className = `level-tag ${ich.level}`;
    document.getElementById('detailTitle').textContent = ich.name;
    document.getElementById('detailStudio').textContent = ich.studio;
    document.getElementById('detailLocation').textContent = '📍 ' + ich.location;
    document.getElementById('descriptionText').textContent = ich.fullDescription;
    document.getElementById('storyPreview').textContent = ich.story;
    document.getElementById('openTime').textContent = ich.openTime;

    const projectList = document.getElementById('projectList');
    projectList.innerHTML = '';
    ich.projects.forEach(p => {
      const card = document.createElement('div');
      card.className = 'project-card';
      card.innerHTML = `
        <div class="project-info">
          <div class="project-name">${p.name}</div>
          <div class="project-dur">${p.duration}</div>
        </div>
        <div class="project-price">¥${p.price}</div>
      `;
      projectList.appendChild(card);
    });

    document.getElementById('navBack').addEventListener('click', DM.goBack);
    document.getElementById('bookBtn').addEventListener('click', () => {
      location.href = `booking.html?id=${ich.id}`;
    });

    // 媒体按钮：区分"听故事"和"看视频"
    document.querySelectorAll('.media-btn, .action-icon-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const text = btn.textContent.trim();
        if (text.includes('听') || text.includes('🎧')) {
          App.openStoryPlayer(ich);
        } else if (text.includes('看') || text.includes('▶')) {
          App.openVideoPlayer(ich);
        }
      });
    });
  }

  DM.onReady(init);
});
