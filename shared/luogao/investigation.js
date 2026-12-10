import {showBackdrop} from '../style/components.js';
import {escape as e, button as b, image, clueInfo, clues, hasAll, addClues, observer, sound, bindSound, soundButton} from '../components/case-ui.js';
import {investigationShell} from '../components/investigation-shell.js';
import {connectRecording, recordingMarkup, recordingTitle} from '../components/case-recording.js';
import {crossChecks} from './evidence.js';
import {pages, subject, text, siteArt, renderPage, renderPhone, oldChat, renderRoll} from './views.js?v=20261210b';

const photoData = {
  hallway:['朋友圈 · 旧教学楼走廊','hallway-revealed',text.photoCaption,text.photoReveal],
  'selfie-dark':['00:15 · 夜间老校门自拍','selfie','陈宇说雾散了，月亮特别亮。',text.returns[7].replace(/^（.*?：|）$/g,''),100],
  'night-school':['23:44 · 模糊的夜间老教学楼',null,text.chat[7].replace(/^（画面描述：|）$/g,'')],
  'class-redacted':['1972 届高二（3）班毕业照',null,'前排最左边的脸被红墨反复涂过。'],
  'stone-well':['实验楼后院 · 九龙井',null,'井盖下方有水渍，边缘裹着红布。'],
  soup:['2004 网页存档 · 大肠汤'], 'soup-dark':['异常快照 · 黑泥与粮票'],
  'vitals-scan':['1972 · 异常体检表'], 'pact-scan':['1968 · 北街九龙井修缮与镇煞秘约'],
  'diary-scan':['2026 · 赵弘远值班日记'], 'record-scan':['1972 · 陈文斌原始学籍卡']
};
const arrivals = {school:['history'],bbs:['bbs']};
const inspection = {
  'class-redacted': ['16/9','红墨遮住的脸',15,55,'和天涯原帖对照：被涂掉的是前排最左边那个人。校史只说他被保送，照片却没有他的脸。'],
  'vitals-scan': ['3/4','体温与脉搏',47,45,`原件字段：${text.forum.vitals[0].slice(1,4).join(' · ')}。并非遗漏，一项脉搏数值确实填了零。`],
  'record-scan': ['3/4','姓名与原始学号',44,50,text.record[0]]
};

export function mountInvestigation(context) {
  const root = context.root;
  const $ = selector => root.querySelector(selector);
  const stage = $('[data-case-page]');
  if (!stage.querySelector('.case-shell')) stage.insertAdjacentHTML('beforeend',investigationShell);
  const page = stage.dataset.casePage;
  const saved = context.position.get();
  const state = {page,query:saved?.query ?? '',trail:(saved?.trail ?? []).map(item=>typeof item==='string'?item:item.query),online:false};
  let navigating = false;
  if (arrivals[page]) addClues(context,...arrivals[page]);
  const {signal} = context.lifecycle;
  const web = $('[data-web]');
  const messages = $('[data-messages]');
  const modal = $('[data-modal]');
  const modalBody = $('[data-modal-body]');
  const backdrop = showBackdrop(context);
  const timers = new Set();
  const later = (fn,delay) => {
    const handle = setTimeout(() => { timers.delete(handle); if (!signal.aborted) fn(); },delay);
    timers.add(handle);
  };
  let rendered = 0;
  let endOfForum;
  let closeRecording;
  const comparison = ['', ''];
  function missionText() {
    const sites = (context.state.get('visitedSites') ?? []).length;
    const hasSrc = context.state.get('clues').includes('source');
    const bbsOk = Boolean(context.state.get('bbsPhotoChecked'));
    const ledgerOk = context.state.get('clues').includes('ledger');
    const map = {
      search: '📌 当前目标：在千度输入关键词（或点击下方词条）展开调查，并在右侧手机发送试探回复',
      school: `📌 解锁档案库条件：勘察「老校区交互平面图」≥2处点位 (${sites}/2) ＋ 点击「查看源码」(${hasSrc?'✓':'未完成'})`,
      map: `📌 交互任务：点击地图编号勘察点位（已勘察 ${sites}/6 处，需 ≥2 处解锁校史档案总库）`,
      bbs: `📌 解锁下站条件：${bbsOk ? '✓ 已核对 1972 毕业照附件，可前往老刘头大肠汤或七闻论坛' : '🔒 请先点击帖内「附件：1972 届黑白毕业照」查看细节'}`,
      shop: `📌 解锁下站条件：${ledgerOk ? '✓ 已获取隐藏笔记，可前往七闻论坛' : '🔒 请点击「查看：老店三代传人隐藏笔记」解锁七闻论坛'}`,
      forum: context.state.get('forumOpen') ? '📌 当前目标：阅读七闻论坛置顶帖至文末，或点击「读完并归档此帖」触发 00:14 新消息' : '📌 解锁条件：输入 8 位大写字母口令（提示：老教学楼口令规则）',
      message: '📌 当前目标：查看右侧手机 00:14 新消息，或进入医务室后台 / 归档终端',
      clinic: context.state.get('clinicOpen') ? '📌 当前目标：展开查阅 1968/1972/2026 旧档，获取学号后进入校史档案总库' : '📌 解锁条件：输入「罗高建校四位年份 + 1959掩埋月日」（8位数字）',
      archive: '📌 解锁条件：输入第一任「替身」的 6 位原始学号，调取阴榜名录',
      intrusion: hasAll(context) ? '📌 已集齐 8 份线索：可点击「注销血契」并进入终局抉择！' : `📌 终局条件：集齐 8 份核心线索（当前 ${clues(context).length}/8）后方可注销血契`
    };
    return map[state.page] || '';
  }
  function sync() {
    const count = clues(context).length;
    $('[data-journal]').textContent = `线索簿 ${count} / ${Object.keys(clueInfo).length}`;
    const m = $('[data-mission]');
    if (m) m.textContent = missionText();
  }
  function savePosition() {
    const {query,trail} = state;
    return context.position.set({query,trail,scroll:web.scrollTop});
  }
  function drawPhone() {
    const tab = context.state.get('phoneTab') ?? 'chat';
    messages.innerHTML = renderPhone(context,tab);
    messages.scrollTop=0;
    messages.style.backgroundImage=`linear-gradient(#1c2e29a8,#1c2e29c9),url('${e(context.assets.url('phone-fog'))}')`;
    for (const id of ['chat','moments']) $(`[data-act=${id}]`).setAttribute('aria-selected',String(tab===id));
    if (context.state.get('fakeMessage')) {
      $('[data-clock]').textContent='00:16';
      $('[data-phone-status]').textContent='● 消息已重新同步';
    }
  }
  function drawPage({ghost=false,typing=false,keep=false}={}) {
    const token = ++rendered;
    endOfForum?.disconnect();
    const y = keep ? web.scrollTop : 0;
    $('[data-address]').textContent = pages[state.page]+(state.page==='search' && state.query ? '?wd='+encodeURIComponent(state.query) : '');
    $('[data-act=source]').hidden = !['school','map'].includes(state.page);
    const canGoBack = Boolean(state.trail.length || context.navigation.canBack());
    for (const btn of root.querySelectorAll('[data-act=back]')) btn.disabled = !canGoBack;
    web.innerHTML = renderPage(context,state);
    for (const link of web.querySelectorAll('[data-act^="page:"]')) {
      link.disabled = !context.navigation.connected(link.dataset.act.slice(5));
    }
    web.scrollTop=y;
    if (page==='forum' && context.state.get('forumOpen')) {
      if (!state.online) later(()=>{
        if (token!==rendered) return;
        state.online=true;
        const tag=$('[data-online]');
        if (tag) {
          tag.classList.add('online-anomaly');
          tag.textContent='当前在线人数：2 · 另一位访客归属：罗山县北街66号老校区 · 实验楼后院井底';
        }
      },2000);
      const end = $('[data-forum-end]');
      if (end) {
        endOfForum = new IntersectionObserver(([entry])=>{
          if (!entry?.isIntersecting) return;
          // Keep the last lines readable before the new messages interrupt the player.
          later(()=>{
            const bounds=end.getBoundingClientRect();
            const frame=web.getBoundingClientRect();
            if (token===rendered && bounds.bottom<=frame.bottom+1 && bounds.top>=frame.top && !modal.open) readForum();
          },900);
        },{root:web,threshold:1});
        endOfForum.observe(end);
      }
    }
    if (ghost && subject(state.query)===0) later(()=>{
      const item=$('[data-ghost]');
      if (token!==rendered || !item) return;
      item.hidden=false;
      later(()=>{item.hidden=true;},800);
    },480);
    renderRoll(context,web,!typing,signal);
    sync();
  }
  function search(query='',options={}) {
    if (state.query!==query) state.trail = [...state.trail,state.query].slice(-35);
    state.query=query;
    if (subject(query)===5) addClues(context,'date');
    drawPage(options);void savePosition();
  }
  async function leave(exit) {
    if (navigating || !context.navigation.connected(exit)) return;
    navigating=true;
    if (modal.open) modal.close();
    try {
      await savePosition();
      if (!signal.aborted) await context.navigation.emit(exit);
    } finally { navigating=false; }
  }
  async function back() {
    if (navigating) return;
    const last=state.trail.pop();
    if (last!==undefined) {state.query=last;drawPage();void savePosition();return;}
    if (!context.navigation.canBack()) return;
    navigating=true;
    try {await context.navigation.back();} finally {navigating=false;}
  }
  function popup(title,html) {
    closeRecording?.();
    closeRecording=undefined;
    $('[data-modal-title]').textContent=title;
    modalBody.innerHTML=html;
    if (!modal.open) modal.showModal();
    modal.scrollTop=0;
  }
  function journal() {
    const collected=clues(context);
    const select = (slot,label) => `<label>${label}<select data-compare-slot="${slot}"><option value="">请选择已发现的证据</option>${collected.map(id=>`<option value="${id}" ${comparison[slot]===id?'selected':''}>${e(clueInfo[id][0])}</option>`).join('')}</select></label>`;
    popup(`线索簿 · ${collected.length} / ${Object.keys(clueInfo).length}`,`<p>八份核心线索可用来注销血契。两份证据互相印证时，线索簿会整理出调查方向。</p><section class="evidence-check"><h3>证据对照台</h3><div class="compare-pair">${select(0,'档案 A')}${select(1,'档案 B')}</div><div class="compare-result" data-compare-result aria-live="polite"></div></section><p>标记为「待查」的条目含调查提示。</p>${Object.entries(clueInfo).map(([id,[title,clue,hint]],i)=>{
      const found=collected.includes(id);
      return `<div class="clue-card ${found?'':'missing'}"><strong>0${i+1} / ${found?title:'待查 · '+title}</strong><small>${e(found?clue:hint)}</small></div>`;
    }).join('')}`);
    compareEvidence();
  }
  function compareEvidence() {
    const result = $('[data-compare-result]');
    const [a,c] = comparison;
    if (!a || !c || a===c) {
      result.textContent = '选两份不同的已发现证据，比较出处与矛盾。';
      return;
    }
    const check = crossChecks[[a,c].sort().join('/')];
    result.innerHTML = `<div class="compare-pair">${[a,c].map(id=>`<p><b>${e(clueInfo[id][0])}</b><br>${e(clueInfo[id][1])}</p>`).join('')}</div>${check?`<p><b>${e(check[0])}：</b>${e(check[1])}</p>`:'<p>这两份暂时没有直接联系。试着找同一个人、日期或地点。</p>'}`;
  }
  function playRecording(id) {
    const title = recordingTitle(id);
    if (!title) return;
    popup(title,recordingMarkup(context,id));
    const controller = new AbortController();
    const pause = connectRecording($('[data-recording]'),controller.signal);
    closeRecording=()=>{pause();controller.abort();};
  }
  function source() {
    if (!['school','map'].includes(state.page)) return;
    addClues(context,'source'); sync();
    popup('查看网页源代码 · index.htm',`<pre>${e(text.source)}</pre><nav class="section-nav">${b('追踪至七闻论坛','page:forum','pixel-btn')}</nav>`);
  }
  function markInspected(id) {
    const prev = context.state.get('inspectedPhotos') ?? [];
    if (!prev.includes(id)) {
      context.state.set('inspectedPhotos', [...prev, id]);
    }
  }
  function modalNextMarkup(id) {
    const inspected = (context.state.get('inspectedPhotos') ?? []).includes(id);
    if (id === 'class-redacted') {
      return `<div class="modal-next" data-modal-next ${inspected ? '' : 'hidden'}><p class="next-badge">✓ 已记录「1972 届毕业照红墨涂脸」线索 · 已解锁后续站点</p><nav class="section-nav">${b('前往老刘头大肠汤官网 →','page:shop','pixel-btn gate-unlocked')}${b('前往七闻论坛 →','page:forum','pixel-btn gate-unlocked')}${b('关闭并返回帖子','close','pixel-btn')}</nav></div>`;
    }
    if (id === 'vitals-scan') {
      return `<div class="modal-next" data-modal-next ${inspected ? '' : 'hidden'}><p class="next-badge">✓ 已核对「1972 届异常体检表」原件字段</p><nav class="section-nav">${!context.state.get('fakeMessage')?b('归档此帖并接收 00:14 消息 →','read-forum','pixel-btn gate-unlocked'):b('前往医务室后台 →','page:clinic','pixel-btn gate-unlocked')}${b('关闭弹窗','close','pixel-btn')}</nav></div>`;
    }
    if (id === 'hallway') {
      return `<div class="modal-next" data-modal-next ${inspected ? '' : 'hidden'}><p class="next-badge">✓ 已记录线索「校训八字首字母大写：QZCSZYCM」</p><nav class="section-nav">${b('前往七闻论坛输入口令 →','page:forum','pixel-btn gate-unlocked')}${b('关闭弹窗','close','pixel-btn')}</nav></div>`;
    }
    if (id === 'selfie-dark') {
      return `<div class="modal-next" data-modal-next ${inspected ? '' : 'hidden'}><p class="next-badge">✓ 已记录「00:15 老校门自拍异常」影像证据</p><nav class="section-nav">${b('前往医务室后台 →','page:clinic','pixel-btn gate-unlocked')}${b('打开归档终端','terminal','pixel-btn')}${b('关闭弹窗','close','pixel-btn')}</nav></div>`;
    }
    if (id === 'soup') {
      return `<div class="modal-next"><p class="next-badge">✓ 已查看老刘头大肠汤档案图</p><nav class="section-nav">${b('查看：老店三代传人隐藏笔记 →','ledger','pixel-btn gate-unlocked')}${b('关闭弹窗','close','pixel-btn')}</nav></div>`;
    }
    if (id === 'soup-dark') {
      return `<div class="modal-next"><p class="next-badge">✓ 已记录「1968 年夜摊死规矩与 1959 粮票」</p><nav class="section-nav">${b('前往七闻论坛（口令 QZCSZYCM）→','page:forum','pixel-btn gate-unlocked')}${b('关闭弹窗','close','pixel-btn')}</nav></div>`;
    }
    if (id === 'pact-scan' || id === 'diary-scan') {
      return `<div class="modal-next"><p class="next-badge">✓ 已调阅密档原件（关键学号：720419）</p><nav class="section-nav">${b('进入校史档案总库 →','page:archive','pixel-btn gate-unlocked')}${b('关闭弹窗','close','pixel-btn')}</nav></div>`;
    }
    if (id === 'record-scan') {
      return `<div class="modal-next" data-modal-next ${inspected ? '' : 'hidden'}><p class="next-badge">✓ 已核对「陈文斌原始学籍卡（720419）」</p><nav class="section-nav">${b('返回阴榜页面注销血契 →','close','pixel-btn gate-unlocked')}</nav></div>`;
    }
    return `<div class="modal-next"><p class="next-badge">✓ 已记录该影像档案</p><nav class="section-nav">${b('关闭并返回','close','pixel-btn')}</nav></div>`;
  }
  function photo(id) {
    const entry=photoData[id];
    if (!entry) return;
    if (id==='class-redacted') {
      if (!context.state.get('bbsPhotoChecked')) {
        context.state.set('bbsPhotoChecked', true);
      }
      addClues(context,'bbs');
      sound(context,'notice');
      drawPage({keep:true});
    }
    const [title,alternate,caption,reveal,initial=20]=entry;
    if (id==='hallway') {addClues(context,'motto');sync();}
    if (!['class-redacted','vitals-scan','record-scan','hallway','selfie-dark'].includes(id)) markInspected(id);
    const originalButton = id==='hallway' ? b('查看原图','original','pixel-btn') : '';
    const detail=inspection[id];
    const picture=image(context,id,title,'data-photo');
    const plate=detail ? `<figure class="evidence-photo" style="--ratio:${detail[0]}">${picture}${b('＋','inspect-photo','photo-point',`style="--x:${detail[2]}%;--y:${detail[3]}%" aria-label="核对${detail[1]}" aria-expanded="false"`)}</figure><p class="inspect-hint">点击影像上的「＋」，核对原件字段并解锁下一步。</p><p class="inspect-result" data-inspected hidden>${e(detail[4])}</p>` : picture;
    popup(title,`${plate}${caption?`<p>${e(caption)}</p>`:''}${originalButton}${alternate ? `<label class="exposure" ${originalButton?'hidden':''}>增强图像曝光 <input type="range" aria-label="增强图像曝光" min="0" max="100" value="${initial}" data-exposure><output data-level>${initial}%</output></label><p data-reveal hidden>${e(reveal)}</p>` : ''}${modalNextMarkup(id)}`);
    if (!alternate) return;
    const slider=$('[data-exposure]');
    const img=$('[data-photo]');
    let shown=false;
    function expose() {
      const value=Number(slider.value);
      const newShown=value===100;
      $('[data-level]').textContent=`${value}%`;
      if (newShown!==shown) {
        shown=newShown;
        img.src=context.assets.url(shown?alternate:id);
        $('[data-reveal]').hidden=!shown;
        if (shown) {
          sound(context,'static');
          context.audio.music('bgm-modal-horror',{fade:0.6});
          markInspected(id);
          const nextBox = modalBody.querySelector('[data-modal-next]');
          if (nextBox) nextBox.hidden = false;
        }
      }
      img.style.filter=`brightness(${newShown ? 1 : .85 + value/180})`;
    }
    slider.addEventListener('input',expose);expose();
  }
  function readForum() {
    if (navigating || context.state.get('fakeMessage') || !context.navigation.connected('message')) return;
    endOfForum?.disconnect();
    addClues(context,'forum','date');
    context.state.set('fakeMessage',true);
    context.state.set('phoneTab','chat');
    sound(context,'notice');
    void leave('message');
  }
  function unlock(kind, secret) {
    const error=web.querySelector('[data-error]');
    if (secret!==({forum:'QZCSZYCM',clinic:'19581202',archive:'720419'})[kind]) {
      error.textContent=kind==='archive'?'查无此人。请核对六位原始学号。':'口令不符，权限未授予。';return;
    }
    if (kind==='forum') {context.state.set('forumOpen',true);context.audio.music('bgm-forum-clinic',{fade:1.0});drawPage();}
    if (kind==='clinic') {context.state.set('clinicOpen',true);addClues(context,'clinic');context.audio.music('bgm-clinic',{fade:1.0});drawPage();}
    if (kind==='archive') {
      if (!context.state.get('clinicOpen')) {error.textContent='旧档库未授权，请先解锁医务室档案。';return;}
      if (!context.navigation.connected('intrusion') || navigating) return;
      context.state.set('recordOpen',true);sound(context,'static');void leave('intrusion');
    }
  }
  root.addEventListener('keydown',event=>{
    if (event.key==='Escape' && modal.open) {event.preventDefault();modal.close();}
    if (event.key==='F12' && ['school','map'].includes(state.page)) {event.preventDefault();source();}
  },{signal});
  modal.addEventListener('close',()=>{closeRecording?.();closeRecording=undefined;},{signal});
  modal.addEventListener('change',event=>{
    if (!event.target.matches('[data-compare-slot]')) return;
    comparison[Number(event.target.dataset.compareSlot)]=event.target.value;
    compareEvidence();
  },{signal});
  root.addEventListener('submit',event=>{
    const kind=event.target.dataset.form;
    if (!kind) return;
    event.preventDefault();
    if (kind==='search') {
      const query=event.target.elements.query.value.trim();
      if (query) search(query,{ghost:true});
    } else unlock(kind,event.target.elements.secret.value.trim());
  },{signal});
  root.addEventListener('click',event=>{
    const target=event.target.closest('[data-act]');
    if (!target || target.disabled) return;
    const act=target.dataset.act;
    const [kind,arg]=act.split(':');
    if (kind==='page') {void leave(arg);return;}
    if (kind==='locked') {popup('尚未触发解锁条件',`<p>${e(arg)}</p><p>完成当前页面的交互探索后即可自动解锁下一阶段。</p>`);return;}
    if (kind==='reply') {
      const prev=context.state.get('phoneReplies') ?? [];
      if (!prev.includes(arg)) {context.state.set('phoneReplies',[...prev,arg]);sound(context,'notice');drawPhone();}
      return;
    }
    if (kind==='query') {search(arg,{ghost:true});return;}
    if (kind==='photo') {photo(arg);return;}
    if (kind==='recording') {playRecording(arg);return;}
    if (kind==='site') {
      const i=Number(arg);const [title,desc]=text.points[i];
      const visited=context.state.get('visitedSites') ?? [];
      const nextVisited = visited.includes(i) ? visited : [...visited, i];
      if (!visited.includes(i)) {context.state.set('visitedSites',nextVisited);drawPage({keep:true});}
      if (i===1) {addClues(context,'motto');sync();}
      const hasSrc = clues(context).includes('source');
      const archiveReady = hasSrc && nextVisited.length >= 2;
      popup(title,`${image(context,siteArt[i],title)}<p>${e(desc.split('（点击')[0])}</p><div class="modal-next"><p class="next-badge">✓ 已记录点位勘察（进度：${nextVisited.length} / 6 处）</p><nav class="section-nav">${i===1?b('检查三楼最东侧窗户','window','pixel-btn gate-unlocked'):''}${i===4?b('进入医务室加密入口 →','page:clinic','pixel-btn gate-unlocked'):''}${i===5?picWell():''}${archiveReady?b('前往校史档案总库 →','page:archive','pixel-btn gate-unlocked'):''}${b('返回平面图继续勘察','close','pixel-btn')}</nav></div>`); return;
    }
    switch (act) {
      case 'home':if (page==='search') search();else void leave('search');break;
      case 'back':void back();break;
      case 'chat':case 'moments': context.state.set('phoneTab',act);drawPhone();break;
      case 'journal':journal();break;
      case 'source':source();break;
      case 'close':modal.close();break;
      case 'inspect-photo': {
        const note=$('[data-inspected]');
        note.hidden=!note.hidden;
        target.setAttribute('aria-expanded',String(!note.hidden));
        if (!note.hidden) {
          sound(context,'notice');
          for (const pid of ['class-redacted','vitals-scan','record-scan']) {
            if (modalBody.querySelector('.evidence-photo') && $('[data-modal-title]')?.textContent?.includes(pid==='class-redacted'?'毕业照':pid==='vitals-scan'?'体检表':'学籍卡')) {
              markInspected(pid);
            }
          }
          const nextBox = modalBody.querySelector('[data-modal-next]');
          if (nextBox) nextBox.hidden = false;
          drawPage({keep:true});
        }
        break;
      }
      case 'original': target.hidden=true;$('[data-exposure]').parentElement.hidden=false;$('[data-exposure]').focus();break;
      case 'ledger':addClues(context,'ledger');sound(context,'static');context.audio.music('bgm-shop-dark',{fade:0.8});if(modal.open)modal.close();drawPage();break;
      case 'end-page':web.scrollTop=web.scrollHeight;break;
      case 'read-forum':readForum();break;
      case 'window':context.state.set('windowChecked',true);sound(context,'static');context.audio.music('bgm-modal-horror',{fade:0.6});popup('三楼东侧窗口',`${image(context,'night-school','东侧绿灯')}<p>凌晨五点未到，窗玻璃内侧为何布满湿漉漉的手印？</p><div class="modal-next"><p class="next-badge">✓ 已记录「三楼东侧窗口异常手印」</p><nav class="section-nav">${b('返回平面图继续勘察','close','pixel-btn gate-unlocked')}</nav></div>`);break;
      case 'old-chat':popup('陈宇 · 失联前的聊天缓存',`<div class="phone-scroller" style="background:#2f4639">${oldChat(context)}</div>`);break;
      case 'revoke':if(context.state.get('recordOpen') && hasAll(context)){context.state.set('revoked',true);sound(context,'notice');drawPage({keep:true});}break;
      case 'terminal':void leave('decision');break;
    }
  },{signal});
  const picWell=()=>b('查看井盖特写','photo:stone-well','pixel-btn');
  function sceneTrack() {
    if (page === 'shop' && clues(context).includes('ledger')) return 'bgm-shop-dark';
    const mapTracks = {
      search: 'north-street-theme',
      school: 'bgm-school',
      map: 'bgm-map',
      bbs: 'bgm-bbs-shop',
      shop: 'bgm-shop',
      forum: 'bgm-forum-clinic',
      message: 'bgm-message',
      clinic: 'bgm-clinic',
      archive: 'bgm-archive',
      intrusion: 'bgm-intrusion-terminal'
    };
    return mapTracks[page] || 'north-street-theme';
  }
  root.querySelector('[data-tools]').innerHTML=soundButton();bindSound(context, sceneTrack());
  $('[data-observer]').textContent=`CASE 008942 / 访客：${observer(context)}`;
  $('[data-act=home]').disabled = page!=='search' && !context.navigation.connected('search');
  drawPage({typing:page==='intrusion' && !saved});drawPhone();
  if (saved?.scroll) web.scrollTop = saved.scroll;
  if (page==='shop' && !clues(context).includes('ledger')) sound(context,'strings');
  if (page==='message' && context.state.get('fakeMessage')) {
    $('[data-phone]').classList.add('phone-alert');
    $('[data-status]').textContent='● 00:14 / 收到三条新消息';
  }
  return ()=>{closeRecording?.();endOfForum?.disconnect();for(const timer of timers) clearTimeout(timer);backdrop.cleanup();};
}
