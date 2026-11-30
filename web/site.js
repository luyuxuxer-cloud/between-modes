"use strict";
(() => {
  const tabs = [...document.querySelectorAll('.shell-nav [role="tab"]')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  const videos = [...document.querySelectorAll('video[data-playlist]')];
  const languageButton = document.getElementById('shell-language');
  let lang = 'en';
  try { if (localStorage.getItem('between-language') === 'zh') lang = 'zh'; } catch {}
  const captions = [["Cover", "封面"], ["Student information", "作者信息"], ["Value for three stakeholders", "三方价值"], ["Site context", "场地分析"], ["Existing plan", "现状平面"], ["Existing conditions", "现状空间"], ["Spaces for work with AI agents", "AI Agent 介入后的办公空间"], ["Site and workplace needs", "场地与办公需求"], ["Industry context", "行业背景"], ["Human role", "工作角色"], ["Task rhythm", "任务节奏"], ["Open-plan work", "开放办公"], ["Tasks and privacy", "任务与隐私"], ["Handoff", "工作交接"], ["Everyday interaction", "日常交流"], ["Cross-team contact", "跨组交流"], ["Breaks and recovery", "短休与恢复"], ["Design methodology", "设计方法"], ["Second Home", "案例 · Second Home"], ["WeWork Weihai Road", "案例 · WeWork"], ["Steelcase", "案例 · Steelcase"], ["From delegation to review", "从委派任务到返回核对"], ["Spatial needs", "空间需求"], ["Between Modes", "作品名 · 切换之间"], ["Design concepts", "概念设计"], ["Spatial relationships", "空间关系"], ["Conventional workstations", "传统工位"], ["Workstation variety", "多样工位"], ["Level 1 concept plan", "一层概念平面"], ["Level 2 concept plan", "二层概念平面"], ["Two-level axonometric", "双层空间意向"], ["Level 1 plan", "一层平面"], ["Level 2 plan", "二层平面"], ["Level 1 zoning", "一层功能分区"], ["Level 2 zoning", "二层功能分区"], ["Base plan and area", "基底与面积"], ["Layout and capacity", "空间布置与座位"], ["Desk clusters and circulation", "工位组团与尺度"], ["Individual focus station", "单人专注位"], ["Corner seat and eight-seat cluster", "转角个人位与八人连接组"], ["Individual work and small meetings", "独立工作与小型会议"], ["Team lounge and project forum", "协作客厅与项目分享"], ["Conventional and angled desks", "传统与转折工位"], ["Desk cluster combinations", "工位组团组合"], ["Level 1 ceiling plan", "一层天花"], ["Level 2 ceiling plan", "二层天花"], ["Eight spatial strategies", "八类空间策略"], ["Mood board", "情绪板"], ["Rendering overview", "空间效果图总览"], ["Individual privacy axonometric", "个体隐私轴测"], ["Level 2 small meeting room", "二层小会议室"], ["Window-side individual desk", "窗边独立工位"], ["Open workplace axonometric", "开放办公轴测"], ["Open workplace perspective", "开放办公效果"], ["Collaborative workspace axonometric", "协作共创轴测"], ["Collaborative workspace perspective", "协作共创效果"], ["Creative studio axonometric", "创意实践轴测"], ["Creative studio perspective", "创意实践效果"], ["Atrium axonometric", "中庭社交轴测"], ["Spatial colour axonometric", "空间配色轴测"], ["Main atrium view", "中庭主视角"], ["Oblique atrium view", "中庭斜侧视角"], ["Social lounge under the stair", "中庭社交 楼梯下视角"], ["Arrival and orientation", "入口导览"], ["Semi-open focus axonometric", "半开放专注轴测"], ["Semi-open focus perspective", "半开放专注效果"], ["Community interaction axonometric", "社区交往轴测"], ["Privacy booths and pedal desks", "隐私卡座与健身桌"], ["Rest and recovery axonometric", "休闲恢复轴测"], ["Exhibition board", "毕业设计主展板"], ["Two-level model overview", "双层模型总览"], ["Two-level model perspective", "双层模型透视"], ["Atrium from above", "中庭俯视"], ["Spiral stair and slide", "旋梯与滑梯"], ["Research innovation and applied value", "研究创新与应用价值"], ["References", "参考文献"], ["Project website QR", "项目网站二维码"]];
  let slide = 0;
  const prev = document.getElementById('previous');
  const next = document.getElementById('next');
  function renderSlide() {
    const number = String(slide + 1).padStart(2, '0');
    const image = document.getElementById('slide-image');
    const path = 'media/preview-full/' + number + '.webp';
    document.getElementById('slide-link').href = path;
    image.src = path; image.alt = captions[slide][lang === 'zh' ? 1 : 0];
    document.getElementById('slide-label').textContent = image.alt + ' · ' + number + ' / ' + captions.length;
    document.getElementById('page-jump').value = String(slide + 1);
    prev.disabled = slide === 0; next.disabled = slide === captions.length - 1;
  }
  function move(step) { slide = Math.max(0, Math.min(captions.length-1, slide+step)); renderSlide(); history.replaceState(null,'','#archive/page/'+(slide+1)); }
  const jump = document.getElementById('page-jump');
  captions.forEach((pair,index)=>{ const option=document.createElement('option');option.value=index+1;option.textContent=String(index+1).padStart(2,'0');jump.append(option); });
  jump.addEventListener('change',()=>{slide=Number(jump.value)-1;move(0);});
  const hotzone = document.getElementById('slide-link');
  let wheelAmount = 0, wheelTime = 0, turnedAt = 0;
  hotzone.addEventListener('wheel', event => {
    if (event.ctrlKey || event.metaKey) return;
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    const direction = Math.sign(delta);
    if (!direction || (direction < 0 && slide === 0) || (direction > 0 && slide === captions.length - 1)) return;
    event.preventDefault();
    const now = performance.now();
    if (now - wheelTime > 180 || Math.sign(wheelAmount) !== direction) wheelAmount = 0;
    wheelTime = now;
    if (now - turnedAt < 260) return;
    wheelAmount += delta * (event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? 400 : 1);
    if (Math.abs(wheelAmount) >= 48) { move(direction); wheelAmount = 0; turnedAt = now; }
  }, {passive:false});
  let touchStart = null;
  hotzone.addEventListener('touchstart', event => {
    if (event.touches.length === 1) touchStart = {x:event.touches[0].clientX,y:event.touches[0].clientY};
    else touchStart = null;
  }, {passive:true});
  hotzone.addEventListener('touchend', event => {
    if (!touchStart || !event.changedTouches.length) return;
    const dx = event.changedTouches[0].clientX - touchStart.x;
    const dy = event.changedTouches[0].clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      event.preventDefault(); move(dx < 0 ? 1 : -1);
    }
  }, {passive:false});
  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  document.querySelector('.shell-slides').addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault(); move(event.key === 'ArrowRight' ? 1 : -1);
    }
  });
  function switchLanguage() {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    languageButton.textContent = lang === 'zh' ? 'EN' : '中文';
    languageButton.setAttribute('aria-label',lang === 'zh' ? 'Switch to English' : '切换至中文');
    languageButton.lang = lang === 'zh' ? 'en' : 'zh-CN';
    for (const el of document.querySelectorAll('[data-en][data-zh]')) {
      if (!el.closest('#between-project')) el.textContent = el.dataset[lang];
    }
    window.BetweenModesProject?.setLanguage(lang);
    renderSlide();
  }
  languageButton.addEventListener('click', () => {
    lang = lang === 'zh' ? 'en' : 'zh';
    try { localStorage.setItem('between-language', lang); } catch {}
    switchLanguage();
  });
  let hlsLibrary;
  function loadHls() {
    if (!hlsLibrary) {
      hlsLibrary = new Promise(resolve => {
        const script = document.createElement('script');
        script.src = 'vendor/hls.light.min.js';
        script.onload = () => resolve(window.Hls);
        script.onerror = () => { script.remove(); hlsLibrary = null; resolve(null); };
        document.head.append(script);
      });
    }
    return hlsLibrary;
  }

  let stopFilm = null;
  for (const video of videos) {
    const button = video.parentElement.querySelector('.film-play');
    const error = video.closest('article').querySelector('.video-error');
    const sources = video.hasAttribute('data-mp4-first') ? ['mp4', 'playlist'] : ['playlist', 'mp4'];
    let resumeAt = 0;

    button.addEventListener('click', () => {
      stopFilm?.();
      let attempt;
      let player;
      let next = 0;

      function releaseSource() {
        if (video.readyState >= 1) resumeAt = video.ended ? 0 : video.currentTime;
        attempt?.abort();
        player?.destroy();
        player = null;
      }
      function stop() {
        releaseSource();
        video.pause();
        video.removeAttribute('src');
        video.load();
        video.controls = false;
        button.hidden = false;
        stopFilm = null;
      }
      function startSource() {
        const source = sources[next++];
        if (!source) {
          stop();
          error.hidden = false;
          button.focus({preventScroll:true});
          return;
        }
        releaseSource();
        attempt = new AbortController();
        const {signal} = attempt;
        const retry = () => { if (!signal.aborted) startSource(); };
        const play = () => {
          if (signal.aborted) return;
          video.play().catch(reason => {
            if (reason.name !== 'AbortError' && reason.name !== 'NotAllowedError') retry();
          });
        };
        video.addEventListener('loadedmetadata', () => {
          if (resumeAt > 0 && resumeAt < video.duration) video.currentTime = resumeAt;
        }, {once:true, signal});
        if (source === 'mp4' || video.canPlayType('application/vnd.apple.mpegurl')) {
          video.addEventListener('error', () => { if (video.error) retry(); }, {once:true, signal});
          video.src = video.dataset[source];
          play();
          return;
        }
        loadHls().then(Hls => {
          if (signal.aborted) return;
          if (!Hls?.isSupported()) { retry(); return; }
          player = new Hls({maxBufferLength:14, backBufferLength:20});
          player.on(Hls.Events.MEDIA_ATTACHED, () => {
            if (!signal.aborted) player.loadSource(video.dataset.playlist);
          });
          player.on(Hls.Events.MANIFEST_PARSED, play);
          player.on(Hls.Events.ERROR, (_, data) => { if (data.fatal) retry(); });
          player.attachMedia(video);
        }).catch(retry);
      }

      stopFilm = stop;
      error.hidden = true;
      button.hidden = true;
      video.controls = true;
      video.focus({preventScroll:true});
      startSource();
    });
  }
  function route() {
    let hash=location.hash.slice(1);
    try {hash=decodeURIComponent(hash);} catch {hash='';}
    const active = hash === 'films' || hash === 'film' ? 'films' : hash.startsWith('archive') ? 'archive' : 'project';
    tabs.forEach((tab,i) => {
      const selected = panels[i].id === active;
      panels[i].hidden = !selected;
      tab.setAttribute('aria-selected',String(selected)); tab.tabIndex=selected?0:-1;
    });
    if (active === 'films') {
      for (const video of videos) if (!video.hasAttribute('poster')) video.poster = video.dataset.poster;
    } else stopFilm?.();
    if (active==='archive') {
      const page=hash.match(/^archive\/page\/(\d+)$/);
      if(page){slide=Math.max(0,Math.min(captions.length-1,Number(page[1])-1));renderSlide();}
      const file=hash.match(/^archive\/file\/([a-z0-9-]+)$/);
      if (file) {
        const requested = file[1];
        const previousDrawings = ['floor-plans', 'zoning', 'ceiling-plans', 'area-dimensions', 'space-details', 'print-drawings'];
        let current = requested;
        if (previousDrawings.includes(requested)) current = 'drawing-set';
        if (requested === 'building-dxf' || requested === 'plot-style') current = 'building-cad';
        if (/^model-photo-[1-4]$/.test(requested)) current = 'sketchup-model';
        if (requested === 'exhibition-board' || requested === 'exhibition-sketch') {
          slide = 69;
          renderSlide();
          history.replaceState(null, '', '#archive/page/70');
        } else {
          const target = document.getElementById('file-' + current);
          if (target) {
            if (current !== requested) history.replaceState(null, '', '#archive/file/' + current);
            requestAnimationFrame(() => {
              target.scrollIntoView({block:'center'});
              target.focus({preventScroll:true});
            });
            return;
          }
        }
      }
    }
    if (hash && !['home','content','main','project','films','archive','film'].includes(hash)) {
      const target=document.getElementById(hash);
      if(target && document.getElementById('project').contains(target)){target.scrollIntoView();return;}
    }
    window.scrollTo(0,0);
  }
  tabs.forEach((tab,i) => tab.addEventListener('keydown',event=>{
    const candidates={ArrowRight:(i+1)%tabs.length,ArrowLeft:(i+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1};
    const index=candidates[event.key]; if(index===undefined)return;
    event.preventDefault();tabs[index].focus();tabs[index].click();
  }));
  document.querySelector('.shell-wordmark').addEventListener('click',()=>{if(location.hash==='#project') window.scrollTo(0,0);});
  window.addEventListener('hashchange',route);
  switchLanguage(); route();
})();
