document.addEventListener('DOMContentLoaded', () => {
  const DM = window.DataModule;

  App.showSkeleton('加载预约信息...');

  function init() {
    App.hideSkeleton();
    const id = DM.getQueryParam('id') || 3;
    const ich = DM.getICHById(parseInt(id));

    if (!ich) {
      App.showError('未找到该非遗', '可能链接已失效，请返回重新选择', () => { location.href = 'index.html'; });
      return;
    }

    let selectedProject = ich.projects[0];
    let selectedDate = null;
    let selectedTime = null;
    let count = 1;

    const timeSlots = ['09:00', '10:30', '14:00', '15:30'];

    document.getElementById('bChar').textContent = ich.character;
    document.getElementById('bLevel').textContent = ich.levelText;
    document.getElementById('bName').textContent = ich.name;
    document.getElementById('bLocation').textContent = '📍 ' + ich.location;
    document.getElementById('noticeText').textContent = ich.openTime;

    function renderProjects() {
      const list = document.getElementById('projectListB');
      list.innerHTML = '';
      ich.projects.forEach((p, idx) => {
        const item = document.createElement('div');
        item.className = `project-item ${p.id === selectedProject.id ? 'selected' : ''}`;
        item.innerHTML = `
          <div class="project-info">
            <div class="project-name">${p.name}</div>
            <div class="project-dur">${p.duration}</div>
          </div>
          <div class="project-price">¥${p.price}</div>
        `;
        item.addEventListener('click', () => {
          selectedProject = p;
          renderProjects();
          updateSummary();
        });
        list.appendChild(item);
      });
    }

    function renderDates() {
      const list = document.getElementById('dateList');
      list.innerHTML = '';
      const weekNames = ['日', '一', '二', '三', '四', '五', '六'];
      const today = new Date();
      for (let i = 0; i < 7; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        const dayOfWeek = d.getDay();
        const isMonday = dayOfWeek === 1;
        const dateItem = document.createElement('div');
        dateItem.className = `date-item ${isMonday ? 'disabled' : ''} ${selectedDate && selectedDate.date === d.getDate() ? 'selected' : ''}`;
        dateItem.innerHTML = `
          <span class="date-week">周${weekNames[dayOfWeek]}</span>
          <span class="date-day">${d.getDate()}</span>
          ${isMonday ? '<span class="date-disabled-text">闭馆</span>' : ''}
        `;
        if (!isMonday) {
          dateItem.addEventListener('click', () => {
            selectedDate = { date: d.getDate(), month: d.getMonth() + 1, week: weekNames[dayOfWeek] };
            renderDates();
            updateSummary();
          });
        }
        list.appendChild(dateItem);
      }
      if (!selectedDate) {
        for (let i = 0; i < 7; i++) {
          const d = new Date(today);
          d.setDate(today.getDate() + i);
          if (d.getDay() !== 1) {
            selectedDate = { date: d.getDate(), month: d.getMonth() + 1, week: weekNames[d.getDay()] };
            renderDates();
            break;
          }
        }
      }
    }

    function renderTimes() {
      const list = document.getElementById('timeList');
      list.innerHTML = '';
      timeSlots.forEach(t => {
        const item = document.createElement('div');
        item.className = `time-item ${selectedTime === t ? 'selected' : ''}`;
        item.textContent = t;
        item.addEventListener('click', () => {
          selectedTime = t;
          renderTimes();
          updateSummary();
        });
        list.appendChild(item);
      });
      if (!selectedTime) {
        selectedTime = timeSlots[0];
        renderTimes();
      }
    }

    function updateSummary() {
      document.getElementById('sumProject').textContent = selectedProject.name;
      document.getElementById('sumCount').textContent = count + '人';
      const total = selectedProject.price * count;
      document.getElementById('sumPrice').textContent = '¥' + total;
      document.getElementById('totalPrice').textContent = '¥' + total;
      if (selectedDate && selectedTime) {
        document.getElementById('sumDateTime').textContent = `${selectedDate.month}月${selectedDate.date}日 周${selectedDate.week} ${selectedTime}`;
      }
    }

    document.getElementById('minusBtn').addEventListener('click', () => {
      if (count > 1) {
        count--;
        document.getElementById('countNum').textContent = count;
        updateSummary();
      }
    });

    document.getElementById('plusBtn').addEventListener('click', () => {
      if (count < 10) {
        count++;
        document.getElementById('countNum').textContent = count;
        updateSummary();
      }
    });

    document.getElementById('navBack').addEventListener('click', DM.goBack);

    document.getElementById('submitBtn').addEventListener('click', () => {
      const name = document.getElementById('nameInput').value.trim();
      const phone = document.getElementById('phoneInput').value.trim();
      if (!name) { App.showToast('请输入姓名'); return; }
      if (!phone || !/^1\d{10}$/.test(phone)) { App.showToast('请输入正确的手机号'); return; }
      // 写入 localStorage 持久化
      const total = selectedProject.price * count;
      const now = new Date();
      const bookingYear = now.getFullYear();
      // 根据7天滚动选择定位真实日期
      const today = new Date();
      today.setHours(0,0,0,0);
      let targetDate = null;
      for (let i = 0; i < 7; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        if (d.getMonth() + 1 === selectedDate.month && d.getDate() === selectedDate.date) {
          targetDate = d;
          break;
        }
      }
      const dateStr = targetDate
        ? `${targetDate.getFullYear()}-${String(targetDate.getMonth()+1).padStart(2,'0')}-${String(targetDate.getDate()).padStart(2,'0')}`
        : `${bookingYear}-${String(selectedDate.month).padStart(2,'0')}-${String(selectedDate.date).padStart(2,'0')}`;
      DM.addBooking({
        ichId: ich.id,
        ichName: ich.name,
        studio: ich.studio,
        project: selectedProject.name,
        date: dateStr,
        time: selectedTime,
        count,
        price: total,
        contactName: name,
        contactPhone: phone
      });
      App.showToast('预约成功！已添加至「我的预约」');
      setTimeout(() => {
        DM.goBack();
      }, 1500);
    });

    renderProjects();
    renderDates();
    renderTimes();
    updateSummary();
  }

  DM.onReady(init);
});
