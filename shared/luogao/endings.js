import {showBackdrop} from '../style/components.js';
import {escape as e, paragraphs, image, button as b, observer, bindSound, soundButton, sound} from '../components/case-ui.js';
import {text} from './views.js?v=20261210b';
import {connectRecording, recordingMarkup} from '../components/case-recording.js';

const titles={honor:['光荣榜上的新面孔','结局一 / 顺从献祭'],soup:['热气腾腾的大肠汤','结局二 / 伪人归来'],well:['地下早自习','结局三 / 井底时间循环'],rescue:['云覆灵山，大雾未散','结局四 / 清晨救援']};
const epilogueButton={honor:'关闭喜报',rescue:'查看清晨的两条更新',soup:'听见早自习铃声之后…',well:'翻开 1959 年语文课本'};
const confetti = Array.from({length:12},(_,i)=>`<i class="honor-confetti" style="--x:${5+i*8}%;--delay:${(i%4)*.16}s" aria-hidden="true"></i>`).join('');

export function mountEnding(context,id) {
  const root=context.root;
  const area=root.querySelector('[data-ending]');
  const backdrop=showBackdrop(context);
  const stage=root.querySelector('.ending-stage');
  let epilogueTimer;
  let part=context.position.get()?.part ?? 0;
  root.querySelector('[data-tools]').innerHTML=soundButton();bindSound(context, `bgm-ending-${id}`);
  function show({restoreScroll=false}={}) {
    const scroll=area.scrollTop;
    const lines=text.endings[id];
    stage.dataset.endingPhase = !part && id==='honor' ? 'honor-news' : part && id==='soup' ? 'soup-dark' : 'story';
    let main='';
    if(id==='honor') {
      main=part?`<div class="ending-text">${paragraphs(lines)}</div>`:`<div class="ending-report honor">${confetti}<h2>罗山县高级中学 2026 年度高考喜报</h2><p>热烈祝贺我校往届校友陈宇同学入选 2026 年度特殊人才深造计划！</p><p class="report-update">热烈祝贺 <strong>${e(observer(context))}</strong> 同学入选 2026 年度特殊人才深造计划！</p></div>`;
    } else if(id==='rescue') {
      main=`<div class="ending-report"><h2>罗山县融媒体中心新闻快讯</h2><p><b>2026.06.06　05:40</b></p>${paragraphs(lines.slice(0,1))}</div>`;
      if (part) main+=`<div class="ending-text" data-epilogue>${recordingMarkup(context,'hospital-0600')}</div><section class="epilogue-grid" aria-label="两则实时更新"><figure>${image(context,'class-altered','面孔已被替换的毕业照')}<figcaption><b>1972 届毕业照数字化存档</b><br>红墨褪去。画面最左侧，陈宇正僵硬地笑着。</figcaption></figure><figure>${image(context,'mountain','黑云压着灵山，雾沿山谷灌进县城')}<figcaption><b>气象台 · 06:00 · 再发大雾红色预警</b><br>${e(lines[2])}</figcaption></figure></section>`;
    } else {
      const wellNote = id==='well' && part;
      const art = wellNote ? ` style="--page-art:url('${e(context.assets.url('well-depth'))}')"` : '';
      main = `<div class="ending-text${wellNote?' ending-well-note':''}"${art}>${paragraphs(part ? lines.slice(-1) : lines.slice(0,-1))}</div>`;
    }
    area.innerHTML=`<section class="ending-content"><p class="kicker">${titles[id][1]}</p><h1>${titles[id][0]}</h1>${main}<div class="ending-buttons">${part?'':b(epilogueButton[id],'tail','case-btn')}${b('返回案卷首页','restart','case-btn quiet')}</div></section>`;
    const recording = area.querySelector('[data-recording]');
    if (recording) connectRecording(recording,context.lifecycle.signal);
    area.scrollTop=restoreScroll?scroll:0;
  }
  function reveal({automatic=false}={}) {
    if (part || context.lifecycle.signal.aborted) return;
    clearTimeout(epilogueTimer);
    part=1;
    void context.position.set({part});
    sound(context,id==='well'||id==='soup'?'bell':id==='rescue'?'notice':'static');
    show({restoreScroll:automatic});
    if (!automatic) area.querySelector('[data-epilogue]')?.scrollIntoView({block:'nearest'});
  }
  area.addEventListener('click',event=>{
    const act=event.target.closest('[data-act]')?.dataset.act;
    if(act==='restart') void context.session.restart();
    if(act==='tail') reveal();
  },{signal:context.lifecycle.signal});
  show();
  if (id==='rescue' && !part) epilogueTimer=setTimeout(()=>reveal({automatic:true}),8500);
  return ()=>{clearTimeout(epilogueTimer);backdrop.cleanup();};
}
