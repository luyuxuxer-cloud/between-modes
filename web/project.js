(() => {
'use strict';
const root = document.getElementById('between-project');
if (!root || root.dataset.projectReady) return;
root.dataset.projectReady = 'true';
const $ = (selector) => root.querySelector(selector);
const $$ = (selector) => Array.from(root.querySelectorAll(selector));
const t = (pair) => pair[state.lang === 'zh' ? 1 : 0];
const media = (key) => `media/${key}.webp`;
const num = (value) => String(value).padStart(2, '0');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const viewer = $('#project-viewer');
const coverView = $('#cover-view');
const alternateCover = $('#cover-image-alt');
const gallery = $('#space-gallery');
const galleryIndex = $('.space-index');
const galleryRotation = { visible:false, hovered:false, paused:false, timer:0 };

function storedLanguage() {
  try {
    const saved = localStorage.getItem('between-language');
    if (saved === 'zh' || saved === 'en') return saved;
  } catch {}
  return document.documentElement.lang.toLowerCase().startsWith('zh') ? 'zh' : 'en';
}

const state = {
  lang: storedLanguage(), cover: 0, coverHover: false, task: 0, method: 0,
  need: 0, floor: 'l1', space: 1, viewer: null, viewReturn: null,
};
const assetZoom = (asset, title) => showViewer({ type: 'image', asset, title });
const spaceById = (id) => project.spaces.find((space) => space.id === id);
const button = (label, attrs = '', classes = '') => `<button type="button" class="${classes}" ${attrs}>${label}</button>`;
const image = (asset, alt, lazy = true) => `<img src="${media(asset)}" alt="${alt}" ${lazy ? 'loading="lazy"' : ''} decoding="async">`;
const sourceLink = (label, url) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;

const project = {
  cover:[
    {image:'atrium',label:['Lounge view','休息区视角'],caption:['Shared atrium · View from the lounge','共享中庭 · 从休息区看向楼梯与滑梯'],alt:['A cobalt spiral staircase and a red slide join the two levels of the shared atrium.','钴蓝色旋转楼梯与红色滑梯连接共享中庭的两层。']},
    {image:'atrium-side',label:['Across the atrium','中庭对侧'],caption:['Shared atrium · Looking across both levels','共享中庭 · 从对侧看双层空间'],alt:['From the opposite side, the spiral stair and slide stand between shared seating and the upper gallery.','从对侧看，旋转楼梯和滑梯位于共享座席与二层走廊之间。']}
  ],
  task: [
    { label:['Hand it to AI','交给 AI'], status:['Test started','测试已开始'], title:['Send a test to the agent.','把测试任务交给 AI。'], text:['The developer starts a test and lets the agent run it.','研发人员把一组测试交给智能体执行。'], image:'office', caption:['L1 · Open workplace','一层 · 开放办公'] },
    { label:['Step away','暂离工位'], status:['The test keeps running','AI 仍在运行'], title:['Leave the desk for a while.','趁测试运行，暂时离开工位。'], text:['While the agent runs the test, the developer can take a break, talk to someone or work on something else.','趁智能体仍在跑测试，人可以去休息、和同事聊几句，或者先处理别的事。'], image:'community', caption:['L1 · Community interaction','一层 · 社区交往'] },
    { label:['Return to review','返回核对'], status:['Result available','结果已返回'], title:['Come back to check the result.','回来核对测试结果。'], text:['Check which tests passed, inspect exceptions and decide what needs a closer look or a team discussion.','回来检查哪些测试通过、异常出在哪里，再决定是否需要进一步排查或请团队一起判断。'], image:'private', caption:['L2 · Individual review','二层 · 独立审核'] }
  ],
  studies: [
    { title:['How developers switch tasks','开发者如何切换任务'], author:'Chou et al. · 2026 · Fig. 3', asset:'chou', url:'https://arxiv.org/html/2610.33588v1#S4.F3', source:['Workplace shadowing · Preprint','工作跟踪 · 预印本'], reading:['Squares are prompts. Circles are observed monitoring, checking or approval. The chart shows three illustrative 12-minute excerpts.','方块表示发出指令，圆点表示观察到的查看、监控或确认。原图给出三位开发者各 12 分钟的示例。'], inference:['Design inference: allow for quick exchanges between periods of checking and deliberation. The observation tracks tasks, with no physical layout measured.','设计推论：给短时交流和独立核对各自留出合适的位置。原研究记录的是任务过程，未测量物理空间布局。'], detail:['Open the original figure','打开研究原图'] },
    { title:['How a setting fits the task','环境如何匹配不同任务'], author:'Hoendervanger et al. · 2019 · Fig. 2a', asset:'fit', url:'https://pure.rug.nl/ws/files/94911495/68016429_4899523_1_s2_0_S0272494419302129_main.pdf#page=6', source:['Field study · Journal of Environmental Psychology','现场研究 · 环境心理学期刊'], figureTitle:['High-complexity tasks','高复杂度任务'], reading:['In this study, participants rated private settings as a better fit for high-complexity work than open settings. The horizontal axis represents individual privacy needs.','在这项研究中，参与者认为私密环境比开放环境更适合复杂任务。横轴表示个人隐私需求。'], inference:['Design inference: offer degrees of enclosure so people can choose a setting for the work at hand.','设计推论：布置不同围合程度的工位，让人可以按当前任务选择。'], detail:['Open the original figure','打开研究原图'] }
  ],
  roleNeeds:[
    [['Product & operations','产品与运营'],['Align quickly with colleagues.','需要和同事快速对齐。']],
    [['Design','设计'],['View, compare and discuss options together.','一起看、比较和讨论方案。']],
    [['Engineering & QA','研发与测试'],['Investigate independently and ask a colleague when needed.','需要独立排查，也要方便找同事确认。']]
  ],
  method:[
    [['Role','岗位'],['Start with an actual role. Here, an engineer or tester must make sense of an automated result.','从具体岗位出发。这里以需要理解自动化结果的研发或测试人员为例。']],
    [['Task','任务'],['Identify a specific task: running tests, then reading the exceptions.','确定具体任务：运行测试，再查看异常项。']],
    [['AI involvement','AI 介入'],['Trace the handoff. The agent runs the tests and returns a result for a person to review.','跟踪人机交接：智能体运行测试，再返回结果给人核对。']],
    [['Behavior & need','行为与需求'],['While a task runs, someone may step away or talk with a colleague. Reading the result calls for a quieter place; a joint decision calls for a shared surface.','任务运行时，人可以暂时离开屏幕或与同事交流。回来看结果需要更安静的位置，共同判断则需要能一起看资料的桌面。']],
    [['Spatial response','空间回应'],['Give these needs different places in the same plan. The three studies below link to examples of where they are addressed.','在同一套平面里为三类需求安排不同去处。下方三组轴测各连到一处设计实例。']]
  ],
  needs:[
    {title:['Off-screen activities','离屏活动'],image:'need-offscreen',space:6,
      cue:['Think · Connect · Rest · Play · Move','思考 · 交流 · 休息 · 娱乐 · 轻运动'],
      detail:['Between tasks, step away from the screen. Face-to-face booths and pedal desks on level 1 make room for a conversation or a little movement.','在任务间隙离开屏幕。一层社区交往区用面对面的卡座和踏板工位，给交谈和轻活动留出位置。']},
    {title:['Individual review','独立审核'],image:'need-review',space:1,
      cue:['Check · Evaluate · Take over','核验 · 判断 · 接管'],
      detail:['When the result comes back, check it somewhere with fewer interruptions. The window-side workstations on level 2 offer a more private setting.','结果回来后，可以去干扰更少的地方核对。二层窗边的独立工位为这类工作提供更私密的环境。']},
    {title:['Team collaboration','团队协作'],image:'need-team',space:4,
      cue:['Discuss · Co-create · Decide','讨论 · 共创 · 决策'],
      detail:['When the decision needs more than one person, bring the result to the shared display and six-seat table on level 2.','需要共同判断时，把结果带到二层共创区。团队可以围着六人桌和共享展示面一起看。']}
  ],
  precedents:[
    {name:'Second Home',place:['Spitalfields · London','伦敦 · Spitalfields'],note:['Organic boundaries and colour encourage informal contact.','通过有机边界和色彩支持非正式交流。'],page:19,url:'https://secondhome.io/coworking-space-london/east-london/'},
    {name:'WeWork Weihai Road',place:['Linehouse · Shanghai','Linehouse · 上海'],note:['A shared hub extends the workplace into social space.','以共享核心连接办公与社交。'],page:20,url:'https://linehousedesign.com/project/wework-weihai-road/'},
    {name:'Steelcase',place:['AI-ready workplaces','面向 AI 的办公空间'],note:['Different degrees of enclosure help people move between modes of work.','用不同围合程度承接工作模式切换。'],page:21,url:'https://www.steelcase.com/research/articles/topics/learning/four-new-designs-for-ai-ready-workplaces/'}
  ],
  plans:{
    existing:{label:['Existing','现状'], image:'existing', page:5,desc:['The original floor combined open workstations, enclosed rooms and service cores.','现状由开放工位、围合房间与服务核心组合。'], pins:[]},
    l1:{label:['Level 1','一层'], image:'l1', page:34,desc:['Daily work and hands-on making surround the shared atrium. Select a marker to see its design.','日常工作和动手实践围绕共享中庭展开。选择点位即可查看对应设计。'], pins:[[2,28.8,17.2],[3,47.0,82.3],[5,90.4,16.5],[6,85.8,80.6],[8,42.9,49]]},
    l2:{label:['Level 2','二层'], image:'l2', page:35,desc:['Team collaboration, private review and places to recover share the upper level.','二层集中布置团队共创、独立审核和休闲恢复空间。'], pins:[[1,87,11.4],[4,54.8,14.8],[7,88.6,82.1],[8,43.1,49.5]]}
  },
  facts:[
    {value:'1,757.6 m²',label:['Gross floor plate, each level','单层外轮廓面积'], detail:['The same outline area is listed for L1 and L2. The usable and net functional areas are measured separately.','一层、二层采用相同的外轮廓面积口径，使用净面积和净功能面积另列。'],page:36},
    {value:'320',label:['Total proposed seats','方案座位数'],detail:['Fixed, focus, solo and shared seats. The 68 meeting seats are tabulated separately.','包含固定工位、专注位、独立预约位、共享及临时位。另有 68 个会议座位单列。'],page:37},
    {value:'1,800 mm',label:['Main route between clusters','工位组团主通道'],detail:['The portfolio dimensions the main route at 1,800 mm. A separate 1,820 mm dimension measures between the chairs shown.','图示主通道为 1,800 毫米。相邻图示椅边净距 1,820 毫米，是另一项尺寸。'],page:38}
  ],
  spaces:[
    {id:1,name:['Individual privacy','个体隐私'], floor:'l2', location:['L2 · North-east','二层 · 东北侧'],image:'private',axon:'ax-private', page:52,sourceAx:50, desc:['A window-side individual desk gives checking and independent work a more private setting. Bookable rooms and small meeting rooms offer nearby alternatives.','窗边独立工位为核对和独立工作提供更私密的环境，附近还有可预约空间与小型会议室。']},
    {id:2,name:['Semi-open focus','半开放专注'],floor:'l1',location:['L1 · North-west','一层 · 西北侧'],image:'focus',axon:'ax-focus',page:66,sourceAx:65,desc:['Three-sided screens interrupt side and rear sightlines and leave the entry open. A single focus bay is specified at 1,600 × 2,400 mm.','三面围挡挡住侧后方视线，入口一侧仍开敞。单人专注位的图示尺度为 1,600 × 2,400 毫米。']},
    {id:3,name:['Open workplace','开放办公'],floor:'l1',location:['L1 · South','一层 · 南侧'],image:'office',axon:'ax-office',page:54,sourceAx:53,desc:['Eight-person desk clusters preserve cross-aisles between neighbours. People can find teammates quickly while keeping the main route clear.','八人工位组团之间留出横向通路，方便找到同事，也让主通道保持连续。']},
    {id:4,name:['Collaborative workspace','协作共创'],floor:'l2',location:['L2 · North','二层 · 北侧'],image:'collab',axon:'ax-collab',page:56,sourceAx:55,desc:['A six-seat table and a shared display put the same information in front of the whole group, making joint review and discussion easier.','六人桌和共享展示面让团队围绕同一份信息，便于共同核查与讨论。']},
    {id:5,name:['Creative studio','创意实践'],floor:'l1',location:['L1 · North-east','一层 · 东北侧'],image:'studio',axon:'ax-studio',page:58,sourceAx:57,desc:['An irregular worktable, samples and a mobile pin-up surface allow ideas to move from a screen to things people can compare and handle.','异形样品台与移动展板把屏幕里的想法变成可对照、可动手的材料和草图。']},
    {id:6,name:['Community interaction','社区交往'],floor:'l1',location:['L1 · South-east','一层 · 东南侧'],image:'community',axon:'ax-community',page:68,sourceAx:67,desc:['Face-to-face booths and pedal desks provide space to talk or move a little between tasks.','面对面的卡座和踏板工位，给工作间隙的交流和轻运动留出位置。']},
    {id:7,name:['Rest and recovery','休闲恢复'],floor:'l2',location:['L2 · South-east','二层 · 东南侧'],image:'clip-8',axon:'ax-restore',page:69,sourceAx:69,desc:['Billiards and quieter places to sit offer more than one way to step away from work for a moment.','台球和更安静的休息位，提供不同方式暂时离开手头工作。']},
    {id:8,name:['Social lounge','社交空间'],floor:'l1',location:['L1 / L2 · Central atrium','一层 / 二层 · 中央中庭'],image:'atrium-side',axon:'ax-atrium',page:62,sourceAx:59,desc:['The double-height atrium gives both floors a shared address. A stair connects everyday routes, while the slide introduces a playful route through the same volume.','双层中庭给两层办公提供共同的空间参照。楼梯串联日常动线，滑梯为同一处挑空增加一种轻松的使用方式。']}
  ],
  methodsources:[
    ['Baxter & Jack · 2008','https://doi.org/10.46743/2160-3715/2008.1573'],
    ['Peña & Parshall · 2012','https://www.wiley.com/en-us/problem-seeking-an-architectural-programming-primer-5th-edition-p-9781118152935'],
    ['O’Hara, Massimi & Khan · 2026','https://link.springer.com/article/10.1007/s10606-026-09549-1']
  ]
};




// Source frame for the registered P01/P02 line drawings and A04/A05 zoning.
const planPlateWidth = 1210;
const planPlateHeight = 680;
const planPlateRegions = {
  l1: {
    2: { point: [348,111], outline: [[258,24],[421,24],[421,181],[258,181]] },
    3: { point: [568,535], outline: [[422,452],[790,452],[790,607],[422,607]] },
    5: { point: [1094,107], outline: [[991,24],[1158,24],[1158,181],[991,181]] },
    6: { point: [1038,532], outline: [[953,452],[1158,452],[1158,586],[1110,586],[1110,607],[953,607]] },
    8: { point: [520,319], outline: [[439,215],[605,215],[605,417],[439,417]] }
  },
  l2: {
    1: { point: [1045,72], outline: [[986,24],[1102,24],[1102,101],[986,101]] },
    4: { point: [665,97], outline: [[595,24],[762,24],[762,181],[595,181]] },
    7: { point: [1072,535], outline: [[953,452],[1158,452],[1158,587],[953,587]] },
    8: { point: [522,320], outline: [[439,215],[605,215],[605,417],[439,417]] }
  }
};

const axonPlateRegions = [
  {
    key: 'l2',
    badge: 'L2',
    point: [24,44],
    label: ['Level 2','二层'],
    note: ['Private review, team collaboration and rest.','独立审核、协作共创与休闲恢复。']
  },
  {
    key: 'l1',
    badge: 'L1',
    point: [77,73],
    label: ['Level 1','一层'],
    note: ['Open work, hands-on making and community interaction.','开放办公、创意实践与社区交往。']
  },
  {
    key: 'atrium',
    badge: '↕',
    point: [45,66],
    label: ['Shared atrium','共享中庭'],
    note: ['The stair and slide connect the two levels around one double-height space.','楼梯与滑梯围绕同一处双层挑空空间串联上下层。']
  }
];

function platePlanAsset(floor) {
  return Object.hasOwn(planPlateRegions, floor) ? `plate-${floor}-ink` : project.plans[floor].image;
}

function planPlatePolygon(outline) {
  return 'polygon(' + outline.map(([x,y]) => `${x/planPlateWidth*100}% ${y/planPlateHeight*100}%`).join(', ') + ')';
}

const plateStates = new WeakMap();

function bindDrawingPlate(visual, targetSelector, renderSelection, pinSelector, open) {
  const existing = plateStates.get(visual);
  if (existing) return existing;
  const selection = { hover:null, focus:null, touch:null, pointerWasTouch:false };
  const active = () => selection.hover || selection.focus || selection.touch;
  const targetFor = (element) => element instanceof Element ? element.closest(targetSelector) : null;
  const keyOf = (target) => target?.dataset.plateKey || null;
  const update = () => renderSelection(active());
  selection.clear = () => {
    selection.hover = selection.focus = selection.touch = null;
    update();
  };
  selection.update = update;
  visual.addEventListener('pointerover',event => {
    if (event.pointerType === 'touch') return;
    selection.pointerWasTouch = false;
    selection.hover = keyOf(targetFor(event.target));
    update();
  });
  visual.addEventListener('pointerout',event => {
    if (event.pointerType === 'touch') return;
    const next = visual.contains(event.relatedTarget) ? targetFor(event.relatedTarget) : null;
    selection.hover = keyOf(next);
    update();
  });
  visual.addEventListener('pointerdown',event => {
    selection.pointerWasTouch = event.pointerType === 'touch';
    if (selection.pointerWasTouch) {
      selection.hover = null;
      selection.focus = null;
    }
  });
  visual.addEventListener('focusin',event => {
    const marker = event.target.closest(pinSelector);
    selection.focus = marker?.matches(':focus-visible') ? keyOf(marker) : null;
    update();
  });
  visual.addEventListener('focusout',() => {
    selection.focus = null;
    update();
  });
  visual.addEventListener('click',event => {
    const hit = targetFor(event.target);
    const key = keyOf(hit);
    const touched = event.pointerType === 'touch' || selection.pointerWasTouch;
    selection.pointerWasTouch = false;
    if (!key) {
      selection.touch = null;
      update();
      return;
    }
    if (touched && selection.touch !== key) {
      selection.touch = key;
      update();
      if (hit.matches(pinSelector)) {
        event.preventDefault();
        event.stopPropagation();
      }
      return;
    }
    if (open && hit.matches(pinSelector)) open(key);
  });
  visual.addEventListener('keydown',event => {
    if (event.key === 'Escape') selection.clear();
  });
  document.addEventListener('pointerdown',event => {
    if (selection.touch && !visual.contains(event.target)) {
      selection.touch = null;
      update();
    }
  });
  plateStates.set(visual,selection);
  return selection;
}

function setPlateCaption(caption, key, name, note = '') {
  if (!caption) return;
  if (!key) {
    caption.hidden = true;
    caption.textContent = '';
    delete caption.dataset.current;
    return;
  }
  if (caption.dataset.current === `${key}/${name}`) return;
  caption.dataset.current = `${key}/${name}`;
  const index = document.createElement('strong');
  index.className = 'drawing-preview-number';
  index.textContent = key;
  const title = document.createElement('span');
  title.className = 'drawing-preview-name';
  title.textContent = name;
  caption.replaceChildren(index,title);
  if (note) {
    const detail = document.createElement('span');
    detail.className = 'drawing-preview-detail';
    detail.textContent = note;
    caption.append(detail);
  }
  caption.hidden = false;
}

function showPlateCallout(visual, point, label = '') {
  let callout = visual.querySelector('.drawing-callout');
  if (!label || !point) {
    if (callout) callout.hidden = true;
    return;
  }
  if (!callout) {
    callout = document.createElement('span');
    callout.className = 'drawing-callout';
    callout.setAttribute('aria-hidden','true');
    visual.append(callout);
  }
  const [left, top] = point;
  callout.style.left = left + '%';
  callout.style.top = top + '%';
  callout.dataset.edge = left > 66 ? 'right' : left < 32 ? 'left' : 'center';
  callout.textContent = label;
  callout.hidden = false;
}

function renderPlanPlate(sheet) {
  const floor = sheet.dataset.planFloor;
  const visual = sheet.querySelector('.plan-visual');
  const image = visual.querySelector('.plan-image');
  const pins = visual.querySelector('.plan-pins');
  const index = sheet.querySelector('.plan-index');
  const regions = planPlateRegions[floor];
  const plan = project.plans[floor];
  const caption = sheet.querySelector('.plan-preview');
  const selection = bindDrawingPlate(visual, '[data-plate-key]', key => {
    const marker = key ? spaceById(Number(key)) : null;
    visual.querySelectorAll('[data-plate-key]').forEach(target =>
      target.classList.toggle('is-revealed',target.dataset.plateKey === key));
    setPlateCaption(caption, marker ? num(marker.id) : '', marker ? t(marker.name) : '');
    const point = regions[key]?.point;
    showPlateCallout(visual, point && [point[0]/planPlateWidth*100,point[1]/planPlateHeight*100],
      marker ? `${num(marker.id)} / ${t(marker.name)}` : '');
  }, '.plan-pin');
  if (!visual.querySelector('.drawing-zones')) {
    const colorLayer = document.createElement('div');
    colorLayer.className = 'drawing-zones';
    colorLayer.setAttribute('aria-hidden','true');
    colorLayer.style.setProperty('--drawing-color',`url("${media(`plate-${floor}-color`)}")`);
    for (const [id, region] of Object.entries(regions)) {
      const shape = document.createElement('div');
      shape.className = 'drawing-zone';
      shape.dataset.plateKey = id;
      shape.style.clipPath = planPlatePolygon(region.outline);
      colorLayer.append(shape);
    }
    pins.before(colorLayer);
    for (const [id] of plan.pins) {
      const region = regions[id];
      const marker = document.createElement('button');
      marker.type = 'button';
      marker.className = 'plan-pin';
      marker.dataset.pin = marker.dataset.plateKey = id;
      marker.style.left = region.point[0]/planPlateWidth*100 + '%';
      marker.style.top = region.point[1]/planPlateHeight*100 + '%';
      marker.textContent = num(id);
      pins.append(marker);

      const item = document.createElement('button');
      item.type = 'button';
      item.dataset.pin = id;
      const number = document.createElement('b');
      number.textContent = num(id);
      item.append(number,document.createTextNode(' '));
      index.append(item);
    }
  }
  const lineAsset = media(platePlanAsset(floor));
  if (image.getAttribute('src') !== lineAsset) image.setAttribute('src',lineAsset);
  image.width = planPlateWidth;
  image.height = planPlateHeight;
  sheet.querySelector('.plan-caption').textContent = t(plan.desc);
  pins.querySelectorAll('.plan-pin').forEach(marker => {
    const id = Number(marker.dataset.pin);
    marker.setAttribute('aria-label',num(id) + ' · ' + t(spaceById(id).name));
    marker.classList.toggle('current',floor === state.floor && id === state.space);
  });
  index.querySelectorAll('[data-pin]').forEach(item => {
    const name = t(spaceById(Number(item.dataset.pin)).name);
    item.lastChild.textContent = ' ' + name;
  });
  selection.update();
}

function renderAxonPlate() {
  const visual = $('#axon-visual');
  const pins = visual?.querySelector('#axon-pins');
  if (!visual || !pins) return;
  const caption = $('#axon-preview');
  const selection = bindDrawingPlate(visual, '.axon-pin', key => {
    const region = axonPlateRegions.find(point => point.key === key);
    pins.querySelectorAll('[data-plate-key]').forEach(marker =>
      marker.classList.toggle('is-revealed',marker.dataset.plateKey === key));
    setPlateCaption(caption,region?.badge,region ? t(region.label) : '',region ? t(region.note) : '');
    showPlateCallout(visual,region?.point,region ? t(region.label) : '');
  }, '.axon-pin', key => {
    if (key === 'atrium') {
      if (!Object.hasOwn(planPlateRegions,state.floor)) state.floor = 'l1';
      pickSpace(8);
    } else {
      state.floor = key;
    }
    renderPlan();
    scrollToSection('floor-'+state.floor,true);
  });
  for (const region of axonPlateRegions) {
    let marker = pins.querySelector(`[data-plate-key="${region.key}"]`);
    if (!marker) {
      marker = document.createElement('button');
      marker.type = 'button';
      marker.className = 'axon-pin';
      marker.dataset.plateKey = region.key;
      marker.style.left = region.point[0] + '%';
      marker.style.top = region.point[1] + '%';
      marker.textContent = region.badge;
      pins.append(marker);
    }
    marker.setAttribute('aria-label',`${t(region.label)} · ${t(['Locate on the plan','在平面中定位'])}`);
    marker.setAttribute('aria-description',t(region.note));
  }
  selection.update();
}

function renderDrawingPlates() {
  $$('.floor-plan-sheet[data-plan-floor]').forEach(renderPlanPlate);
  renderAxonPlate();
}

const designDetails = {
  palette: [
    { color:'#e5e2d8', name:['Mineral white','矿物白'] },
    { color:'#a8a8a4', name:['Concrete grey','混凝土灰'] },
    { color:'#b7c0c4', name:['Brushed silver','拉丝银'] },
    { color:'#ba5144', name:['Vermilion','朱红'], use:['Open workplace · Creative studio','开放办公 · 创意实践'] },
    { color:'#416fa8', name:['Cobalt blue','钴蓝'], use:['Collaboration · Atrium','协作共创 · 中庭社交'] },
    { color:'#c99b40', name:['Mustard','芥末黄'], use:['Semi-open focus','半开放专注'] },
    { color:'#4b6457', name:['Pine green','松绿'], use:['Individual privacy · Recovery','个体隐私 · 休闲恢复'] },
    { color:'#685c79', name:['Aubergine','茄紫'], use:['Community','社区交往'] }
  ],
  figures: {
    material: { asset:'detail-material-study', size:[1800,1797], caption:['Material study','材质样片'], source:'P48', page:48 },
    atrium: { asset:'detail-color-axon', size:[1800,1457], caption:['Atrium colour axonometric','中庭配色轴测'], source:'P60', page:60 },
    desk: { asset:'detail-desk-cluster', size:[886,1776], caption:['Eight-seat desk cluster','八人连接工位'], source:'F05 · M03' },
    angled: { asset:'detail-angled-drawing', size:[2380,1470], caption:['Corner seat and eight-seat cluster','转角个人位与八人连接组'], source:'D02 · P40', page:40 },
    table: { asset:'detail-team-table', size:[1752,897], caption:['Six-seat collaboration table','六人协作桌'], source:'F05 · M04' },
    shared: { asset:'detail-shared-drawing', size:[2380,1470], caption:['Team lounge, shared seating and forum','团队协作客厅、共享客厅与项目分享'], source:'D04 · P42', page:42 },
    booth: { asset:'detail-community-booth', size:[1536,1024], caption:['High-backed booth','高背围合卡座'], source:'F05 · M06' },
    pedal: { asset:'detail-pedal-desk', size:[1415,1111], caption:['Pedal desk','踏板工位'], source:'F05 · M12' }
  }
};

function detailFigure(figure, className = '') {
  return `<figure class="detail-figure ${className}">
    <button type="button" class="image-button detail-zoom" data-image="${figure.asset}"
      data-image-label-en="${figure.caption[0]}" data-image-label-zh="${figure.caption[1]}"
      aria-label="${t(['Enlarge','放大'])} ${t(figure.caption)}">
      <img src="media/${figure.asset}.webp" width="${figure.size[0]}" height="${figure.size[1]}" alt="" loading="lazy" decoding="async">
    </button>
    <figcaption><span>${t(figure.caption)}</span>
      <span class="detail-source">${figure.source}</span>
    </figcaption>
  </figure>`;
}

function renderDesignDetails() {
  const section = $('#design-details');
  if (!section) return;
  const { figures, palette } = designDetails;
  section.innerHTML = `
    <header class="detail-heading">
      <h2 id="details-title">${t(['Furniture and colour','家具与配色'])}</h2>
      <p>${t(['Mineral white, concrete grey and brushed silver form the base. Colour marks where to work, focus and meet.','矿物白、混凝土灰与拉丝银铺底，用色彩标记办公、专注与交流的位置。'])}</p>
    </header>
    <div class="detail-materials">
      ${detailFigure(figures.material,'detail-material')}
      ${detailFigure(figures.atrium,'detail-atrium')}
    </div>
    <ul class="detail-palette" aria-label="${t(['Project palette','项目配色'])}">
      ${palette.map(swatch => `<li>
        <span class="detail-palette-swatch" style="--swatch:${swatch.color}" aria-hidden="true"></span>
        <span class="detail-palette-name">${t(swatch.name)}</span>
        ${swatch.use ? `<small>${t(swatch.use)}</small>` : ''}
      </li>`).join('')}
    </ul>
    <section class="detail-sheet" aria-labelledby="detail-workstation-title">
      <div class="detail-sheet-heading">
        <h3 id="detail-workstation-title">${t(['From corner seat to eight desks','从转角个人位到八人组团'])}</h3>
        <p>${t(['The detail pairs a 120° corner seat with the joined 6,366 × 2,680 mm workstation layout.','详图对照 120° 转角个人位与 6,366 × 2,680 毫米的八人连接组。'])}</p>
      </div>
      <div class="detail-workstation">
        ${detailFigure(figures.desk,'detail-workstation-render')}
        ${detailFigure(figures.angled,'detail-technical')}
      </div>
    </section>
    <section class="detail-sheet" aria-labelledby="detail-shared-title">
      <div class="detail-sheet-heading">
        <h3 id="detail-shared-title">${t(['Furniture for shared work','协作与交往家具'])}</h3>
        <p>${t(['A six-seat table serves team work. Enclosed booths and pedal desks offer different ways to pause between tasks.','六人桌用于团队工作。围合卡座与踏板工位为任务之间的停留提供不同选择。'])}</p>
      </div>
      <div class="detail-furniture">
        ${detailFigure(figures.table,'detail-team-table')}
        ${detailFigure(figures.booth,'detail-community-booth')}
        ${detailFigure(figures.pedal,'detail-pedal-desk')}
      </div>
      ${detailFigure(figures.shared,'detail-shared-drawing detail-technical')}
    </section>
  `;
}

function markSelected(selector, key, selected) {
  $$(selector).forEach((item) => item.setAttribute('aria-pressed', String(item.dataset[key] === String(selected))));
}

function applyLanguage() {
  root.lang = state.lang === "zh" ? "zh-CN" : "en";
  $$('[data-en][data-zh]').forEach((el) => { el.textContent = el.dataset[state.lang]; });
  $$('[data-label-en]').forEach((el) => { el.setAttribute('aria-label', t([el.dataset.labelEn, el.dataset.labelZh])); });
  $$('[data-alt-en]').forEach((el) => { el.alt = t([el.dataset.altEn, el.dataset.altZh]); });
  renderStaticSections();
  renderCover();
  renderTask();
  renderMethod();
  renderNeed();
  renderPlan();
  renderSpace();
  if (viewer.open) renderViewer();
}

function renderStaticSections() {
  $('#task-steps').innerHTML = project.task.map((step, i) => button(t(step.label), `data-task="${i}"`)).join('');
  $('#method-steps').innerHTML = project.method.map((step, i) => button(t(step[0]), `data-method="${i}"`)).join('');
  $('#needs-list').innerHTML = project.needs.map((need, i) => button(
    `<img src="${media(need.image)}" alt="" width="1254" height="1254" loading="lazy">
      <span class="need-label"><span>${t(need.title)}</span><small>${t(need.cue)}</small></span>`,
    `data-need="${i}"`, 'need-option')).join('');
  $('#evidence-pair').innerHTML = project.studies.map((entry, i) => `
    <article class="evidence-card">
      <p class="eyebrow">${t(entry.source)}</p><h3>${t(entry.title)}</h3>
      <button type="button" class="evidence-figure image-button" data-study="${i}" aria-label="${t(entry.detail)} · ${entry.author}">${image(entry.asset, t(entry.title))}</button>
      <p>${entry.author}</p><p>${t(entry.reading)}</p>
    </article>`).join('');
  $('#interview-list').innerHTML = project.roleNeeds.map(([role, need]) => `<div><dt>${t(role)}</dt><dd>${t(need)}</dd></div>`).join('');
  $('#precedents').innerHTML = project.precedents.map((entry) => `
    <article class="precedent"><p class="eyebrow">${t(entry.place)}</p><h3>${entry.name}</h3><p>${t(entry.note)}</p>
      <a class="line-button" href="${entry.url}" target="_blank" rel="noopener noreferrer">${t(['See case','查看案例'])}</a>
    </article>`).join('');
  $('#site-facts').innerHTML = project.facts.map((fact) => `
    <div><strong>${fact.value}</strong><p>${t(fact.label)}</p>${button(t(['Read the measurement note','查看面积或尺度口径']), `data-fact="${fact.page}"`, 'line-button source-reference')}</div>`).join('');
  $('#space-list').innerHTML = project.spaces.map((space) => button(
    `${image(space.axon,'')}<span class="space-index-caption"><small>${num(space.id)}</small>${t(space.name)}</span>`, `data-space="${space.id}"`)).join('');
  renderDesignDetails();
  renderGalleryControl();
}

function setImage(el, asset, alt, animate = false) {
  const src = media(asset);
  el.alt = alt;
  if (el.getAttribute('src') === src) return;
  el.src = src;
  if (animate && !reduced.matches) {
    el.decode().then(() => {
      if (el.getAttribute('src') === src) {
        el.animate([{ opacity:.55 },{ opacity:1 }],{ duration:360,easing:'ease-out' });
      }
    }).catch(() => {});
  }
}

function renderCover() {
  const active = state.coverHover ? 1 : state.cover;
  const angle = project.cover[active];
  const trigger = $('#cover-view');
  trigger.setAttribute('aria-pressed', String(active === 1));
  trigger.setAttribute('aria-label', t(['Switch atrium view','切换中庭视角']) + ' · ' + t(angle.alt));
  $('#cover-caption').textContent = t(angle.caption);
}

function renderTask() {
  const item = project.task[state.task];
  markSelected('[data-task]', 'task', state.task);
  $('#task-status').textContent = t(item.status);
  $('#task-title').textContent = t(item.title);
  $('#task-copy').textContent = t(item.text);
  setImage($('#task-image'),item.image,t(item.caption));
  $('#task-caption').textContent = t(item.caption);
}

function renderMethod() {
  markSelected('[data-method]', 'method', state.method);
  $('#method-detail').textContent = t(project.method[state.method][1]);
}

function renderNeed() {
  const need = project.needs[state.need];
  const space = spaceById(need.space);
  markSelected('[data-need]', 'need', state.need);
  $('#need-copy').textContent = t(need.detail);
  $('#need-target').textContent = `${num(space.id)} / ${t(space.name)} · ${t(project.plans[space.floor].label)}`;
}

function renderPlan() {
  renderDrawingPlates();
}

function renderSpace() {
  const space = spaceById(state.space);
  markSelected('[data-space]', 'space', state.space);
  setImage($('#space-image'), space.image, t(space.name), true);
  setImage($('#space-axon-image'), space.axon, t(space.name) + ' · ' + t(['Axonometric','轴测']), true);
  $('#space-zoom').setAttribute('aria-label', t(['Enlarge: ','放大：']) + t(space.name));
  $('#space-axon-zoom').setAttribute('aria-label', t(['Enlarge axonometric: ','放大轴测：']) + t(space.name));
  $('#space-loc').textContent = t(space.location) + (space.id === 7 ? t([' · Film still',' · 短片画面']) : '');
  $('#space-name').textContent = t(space.name);
  $('#space-copy').textContent = t(space.desc);
  $('#space-plan').textContent = t(['Locate on plan','在平面中定位']);
  $$('.plan-pin').forEach((pin) => pin.classList.toggle('current',
    Number(pin.dataset.pin) === state.space && pin.closest('[data-plan-floor]')?.dataset.planFloor === state.floor));
}

function pickSpace(id) {
  state.space = id;
  renderSpace();
  scheduleGallery();
}

function renderGalleryControl() {
  const control = $('#space-auto');
  control.hidden = reduced.matches;
  control.textContent = galleryRotation.paused
    ? t(['Resume rotation','继续轮播']) : t(['Pause rotation','暂停轮播']);
  control.setAttribute('aria-pressed',String(galleryRotation.paused));
}

function scheduleGallery() {
  window.clearTimeout(galleryRotation.timer);
  const focused = gallery.contains(document.activeElement) && document.activeElement.matches(':focus-visible');
  if (!root.getClientRects().length || !galleryRotation.visible || galleryRotation.hovered || galleryRotation.paused || focused ||
      reduced.matches || document.hidden || viewer.open) return;
  galleryRotation.timer = window.setTimeout(() => {
    const index = project.spaces.findIndex((space) => space.id === state.space);
    pickSpace(project.spaces[(index + 1) % project.spaces.length].id);
  }, 6500);
}



function scrollToSection(id, focus = false) {
  const section = document.getElementById(id);
  if (!section || !root.contains(section)) return;
  const heading = section.querySelector('h1, h2, h3, h4');
  if (focus && heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
  const far = Math.abs(section.getBoundingClientRect().top) > window.innerHeight;
  section.scrollIntoView({ behavior: reduced.matches || far ? 'instant' : 'smooth' });
}

function showViewer(descriptor) {
  if (!viewer.open) state.viewReturn = document.activeElement;
  state.viewer = descriptor;
  renderViewer();
  $('.viewer-shell').scrollTop = 0;
  if (!viewer.open) viewer.showModal();
  $('#project-viewer-close').focus({ preventScroll:true });
  scheduleGallery();
}

function renderViewer() {
  const item = state.viewer;
  if (!item) return;
  let title, content;
  if (item.type === 'study') {
    const entry = project.studies[item.index];
    title = t(entry.title);
    content = `${entry.figureTitle ? `<p class="viewer-figure-title">${t(entry.figureTitle)}</p>` : ''}<img class="viewer-large" src="${media(entry.asset)}" alt="${t(entry.figureTitle || entry.title)}">
      <div class="viewer-meta"><p><strong>${entry.author}</strong> · ${t(entry.source)}</p><p>${t(entry.reading)}</p><p>${t(entry.inference)}</p>${sourceLink(t(['Read the original study','阅读论文原文']),entry.url)}</div>`;
  } else if (item.type === 'image') {
    title = t(item.title);
    content = `<div class="viewer-meta">${sourceLink(t(['Open full-size image','打开原尺寸图片']),media(item.asset))}</div><img class="viewer-large full-detail" src="${media(item.asset)}" alt="${title}">`;
  } else if (item.type === 'fact') {
    const fact = project.facts.find((entry) => entry.page === item.page);
    title = t(fact.label);
    content = `<div class="viewer-meta"><p><strong>${fact.value}</strong></p><p>${t(fact.detail)}</p></div>`;
  } else {
    title = t(['Research sources','研究来源']);
    const studies = project.studies.map((entry) => `<div><p>${t(entry.title)}</p>${sourceLink(entry.author,entry.url)}</div>`);
    const methods = project.methodsources.map(([author,url]) => `<div>${sourceLink(author,url)}</div>`);
    content = `<div class="viewer-meta source-list">${[...studies,...methods].join('')}</div>`;
  }
  $('#project-viewer-title').textContent = title;
  $('#project-viewer-content').innerHTML = content;
}

$('#project-viewer-close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', (event) => { if (event.target === viewer) viewer.close(); });
viewer.addEventListener('close', () => {
  state.viewer = null;
  if (state.viewReturn?.isConnected) state.viewReturn.focus({ preventScroll:true });
  scheduleGallery();
});

$('#axon-zoom').addEventListener('click', () => assetZoom('axon',['Exploded axonometric','双层爆炸轴测']));
$('#space-zoom').addEventListener('click', () => {
  const space = spaceById(state.space);
  assetZoom(space.image, space.name);
});
$('#space-axon-zoom').addEventListener('click', () => {
  const space = spaceById(state.space);
  assetZoom(space.axon, space.name);
});
$('#space-plan').addEventListener('click', () => {
  if (state.space !== 8) state.floor = spaceById(state.space).floor;
  renderPlan();
  scrollToSection('floor-' + state.floor,true);
});
$('#need-plan').addEventListener('click', () => {
  const space = spaceById(project.needs[state.need].space);
  state.floor = space.floor;
  pickSpace(space.id);
  renderPlan();
  scrollToSection('floor-' + state.floor, true);
});

alternateCover.decode().then(() => coverView.classList.add('alternate-ready')).catch(() => {});
coverView.addEventListener('pointerenter', (event) => {
  if (event.pointerType !== 'mouse') return;
  state.coverHover = true;
  renderCover();
});
coverView.addEventListener('pointerleave', () => {
  state.coverHover = false;
  renderCover();
});
coverView.addEventListener('click', () => {
  if (state.coverHover) return;
  state.cover = state.cover === 0 ? 1 : 0;
  renderCover();
});

if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => {
  galleryRotation.visible = entry.intersectionRatio >= .28;
  scheduleGallery();
},{threshold:[0,.28]}).observe($('#space-stage'));
galleryIndex.addEventListener('pointerenter', (event) => {
  if (event.pointerType !== 'mouse') return;
  galleryRotation.hovered = true;
  scheduleGallery();
});
galleryIndex.addEventListener('pointerleave', () => { galleryRotation.hovered = false; scheduleGallery(); });
gallery.addEventListener('focusin', scheduleGallery);
gallery.addEventListener('focusout', () => requestAnimationFrame(scheduleGallery));
document.addEventListener('visibilitychange', scheduleGallery);
reduced.addEventListener?.('change', () => { renderGalleryControl(); scheduleGallery(); });
$('#space-auto').addEventListener('click', () => {
  galleryRotation.paused = !galleryRotation.paused;
  renderGalleryControl();
  scheduleGallery();
});


root.addEventListener('pointerover', (event) => {
  if (event.pointerType !== 'mouse') return;
  const trigger = event.target.closest('button[data-task], button[data-method], button[data-need]');
  if (!trigger || trigger.contains(event.relatedTarget)) return;
  if (trigger.dataset.task !== undefined) { state.task = Number(trigger.dataset.task); renderTask(); }
  else if (trigger.dataset.method !== undefined) { state.method = Number(trigger.dataset.method); renderMethod(); }
  else { state.need = Number(trigger.dataset.need); renderNeed(); }
});



root.addEventListener('click', (event) => {
  const trigger = event.target.closest('button[data-task], button[data-method], button[data-need], button[data-plan-zoom], button[data-space], button[data-pin], button[data-study], button[data-fact], button[data-image], button[data-open="sources"]');
  if (!trigger) return;
  const data = trigger.dataset;
  if (data.task !== undefined) { state.task = Number(data.task); renderTask(); }
  else if (data.method !== undefined) { state.method = Number(data.method); renderMethod(); }
  else if (data.need !== undefined) { state.need = Number(data.need); renderNeed(); }
  else if (data.planZoom) assetZoom(platePlanAsset(data.planZoom),project.plans[data.planZoom].label);
  else if (data.space) pickSpace(Number(data.space));
  else if (data.pin) {
    const floor = trigger.closest('[data-plan-floor]')?.dataset.planFloor;
    if (floor) state.floor = floor;
    pickSpace(Number(data.pin));
    scrollToSection('spaces',true);
  }
  else if (data.study !== undefined) showViewer({ type:'study', index:Number(data.study) });
  else if (data.fact) showViewer({ type:'fact', page:Number(data.fact) });
  else if (data.image) assetZoom(data.image,[data.imageLabelEn,data.imageLabelZh]);
  else showViewer({ type:'sources' });
});

$('#explore-design').addEventListener('click', (event) => {
  event.preventDefault();
  scrollToSection('work', true);
});

// Call this after the shell changes language, or dispatch between:languagechange
// on document with detail: { lang: 'en' | 'zh' }. The selected steps are preserved.
function setLanguage(lang) {
  const next = /^zh/i.test(String(lang).replace('_','-')) ? 'zh' : 'en';
  if (next === state.lang) return;
  state.lang = next;
  applyLanguage();
}
window.BetweenModesProject = Object.freeze({ setLanguage });
document.addEventListener('between:languagechange', (event) => {
  setLanguage(event.detail?.lang ?? event.detail ?? document.documentElement.lang);
});
new MutationObserver(() => setLanguage(document.documentElement.lang))
  .observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
applyLanguage();
})();
