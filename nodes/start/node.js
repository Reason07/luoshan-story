import {showBackdrop} from '../../shared/style/components.js';
import {bindSound, soundButton} from '../../shared/components/case-ui.js';
import script from '../../shared/luogao/script.json' with {type:'json'};

export function mount(context) {
  const root = context.root;
  root.querySelector('[data-tools]').innerHTML = soundButton();
  bindSound(context);
  root.querySelector('[data-prologue]').textContent = script.intro;
  const form = root.querySelector('[data-start]');
  const launch = form.querySelector('[type=submit]');
  const status = root.querySelector('[data-start-status]');
  const {signal} = context.lifecycle;
  launch.disabled = !context.navigation.connected('open-case');
  if (launch.disabled) status.textContent = '调查入口未连接，请检查场景图中的「打开调查终端」出口。';
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (launch.disabled) return;
    launch.disabled = true;
    status.textContent = '正在打开调查终端…';
    try {
      context.state.set('observer', form.elements.observer.value.trim() || '访客008942');
      await context.navigation.emit('open-case', {followInPreview:true});
      if (!signal.aborted) status.textContent = '当前预览未载入新版本，请刷新预览后再试。';
    } catch {
      if (!signal.aborted) status.textContent = '调查终端未能打开，请重开「试玩」后再试。';
    } finally {
      if (!signal.aborted) launch.disabled = false;
    }
  }, {signal});
  const resume = root.querySelector('[data-continue]');
  resume.hidden = !context.session.hasSave();
  resume.onclick = () => { if (context.session.hasSave()) void context.session.continue(); };
  return showBackdrop(context).cleanup;
}
