document.addEventListener('DOMContentLoaded', () => {
  const DM = window.DataModule;

  const filterListEl = document.getElementById('filterList');
  const mapContainer = document.getElementById('mapContainer');
  const mapWorld = document.getElementById('mapWorld');
  const cardContent = document.getElementById('cardContent');
  const bookBtn = document.getElementById('bookBtn');
  const mapBg = document.querySelector('.map-bg');
  const zoomInBtn = document.getElementById('zoomIn');
  const zoomOutBtn = document.getElementById('zoomOut');
  const zoomResetBtn = document.getElementById('zoomReset');
  const mapHint = document.getElementById('mapHint');
  const detailCard = document.getElementById('detailCard');

  const NAT_W = 1536;
  const NAT_H = 2048;

  let projection = null;
  let allPoints = [];
  let categories = [];
  let activeCategoryIndex = 0;
  let filteredList = [];
  let selectedICH = null;

  const MIN_SCALE = 1;
  const MAX_SCALE = 8;
  const ZOOM_STEP = 0.6;
  let scale = 1;
  let tx = 0;
  let ty = 0;

  let baseW = 0;
  let baseH = 0;
  let baseOffsetX = 0;
  let baseOffsetY = 0;

  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragStartTx = 0;
  let dragStartTy = 0;
  let dragMoved = false;

  let pinchDist = 0;
  let pinchStartScale = 1;
  let pinchCenterX = 0;
  let pinchCenterY = 0;
  let isPinching = false;

  function lonLatToMerc(lng, lat) {
    const x = lng * 20037508.34 / 180;
    let y = Math.log(Math.tan((90 + lat) * Math.PI / 360)) / (Math.PI / 180);
    y = y * 20037508.34 / 180;
    return { x, y };
  }

  function lonLatToWorldPx(lng, lat) {
    if (!projection) return { x: 0, y: 0 };
    const merc = lonLatToMerc(lng, lat);
    const trans = projection.transform;
    const mb = projection.merc_bbox;
    const nx = (merc.x - mb.min_x) * trans.scale + trans.offset_x;
    const ny = NAT_H - ((merc.y - mb.min_y) * trans.scale + trans.offset_y);
    return {
      x: (nx / NAT_W) * baseW,
      y: (ny / NAT_H) * baseH
    };
  }

  async function loadProjection() {
    try {
      const resp = await fetch('data/map-projection.json');
      projection = await resp.json();
    } catch (e) {
      projection = {
        merc_bbox: { min_x: 10836963, max_x: 12083340, min_y: 3004763, max_y: 4070833 },
        size: { w: NAT_W, h: NAT_H },
        transform: { scale: 0.00120028, offset_x: 20, offset_y: 384.2 }
      };
    }
  }

  function init(data) {
    allPoints = data.points;
    categories = data.categories;
    filteredList = allPoints;
    selectedICH = allPoints.find(p => p.active) || allPoints[0];
    renderCategories();
    setupSearch();
    loadProjection().then(() => {
      waitForMapInit();
    });
    renderDetailCard();
  }

  // ====== 搜索功能 ======
  let searchKeyword = '';
  const searchInput = document.getElementById('searchInput');

  function applyFilters() {
    const cat = categories[activeCategoryIndex];
    let list = DM.getICHByCategory(cat.name, allPoints);
    if (searchKeyword) {
      const kw = searchKeyword.toLowerCase();
      list = list.filter(p =>
        (p.name && p.name.toLowerCase().includes(kw)) ||
        (p.shortName && p.shortName.toLowerCase().includes(kw)) ||
        (p.studio && p.studio.toLowerCase().includes(kw)) ||
        (p.description && p.description.toLowerCase().includes(kw)) ||
        (p.location && p.location.toLowerCase().includes(kw))
      );
    }
    filteredList = list;
    // 搜索空态提示（B6）
    let emptyEl = document.getElementById('searchEmpty');
    if (filteredList.length === 0 && searchKeyword) {
      if (!emptyEl) {
        emptyEl = document.createElement('div');
        emptyEl.id = 'searchEmpty';
        emptyEl.className = 'search-empty';
        emptyEl.innerHTML = `<div class="search-empty-icon">🔍</div><div class="search-empty-text">未找到"${searchKeyword}"相关非遗<br>试试其他关键词</div>`;
        mapContainer.appendChild(emptyEl);
      } else {
        emptyEl.querySelector('.search-empty-text').innerHTML = `未找到"${searchKeyword}"相关非遗<br>试试其他关键词`;
        emptyEl.style.display = 'block';
      }
    } else if (emptyEl) {
      emptyEl.style.display = 'none';
    }
    if (filteredList.length > 0 && !filteredList.find(i => i.id === selectedICH.id)) {
      selectedICH = filteredList[0];
    }
    renderMapMarkers();
    renderDetailCard();
  }

  function setupSearch() {
    if (!searchInput) return;
    let debounceTimer = null;
    searchInput.addEventListener('input', (e) => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        searchKeyword = e.target.value.trim();
        applyFilters();
      }, 250);
    });
    // 清空时恢复
    searchInput.addEventListener('search', () => {
      searchKeyword = '';
      applyFilters();
    });
  }

  function waitForMapInit() {
    if (mapBg && mapBg.complete && mapBg.naturalWidth > 0) {
      onMapReady();
    } else if (mapBg) {
      mapBg.addEventListener('load', onMapReady);
      mapBg.addEventListener('error', onMapReady);
    } else {
      onMapReady();
    }
  }

  function calcBaseLayout() {
    const cRect = mapContainer.getBoundingClientRect();
    const cw = cRect.width;
    const ch = cRect.height;
    const s = Math.min(cw / NAT_W, ch / NAT_H);
    baseW = NAT_W * s;
    baseH = NAT_H * s;
    baseOffsetX = (cw - baseW) * 0.5;
    baseOffsetY = (ch - baseH) * 0.5;
    return { cw, ch };
  }

  function layoutMap() {
    const { cw, ch } = calcBaseLayout();
    mapWorld.style.width = baseW + 'px';
    mapWorld.style.height = baseH + 'px';
    mapWorld.style.left = baseOffsetX + 'px';
    mapWorld.style.top = baseOffsetY + 'px';
    renderMapMarkers();
  }

  function onMapReady() {
    setupInteraction();
    layoutMap();
    resetView();
    setTimeout(() => { mapHint.classList.add('fade'); }, 2500);
  }

  function renderCategories() {
    filterListEl.innerHTML = '';
    categories.forEach((cat, idx) => {
      const item = document.createElement('div');
      item.className = `filter-item ${idx === activeCategoryIndex ? 'active' : ''}`;
      item.textContent = cat.name;
      item.addEventListener('click', () => onCategoryTap(idx));
      filterListEl.appendChild(item);
    });
  }

  // ====== 聚合算法（动态阈值，随缩放级别调整） ======
  function computeClusters() {
    const pinPositions = filteredList.map(ich => {
      const pos = lonLatToWorldPx(ich.lng, ich.lat);
      return { ich, x: pos.x, y: pos.y };
    });

    // 世界坐标系下的聚合阈值：缩放越小阈值越大（聚合越多）
    // 屏幕上期望最小间距 55px -> 世界坐标 55/scale
    const clusterThreshold = 55 / scale;
    const clusters = [];
    const assigned = new Set();

    pinPositions.forEach((pp, i) => {
      if (assigned.has(i)) return;
      const cluster = { points: [pp], cx: pp.x, cy: pp.y };
      assigned.add(i);

      pinPositions.forEach((qp, j) => {
        if (assigned.has(j)) return;
        const dx = qp.x - cluster.cx;
        const dy = qp.y - cluster.cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < clusterThreshold) {
          cluster.points.push(qp);
          assigned.add(j);
          const n = cluster.points.length;
          cluster.cx = cluster.cx * (n - 1) / n + qp.x / n;
          cluster.cy = cluster.cy * (n - 1) / n + qp.y / n;
        }
      });

      clusters.push(cluster);
    });

    return clusters;
  }

  // 标签显示策略：根据缩放级别决定是否显示文字
  function shouldShowLabel(ich) {
    if (ich.id === selectedICH.id) return true; // 选中的始终显示
    if (scale >= 4) return true; // 高缩放：全部显示
    if (scale >= 2.5 && (ich.level === 'world' || ich.level === 'national')) return true; // 中缩放：仅世界级/国家级
    return false; // 低缩放：不显示
  }

  function renderMapMarkers() {
    mapWorld.querySelectorAll('.pin-marker, .cluster-marker').forEach(p => p.remove());

    const clusters = computeClusters();
    // 缩放 < 2 时聚合，>= 2 时展开为独立点位
    const showClusters = scale < 2;

    clusters.forEach(cluster => {
      if (showClusters && cluster.points.length > 1) {
        const el = document.createElement('div');
        el.className = 'cluster-marker';
        el.style.left = cluster.cx + 'px';
        el.style.top = cluster.cy + 'px';
        el.innerHTML = `<div class="cluster-bubble">${cluster.points.length}</div>`;
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          if (dragMoved) { dragMoved = false; return; }
          // 点击聚合气泡 -> 放大到该区域
          const rect = mapContainer.getBoundingClientRect();
          const screenX = rect.left + baseOffsetX + cluster.cx * scale + tx;
          const screenY = rect.top + baseOffsetY + cluster.cy * scale + ty;
          setScale(Math.min(MAX_SCALE, Math.max(2.5, scale + 1.2)), screenX, screenY);
        });
        mapWorld.appendChild(el);
      } else {
        cluster.points.forEach(pp => {
          const ich = pp.ich;
          const pin = document.createElement('div');
          pin.className = `pin-marker ${ich.id === selectedICH.id ? 'active' : ''}`;
          pin.dataset.id = ich.id;
          pin.style.left = pp.x + 'px';
          pin.style.top = pp.y + 'px';
          const sz = (ich.pinSize || 16) * (NAT_W / 768);
          const showLabel = shouldShowLabel(ich);
          pin.innerHTML = `
            <div class="pin-wrapper">
              <div class="pin-dot ${ich.level}" style="width:${sz}px;height:${sz}px;">
                <div class="pin-inner"></div>
              </div>
              <div class="pin-arrow ${ich.level}"></div>
              ${showLabel ? `<div class="pin-label">${ich.shortName || ich.name}</div>` : ''}
            </div>
          `;
          pin.addEventListener('click', (e) => {
            e.stopPropagation();
            if (dragMoved) { dragMoved = false; return; }
            onPinTap(ich);
          });
          mapWorld.appendChild(pin);
        });
      }
    });
  }

  function applyTransform() {
    mapWorld.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
  }

  function clampPosition() {
    const { cw, ch } = calcBaseLayout();
    const scaledW = baseW * scale;
    const scaledH = baseH * scale;
    const worldL = baseOffsetX;
    const worldT = baseOffsetY;

    if (scale <= 1.01) {
      tx = 0;
      ty = 0;
      return;
    }

    const minL = cw - scaledW - worldL;
    const maxL = -worldL;
    tx = Math.min(maxL, Math.max(minL, tx));

    const minT = ch - scaledH - worldT;
    const maxT = -worldT;
    ty = Math.min(maxT, Math.max(minT, ty));
  }

  function setScale(newScale, cx, cy) {
    newScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, newScale));
    const rect = mapContainer.getBoundingClientRect();
    const ax = (cx - rect.left - baseOffsetX - tx) / scale;
    const ay = (cy - rect.top - baseOffsetY - ty) / scale;
    scale = newScale;
    tx = cx - rect.left - baseOffsetX - ax * scale;
    ty = cy - rect.top - baseOffsetY - ay * scale;
    clampPosition();
    applyTransform();
    updateZoomButtons();
    renderMapMarkers();
  }

  function resetView() {
    scale = 1;
    tx = 0;
    ty = 0;
    clampPosition();
    applyTransform();
    updateZoomButtons();
    renderMapMarkers();
  }

  function updateZoomButtons() {
    zoomInBtn.style.opacity = scale >= MAX_SCALE ? '0.4' : '1';
    zoomOutBtn.style.opacity = scale <= MIN_SCALE ? '0.4' : '1';
  }

  function renderDetailCard() {
    if (!selectedICH) return;
    document.getElementById('thumbChar').textContent = selectedICH.character;
    document.getElementById('ichLevel').textContent = selectedICH.levelText;
    document.getElementById('ichName').textContent = selectedICH.name;
    document.getElementById('ichDesc').textContent = selectedICH.description;
    // 更新选中态
    mapWorld.querySelectorAll('.pin-marker').forEach(p => {
      p.classList.toggle('active', parseInt(p.dataset.id) === selectedICH.id);
    });
  }

  function onCategoryTap(idx) {
    activeCategoryIndex = idx;
    renderCategories();
    applyFilters();
  }

  function onPinTap(ich) {
    selectedICH = ich;
    renderMapMarkers();
    renderDetailCard();
  }

  // ====== 卡片点击跳转详情 ======
  cardContent.addEventListener('click', () => {
    if (!selectedICH || dragMoved) return;
    location.href = `detail.html?id=${selectedICH.id}`;
  });

  bookBtn.addEventListener('click', () => {
    if (!selectedICH) return;
    location.href = `booking.html?id=${selectedICH.id}`;
  });

  // ====== 按钮事件绑定 ======
  document.querySelectorAll('.action-btn.gold').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      App.openStoryPlayer(selectedICH);
    });
  });

  document.querySelectorAll('.action-btn.red').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      App.openVideoPlayer(selectedICH);
    });
  });

  // ====== 缩放按钮 ======
  zoomInBtn.addEventListener('click', () => {
    const rect = mapContainer.getBoundingClientRect();
    setScale(scale + ZOOM_STEP, rect.left + rect.width / 2, rect.top + rect.height / 2);
  });
  zoomOutBtn.addEventListener('click', () => {
    const rect = mapContainer.getBoundingClientRect();
    setScale(scale - ZOOM_STEP, rect.left + rect.width / 2, rect.top + rect.height / 2);
  });
  zoomResetBtn.addEventListener('click', resetView);

  // ====== 触摸/鼠标交互 ======
  function getEventPoint(e) {
    if (e.touches && e.touches.length > 0) {
      return { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
    return { x: e.clientX, y: e.clientY };
  }

  function getTouchDist(e) {
    if (e.touches && e.touches.length >= 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      return Math.sqrt(dx * dx + dy * dy);
    }
    return 0;
  }

  function getTouchCenter(e) {
    if (e.touches && e.touches.length >= 2) {
      return {
        x: (e.touches[0].clientX + e.touches[1].clientX) / 2,
        y: (e.touches[0].clientY + e.touches[1].clientY) / 2
      };
    }
    return getEventPoint(e);
  }

  function setupInteraction() {
    mapContainer.addEventListener('touchstart', onTouchStart, { passive: false });
    mapContainer.addEventListener('touchmove', onTouchMove, { passive: false });
    mapContainer.addEventListener('touchend', onTouchEnd, { passive: false });

    mapContainer.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    mapContainer.addEventListener('wheel', onWheel, { passive: false });

    mapContainer.addEventListener('dblclick', (e) => {
      e.preventDefault();
      if (scale >= MAX_SCALE - 0.01) {
        resetView();
      } else {
        setScale(scale + ZOOM_STEP, e.clientX, e.clientY);
      }
    });
  }

  function onTouchStart(e) {
    if (e.touches.length === 2) {
      isPinching = true;
      isDragging = false;
      pinchDist = getTouchDist(e);
      pinchStartScale = scale;
      const c = getTouchCenter(e);
      pinchCenterX = c.x;
      pinchCenterY = c.y;
      mapHint.classList.remove('fade');
      setTimeout(() => { if (!isDragging && !isPinching) mapHint.classList.add('fade'); }, 1500);
    } else if (e.touches.length === 1) {
      isPinching = false;
      isDragging = true;
      dragMoved = false;
      const p = getEventPoint(e);
      dragStartX = p.x;
      dragStartY = p.y;
      dragStartTx = tx;
      dragStartTy = ty;
    }
  }

  function onTouchMove(e) {
    e.preventDefault();
    if (isPinching && e.touches.length >= 2) {
      const d = getTouchDist(e);
      if (pinchDist > 0) {
        const newScale = pinchStartScale * (d / pinchDist);
        setScale(newScale, pinchCenterX, pinchCenterY);
      }
    } else if (isDragging && e.touches.length === 1) {
      const p = getEventPoint(e);
      const dx = p.x - dragStartX;
      const dy = p.y - dragStartY;
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) dragMoved = true;
      tx = dragStartTx + dx;
      ty = dragStartTy + dy;
      clampPosition();
      applyTransform();
    }
  }

  function onTouchEnd(e) {
    if (e.touches.length === 0) {
      isPinching = false;
      isDragging = false;
      setTimeout(() => { dragMoved = false; }, 50);
      onDragEnd();
    } else if (e.touches.length === 1) {
      isPinching = false;
      isDragging = true;
      dragMoved = false;
      const p = getEventPoint(e);
      dragStartX = p.x;
      dragStartY = p.y;
      dragStartTx = tx;
      dragStartTy = ty;
    }
  }

  function onMouseDown(e) {
    isDragging = true;
    dragMoved = false;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    dragStartTx = tx;
    dragStartTy = ty;
    mapContainer.style.cursor = 'grabbing';
  }

  function onMouseMove(e) {
    if (!isDragging) return;
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) dragMoved = true;
    tx = dragStartTx + dx;
    ty = dragStartTy + dy;
    clampPosition();
    applyTransform();
  }

  function onMouseUp() {
    isDragging = false;
    mapContainer.style.cursor = '';
    setTimeout(() => { dragMoved = false; }, 50);
    onDragEnd();
  }

  function onWheel(e) {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -ZOOM_STEP * 0.6 : ZOOM_STEP * 0.6;
    setScale(scale + delta, e.clientX, e.clientY);
  }

  // 拖拽结束时重新计算聚合
  let dragEndTimer = null;
  function onDragEnd() {
    clearTimeout(dragEndTimer);
    dragEndTimer = setTimeout(() => {
      renderMapMarkers();
    }, 100);
  }

  window.addEventListener('resize', () => {
    if (filteredList.length > 0) {
      layoutMap();
      clampPosition();
      applyTransform();
    }
  });

  // ESC 关闭弹窗
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      App.closeMediaPlayer();
    }
  });

  DM.onReady(init);
  App.renderTabBar(0);
});
