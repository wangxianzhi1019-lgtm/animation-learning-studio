const app = document.getElementById('app');
const docs = {...notes,...templates};
const topics = Object.keys(docs);
const keyName = 'anistudio.stars.v1';
const known = new Set([...courses.map((_,i)=>'course/'+i),...topics.map(k=>'doc/'+k)]);
const escapeText = value=>String(value).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const external = (href,text)=>`<a href="${href}" target="_blank" rel="noopener noreferrer">${text} ↗</a>`;
const current = new Map();
const stars = new Set();
let query='',group='',storage=true;
try{
  const data=JSON.parse(localStorage.getItem(keyName)||'[]');
  if(Array.isArray(data))data.filter(k=>known.has(k)).forEach(k=>stars.add(k));
}catch{ storage=false; }

function topbar(key){
  return `<div class="row crumb"><a href="#home">← 首页</a><a href="#all">资料库</a><span class="sp"></span>
    <button id="star" aria-pressed="${stars.has(key)}">${stars.has(key)?'★ 已收藏':'☆ 收藏'}</button></div><div id="notify" class="muted" role="status"></div>`;
}
function toggleStar(key){
  if(!known.has(key))return;
  if(stars.has(key))stars.delete(key);else stars.add(key);
  const star=document.getElementById('star');
  star.textContent=stars.has(key)?'★ 已收藏':'☆ 收藏';
  star.setAttribute('aria-pressed',String(stars.has(key)));
  try{localStorage.setItem(keyName,JSON.stringify([...stars]));storage=true}catch{storage=false}
  document.getElementById('notify').textContent=storage?'':'浏览器已禁用本地存储，收藏仅本次有效。';
}
async function copyCoach(event){
  const button=event.currentTarget;
  const status=document.getElementById('coach-status');
  const area=document.getElementById('coach-manual');
  const panel=area.parentElement;
  const finish=()=>{
    panel.hidden=true;
    status.textContent='已复制 ✓　粘贴到 AI 对话框，发送即可开课。';
  };
  try{await navigator.clipboard.writeText(coachPrompt);finish();return}catch{}
  if(!button.isConnected)return;
  area.value=coachPrompt;
  panel.hidden=false;
  area.focus({preventScroll:true});area.select();
  try{
    if(document.execCommand('copy')){
      finish();button.focus({preventScroll:true});return;
    }
  }catch{}
  status.textContent='自动复制受限，请手动复制下方完整指令。';
  panel.scrollIntoView({block:'nearest'});
}
async function copyText(button,text){
  const original=button.dataset.original||button.textContent;
  button.dataset.original=original;
  const done=()=>{clearTimeout(button.resetLabel);button.textContent='已复制 ✓';button.resetLabel=setTimeout(()=>button.textContent=original,2000)};
  try{await navigator.clipboard.writeText(text);done();return}catch{}
  const area=document.createElement('textarea');
  area.value=text;area.readOnly=true;area.setAttribute('aria-label','手动复制练习内容');
  area.className='manual';button.after(area);area.select();
  try{if(document.execCommand('copy')){area.remove();done();return}}catch{}
  button.textContent='请手动复制下方文字';area.focus();area.select();
  area.addEventListener('blur',()=>{area.remove();button.textContent=original},{once:true});
}
function picture(i){
  return `<div class="window"><div role="img" aria-label="${courses[i].alt}" class="scene shot${i}"></div></div>`;
}
function home(){
  app.innerHTML=`<section class="hero"><div class="scene studio" role="img" aria-label="晨光照进工作室，窗前的创作者正在画分镜"></div>
    <div class="intro"><small>ANIMATION LEARNING STUDIO</small>
    <h1>从看懂别人的作品，<br>到做出自己的作品。</h1>
    <p>你可以依赖 AI 的技术，但不要放弃自己的判断。</p>
    <div class="hero-actions">
      <button type="button" id="coach-copy" class="btn" aria-describedby="coach-status">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M5 16H4a1 1 0 0 1-1-1V5a2 2 0 0 1 2-2h10a1 1 0 0 1 1 1v1"/></svg>
        复制 AI 陪练指令
      </button>
      <a class="btn first" href="#doc/watch">开始第一课 <span aria-hidden="true">→</span></a>
    </div>
    <div id="coach-status" role="status">复制后发给常用的 AI，无需安装或打开链接。</div>
    </div></section>
    <div class="manual-coach" hidden>
      <label for="coach-manual">完整陪练指令</label> · 全选复制后，粘贴到 AI 对话中发送。
      <textarea id="coach-manual" class="manual" readonly rows="6"></textarea>
      <button id="select-coach" type="button">全选指令</button>
      <a href="coach.txt" target="_blank" rel="noopener">查看纯文本 ↗</a>
    </div>
    <div class="row title"><h2>三门创作课</h2><a href="#all">查看全部资料 →</a></div>
    <div class="grid">${courses.map((c,i)=>`<a class="cover" href="#course/${i}">${picture(i)}
      <div class="pad"><small>0${i+1}　/　${c.skill}</small><h3>${c.name}<span>↗</span></h3><p>${c.summary}</p></div></a>`).join('')}</div>
    <div class="row title"><h2>选画风，找灵感</h2></div>
    <div class="pair">
     <a class="shelf" href="#doc/watch"><span class="icon" aria-hidden="true">◉</span><span>你为什么喜欢这个视频？<em>从收藏夹里选一段，做一次三分钟拆解</em></span><b>→</b></a>
     <a class="shelf" href="#resources"><span class="icon" aria-hidden="true">✧</span><span>画风图鉴与提示词手册<em>画风参考、创作模板与外部案例</em></span><b>→</b></a>
    </div>
    <p class="guide"><b>第一次来？</b> 打开一门课，写下想法或直接试用示例，复制练习到你习惯的 AI 对话框。读一遍它的建议，挑出最想改的一镜。</p>`;
  document.getElementById('coach-copy').onclick=copyCoach;
  document.getElementById('select-coach').onclick=()=>{
    const area=document.getElementById('coach-manual');
    area.focus();area.select();
  };
}
function cards(keys){
  return `<div class="docs">${keys.map(k=>`<a href="#doc/${k}"><small>${docs[k].group}</small>${escapeText(docs[k].label)}</a>`).join('')}</div>`;
}
function brief(c,idea,mode){
  const base=idea.trim()||c.seed;
  const focus=mode==='ask'?'后续讨论时再考虑这个方向：'+c.next:c.next;
  const role=mode==='ask'?'请当我的创作陪练。先从我的想法里挑出一个最影响观众理解的选择，引用原话，只问我一个具体问题。等我回答后再讲一个相关术语。暂不代写分镜。':
  '请和我一起完善这段动画。按时间顺序给一份可修改的中文分镜草稿，逐镜写清景别、运镜、动作和声音。标出你替我补充的假设，解释一处关键选择。末尾问我最想调整哪一刻，等我回答再改。';
  return [role,'练习方向：'+c.name,'我的想法：'+base,'参考限制：'+c.brief,focus,'以我写的题材和要求为先，参考限制冲突时保留我的选择。只用文字讨论，不生成媒体。'].join('\n');
}
function course(i){
  const c=courses[i],memo=current.get(i)||{idea:'',mode:'write'};
  app.innerHTML=`<div class="reader">${topbar('course/'+i)}<small>0${i+1}　/　${c.name}　·　${c.time}</small>
    <h1>${c.title}</h1>${picture(i)}
    <h2>${c.seed}</h2><p>${c.brief}</p><p class="ask">${c.ask}</p>
    <div class="exercise"><label for="idea">我的想法 <span class="muted">可选，留空就用本课题目</span></label>
    <textarea id="idea" rows="3" placeholder="${c.hint}"></textarea>
    <fieldset><legend>想怎样练习？</legend>
    <label><input type="radio" name="mode" value="write"> 和 AI 一起写</label>
    <label><input type="radio" name="mode" value="ask"> 让 AI 先问我</label></fieldset>
    <details id="preview"><summary>查看练习指令</summary><p id="task"></p></details>
    <button class="fill" id="send">复制练习</button><p class="muted">粘贴到你常用的 AI 对话中。这里不会发送内容，刷新后输入会清空。</p></div>
    <details class="sample"><summary>看看学习馆的拍法　${c.sample}</summary><ol>${c.shots.map(([time,shot])=>`<li><b>${time}</b>　${shot}</li>`).join('')}</ol></details>
    <h2>读完分镜，再想一步</h2><p>${c.test}</p>
    <button id="revise">复制改稿问题</button><h2>配套阅读</h2>${cards(c.refs)}
    <a class="btn next" href="#course/${(i+1)%courses.length}">下一课 · ${courses[(i+1)%courses.length].name} →</a></div>`;
  const input=document.getElementById('idea'),task=document.getElementById('task');
  input.value=memo.idea;
  app.querySelector('input[value="'+memo.mode+'"]').checked=true;
  function update(){
    memo.idea=input.value;memo.mode=app.querySelector('input:checked').value;
    current.set(i,memo);task.textContent=brief(c,memo.idea,memo.mode);
  }
  input.oninput=update;app.querySelector('fieldset').onchange=update;update();
  document.getElementById('send').onclick=e=>copyText(e.currentTarget,task.textContent);
  document.getElementById('revise').onclick=e=>{
    const question=memo.idea.trim()?'围绕我的想法「'+memo.idea.trim()+'」，挑出一个最值得推敲的瞬间。'+c.next:c.test;
    copyText(e.currentTarget,'请先引用我们刚讨论的分镜中最相关的一句。结合这个问题给我两种局部调整的代价和效果，保留已经确认的部分，等我决定再动笔。\n'+question);
  };
}
function library(){
  app.innerHTML=`<div class="row title"><h1>资料库</h1><a href="#resources">外部资料 ↗</a></div>
    <p class="muted">学习馆手记与 jnMetaCode 中文模板，可离线阅读。收藏保存在当前浏览器。</p>
    <div class="row filter"><input type="search" placeholder="搜索标题与正文，例如「运镜」「黏土」" aria-label="搜索资料">
    <select aria-label="主题"><option value="">全部主题</option>${[...new Set(Object.values(docs).map(d=>d.group))].map(g=>`<option>${g}</option>`).join('')}</select></div><div id="found"></div>`;
  const search=app.querySelector('input'),select=app.querySelector('select');
  search.value=query;select.value=group;
  function filter(){
    query=search.value;group=select.value;
    const hits=topics.filter(k=>(!group||group===docs[k].group)&&(docs[k].label+docs[k].body.replace(/<[^>]+>/g,'')).toLowerCase().includes(query.toLowerCase().trim()));
    document.getElementById('found').innerHTML=`<p class="muted" role="status">${hits.length?hits.length+' 份资料':'没有匹配的资料，试试其他关键词或主题。'}</p>`+cards(hits);
  }
  search.oninput=select.onchange=filter;filter();
}
function doc(k){
  const d=docs[k];
  app.innerHTML=`<div class="reader">${topbar('doc/'+k)}<small>${d.group}</small>
    ${d.source?`<p class="muted">© 2026 jnMetaCode · MIT　${external(d.source,'查看原文')}　<a href="third-party/LICENSE.txt">许可</a> · <a href="third-party/NOTICE.txt">说明</a></p>`:`<h1>${d.label}</h1>`}
    <article>${d.body}</article>
    ${k==='watch'?'<p>带着刚才发现的手法，试着拍一封留在站台上的信。把你想试的那一招写进「我的想法」。</p><a class="btn next" href="#course/0">试一试 · 短片导演 →</a>':'<a class="btn next" href="#all">返回资料库</a>'}</div>`;
  app.querySelectorAll('pre').forEach(pre=>{
    const text=pre.textContent,btn=document.createElement('button');
    btn.textContent='复制这段';btn.onclick=()=>copyText(btn,text);pre.prepend(btn);
  });
}
function favorites(){
  const content=[...stars].map(key=>{
    const [kind,id]=key.split('/'), title=kind==='course'?courses[id].name:docs[id].label;
    return `<a href="#${key}"><small>${kind==='course'?'创作课':docs[id].group}</small>${escapeText(title)}</a>`;
  }).join('');
  app.innerHTML=`<h1>我的收藏</h1><p class="muted">${storage?'收藏仅保存在当前浏览器，清理站点数据会移除收藏。':'收藏仅本次有效。'}</p><div class="docs">${content}</div>`+
    (stars.size?'':'<p>在课程或资料页点击「☆ 收藏」，就能在这里继续阅读。</p><a class="btn next" href="#all">浏览资料库 →</a>');
}
function resources(){
  const sources=[
    ['Muqian-Sun/stylehub','画风图鉴 · StyleHub','对照构图、光影与色板，找出真正吸引你的画面特征。'],
    ['acesjohnny/gpt-image-style-atlas','GPT Image Style Atlas','同一主题下的不同画风。先固定构图，再比较材质。'],
    ['jnMetaCode/ai-shortfilm-prompts','短片提示词手册','查看五阶段写法、不同题材的模板与上游授权说明。'],
    ['alan09178211-maker/sakuga-overdrive','二维作画与动作提示','研究极端透视、节拍和力量传递，留意所用模型和作品风格。']
  ];
  app.innerHTML=`<div class="reader"><a href="#home">← 首页</a><h1>画风图鉴与提示词手册</h1><p>以下链接会在新窗口打开原项目，需要联网。使用图文前请核对各自的许可。</p>
    ${sources.map(([repo,label,detail])=>`<div class="resource"><h3>${external('https://github.com/'+repo,label)}</h3><p>${detail}</p><small>${repo}</small></div>`).join('')}
    <a href="#all" class="btn next">阅读离线资料 →</a></div>`;
}
function about(){
  app.innerHTML=`<div class="reader"><small>ANISTUDIO　/　关于</small><h1>从复制提示词，到自己想镜头</h1>
    <blockquote>我还没有做出过一条爆款视频，但我能清楚地感觉到，自己正在学会创作。</blockquote>
    <p>最开始，我拿到 AI 写的提示词，常常连读都不读就直接复制去生成。大约半个月后，我开始在脑子里把画面放一遍，告诉 AI，哪一秒该停一停，哪个动作还得补。</p>
    <p>我依然请 AI 帮我写。变化在于，我开始知道自己想留下什么、想改掉什么。希望这个学习馆也能帮你找到这样的时刻。</p><p>—— Peter</p>
    <h2>怎样用它练习</h2><ol><li>选一门课，用原题或写下你自己的想法。</li><li>可以请 AI 完善分镜，也可以请它先提一个问题。查看指令，复制到你常用的对话工具。</li><li>先想象画面，再选一处不满意的地方，和 AI 讨论不同拍法。试着说出为什么要改。</li></ol>
    <p>学习馆不连接模型，不收集练习内容。收藏保存在浏览器中，文字草稿只在当前页面内暂存。复制给外部服务前，请去掉私人信息，留意对方的额度与数据政策。</p>
    <h2>创作与来源</h2><p>由 Peter 发起，Codex 协助设计与开发，小P（Muse）参与产品讨论与教学策划。</p>
    <p>课程插画由 OpenAI 图像工具生成。27 份离线模板来源于 ${external('https://github.com/jnMetaCode/ai-shortfilm-prompts','jnMetaCode')}，保留 <a href="third-party/LICENSE.txt">MIT 许可</a> 和 <a href="third-party/NOTICE.txt">上游声明</a>。其他图鉴与参考资料见 <a href="#resources">外部资源</a>。</p>
    <a class="btn next" href="#home">回到首页 →</a></div>`;
}
function route(){
  const key=location.hash.slice(1)||'home';
  const [view,id]=key.split('/');
  const pages=new Map([['home',home],['all',library],['saved',favorites],['about',about],['resources',resources]]);
  if(known.has(key)){
    if(view==='course')course(Number(id));else doc(id);
    document.getElementById('star').onclick=()=>toggleStar(key);
  }else if(pages.has(key))pages.get(key)();
  else{location.replace('#home');return}
  const active=view==='course'?'home':['doc','resources'].includes(view)?'all':view;
  document.querySelectorAll('.links a').forEach(a=>{
    if(a.hash==='#'+active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  });
  document.title=(view==='home'?'':app.querySelector('h1')?.textContent+' · ')+'动画创作学习馆';
  app.focus({preventScroll:true});window.scrollTo(0,0);
}
window.addEventListener('hashchange',route);
route();
