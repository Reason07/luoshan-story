export const investigationShell = `
  <div class="case-shell">
    <header class="case-bar"><div class="case-brand"><b class="brand-mark">邺</b> 北街离线档案</div><span class="signal-label"><i class="live-dot"></i>信阳 · 罗山 / 大雾红色预警</span><div class="case-utilities"><button class="utility" type="button" data-act="back" data-top-back title="返回上一页面">← 返回上一页</button><button class="utility" type="button" data-act="journal" data-journal>线索簿 0 / 8</button><span data-tools></span></div></header>
    <div class="desk">
      <section class="browser" aria-label="复古浏览器">
        <div class="window-bar"><span>◈ &nbsp; 千度浏览器 <small>// 2006 MIRROR</small></span><small>─ &nbsp; □ &nbsp; ×</small></div>
        <nav class="address-row" aria-label="浏览器工具栏"><button type="button" data-act="back" aria-label="网页后退">←</button><button type="button" data-act="home">千度</button><span class="address" data-address></span><button type="button" data-act="source" hidden>查看源码</button></nav>
        <div class="mission-bar" data-mission aria-live="polite"></div>
        <div class="web" data-web tabindex="0"></div>
        <div class="browser-status"><span data-status>● 离线镜像已连接</span><span>GB2312&nbsp; / &nbsp;LOU-2006</span></div>
      </section>
      <section class="phone" aria-label="模拟手机" data-phone>
        <div class="phone-status"><span data-clock>23:47</span><span>▮▮▯ &nbsp; 离线缓存</span></div>
        <div class="phone-title"><span class="avatar">陈</span><strong>陈宇</strong><small>罗高死党</small></div>
        <div class="phone-tabs" role="tablist" aria-label="手机应用"><button class="tab" role="tab" type="button" data-act="chat" aria-selected="true">微信聊天</button><button class="tab" role="tab" type="button" data-act="moments" aria-selected="false">朋友圈</button></div>
        <div class="phone-scroller" data-messages tabindex="0"></div>
        <div class="phone-nav" data-phone-status>● 网络信号已中断 · 只读</div>
      </section>
    </div>
    <footer class="case-foot"><span data-observer>CASE 008942 / 北街 66 亩旧址</span><span>虚构演绎 · 所有活动均在模拟终端内</span></footer>
  </div>
  <dialog class="case-modal" data-modal aria-labelledby="modal-title"><header class="modal-bar"><span id="modal-title" data-modal-title></span><button class="utility" type="button" data-act="close" aria-label="关闭弹窗">×</button></header><div class="modal-body" data-modal-body></div></dialog>
`;
