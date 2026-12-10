import text from './script.json' with {type:'json'};
import {escape as e, paragraphs as ps, image, button as b, observer, hasAll, connected} from '../components/case-ui.js';
export {text};
export const pages = {
  search:'http://www.qiandu.cn/', school:'http://www.luogao.edu.cn/2006/index.htm', map:'http://www.luogao.edu.cn/2006/map.htm',
  bbs:'http://bbs.tianya.cn/luoshan/1972.htm', shop:'http://www.beijie-tang.cn/2004/', forum:'http://www.qiwen-bbs.cn/private/',
  message:'local://wechat/cache/0014', intrusion:'http://www.luogao.edu.cn/archive/roll.htm',
  clinic:'http://www.luogao.edu.cn/infirmary/', archive:'http://www.luogao.edu.cn/archive/console.htm'
};
const link = (label, dest) => b(label, `page:${dest}`, 'web-link');
const pixel = (label, action) => b(label, action, 'pixel-btn');
export const pic = (ctx,id,label,style='inline-art') => b(`${image(ctx,id,label)}<span>${label} ↗</span>`,`photo:${id}`,style);
const intro = (title,label) => `<p class="web-kicker">${label}</p><h2>${title}</h2>`;
const art = (ctx,id) => `style="--page-art:url('${e(ctx.assets.url(id))}')"`;
export const keys = ['罗山五七中学','老刘头大肠汤','七闻论坛','何家冲','灵山','1959'];
const index = [[0,1],[2],[3]];
const results = ['school','bbs','shop','forum'];
const times = ['0.03','0.02','0.01'];
const suggestions = (list) => list.map(word=>b(word,`query:${word}`)).join('');
export function subject(query) {
  const value = query.replace(/[\s“”「」"']/g,'');
  return keys.findIndex((word,i) => value.includes(word) || [['罗山高中','罗高','罗山县高级中学','五七中学'],['大肠汤','老刘头'],['七闻'],[],['灵山寺'],['荒年','掩埋记录']][i].some(alias=>value.includes(alias)));
}
function search(ctx,query) {
  const id = subject(query);
  const hits = index[id] || [];
  const total = id >= 3 ? 1 : hits.length;
  return `<section class="web-page search-page ${query ? 'results' : 'lobby'}" ${art(ctx,'search-paper')}><div class="search-inner"><p class="web-kicker">网页 / 档案 / 地方志 &nbsp; ▣ &nbsp; 2006 离线镜像</p><div class="search-brand">${image(ctx,'search-logo','千度一下')}<small>2006</small></div>${query?'':'<p class="search-lead">从旧网页里找回消失的人。</p>'}<form class="searchbox" data-form="search"><input name="query" aria-label="搜索关键词" placeholder="输入关键词…" maxlength="80" value="${e(query)}" required><button class="pixel-btn" type="submit">千度搜索</button></form>${query ? `<p class="result-count">千度为您找到相关结果约 ${total} 条（用时 ${times[id] || '0.02'} 秒）</p><p class="ghost-result" data-ghost hidden>别搜了。他已经下来了。现在拿着他手机的人，不是陈宇。</p>`:''}${hits.map(n=>`<article class="result">${link(e(text.search[n][0]),results[n])}<p>${e(text.search[n][1])}</p><small>${pages[results[n]]}</small></article>`).join('')}${id>=3 ? `<article class="result">${e(text.lore[id-3])}</article>`:''}${query && !total?'<p>没有匹配的离线镜像。试试陈宇聊天和论坛里提到的全称，或者查年份。</p>':''}<div class="search-tips">${suggestions(query?keys:keys.slice(0,3))}</div>${query?'':'<p class="search-hint"><b>调查笔记 01</b>　陈宇在微信里留下了检索词。旧网页上的按钮、附件和源码都可能有线索。</p>'}</div></section>`;
}
const backBtn = () => b('← 返回上一页', 'back', 'pixel-btn');
const gatedBtn = (label, dest, unlocked, lockTip) => unlocked
  ? b(`✓ ${label} →`, `page:${dest}`, 'pixel-btn gate-unlocked')
  : b(`🔒 ${label}（${lockTip}）`, `locked:${lockTip}`, 'pixel-btn gate-locked');

function school(ctx) {
  const sites = ctx.state.get('visitedSites') ?? [];
  const hasSrc = ctx.state.get('clues').includes('source');
  const archiveUnlocked = hasSrc && sites.length >= 2;
  const lockTip = `需先勘察平面图≥2处点位(${sites.length}/2)并查看源码(${hasSrc ? '✓' : '未查'})`;
  return `<section class="web-page campus-page"><header class="campus-banner" ${art(ctx,'campus-banner')}><small>LUOSHAN SENIOR HIGH SCHOOL / ARCHIVE 2006</small><h2>罗山县高级中学</h2></header><div class="announcement"><span>${e(text.announcement)}</span></div><nav class="section-nav">${pixel('老校区交互平面图','page:map')}${pixel('查看源码','source')}${gatedBtn('校史档案总库','archive',archiveUnlocked,lockTip)}${backBtn()}</nav><h3>学校历史沿革</h3><p>${e(text.history)}</p><h3>历届「特殊英才保送榜」节选</h3><div class="document">${ps(text.honor)}</div><p>您是第 <span class="counter">008942</span> 位访客</p></section>`;
}
const coords = [[50,88],[51,56],[15,43],[87,63],[19,71],[69,19]];
export const siteNames = ['老校门','老教学楼','大操场','老图书室','医务室','封存古井'];
export const siteArt = ['gate','building','track','library','clinic','yard'];
function map(ctx) {
  const visited = ctx.state.get('visitedSites') ?? [];
  return `<section class="web-page campus-page">${intro('北街老校区 · 66 亩','校园网 / 导览图')}<p>旧版导览图已修复。点击编号勘察建筑档案（已勘察 <b>${visited.length} / 6</b> 处，勘察 ≥2 处可解锁档案总库）。</p><div class="map">${image(ctx,'campus-plan','北街老校区手绘导览图')}${siteNames.map((label,i)=>{const done=visited.includes(i);return b(`${done?'✓':'0'+(i+1)}`,`site:${i}`,`site ${done?'site-done':''}`,`aria-label="${label}" title="${label}" style="--x:${coords[i][0]}%;--y:${coords[i][1]}%"`);}).join('')}</div><nav class="section-nav" aria-label="六个校区点位">${siteNames.map((label,i)=>pixel(`${visited.includes(i)?'✓ ':''}0${i+1} ${label}`,`site:${i}`)).join('')}</nav><nav class="section-nav">${link('返回校园网','school')} ${backBtn()}</nav></section>`;
}
function bbs(ctx) {
  const checked = Boolean(ctx.state.get('bbsPhotoChecked'));
  const inspected = (ctx.state.get('inspectedPhotos') ?? []).includes('class-redacted');
  const photoLabel = inspected
    ? '✓ 已核对细节：1972 届黑白毕业照（可再次查看）'
    : '附件：1972 届黑白毕业照（点击放大并核对「＋」标记解锁下站）';
  return `<section class="web-page bbs-page" ${art(ctx,'bbs-paper')}><header class="forum-head"><b>天涯 · 怀旧版 BBS</b>　${e(text.bbs.meta)}</header><h2>${e(text.bbs.title)}</h2>${text.bbs.posts.map((post,i) => {
    const at = post.indexOf('：');
    return `<article class="post">${at<0?`<p>${e(post)}</p>`:`<header>${e(post.slice(0,at))}</header><p>${e(post.slice(at+1))}</p>`}${i===0?pic(ctx,'class-redacted',photoLabel):''}</article>`;
  }).join('')}<nav class="section-nav">${gatedBtn('去老刘头大肠汤官网','shop',checked,'需先点击上方1972毕业照附件并查看细节')} ${gatedBtn('去七闻论坛','forum',checked,'需先点击上方1972毕业照附件并查看细节')} ${backBtn()}</nav></section>`;
}
function shop(ctx) {
  const dark = ctx.state.get('clues').includes('ledger');
  return dark ? `<section class="web-page shop-dark" ${art(ctx,'shop-corrupt')}>${intro(text.shop.note[0],'CACHE 1968 / 非公开记录')}${pic(ctx,'soup-dark','异常快照：原网页图片遭替换')}${ps(text.shop.note.slice(1))}<nav class="section-nav">${link('七闻论坛 →','forum')} ${backBtn()}</nav></section>` : `<section class="web-page shop-page" ${art(ctx,'shop-cheer')}><div class="shop-cheer">${intro('北街老刘头大肠汤','★ 正宗罗山风味 ★ 2004')}<div class="shop-steam">${pic(ctx,'soup','大铁锅 · 每日凌晨五点')}<span aria-hidden="true"></span></div>${ps(text.shop.intro)}${pixel('查看：老店三代传人隐藏笔记（解锁七闻论坛）','ledger')} ${backBtn()}</div></section>`;
}
const auth = (form,title,help,limit,numeric=false) => `<div class="auth-box"><h2>${title}</h2><p>${help}</p><form data-form="${form}"><label for="secret">${form==='archive'?'档案学号':'访问口令'}</label><div class="login-form"><input id="secret" name="secret" ${numeric?'inputmode="numeric"':'autocapitalize="characters"'} autocomplete="off" maxlength="${limit}" required><button class="pixel-btn" type="submit">${form==='archive'?'调档':'验证'}</button></div><p class="form-error" role="status" data-error></p></form>${pixel('对照已发现的线索','journal')}</div>`;
function forum(ctx,state) {
  if (!ctx.state.get('forumOpen')) return `<section class="web-page forum-page" ${art(ctx,'forum-paper')}>${intro('七闻论坛','PRIVATE BBS / 豫南地方文史')}${auth('forum','内部版块 · 登录认证','需输入 8 位大写字母。旧教学楼墙面还留着口令规则。',8)}<nav class="section-nav">${backBtn()}</nav></section>`;
  return `<section class="web-page forum-page" ${art(ctx,'forum-paper')}>${intro(e(text.forum.title),'七闻论坛 / 老校医赵弘远 · 2026-06-05 22:10')}<span class="live-tag" aria-live="polite" data-online>当前在线人数：${state.online ? '2 · 另一位访客归属：罗山县北街66号老校区 · 实验楼后院井底' : '1'}</span> ${b('转到帖末 ↓','end-page','web-link')}${ps(text.forum.intro)}<table class="vitals"><caption>1972—2020 / 异常体检表</caption><thead><tr>${['届别','姓名','体温','脉搏','体检备注'].map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${text.forum.vitals.map(row=>`<tr>${row.map(cell=>`<td>${e(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table>${pic(ctx,'vitals-scan','附件：1972 届异常体检表原件','scan-thumb')}${ps(text.forum.body)}<nav class="section-nav">${!ctx.state.get('fakeMessage')?b('读完并归档此帖（触发 00:14 新消息）','read-forum','pixel-btn','data-forum-end'):`${pixel('✓ 查看 00:14 消息 →','page:message')}${pixel('医务室后台','page:clinic')}${pixel('打开归档终端','terminal')}`}${backBtn()}</nav></section>`;
}
function message(ctx) {
  const received = ctx.state.get('fakeMessage');
  return `<section class="web-page message-page" ${art(ctx,'forum-paper')}>${intro('凌晨 00:14 · 陈宇发来新消息','微信 / 离线消息同步')}<p>${received?'三条消息来自已经失联的联系人。对话与新自拍已缓存于微信窗口（点击右侧手机自拍可增强曝光）。':'消息尚未到达。归档七闻论坛的置顶帖后可查看。'}</p><nav class="section-nav">${received?`${pixel('✓ 前往医务室后台 →','page:clinic')}${pixel('打开归档终端','terminal')}`:pixel('前往七闻论坛','page:forum')}${backBtn()}</nav></section>`;
}
function clinic(ctx) {
  return `<section class="web-page clinic-page" ${art(ctx,'archive-paper')}>${intro('医务室与后勤旧档库','北街校区 / WINDOWS 98')}${ctx.state.get('clinicOpen') ? `<p>✓ 已解密 · 1968／1972／2026 旧档（请展开查阅并记住学号 <b>720419</b>）</p><nav class="section-nav">${pixel('✓ 进入校史档案总库 →','page:archive')}${pixel('直接打开归档终端','terminal')}${backBtn()}</nav>${text.clinic.map(([name,lines],i)=>`<details class="scan" ${i===1?'open':''}><summary>${e(name)}</summary>${ps(lines)}${i<2?pic(ctx,['pact-scan','diary-scan'][i],'查看原件','scan-thumb'):pixel('回放最后 15 秒','recording:well-backup')}</details>`).join('')}` : `${auth('clinic','后台病历库 · 访问控制','罗高建校四位年份 ＋ 1959 年荒年掩埋记录的月日（共 8 位数字）。',8,true)}<nav class="section-nav">${backBtn()}</nav>`}</section>`;
}
function archive(ctx) {
  return `<section class="web-page clinic-page" ${art(ctx,'archive-paper')}>${intro('校史档案总库','北街校区 / 学籍检索')}${ctx.state.get('recordOpen')?`<p>✓ 原始学籍卡已调出。</p>${pixel('✓ 查看学籍与阴榜 →','page:intrusion')}`:auth('archive','原始学籍卡检索','请输入第一任「替身」的 6 位原始学号。',6,true)}<nav class="section-nav">${link('查找医务室旧档','clinic')} ${backBtn()}</nav></section>`;
}
function intrusion(ctx) {
  if (!ctx.state.get('recordOpen')) return `<section class="web-page intruded" ${art(ctx,'intrusion-screen')}>${intro('学籍索引未授权','WARNING / 北街档案总库')}<p>验证原始学号后才能读取替身名录。</p>${pixel('返回档案总库','page:archive')} ${backBtn()}</section>`;
  const revoked = ctx.state.get('revoked');
  return `<section class="web-page intruded" ${art(ctx,'intrusion-screen')}>${intro('学籍索引已遭篡改','WARNING / 2026 阴榜替身名录')}<div class="scan"><b>1972 届失踪学生原始学籍卡</b>${ps(text.record)}${pic(ctx,'record-scan','查看学籍卡原件','scan-thumb')}</div><div class="roll">${text.roll.map(line=>`<p data-roll-line>${e(line.replace(/^• /,''))}</p>`).join('')}<p data-roll-alias>2026年 井下司典（伴读）：<strong data-name></strong><i class="caret" aria-hidden="true"></i></p><p data-warning hidden>IP 定位已锁定……距离北街老校区 2.8 公里……雾气正在向你靠近……</p></div><nav class="section-nav">${revoked?'<b>✓ 血契已注销 · 可提交救援资料</b>':b('注销血契','revoke','case-btn danger',hasAll(ctx)?'':'disabled')}${b('进入终局抉择 →','terminal','case-btn danger',connected(ctx,'decision'))}${backBtn()}</nav>${!revoked && !hasAll(ctx)?`<p>尚未集齐八份核心线索（当前 ${ctx.state.get('clues').length}/8），点击顶部「线索簿」查看缺失项后可注销。</p>`:''}</section>`;
}
export function renderPage(ctx,state) {
  return ({search:()=>search(ctx,state.query),school:()=>school(ctx),map:()=>map(ctx),bbs:()=>bbs(ctx),shop:()=>shop(ctx),forum:()=>forum(ctx,state),message:()=>message(ctx),clinic:()=>clinic(ctx),archive:()=>archive(ctx),intrusion:()=>intrusion(ctx)})[state.page]();
}
const stamp = label => `<time class="phone-time">${e(label)}</time>`;
const bubble = body => `<p class="bubble">${e(body.replace(/^陈宇：/,''))}</p>`;
const quickReplies = [
  ['r1', '你在哪？发个定位给我！', '陈宇：别找了，老校门雾太重…我在「罗山五七中学」教学楼东侧等你。'],
  ['r2', '别进老教学楼，等我！', '陈宇：太晚了…门自己关上了。去查「老刘头大肠汤」和「七闻论坛」。'],
  ['r3', '我已查到 1972 年档案', '［系统回声］：1959 年的账本和 1972 年体检表，缺一不可。']
];
export function renderPhone(ctx,tab) {
  if (tab==='moments') return `<section class="moment">${stamp('2026-06-02 18:15')}<b>陈宇 · 朋友圈</b><p>${e(text.moment)}</p>${pic(ctx,'hallway','旧教学楼走廊.jpg','phone-image')}${ps(text.comments)}</section>`;
  const replies = ctx.state.get('phoneReplies') ?? [];
  const replyHtml = replies.map(id => {
    const item = quickReplies.find(r=>r[0]===id);
    return item ? `<p class="bubble bubble-me">我：${e(item[1])}</p><p class="bubble">${e(item[2].replace(/^陈宇：/,''))}</p>` : '';
  }).join('');
  const replyBtns = `<div class="phone-replies"><small>向终端发送试探回复：</small>${quickReplies.filter(r=>!replies.includes(r[0])).map(([id,q])=>b(q,`reply:${id}`,'reply-btn')).join('')}</div>`;
  if (ctx.state.get('fakeMessage')) return `<span class="phone-system">陈宇 撤回了一条消息（×3）</span>${stamp('2026-06-06 00:14')}${text.returns.slice(2,5).map(bubble).join('')}${stamp('00:15')}${pic(ctx,'selfie-dark','夜间老校门自拍.jpg','phone-image')}${stamp('00:16')}${text.returns.slice(-2).map(bubble).join('')}${replyHtml}${replyBtns}${b('查看失联前的聊天缓存','old-chat','web-link phone-caption')}`;
  return oldChat(ctx) + replyHtml + replyBtns;
}
export function oldChat(ctx) {
  return text.chat.map((line,i)=>{
    if (i===11) return `<span class="phone-system">23:47 · 对方网络信号已中断</span>`;
    if (line.startsWith('2026')) return stamp(line.replace('2026年6月5日 ',''));
    if (i===6) return pic(ctx,'night-school','模糊的夜间老教学楼.jpg','phone-image');
    if (i===7) return '';
    if (i===4) return b('▶　语音 12″ · 回放与转写','recording:wechat-2341','bubble phone-voice');
    return bubble(line);
  }).join('');
}
export function renderRoll(context,web,instant,signal) {
  const node = web.querySelector('[data-name]');
  if (!node) return;
  const value = Array.from(observer(context));
  const warn = web.querySelector('[data-warning]');
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) {node.textContent=value.join(''); warn.hidden=false; return;}
  const lines = [...web.querySelectorAll('[data-roll-line]')];
  const alias = web.querySelector('[data-roll-alias]');
  for (const line of [...lines,alias]) line.style.visibility='hidden';
  let offset = 0;
  const handle = setInterval(()=>{
    if (!node.isConnected || signal.aborted) {clearInterval(handle);return;}
    if (lines.length) {lines.shift().style.visibility='';return;}
    alias.style.visibility='';
    node.textContent = value.slice(0,++offset).join('');
    if (offset>=value.length) {warn.hidden=false;clearInterval(handle);}
  },135);
  signal.addEventListener('abort',()=>clearInterval(handle),{once:true});
}
