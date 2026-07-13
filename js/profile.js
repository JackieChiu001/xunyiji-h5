document.addEventListener('DOMContentLoaded', () => {
  const DM = window.DataModule;
  const menuItems = document.querySelectorAll('.menu-item');

  // 加载用户信息（B10 持久化）
  function loadUserProfile() {
    const profile = DM.getProfile();
    document.querySelector('.avatar-text').textContent = profile.avatar;
    document.querySelector('.user-nick').textContent = profile.nick;
    document.querySelector('.user-desc').textContent = profile.desc;
  }

  // 动态统计数字（去除假数据兜底）
  function updateStats() {
    const bookings = DM.getAllBookings();
    const visits = DM.getVisits();
    const visitCount = visits.length;
    const bookingCount = bookings.filter(b => b.status !== 'canceled').length;
    const footprintCount = visitCount;

    const statNums = document.querySelectorAll('.stat-num');
    if (statNums.length >= 3) {
      statNums[0].textContent = visitCount;
      statNums[1].textContent = bookingCount;
      statNums[2].textContent = footprintCount;
    }

    // 勋章 badge 动态（已寻访数 / 8）
    const badge = document.querySelector('.menu-badge');
    if (badge) {
      const unlocked = Math.min(visitCount, 8);
      badge.textContent = `${unlocked}/8`;
    }
  }

  // 用户信息编辑弹窗（B10）
  function showEditModal() {
    const profile = DM.getProfile();
    const existing = document.querySelector('.edit-modal');
    if (existing) existing.remove();
    const modal = document.createElement('div');
    modal.className = 'edit-modal';
    const avatarChars = ['寻', '遗', '记', '旅', '韵', '锦', '绣', '竹'];
    modal.innerHTML = `
      <div class="edit-modal-content">
        <div class="edit-modal-title">编辑个人信息</div>
        <div class="edit-field">
          <div class="edit-field-label">昵称</div>
          <input class="edit-field-input" id="editNick" type="text" maxlength="12" value="${profile.nick}">
        </div>
        <div class="edit-field">
          <div class="edit-field-label">个性签名</div>
          <input class="edit-field-input" id="editDesc" type="text" maxlength="20" value="${profile.desc}">
        </div>
        <div class="edit-field">
          <div class="edit-field-label">头像字</div>
          <div class="edit-avatar-row" id="editAvatarRow">
            ${avatarChars.map(c => `<div class="edit-avatar-opt ${c === profile.avatar ? 'selected' : ''}" data-char="${c}">${c}</div>`).join('')}
          </div>
        </div>
        <div class="edit-modal-actions">
          <button class="edit-modal-btn cancel" id="editCancel">取消</button>
          <button class="edit-modal-btn confirm" id="editConfirm">保存</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    requestAnimationFrame(() => modal.classList.add('show'));

    let selectedAvatar = profile.avatar;
    modal.querySelectorAll('.edit-avatar-opt').forEach(opt => {
      opt.addEventListener('click', () => {
        modal.querySelectorAll('.edit-avatar-opt').forEach(o => o.classList.remove('selected'));
        opt.classList.add('selected');
        selectedAvatar = opt.dataset.char;
      });
    });

    modal.querySelector('#editCancel').addEventListener('click', () => {
      modal.classList.remove('show');
      setTimeout(() => modal.remove(), 300);
    });
    modal.querySelector('#editConfirm').addEventListener('click', () => {
      const nick = document.getElementById('editNick').value.trim() || '寻遗旅人';
      const desc = document.getElementById('editDesc').value.trim() || '记录每一次非遗寻访';
      DM.saveProfile({ nick, avatar: selectedAvatar, desc });
      loadUserProfile();
      modal.classList.remove('show');
      setTimeout(() => modal.remove(), 300);
      App.showToast('信息已更新');
    });
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('show');
        setTimeout(() => modal.remove(), 300);
      }
    });
  }

  menuItems.forEach(item => {
    item.addEventListener('click', () => {
      const action = item.dataset.action;
      switch (action) {
        case 'medals':
          location.href = 'medals.html';
          break;
        case 'bookings':
          location.href = 'my-bookings.html';
          break;
        case 'story':
          location.href = 'story.html';
          break;
        case 'favorite':
          App.showToast('收藏功能开发中');
          break;
        case 'settings':
          App.showToast('设置功能开发中');
          break;
        case 'about':
          App.showToast('寻遗记 v2.0 · 让非遗活在当下');
          break;
      }
    });
  });

  // 头像点击编辑（B10）
  document.querySelector('.user-section').addEventListener('click', showEditModal);

  loadUserProfile();
  updateStats();
  App.renderTabBar(2);
});
