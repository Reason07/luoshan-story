import {escape as e, button as b} from './case-ui.js';
import script from '../luogao/script.json' with {type:'json'};

const voice = script.chat[4].split('] ')[1].replace(/^“|”$/g,'').split('（清晰且刺耳的指甲刮擦水泥板声）');
const recordings = {
  'wechat-2341': ['23:41 · 陈宇的微信语音', [[0,'00:00',voice[0]],[9.45,'00:09','（清晰且刺耳的指甲刮擦水泥板声）'],[10.23,'00:10',voice[1]]]],
  'well-backup': ['陈宇手机云端备份 · 最后 15 秒', script.clinic[2][1].map((line,i)=>[[0,4,9,12][i],line.slice(1,6),line.slice(line.indexOf(']')+2)])],
  'hospital-0600': ['06:00 · 陈宇在医院发来的微信语音', [[0,'00:00',script.endings.rescue[1]]]]
};
export const recordingTitle = id => recordings[id]?.[0];

export function recordingMarkup(context,id) {
  const [title,cues] = recordings[id];
  return `<section class="case-recording" data-recording aria-label="${e(title)}"><p class="recording-label">REC / ${e(title)}</p>
    <audio controls preload="metadata" aria-label="${e(title)}" src="${e(context.assets.url(id))}"></audio>
    <p class="recording-guide">点击时间码可回放这一段。不播放也能阅读原文转写。</p>
    <ol class="recording-cues">${cues.map(([start,at,line])=>`<li>${b(at,`cue:${start}`,'pixel-btn',`aria-label="从 ${at} 回放"`)}<span>${e(line)}</span></li>`).join('')}</ol>
    <span role="status" data-recording-status></span></section>`;
}

export function connectRecording(block, signal) {
  const audio = block.querySelector('audio');
  const buttons = [...block.querySelectorAll('[data-act^="cue:"]')];
  const status = block.querySelector('[data-recording-status]');
  const pause = () => audio.pause();
  signal.addEventListener('abort',pause,{once:true});
  function mark() {
    const active = buttons.findLastIndex(button=>Number(button.dataset.act.slice(4))<=audio.currentTime);
    for (const [i,button] of buttons.entries()) {
      if (i===active) button.setAttribute('aria-current','true');
      else button.removeAttribute('aria-current');
    }
  }
  audio.addEventListener('timeupdate',mark,{signal});
  audio.addEventListener('error',()=>{status.textContent='录音暂时无法播放，仍可查阅下方转写。';},{signal});
  block.addEventListener('click',event=>{
    const button = event.target.closest('[data-act^="cue:"]');
    if (!button) return;
    audio.currentTime=Number(button.dataset.act.slice(4));
    mark();
    void audio.play().catch(()=>{status.textContent='录音暂时无法播放，仍可查阅下方转写。';});
  },{signal});
  mark();
  return pause;
}
