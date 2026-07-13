(function() {
  let _data = null;
  let _ready = false;
  let _listeners = [];

  async function loadData() {
    try {
      const resp = await fetch('data/ich-points.json');
      _data = await resp.json();
    } catch(e) {
      console.warn('Failed to load ich-points.json, using fallback data', e);
      _data = getFallbackData();
    }
    _ready = true;
    _listeners.forEach(fn => fn(_data));
    _listeners = [];
  }

  function onReady(fn) {
    if (_ready) {
      setTimeout(() => fn(_data), 0);
    } else {
      _listeners.push(fn);
    }
  }

  function getFallbackData() {
    return {
      meta: { mapImage: 'images/image_0_yi19x4.jpg', mapRegion: '四川', version: 'fallback' },
      categories: [
        {id:0,name:'全部'},{id:1,name:'传统手工艺'},{id:2,name:'传统音乐'},
        {id:3,name:'传统戏剧'},{id:4,name:'民俗'},{id:5,name:'民间文学'}
      ],
      points: [
        {id:1,name:'蜀锦',character:'锦',level:'world',levelText:'世界级非遗',category:'传统手工艺',
          studio:'蜀锦织造博物馆',location:'成都青羊区',lat:30.66,lng:104.03,
          position:{top:'36%',left:'53%'},pinSize:22,price:68,duration:'2小时',transport:'市区内',
          image:'images/image_0_yi19x4.jpg',
          description:'两千年织锦技艺，花楼机织就经纬乾坤',
          fullDescription:'蜀锦是中国四大名锦之首，始于春秋战国，兴于汉唐。',
          projects:[{id:1,name:'织机观摩讲解',price:68},{id:2,name:'小型织锦体验',price:128},{id:3,name:'蜀锦工作坊（半日）',price:268}],
          openTime:'周二至周日 09:00-17:30（周一闭馆）',story:'蜀锦的故事可以追溯到两千多年前...'},
        {id:2,name:'蜀绣',character:'绣',level:'national',levelText:'国家级非遗',category:'传统手工艺',
          studio:'郝淑萍工作室',location:'成都郫都区',lat:30.75,lng:103.95,
          position:{top:'38%',left:'48%'},pinSize:20,price:88,duration:'2小时',transport:'40min',
          image:'images/image_1_yi19x4.jpg',
          description:'针脚间的芙蓉锦鲤，蜀女指尖千年风雅',
          fullDescription:'蜀绣又名川绣，中国四大名绣之一。',
          projects:[{id:1,name:'针法观摩',price:58},{id:2,name:'手帕绣制体验',price:88},{id:3,name:'蜀绣工作坊（半日）',price:198}],
          openTime:'周二至周日 10:00-18:00',story:'一根丝线可以劈成1/64细...'},
        {id:3,name:'瓷胎竹编',character:'竹',level:'national',levelText:'国家级非遗',category:'传统手工艺',
          studio:'李万东工作室',location:'成都崇州道明镇',lat:30.63,lng:103.67,
          position:{top:'44%',left:'42%'},pinSize:20,active:true,price:55,duration:'3小时',transport:'1.5h',
          image:'images/image_2_yi19x4.jpg',
          description:'慈竹取节，竹丝细如发，依胎而成，五十二道工序方成器',
          fullDescription:'瓷胎竹编是成都崇州独有的传统手工艺品。',
          projects:[{id:1,name:'竹丝劈制观摩',price:55},{id:2,name:'小型竹编体验',price:45},{id:3,name:'竹编工作坊（半日）',price:95}],
          openTime:'周二至周日 09:00-17:00（周一闭馆）',story:'五十二道工序，从一根慈竹开始...'},
        {id:4,name:'川剧',character:'戏',level:'national',levelText:'国家级非遗',category:'传统戏剧',
          studio:'四川省川剧院',location:'成都锦江区',lat:30.65,lng:104.07,
          position:{top:'40%',left:'54%'},pinSize:20,price:120,duration:'2.5小时',transport:'市区内',
          image:'images/image_3_yi19x4.jpg',
          description:'变脸吐火，高腔胡琴，三百年川剧绝活',
          fullDescription:'川剧是四川文化的一大特色。',
          projects:[{id:1,name:'剧目观摩',price:120},{id:2,name:'变脸体验课',price:188},{id:3,name:'川剧彩妆体验',price:288}],
          openTime:'周六至周日 14:00-20:00',story:'变脸的秘密...'}
      ]
    };
  }

  const SAMPLE_ROUTE = {
    title:'蜀地非遗寻访 · 3日', subtitle:'成都出发',
    days:[
      {day:'DAY 1',subtitle:'锦城绣韵',stops:[
        {name:'蜀绣·郝淑萍工作室',time:'9:00 体验2h',transport:'🚗30min',ichId:2},
        {name:'瓷胎竹编·李万东工作室',time:'14:00 体验3h',transport:'🚗1.5h',ichId:3}
      ]},
      {day:'DAY 2',subtitle:'道明竹乡',stops:[
        {name:'青神竹编·非遗工坊',time:'10:00 全天体验',transport:'🚗2h',ichId:7}
      ]},
      {day:'DAY 3',subtitle:'蜀锦归途',stops:[
        {name:'蜀锦织绣博物馆',time:'10:00 体验2h',transport:'🚗40min',ichId:1}
      ]}
    ]
  };

  const CHAT_MESSAGES = [
    {type:'voice',isUser:true,duration:3},
    {type:'text',isUser:true,content:'从成都出发，我喜欢传统手工艺，想安排三天非遗深度游'},
    {type:'text',isUser:false,content:'好的！为你规划了一条蜀地三日非遗寻访路线，串联蜀绣、瓷胎竹编、青神竹编与蜀锦四大非遗，含交通食宿建议 👇'},
    {type:'card',isUser:false,route:SAMPLE_ROUTE}
  ];

  const MY_BOOKINGS = [
    {id:1,ichId:3,ichName:'瓷胎竹编',studio:'李万东工作室',project:'竹丝劈制观摩',date:'2026-07-04',time:'10:30',count:2,price:110,status:'confirmed'},
    {id:2,ichId:2,ichName:'蜀绣',studio:'郝淑萍工作室',project:'手帕绣制体验',date:'2026-07-12',time:'14:00',count:1,price:88,status:'pending'}
  ];

  // ═══════════ localStorage 持久化层 ═══════════
  const STORAGE_KEYS = {
    bookings: 'xunyiji_bookings',
    visits: 'xunyiji_visits',
    medals: 'xunyiji_medals'
  };

  function loadStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch(e) { console.warn('loadStorage failed:', key, e); }
    return fallback;
  }

  function saveStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch(e) { console.warn('saveStorage failed:', key, e); }
  }

  // 预约记录：合并种子数据 + localStorage
  function getAllBookings() {
    const stored = loadStorage(STORAGE_KEYS.bookings, []);
    // 去重（以 id 为准），localStorage 优先
    const storedIds = new Set(stored.map(b => b.id));
    const seedFiltered = MY_BOOKINGS.filter(b => !storedIds.has(b.id));
    return [...stored, ...seedFiltered].sort((a,b) => b.id - a.id);
  }

  function addBooking(booking) {
    const stored = loadStorage(STORAGE_KEYS.bookings, []);
    const all = getAllBookings();
    booking.id = all.length > 0 ? Math.max(...all.map(b => b.id)) + 1 : 1;
    booking.status = 'pending'; // 新预约待工坊确认（B8 状态多态化）
    booking.createTime = new Date().toISOString();
    stored.unshift(booking);
    saveStorage(STORAGE_KEYS.bookings, stored);
    return booking;
  }

  // 取消预约（B8）
  function cancelBooking(bookingId) {
    const stored = loadStorage(STORAGE_KEYS.bookings, []);
    const b = stored.find(x => x.id === bookingId);
    if (b) {
      b.status = 'canceled';
      saveStorage(STORAGE_KEYS.bookings, stored);
    }
    return b;
  }

  // 预约状态自动流转：过期预约标记为已完成（B8）
  function refreshBookingStatuses() {
    const stored = loadStorage(STORAGE_KEYS.bookings, []);
    const today = new Date().toISOString().slice(0, 10);
    let changed = false;
    stored.forEach(b => {
      if ((b.status === 'confirmed' || b.status === 'pending') && b.date && b.date < today) {
        b.status = 'completed';
        changed = true;
      }
    });
    // 种子数据也需处理
    MY_BOOKINGS.forEach(b => {
      if ((b.status === 'confirmed' || b.status === 'pending') && b.date && b.date < today) {
        b.status = 'completed';
      }
    });
    if (changed) saveStorage(STORAGE_KEYS.bookings, stored);
  }

  // 用户信息持久化（B10）
  STORAGE_KEYS.profile = 'xunyiji_profile';
  function getProfile() {
    return loadStorage(STORAGE_KEYS.profile, { nick: '寻遗旅人', avatar: '寻', desc: '记录每一次非遗寻访' });
  }
  function saveProfile(profile) {
    saveStorage(STORAGE_KEYS.profile, profile);
  }

  // 传记草稿生成（B9）
  function generateStoryDraft() {
    const visits = getVisits();
    if (visits.length === 0) return null;
    const points = (_data && _data.points) || getFallbackData().points;
    const spots = visits.slice(0, 5).map(v => {
      const ich = points.find(p => p.id === v.ichId);
      return {
        name: ich ? `${ich.name}·${ich.studio || ''}` : v.ichName,
        image: ich ? ich.image : 'images/image_0_yi19x4.jpg',
        note: ich ? (ich.story || ich.description || '') : '寻访记录',
        date: v.date
      };
    });
    const firstName = spots[0] ? spots[0].name.split('·')[0] : '非遗';
    return {
      title: `寻访札记 · ${visits.length}处非遗足迹`,
      subtitle: `从${firstName}开始的非遗之旅`,
      content: `每一次寻访，都是与千年技艺的一次对话。已完成 ${visits.length} 处非遗的深度体验，记录下每一针一线、每一凿一刻间的温度与匠心。`,
      extraContent: '这些非遗不仅是技艺，更是活着的历史。愿更多人走进工坊，亲手触摸这份传承。',
      spots
    };
  }

  // 寻访记录（用于统计 + 勋章解锁）
  function getVisits() {
    return loadStorage(STORAGE_KEYS.visits, []);
  }

  function addVisit(ichId, ichName) {
    const visits = getVisits();
    if (!visits.find(v => v.ichId === ichId)) {
      visits.push({
        ichId,
        ichName,
        date: new Date().toISOString().slice(0, 10),
        timestamp: Date.now()
      });
      saveStorage(STORAGE_KEYS.visits, visits);
    }
    return visits;
  }

  const MY_STORIES = [{
    id:1, title:'蜀地三日 · 非遗寻访', subtitle:'一针一线间的千年温度',
    cover:'images/image_1_yi19x4.jpg', date:'2026.06.29', views:1200, likes:328,
    content:'从成都出发，三天串联蜀绣、瓷胎竹编、青神竹编、蜀锦织造四大国家级非遗。每一针一线、每一根竹丝，都是千年的温度。',
    extraContent:'三天的行程，从清晨到日暮，每一位传承人都是一部活着的史书。他们手中的技艺，是祖先留给我们最珍贵的礼物。',
    spots:[
      {name:'蜀绣·郝淑萍工作室',image:'images/image_1_yi19x4.jpg',note:'坐下来才知，一幅蜀绣要数月之功。郝老师手把手教我走第一针，芙蓉花在丝线上慢慢绽放……'},
      {name:'瓷胎竹编·李万东工作室',image:'images/image_2_yi19x4.jpg',note:'竹丝细如发，依胎而成。慈竹取节、劈丝刮匀，五十二道工序方成一只茶杯套……'},
      {name:'青神竹编·非遗工坊',image:'images/image_3_yi19x4.jpg',note:'青神的竹子会说话。陈大师劈出的竹丝薄如蝉翼，编出的飞鸟栩栩如生……'}
    ]
  }];

  function getICHById(id, points) {
    const list = points || (_data && _data.points) || [];
    return list.find(i => i.id === parseInt(id));
  }

  function getICHByCategory(name, points) {
    const list = points || (_data && _data.points) || [];
    if (name === '全部') return list;
    return list.filter(i => i.category === name);
  }

  function getQueryParam(name) {
    try {
      const url = new URL(window.location.href);
      return url.searchParams.get(name);
    } catch(e) { return null; }
  }

  function goBack() {
    if (document.referrer && document.referrer.includes(window.location.host)) {
      window.history.back();
    } else {
      window.location.href = 'index.html';
    }
  }

  loadData();

  window.DataModule = {
    onReady,
    get categories() { return _data ? _data.categories : []; },
    get ichList() { return _data ? _data.points : []; },
    get meta() { return _data ? _data.meta : {}; },
    sampleRoute: SAMPLE_ROUTE,
    chatMessages: CHAT_MESSAGES,
    myStories: MY_STORIES,
    getICHById: getICHById,
    getICHByCategory: getICHByCategory,
    getQueryParam,
    goBack,
    // 持久化方法
    getAllBookings,
    addBooking,
    cancelBooking,
    refreshBookingStatuses,
    getVisits,
    addVisit,
    getProfile,
    saveProfile,
    generateStoryDraft,
    loadStorage,
    saveStorage,
    STORAGE_KEYS
  };
})();
