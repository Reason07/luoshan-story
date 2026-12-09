export const escape = (value = '') => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const paragraphs = lines => lines.map(line => `<p>${escape(line)}</p>`).join('');
export const image = (context, id, alt = '', extra = '') => `<img src="${escape(context.assets.url(id))}" alt="${escape(alt)}" ${extra}>`;
export const button = (label, action, cls = '', attrs = '') => `<button type="button" class="${cls}" data-act="${action}" ${attrs}>${label}</button>`;
export const clueInfo = {
  motto: ['墙上的八字校训','求真、崇善、争优、创美。七闻通行证取每字拼音首字母，大写。','放大陈宇朋友圈的旧教学楼照片，或检查旧教学楼点位。'],
  history: ['罗高校史沿革','罗高于 1958 年 8 月创办；1968 年改名罗山五七中学。','千度搜索「罗山五七中学」，进入校园网。'],
  source: ['校园网异常源码','23:49 有人写道：发微信约你喝汤的不是我，去找校医赵弘远。','在校园网点击浏览器的「查看源码」。'],
  date: ['1959 年地方档案','荒年掩埋记录：1959 年 12 月 2 日。','千度搜索「1959」，或读完赵弘远绝笔。'],
  bbs: ['1972 届毕业照沉帖','陈文斌没有保送。他在大雾里失踪，毕业照被红墨涂脸。','搜索「罗山五七中学」后访问天涯怀旧版。'],
  ledger: ['老刘头的夜摊笔记','大雾夜的熟人没有影子，后颈有红线。忌在五点前生火。','搜索「老刘头大肠汤」并翻到店家笔记。'],
  forum: ['赵弘远的绝笔','保送生体温接近 14℃、脉搏为零。封井血契存于医务室。','打开七闻论坛加密版，阅读置顶帖至末尾并归档。'],
  clinic: ['医务室加密档案','陈文斌是第一任替身，原始学号 720419。北街实验楼后院井底是最后坐标。','进医务室后台，建校四位年份加荒年掩埋记录月日。']
};
export const clues = context => context.state.get('clues') ?? [];
export const hasAll = context => Object.keys(clueInfo).every(key => clues(context).includes(key));
export function addClues(context, ...keys) {
  const previous = clues(context);
  const next = [...new Set([...previous, ...keys])];
  if (next.length !== previous.length) context.state.set('clues', next);
  return next.length > previous.length;
}
export const observer = context => context.state.get('observer') || '访客008942';
export const connected = (context, id) => context.navigation.connected(id) ? '' : 'disabled';
export const emit = (context, id) => { if (context.navigation.connected(id)) void context.navigation.emit(id); };
export const sound = (context, id) => { if ((context.preferences.get().soundVolume ?? 1) > 0) void Promise.resolve(context.audio.sound(id)).catch(() => {}); };
export const soundButton = () => `<button type="button" class="utility" data-music></button><button type="button" class="utility" data-sound></button>`;
export function bindSound(context) {
  // The runtime keeps the active track on the same playback timeline for the same asset ID.
  context.audio.music('north-street-theme', {fade:1.2});
  const {signal} = context.lifecycle;
  for (const [selector,key,label,volume] of [
    ['[data-music]','musicVolume','BGM',0.7], ['[data-sound]','soundVolume','音效',0.65]
  ]) {
    const button = context.root.querySelector(selector);
    if (!button) continue;
    const enabled = () => context.preferences.get()[key] !== 0;
    const refresh = () => {
      const on = enabled();
      button.textContent = `${label}：${on?'开':'关'}`;
      button.setAttribute('aria-pressed', String(on));
    };
    refresh();
    button.addEventListener('click', async () => {
      await context.preferences.set({[key]:enabled()?0:volume});
      if (!signal.aborted) refresh();
    }, {signal});
  }
}
