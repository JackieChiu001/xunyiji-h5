document.addEventListener('DOMContentLoaded', () => {
  // ═══════════ 8款勋章数据 ═══════════
  const MEDALS = [
    {
      id: 1, ichId: 1, name: '蜀锦织造', char: '锦',
      level: '世界级非遗', studio: '成都蜀锦织绣博物馆',
      city: '成都', color: '#c8302a', accent: '#f0c860',
      pattern: 'brocade', chainId: 'SC-NFT-0x4A2B...8E7F',
      unlocked: true, date: '2026.06.18'
    },
    {
      id: 2, ichId: 2, name: '蜀绣', char: '绣',
      level: '国家级非遗', studio: '成都蜀绣博物馆',
      city: '成都', color: '#d44a8e', accent: '#f8d860',
      pattern: 'embroidery', chainId: 'SC-NFT-0x7C1D...3B5A',
      unlocked: true, date: '2026.06.22'
    },
    {
      id: 3, ichId: 3, name: '川剧变脸', char: '戏',
      level: '国家级非遗', studio: '蜀风雅韵剧院',
      city: '成都', color: '#b8261e', accent: '#1e1e1e',
      pattern: 'opera', chainId: 'SC-NFT-0x9F3E...6C2D',
      unlocked: true, date: '2026.06.25'
    },
    {
      id: 4, ichId: 5, name: '德格印经', char: '经',
      level: '世界级非遗', studio: '德格印经院',
      city: '甘孜', color: '#8b2c8e', accent: '#e8c830',
      pattern: 'scripture', chainId: 'SC-NFT-0x2B5F...9A4E',
      unlocked: true, date: '2026.06.30'
    },
    {
      id: 5, ichId: 6, name: '藏族唐卡', char: '唐',
      level: '国家级非遗', studio: '甘孜唐卡画院',
      city: '甘孜', color: '#1f6f8c', accent: '#e8a838',
      pattern: 'thangka', chainId: null,
      unlocked: false, date: null
    },
    {
      id: 6, ichId: 9, name: '火把节', char: '火',
      level: '世界级非遗', studio: '西昌火把广场',
      city: '凉山', color: '#e8541a', accent: '#ffc830',
      pattern: 'torch', chainId: null,
      unlocked: false, date: null
    },
    {
      id: 7, ichId: 12, name: '自贡灯会', char: '灯',
      level: '国家级非遗', studio: '自贡彩灯公园',
      city: '自贡', color: '#d8302a', accent: '#ffc830',
      pattern: 'lantern', chainId: null,
      unlocked: false, date: null
    },
    {
      id: 8, ichId: 17, name: '青神竹编', char: '竹',
      level: '国家级非遗', studio: '中国竹编艺术之乡',
      city: '眉山', color: '#3a8050', accent: '#d8c878',
      pattern: 'bamboo', chainId: null,
      unlocked: false, date: null
    }
  ];

  // ═══════════ 勋章SVG生成器 ═══════════
  function buildMedalSVG(medal, size = 120) {
    const unlocked = medal.unlocked;
    const mainColor = unlocked ? medal.color : '#b8b0a4';
    const accentColor = unlocked ? medal.accent : '#9a9288';
    const innerColor = unlocked ? '#fff8e8' : '#e8e2d6';
    const textColor = unlocked ? '#fff' : '#a8a098';
    const dim = unlocked ? 1 : 0.85;

    // 八角星外形点
    const points = [];
    const cx = 60, cy = 60;
    const rOuter = 54, rInner = 46;
    for (let i = 0; i < 16; i++) {
      const r = i % 2 === 0 ? rOuter : rInner;
      const a = (Math.PI / 8) * i - Math.PI / 2;
      points.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
    }
    const starPath = 'M' + points.join(' L') + ' Z';

    // 内圆
    const innerCircle = `<circle cx="60" cy="60" r="38" fill="${innerColor}" opacity="${dim}"/>`;

    // 不同图案
    let patternSVG = '';
    switch (medal.pattern) {
      case 'brocade': // 蜀锦 - 经纬线 + 织纹
        patternSVG = `
          <g opacity="${dim}">
            <path d="M40,45 L80,45 M40,55 L80,55 M40,65 L80,65 M40,75 L80,75" stroke="${accentColor}" stroke-width="1.2" opacity="0.7"/>
            <path d="M45,40 L45,80 M55,40 L55,80 M65,40 L65,80 M75,40 L75,80" stroke="${mainColor}" stroke-width="1.2" opacity="0.5"/>
            <path d="M48,48 Q55,42 62,48 Q69,54 62,60 Q55,66 48,60 Q41,54 48,48 Z" fill="${accentColor}" opacity="0.5"/>
          </g>`;
        break;
      case 'embroidery': // 蜀绣 - 针线 + 花
        patternSVG = `
          <g opacity="${dim}">
            <path d="M40,55 Q50,40 60,52 Q70,64 80,55" fill="none" stroke="${accentColor}" stroke-width="1.5" stroke-linecap="round"/>
            <circle cx="60" cy="52" r="4" fill="${accentColor}" opacity="0.7"/>
            <path d="M55,52 L60,46 M65,52 L60,46 M55,52 L60,58 M65,52 L60,58" stroke="${accentColor}" stroke-width="1" opacity="0.8"/>
            <circle cx="44" cy="68" r="1.5" fill="${mainColor}"/>
            <circle cx="76" cy="68" r="1.5" fill="${mainColor}"/>
          </g>`;
        break;
      case 'opera': // 川剧 - 脸谱
        patternSVG = `
          <g opacity="${dim}">
            <ellipse cx="60" cy="58" rx="16" ry="20" fill="${mainColor}" opacity="0.85"/>
            <path d="M48,55 Q52,48 56,55" fill="none" stroke="${accentColor}" stroke-width="1.5"/>
            <path d="M64,55 Q68,48 72,55" fill="none" stroke="${accentColor}" stroke-width="1.5"/>
            <circle cx="53" cy="55" r="1.8" fill="${accentColor}"/>
            <circle cx="67" cy="55" r="1.8" fill="${accentColor}"/>
            <path d="M54,64 Q60,68 66,64" fill="none" stroke="${accentColor}" stroke-width="1.5"/>
          </g>`;
        break;
      case 'scripture': // 印经院 - 经文卷
        patternSVG = `
          <g opacity="${dim}">
            <rect x="42" y="48" width="36" height="24" rx="2" fill="${accentColor}" opacity="0.85"/>
            <line x1="48" y1="54" x2="72" y2="54" stroke="${innerColor}" stroke-width="1"/>
            <line x1="48" y1="58" x2="72" y2="58" stroke="${innerColor}" stroke-width="1"/>
            <line x1="48" y1="62" x2="72" y2="62" stroke="${innerColor}" stroke-width="1"/>
            <line x1="48" y1="66" x2="68" y2="66" stroke="${innerColor}" stroke-width="1"/>
            <circle cx="60" cy="78" r="2" fill="${accentColor}"/>
          </g>`;
        break;
      case 'thangka': // 唐卡 - 莲花
        patternSVG = `
          <g opacity="${dim}">
            <path d="M60,75 Q60,55 60,45" stroke="${accentColor}" stroke-width="1.5"/>
            <path d="M60,48 Q48,52 48,62 Q48,72 60,68 Q72,72 72,62 Q72,52 60,48 Z" fill="${mainColor}" opacity="0.6"/>
            <circle cx="60" cy="58" r="3" fill="${accentColor}"/>
            <path d="M52,80 L68,80" stroke="${accentColor}" stroke-width="1.5"/>
          </g>`;
        break;
      case 'torch': // 火把节 - 火焰
        patternSVG = `
          <g opacity="${dim}">
            <rect x="56" y="58" width="8" height="20" fill="${accentColor}" opacity="0.9"/>
            <path d="M60,58 Q50,48 56,38 Q60,44 60,40 Q64,44 64,38 Q70,48 60,58 Z" fill="${mainColor}" opacity="0.85"/>
            <path d="M60,52 Q54,46 58,40 Q60,44 60,42 Q62,44 62,40 Q66,46 60,52 Z" fill="${accentColor}" opacity="0.9"/>
          </g>`;
        break;
      case 'lantern': // 灯会 - 彩灯
        patternSVG = `
          <g opacity="${dim}">
            <ellipse cx="60" cy="60" rx="16" ry="18" fill="${mainColor}" opacity="0.8"/>
            <path d="M48,52 L72,52 M48,68 L72,68" stroke="${accentColor}" stroke-width="1.5"/>
            <line x1="60" y1="42" x2="60" y2="48" stroke="${accentColor}" stroke-width="1.5"/>
            <line x1="60" y1="72" x2="60" y2="80" stroke="${accentColor}" stroke-width="1.5"/>
            <path d="M56,80 L64,80" stroke="${accentColor}" stroke-width="1.5"/>
            <text x="60" y="64" text-anchor="middle" font-size="11" fill="${accentColor}" font-family="serif" font-weight="bold">福</text>
          </g>`;
        break;
      case 'bamboo': // 竹编 - 竹叶
        patternSVG = `
          <g opacity="${dim}">
            <path d="M48,76 Q56,52 64,40" stroke="${accentColor}" stroke-width="2" fill="none" stroke-linecap="round"/>
            <path d="M56,58 Q48,54 46,46 Q56,48 58,56 Z" fill="${mainColor}" opacity="0.7"/>
            <path d="M62,48 Q70,44 72,36 Q64,40 60,48 Z" fill="${mainColor}" opacity="0.7"/>
            <path d="M52,68 Q44,66 42,58 Q52,60 54,66 Z" fill="${mainColor}" opacity="0.6"/>
            <line x1="44" y1="76" x2="72" y2="76" stroke="${accentColor}" stroke-width="0.8" opacity="0.5"/>
          </g>`;
        break;
    }

    // 中心字符
    const charText = unlocked
      ? `<text x="60" y="${medal.pattern === 'lantern' ? 96 : 96}" text-anchor="middle" font-size="11" fill="${mainColor}" font-family="serif" font-weight="700" opacity="0.9">${medal.name}</text>`
      : `<text x="60" y="96" text-anchor="middle" font-size="11" fill="${textColor}" font-family="serif" font-weight="600" opacity="0.7">${medal.name}</text>`;

    // 未解锁的锁标
    const lockIcon = !unlocked
      ? `<g opacity="0.65" transform="translate(46,38)">
          <rect x="0" y="6" width="28" height="20" rx="3" fill="${mainColor}"/>
          <path d="M5,6 L5,3 Q5,-2 14,-2 Q23,-2 23,3 L23,6" fill="none" stroke="${mainColor}" stroke-width="2"/>
          <circle cx="14" cy="16" r="2.5" fill="${innerColor}"/>
        </g>`
      : '';

    return `<svg viewBox="0 0 120 120" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="grad${medal.id}" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stop-color="${mainColor}" stop-opacity="1"/>
          <stop offset="100%" stop-color="${mainColor}" stop-opacity="${unlocked ? 0.75 : 0.5}"/>
        </radialGradient>
        <filter id="shadow${medal.id}">
          <feGaussianBlur stdDeviation="1.5"/>
          <feOffset dx="0" dy="2"/>
        </filter>
      </defs>
      <path d="${starPath}" fill="url(#grad${medal.id})" stroke="${accentColor}" stroke-width="1.5" opacity="${unlocked ? 1 : 0.65}"/>
      <path d="${starPath}" fill="none" stroke="${unlocked ? '#fff' : '#c8c0b4'}" stroke-width="0.6" opacity="0.4" transform="scale(0.93) translate(4.5,4.5)"/>
      ${innerCircle}
      ${patternSVG}
      ${lockIcon}
      ${charText}
      ${unlocked ? `<circle cx="60" cy="60" r="40" fill="none" stroke="${accentColor}" stroke-width="0.8" opacity="0.5" stroke-dasharray="2,3"/>` : ''}
    </svg>`;
  }

  // ═══════════ 渲染九宫格 ═══════════
  const grid = document.getElementById('medalsGrid');
  const unlockedCount = document.getElementById('unlockedCount');

  function renderGrid() {
    grid.innerHTML = '';
    let count = 0;
    MEDALS.forEach(medal => {
      if (medal.unlocked) count++;
      const cell = document.createElement('div');
      cell.className = `medal-cell ${medal.unlocked ? 'unlocked' : 'locked'}`;
      cell.innerHTML = `
        <div class="medal-svg">${buildMedalSVG(medal, 108)}</div>
        <div class="medal-name">${medal.name}</div>
        <div class="medal-level">${medal.level}</div>
        ${medal.unlocked
          ? `<div class="medal-chain-id">${medal.chainId}</div>`
          : `<div class="medal-locked-tip">寻访解锁</div>`}
      `;
      cell.addEventListener('click', () => openMedalDetail(medal));
      grid.appendChild(cell);
    });
    unlockedCount.textContent = count;
  }

  // ═══════════ 勋章详情弹窗 ═══════════
  const modal = document.getElementById('medalDetailModal');
  const modalBody = document.getElementById('medalDetailBody');
  const modalClose = document.getElementById('medalDetailClose');

  function openMedalDetail(medal) {
    const statusText = medal.unlocked
      ? `<div class="detail-status unlocked">已点亮</div>`
      : `<div class="detail-status locked">未解锁</div>`;

    const chainInfo = medal.unlocked
      ? `<div class="detail-chain">
          <div class="chain-row"><span class="chain-key">区块链编号</span><span class="chain-val">${medal.chainId}</span></div>
          <div class="chain-row"><span class="chain-key">获得时间</span><span class="chain-val">${medal.date}</span></div>
          <div class="chain-row"><span class="chain-key">链上状态</span><span class="chain-val verified">✓ 已固化 · 永久持有</span></div>
        </div>`
      : `<div class="detail-chain">
          <div class="chain-tip">完成 ${medal.name} 寻访体验后，自动获得该勋章并上链固化</div>
        </div>`;

    const benefitInfo = medal.unlocked
      ? `<div class="detail-benefit">
          <div class="benefit-icon">8折</div>
          <div class="benefit-info">
            <div class="benefit-title">${medal.studio} 专属权益</div>
            <div class="benefit-desc">凭此勋章至工作室消费享8折优惠</div>
          </div>
        </div>`
      : '';

    modalBody.innerHTML = `
      <div class="detail-medal-wrap">${buildMedalSVG(medal, 160)}</div>
      <div class="detail-name">${medal.name}</div>
      <div class="detail-level">${medal.level} · ${medal.city}</div>
      ${statusText}
      <div class="detail-studio">
        <div class="studio-label">对应工作室</div>
        <div class="studio-name">${medal.studio}</div>
      </div>
      ${chainInfo}
      ${benefitInfo}
    `;
    modal.classList.add('show');
  }

  function closeMedalDetail() {
    modal.classList.remove('show');
  }

  modalClose.addEventListener('click', closeMedalDetail);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeMedalDetail();
  });

  // 渲染
  App.renderTabBar(2);
  renderGrid();
});
