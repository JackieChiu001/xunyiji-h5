document.addEventListener('DOMContentLoaded', () => {
  const DM = window.DataModule;
  const { goBack } = DM;

  let activeTab = 'all';

  const tabs = document.querySelectorAll('.bookings-tab .tab');
  const bookingList = document.getElementById('bookingList');
  const emptyState = document.getElementById('emptyState');

  // 状态文案映射（B8 多态）
  const statusMap = {
    confirmed: '已确认',
    pending: '待确认',
    completed: '已完成',
    canceled: '已取消'
  };

  function getFilteredList() {
    DM.refreshBookingStatuses(); // 自动流转过期预约状态
    const allBookings = DM.getAllBookings();
    if (activeTab === 'all') return allBookings;
    return allBookings.filter(b => b.status === activeTab);
  }

  function renderBookings() {
    const list = getFilteredList();
    bookingList.innerHTML = '';
    if (list.length === 0) {
      emptyState.style.display = 'block';
      return;
    }
    emptyState.style.display = 'none';
    list.forEach(b => {
      const card = document.createElement('div');
      card.className = 'booking-card';
      const statusText = statusMap[b.status] || b.status;
      // 已完成/已取消的不可操作
      const canCancel = b.status === 'confirmed' || b.status === 'pending';
      card.innerHTML = `
        <div class="card-head">
          <div>
            <div class="b-ich-name">${b.ichName}</div>
            <div class="b-studio">${b.studio}</div>
          </div>
          <span class="status-tag ${b.status}">${statusText}</span>
        </div>
        <div class="card-divider"></div>
        <div class="b-detail-row">
          <span class="b-label">体验项目</span>
          <span class="b-value">${b.project}</span>
        </div>
        <div class="b-detail-row">
          <span class="b-label">日期时间</span>
          <span class="b-value">${b.date} ${b.time}</span>
        </div>
        <div class="b-detail-row">
          <span class="b-label">人数</span>
          <span class="b-value">${b.count}人</span>
        </div>
        <div class="card-foot">
          <span></span>
          <span class="b-price">¥${b.price}</span>
        </div>
        <div class="booking-actions">
          <div class="booking-action-btn detail" data-id="${b.ichId}">查看详情</div>
          ${canCancel ? `<div class="booking-action-btn cancel" data-booking-id="${b.id}">取消预约</div>` : ''}
        </div>
      `;
      // 查看详情
      card.querySelector('.booking-action-btn.detail').addEventListener('click', (e) => {
        e.stopPropagation();
        location.href = `detail.html?id=${e.currentTarget.dataset.id}`;
      });
      // 取消预约
      const cancelBtn = card.querySelector('.booking-action-btn.cancel');
      if (cancelBtn) {
        cancelBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (confirm('确定取消该预约吗？')) {
            DM.cancelBooking(parseInt(e.currentTarget.dataset.bookingId));
            App.showToast('已取消预约');
            renderBookings();
          }
        });
      }
      bookingList.appendChild(card);
    });
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeTab = tab.dataset.tab;
      renderBookings();
    });
  });

  document.getElementById('navBack').addEventListener('click', goBack);

  renderBookings();
});
