document.addEventListener('DOMContentLoaded', () => {
  const DM = window.DataModule;
  const { myStories, goBack } = DM;

  App.showSkeleton('加载传记...');

  function init() {
    App.hideSkeleton();
    // 优先从寻访记录生成传记草稿（B9），无记录时回退到 demo 数据
    const draft = DM.generateStoryDraft();
    const story = draft || myStories[0];
    const today = new Date();
    const dateStr = `${today.getFullYear()}.${String(today.getMonth()+1).padStart(2,'0')}.${String(today.getDate()).padStart(2,'0')}`;

    document.getElementById('storyCoverImg').src = (story.cover || story.spots && story.spots[0] && story.spots[0].image) || 'images/image_0_yi19x4.jpg';
    document.getElementById('storyDate').textContent = dateStr;
    document.getElementById('storyViews').textContent = story.views || Math.floor(Math.random() * 200) + 50;
    document.getElementById('storyLikes').textContent = story.likes || Math.floor(Math.random() * 60) + 12;
    document.getElementById('storyTitle').textContent = story.title;
    document.getElementById('storySubtitle').textContent = story.subtitle;
    document.getElementById('publishTime').textContent = '发布于 ' + dateStr;

    const articleContent = document.getElementById('articleContent');
    articleContent.innerHTML = `
      <p class="paragraph">${story.content}</p>
      <div class="article-divider">
        <div class="d-line"></div>
        <div class="d-text">寻访札记</div>
        <div class="d-line"></div>
      </div>
      <p class="paragraph">${story.extraContent}</p>
    `;

    const spotsList = document.getElementById('spotsList');
    if (story.spots && story.spots.length > 0) {
      story.spots.forEach(spot => {
        const card = document.createElement('div');
        card.className = 'spot-card';
        card.innerHTML = `
          <div class="spot-gold-line"></div>
          <img class="spot-img" src="${spot.image}" alt="${spot.name}">
          <div class="spot-content">
            <div class="spot-name">${spot.name}</div>
            <div class="spot-note">${spot.note}</div>
          </div>
        `;
        spotsList.appendChild(card);
      });
    } else {
      spotsList.innerHTML = '<div style="text-align:center;padding:40px 0;color:var(--color-text-3);font-size:13px;">暂无寻访足迹，去发现页开启非遗之旅吧</div>';
    }

    document.getElementById('navBack').addEventListener('click', goBack);

    // 编辑入口：可编辑标题与正文（B9 基础可用）
    document.querySelector('.nav-action').addEventListener('click', () => {
      editArticle(story);
    });

    // 分享与发布（保留提示，但改为更友好的文案）
    document.querySelectorAll('.nav-more, .platform-item, #publishBtn').forEach(el => {
      el.addEventListener('click', () => App.showToast('分享功能即将上线'));
    });
  }

  // 文章编辑（B9）
  function editArticle(story) {
    const existing = document.querySelector('.edit-modal');
    if (existing) existing.remove();
    const modal = document.createElement('div');
    modal.className = 'edit-modal';
    modal.innerHTML = `
      <div class="edit-modal-content">
        <div class="edit-modal-title">编辑传记</div>
        <div class="edit-field">
          <div class="edit-field-label">标题</div>
          <input class="edit-field-input" id="editTitle" type="text" maxlength="30" value="${story.title}">
        </div>
        <div class="edit-field">
          <div class="edit-field-label">正文</div>
          <textarea class="edit-field-input" id="editContent" style="height:140px;padding:12px 14px;font-size:14px;line-height:1.6;resize:none;font-family:var(--font-serif);">${story.content}</textarea>
        </div>
        <div class="edit-modal-actions">
          <button class="edit-modal-btn cancel" id="editCancel">取消</button>
          <button class="edit-modal-btn confirm" id="editConfirm">保存</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    requestAnimationFrame(() => modal.classList.add('show'));
    modal.querySelector('#editCancel').addEventListener('click', () => {
      modal.classList.remove('show');
      setTimeout(() => modal.remove(), 300);
    });
    modal.querySelector('#editConfirm').addEventListener('click', () => {
      const newTitle = document.getElementById('editTitle').value.trim() || story.title;
      const newContent = document.getElementById('editContent').value.trim() || story.content;
      story.title = newTitle;
      story.content = newContent;
      document.getElementById('storyTitle').textContent = newTitle;
      document.getElementById('articleContent').innerHTML = `
        <p class="paragraph">${newContent}</p>
        <div class="article-divider">
          <div class="d-line"></div>
          <div class="d-text">寻访札记</div>
          <div class="d-line"></div>
        </div>
        <p class="paragraph">${story.extraContent || ''}</p>
      `;
      modal.classList.remove('show');
      setTimeout(() => modal.remove(), 300);
      App.showToast('传记已更新');
    });
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('show');
        setTimeout(() => modal.remove(), 300);
      }
    });
  }

  DM.onReady(init);
});
