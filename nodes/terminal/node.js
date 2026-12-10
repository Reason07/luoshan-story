import {showBackdrop} from '../../shared/style/components.js';
import {button as b, bindSound, soundButton, hasAll, image, connected, emit, sound, clues} from '../../shared/components/case-ui.js';
import {decisionOptions} from '../../shared/luogao/routes.js';

const choices = [
  ['rescue','挂断视频 · 公开档案并模拟拨打 110 / 119','须集齐线索、调出学籍卡并注销血契'],
  ['well','独自翻墙 · 去实验楼后院掀开井盖','须取得原始学籍卡，确认井下位置'],
  ['soup','接听微信 · 去北街老校门口接陈宇','须解锁医务室档案，且尚未注销血契'],
  ['honor','确认归档 · 补录「特殊保送生」名单','未解密医务室时可确认 · 倒计时归零始终自动归档']
];

export function mount(context) {
  const root=context.root;
  const $=selector=>root.querySelector(selector);
  const backdrop=showBackdrop(context);
  $('[data-tools]').innerHTML=`${context.navigation.canBack()?b('← 返回继续调查','back-prev','utility'):''}${soundButton()}`;bindSound(context, 'bgm-intrusion-terminal');
  const options=decisionOptions({clinic:context.state.get('clinicOpen'),record:context.state.get('recordOpen'),revoked:context.state.get('revoked'),complete:hasAll(context)});
  const saved=context.position.get();
  const deadline=saved?.deadline ?? Date.now()+30000;
  let call=saved?.call ?? 'ringing';
  void context.position.set({deadline,call});
  $('[data-caller]').innerHTML=image(context,'selfie-dark','微信来电 · 陈宇');
  $('[data-summary]').textContent=`已归档线索 ${clues(context).length} / 8　·　血契${context.state.get('revoked')?'已注销':'未注销'}`;
  function drawCall() {
    const {label,after} = {
      ringing:{label:'等待接听… 另一端播放着上课铃声'},
      answered:{label:'已接听 · “快过来，大家都在等你一起早自习。”',after:'soup'},
      hung:{label:'已挂断 · 通话停止，归档倒计时仍在继续。',after:'rescue'}
    }[call];
    $('[data-call-status]').textContent=label;
    $('[data-call-card]').dataset.call=call;
    $('[data-call-controls]').innerHTML=call==='ringing'?`${b('接听','answer-call','utility')}${b('挂断','hang-up','utility')}`:'';
    $('[data-decisions]').innerHTML=choices.map(([id,label,note])=>{
      const title = id===after ? (id==='soup'?'赴约 · 去北街老校门口接陈宇':'公开档案并模拟拨打 110 / 119') : label;
      return b(`${title}<small>${id==='rescue' && options.rescue?'救援资料已就绪 · 不产生真实电话':note}</small>`,id,'case-btn danger',options[id]?connected(context,id):'disabled');
    }).join('');
  }
  drawCall();
  let done=false;
  if (call==='ringing') sound(context,'bell');
  const ringing=setInterval(()=>{if(call==='ringing') sound(context,'bell');},6500);
  function finish(id,{timeout=false}={}) {
    if (done || (!timeout && !options[id]) || !context.navigation.connected(id)) return;
    done=true;
    for (const choice of root.querySelectorAll('[data-act]')) choice.disabled=true;
    clearInterval(interval);
    clearInterval(ringing);
    sound(context,id==='rescue'?'siren':id==='honor'?'notice':'static');
    emit(context,id);
  }
  function tick() {
    const left=Math.min(30000,Math.max(0,deadline-Date.now()));
    $('[data-timer]').textContent=`00:${String(Math.ceil(left/1000)).padStart(2,'0')}`;
    $('[data-track]').style.transform=`scaleX(${left/30000})`;
    if (!left && !root.host?.inert) finish('honor',{timeout:true});
  }
  const interval=setInterval(tick,120);
  root.addEventListener('click',event=>{
    const id=event.target.closest('[data-act]')?.dataset.act;
    if (id==='back-prev' && !done && context.navigation.canBack()) {
      clearInterval(interval);clearInterval(ringing);void context.navigation.back();return;
    }
    if (id) {
      if (Date.now()>=deadline) finish('honor',{timeout:true});
      else if (!done && call==='ringing' && (id==='answer-call' || id==='hang-up')) {
        call=id==='answer-call'?'answered':'hung';
        clearInterval(ringing);
        sound(context,call==='answered'?'static':'notice');
        void context.position.set({deadline,call});
        drawCall();
        root.querySelector(`[data-act=${call==='answered'?'soup':'rescue'}]:not(:disabled)`)?.focus({preventScroll:true});
      } else finish(id);
    }
  },{signal:context.lifecycle.signal});
  tick();
  return ()=>{clearInterval(interval);clearInterval(ringing);backdrop.cleanup();};
}
