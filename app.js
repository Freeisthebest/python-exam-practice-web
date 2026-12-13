"use strict";
const NEW_QUESTIONS=window.PAPER_BANK;
const BANK=window.BANK.concat(NEW_QUESTIONS);
const PAPERS=[
  {key:"A",title:"列表与数列",focus:"递推数列、成绩分析、循环移位"},
  {key:"B",title:"函数与统计",focus:"可变参数、文件读取、分段统计"},
  {key:"C",title:"筛选与计算",focus:"素数筛选、数组运算、连续片段"}
];
const PAPER_PLAN=[
  ["choice",20,1,"单项选择"],["output",6,4,"读程序写结果"],
  ["fill",4,8,"程序填空"],["short",3,4,"简答题"],["program",1,12,"编程题"]
];
const paperSlot = key => "paper"+key;
const paperIds = key => NEW_QUESTIONS.filter(q=>q.paper===key).map(q=>q.id);
const examSlots = ["session", ...PAPERS.map(p=>paperSlot(p.key))];
let page="practice";
const MAP=new Map(BANK.map(q=>[q.id,q]));
const CH={2:"数据的计算机表示与操作",3:"结构化程序设计",4:"函数",5:"数据分析与可视化"};
const DESC={2:"基本语法、序列、集合、字典、运算符",3:"if、for、while、range、异常处理",4:"参数、return、lambda、作用域",5:"NumPy、Pandas、Matplotlib"};
const TYPES={choice:"选择题",fill:"填空题",output:"读程序写结果",short:"简答题",program:"程序编写题"};
const PLAN=[["choice",10,2],["fill",6,3],["output",6,5],["short",2,6],["program",1,20]];
const STORAGE="python-exam-practice-202612-v1";
let state={stats:{},session:null,drill:null};
let sessionSlot="session";
function currentSession(){return state[sessionSlot];}
let toastTimer=0;
const $=id=>document.getElementById(id);
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const percent=(n,d)=>d?Math.round(100*n/d):0;
const code=x=>'<pre class="codebox">'+esc(x)+'</pre>';
const badge=(x,cls="")=>'<span class="badge '+cls+'">'+esc(x)+'</span>';
const btn=(label,callback,cls="")=>'<button class="btn '+cls+'" onclick="'+callback+'">'+label+'</button>';
function validSession(s,drill=false){
  if(!s || !Array.isArray(s.ids) || !s.ids.length || s.ids.some(id=>!MAP.has(id)))return null;
  for(const k of ["answers","graded","revealed","marks"])if(!s[k]||typeof s[k]!=="object")s[k]={};
  if(drill){
    if(s.mode!=="drill" || new Set(s.ids).size!==s.ids.length)return null;
    const oldRound = s.ids.length===window.BANK.length && s.ids.every(id=>!MAP.get(id).paper);
    if(oldRound && s.ids.some(id=>s.graded[id]===undefined)){
      // Preserve the entire original order and the current question.
      s.ids.push(...shuffle(NEW_QUESTIONS.map(q=>q.id)));
    }else if(!oldRound && s.ids.length!==BANK.length)return null;
  }
  s.idx=Math.max(0,Math.min(s.ids.length-1,Number.isInteger(s.idx)?s.idx:0));
  return s;
}
function readState(){
  try{
    const x=JSON.parse(localStorage.getItem(STORAGE)||"null");
    if(x&&x.stats&&typeof x.stats==="object")state=x;
  }catch{}
  state.session=validSession(state.session);
  state.drill=validSession(state.drill,true);
  for(const {key} of PAPERS){
    const slot=paperSlot(key),s=validSession(state[slot]);
    state[slot]=(s?.paper===key && s.mode==="exam" && s.ids.join()===paperIds(key).join())?s:null;
  }
  persist();
}
function persist(){try{localStorage.setItem(STORAGE,JSON.stringify(state));}catch(e){}}
function toast(text){const el=$("toast");el.textContent=text;el.style.display="block";clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.style.display="none",2400);}
function show(content){$("app").innerHTML=content;}
function nav(p){page=p;document.querySelectorAll("[data-nav]").forEach(el=>{const selected=el.dataset.nav===p;el.classList.toggle("active",selected);if(selected)el.setAttribute("aria-current","page");else el.removeAttribute("aria-current");});}
function scrollPageTop(){window.scrollTo(0,0)}
function active(){const s=state.session;return s&&!s.finished?s:null;}
function go(p){saveCurrent();
 if(location.protocol!=="file:" && (location.hash==="#papers" || p==="mock")){
    history.replaceState(null,"",location.pathname+location.search+(p==="mock"?"#papers":""));
 }
 sessionSlot="session";if(p==="practice")renderHome();else if(p==="mock")renderMock();else if(p==="wrong")renderWrong();else renderKnowledge();scrollPageTop();}
function totals(){let records=Object.values(state.stats);return {attempted:records.filter(r=>r.attempts>0).length,attempts:records.reduce((s,r)=>s+r.attempts,0),correct:records.reduce((s,r)=>s+r.correct,0),wrong:records.filter(r=>r.last==="wrong").length};}
function stats(){const s=totals();return '<div class="stats"><div class="stat"><span class="slabel">题库总量</span><strong>'+BANK.length+'</strong><small>4 章 · 5 种题型</small></div><div class="stat"><span class="slabel">已练题目</span><strong>'+s.attempted+'</strong><small>覆盖率 '+percent(s.attempted,BANK.length)+'%</small></div><div class="stat"><span class="slabel">累计正确率</span><strong>'+percent(s.correct,s.attempts)+'%</strong><small>共 '+s.attempts+' 次作答</small></div><div class="stat"><span class="slabel">待复习错题</span><strong>'+s.wrong+'</strong><small>最近一次未完全正确</small></div></div>';}
function hero(title,desc,side,actions=""){return '<section class="hero"><div><h1>'+esc(title)+'</h1><p>'+esc(desc)+'</p>'+actions+'</div>'+(side?'<div class="hero-side">'+side+'</div>':"")+'</section>';}
function resume(){const s=active();return s?'<div class="resume"><span>有一场未完成的'+(s.mode==="exam"?"模拟考试":"练习")+'，答题进度已保存。</span>'+btn("继续作答","resumeSession()","sm")+'</div>':"";}
function drillProgress(s=state.drill){return s?{done:s.ids.filter(id=>s.graded[id]!==undefined).length,total:s.ids.length}:{done:0,total:BANK.length};}
function drillCard(){const s=state.drill,p=drillProgress(s),finished=!!s&&p.done===p.total;const action=!s?"开始全题库刷题":finished?"查看本轮总结":"继续第 "+(s.idx+1)+" 题";return '<section class="panel drill-card"><div class="drill-heading"><div><span class="badge">长期刷题模式</span><h2>全题库随机刷题</h2><p>含 A、B、C 三套模拟卷。每轮打乱一次，不重复抽题，进度自动保存。</p></div><strong class="drill-count">'+p.done+' / '+p.total+'</strong></div><div class="bar drill-progress"><i style="width:'+percent(p.done,p.total)+'%"></i></div><p class="small-muted">本轮已完成 '+percent(p.done,p.total)+'%'+(finished?' · 本轮完成':' · 退出后可继续')+'</p><div class="actions">'+btn(action,"enterDrill()","primary")+(s?btn(finished?"重新随机一轮":"重开本轮","newDrill()","sm"):"")+'</div></section>';}
function renderHome(){nav("practice");const cards=[2,3,4,5].map(ch=>{const qs=BANK.filter(q=>q.ch===ch);const tried=qs.filter(q=>state.stats[q.id]?.attempts>0).length;return '<button class="tile" onclick="chooseChapter('+ch+')"><span class="tag">第 '+ch+' 章</span><h3>'+CH[ch]+'</h3><p>'+DESC[ch]+'</p><div class="bar"><i style="width:'+percent(tried,qs.length)+'%"></i></div><p>'+tried+' / '+qs.length+' 题已练</p></button>';}).join("");
 const actions='<div class="hero-actions">'+btn("全题库刷题","enterDrill()","light")+btn("模拟卷 A / B / C","go(\'mock\')","ghost")+'</div>';
 show(hero("把期末考点，练到熟为止。","依据第 2–5 章课件及必掌握函数整理，选择、填空、读程序写结果、简答和完整程序编写全覆盖。","<b>"+BANK.length+"</b>道练习题",actions)+drillCard()+resume()+stats()+'<div class="section-head"><h2>自定义专项练习</h2><span>按考点自由组合</span></div><section class="panel config"><div><div class="form-grid"><div class="field"><label for="ch">练习范围</label><select id="ch" onchange="updatePool()"><option value="all">全部章节</option>'+[2,3,4,5].map(ch=>'<option value="'+ch+'">第 '+ch+' 章 · '+CH[ch]+'</option>').join("")+'</select></div><div class="field"><label for="type">题型</label><select id="type" onchange="updatePool()"><option value="all">全部题型</option>'+Object.keys(TYPES).map(t=>'<option value="'+t+'">'+TYPES[t]+'</option>').join("")+'</select></div><div class="field"><label for="qty">题目数量</label><select id="qty"><option value="10">10 题</option><option value="20">20 题</option><option value="5">5 题</option><option value="all">全部符合条件的题</option></select></div><div class="field"><label for="order">出题方式</label><select id="order"><option value="random">随机出题</option><option value="fresh">优先没做过的题</option><option value="seq">按题库顺序</option></select></div></div><div class="actions" style="margin-top:19px">'+btn("开始练习","startCustom()","primary")+btn("随机练 10 题","quickPractice()","sm")+'<span id="pool-count" class="count-hint"></span></div></div><aside class="aside-info"><h3>推荐复习顺序</h3><ul><li>先按章节练选择和填空，熟悉函数名与语法。</li><li>再集中练读程序写结果，逐轮推导变量。</li><li>最后练简答与编程，重点检查边界、缩进和输出。</li><li>答错自动进入错题本，做对后移出。</li></ul></aside></section><div class="section-head"><h2>按章节突破</h2><span>点击进入章节专项</span></div><div class="chapters">'+cards+'</div><p class="footnote">学习记录保存在当前浏览器。简答与编程提供参考答案和评分点，由你自评；网页不运行任意 Python 代码。</p>');
 updatePool();
}
function chooseChapter(ch){renderHome();$("ch").value=String(ch);updatePool();$("ch").scrollIntoView({block:"center"});}
function pool(){const ch=$("ch").value,t=$("type").value;return BANK.filter(q=>(ch==="all"||q.ch===Number(ch))&&(t==="all"||q.type===t));}
function updatePool(){if($("pool-count"))$("pool-count").textContent="符合条件："+pool().length+" 题";}
function shuffle(arr){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function canReplace(){return !active()||confirm("开始新练习会结束现有未完成进度，是否继续？");}
function sessionData(mode,ids,seconds=0){return {mode,ids,idx:0,answers:{},graded:{},revealed:{},marks:{},started:Date.now(),deadline:seconds?Date.now()+seconds*1000:0,submitted:false,finished:false};}
function makeDrillRound(){return sessionData("drill",shuffle(BANK).map(q=>q.id));}
function nextUnfinishedIndex(s){for(let step=1;step<=s.ids.length;step++){const i=(s.idx+step)%s.ids.length;if(s.graded[s.ids[i]]===undefined)return i;}return -1;}
function startSession(mode,ids,seconds=0){sessionSlot="session";state.session=sessionData(mode,ids,seconds);persist();renderQuiz();}
function enterDrill(){saveCurrent();sessionSlot="drill";if(!state.drill){state.drill=makeDrillRound();persist();}if(drillProgress().done===state.drill.ids.length){state.drill.finished=true;persist();renderResult();}else renderQuiz();}
function newDrill(){saveCurrent();if(state.drill&&drillProgress().done<drillProgress().total&&!confirm("重开将清除本轮刷题进度，但保留累计学习记录，是否继续？"))return;sessionSlot="drill";state.drill=makeDrillRound();persist();renderQuiz();}
function jumpUnfinished(){const s=currentSession();if(!s||s.mode!=="drill")return;saveCurrent();const i=nextUnfinishedIndex(s);if(i<0){finishDrill();return;}goQuestion(i);}
function finishDrill(){const s=currentSession();if(!s||s.mode!=="drill")return;saveCurrent();if(drillProgress(s).done<s.ids.length){toast("还有未完成的题目，已跳转");jumpUnfinished();return;}s.finished=true;persist();renderResult();}
function startCustom(){const base=pool(),qty=$("qty").value,order=$("order").value;if(!base.length){toast("当前条件没有题目");return;}if(!canReplace())return;let qs=order==="seq"?base.slice():shuffle(base);if(order==="fresh")qs.sort((a,b)=>(state.stats[a.id]?.attempts||0)-(state.stats[b.id]?.attempts||0));qs=qs.slice(0,qty==="all"?qs.length:Math.min(Number(qty),qs.length));startSession("practice",qs.map(q=>q.id));}
function quickPractice(){if(canReplace())startSession("practice",shuffle(BANK).slice(0,10).map(q=>q.id));}
function pickBalanced(t,n){const groups=shuffle([2,3,4,5]).map(ch=>shuffle(BANK.filter(q=>q.ch===ch&&q.type===t)));let result=[];while(result.length<n){let moved=false;for(const g of groups){if(g.length&&result.length<n){result.push(g.shift());moved=true;}}if(!moved)break;}return result;}
function sectionName(q){
 const i=PAPER_PLAN.findIndex(x=>x[0]===q.type);
 const before=PAPER_PLAN.slice(0,i).reduce((n,r)=>n+r[1],0);
 return "一二三四五"[i]+"、"+PAPER_PLAN[i][3]+" · "+(q.no-before);
}
function sourceHint(q){
 if(!q.paper)return "";
 return '<p class="small-muted source">复习定位 · 第 '+q.ch+' 章《'+CH[q.ch]+'》第 '+q.pg+' 页</p>';
}
function questionCode(q){
 if(!q.accepts)return code(q.code);
 const blanks=esc(q.code).replace(/[①②③④]/g,ch=>{
   const n="①②③④".indexOf(ch);
   return '<button class="slot" type="button" aria-label="填写第 '+(n+1)+' 空" onclick="focusBlank('+n+')">'+ch+'</button>';
 });
 return '<pre class="codebox">'+blanks+'</pre>';
}
function focusBlank(n){
 const el=$("blank-"+n);
 el.focus({preventScroll:true});
 el.scrollIntoView({block:"center"});
}
function artwork(key){
 const line=(x,y,X,Y)=>'<path d="M'+x+' '+y+'L'+X+' '+Y+'"/>';
 const dot=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="3.4"/>';
 let paths="",marks="";
 if(key==="A"){
   const pts=[[9,54],[31,33],[53,43],[75,13],[97,23],[119,5]];
   pts.forEach(([x,y],i)=>{
     paths+=line(x,y+6,x,68);
     if(i)marks+=line(...pts[i-1],x,y);
   });
   marks+=pts.map(([x,y])=>dot(x,y)).join("");
 }else if(key==="B"){
   [18,36,24,54,41,64].forEach((h,i)=>{
     const x=6+i*20;
     paths+=line(x,7,x,70);
     marks+='<rect stroke="none" x="'+x+'" y="'+(70-h)+'" width="11" height="'+h+'" rx="3" opacity="'+(.45+.1*i)+'"/>';
   });
 }else{
   [12,36,60].forEach(y=>paths+=line(0,y,128,y));
   marks='<path fill="none" d="M0 36C16 0 32 0 48 36S80 72 96 36Q112 0 128 12"/><path opacity=".48" fill="none" d="M0 36C16 72 32 72 48 36S80 0 96 36Q112 72 128 60"/>'+dot(24,9)+dot(72,63)+dot(96,36);
 }
 return '<svg aria-hidden="true" class="art" viewBox="-2 -3 135 78" fill="currentColor" stroke="currentColor"><g opacity=".24" stroke-dasharray="3 3">'+paths+'</g><g stroke-width="2.5">'+marks+'</g></svg>';
}
function paperScore(s){
 return s.ids.reduce((score,id)=>score+pointValue(MAP.get(id).type,s)*(s.graded[id]||0),0);
}
function paperCard({key,title,focus}){
 const s=state[paperSlot(key)];
 const done=s?s.ids.filter(id=>answered(MAP.get(id),s.answers[id])).length:0;
 const pending=s?.submitted?s.ids.filter(id=>s.graded[id]===undefined).length:0;
 const progress=!s?"未开始":s.submitted?paperScore(s)+" 分"+(pending?" · 待自评 "+pending+" 题":""):"已答 "+done+" / 34 题"+(s.deadline?" · 计时中":"");
 const action=!s?"开始答卷":s.submitted?(pending?"继续自评":"查看成绩"):"继续第 "+(s.idx+1)+" 题";
 const call="openPaper('"+key+"'";
 return '<article class="panel paper paper-'+key+'">'+artwork(key)+'<div class="paper-id">模拟卷 '+key+'</div>'+
  '<h2>'+title+'</h2><p>'+focus+'</p><div class="paper-meter"><span>'+progress+'</span>'+
  '<span>'+(s?btn("重做",call+',true)',"redo"):"34 题 · 100 分")+'</span></div>'+
  '<div class="bar"><i style="width:'+percent(s?.submitted?34:done,34)+'%"></i></div>'+
  btn(action+' <span aria-hidden="true">→</span>',call+")","paper-start")+'</article>';
}
function renderMock(){
 nav("mock");
 const minutes=$("paper-time")?.value||"0";
 const plans=PAPER_PLAN.map(([t,n,p,label])=>'<div><span>'+label+'</span><strong>'+n*p+' 分</strong><span>'+(t==="fill"?"4 题 · 16 空 × 2 分":n+" 题 × "+p+" 分")+'</span></div>').join("");
 const random=PLAN.map(([t,n,p])=>'<div><span>'+TYPES[t]+'</span><strong>'+n+' 题</strong><span>'+p+' 分 / 题</span></div>').join("");
 show('<div class="paper-top"><div><h1>Python 期末模拟卷</h1><p>第 2–5 章 · 三套独立试卷，分别保存进度</p></div>'+
   '<div class="field"><label for="paper-time">新卷时长</label><select id="paper-time"><option value="0">不限时</option><option value="90">90 分钟</option><option value="120">120 分钟</option><option value="60">60 分钟</option></select></div></div>'+
   '<div class="paper-grid" id="paper-grid">'+PAPERS.map(paperCard).join("")+'</div>'+
   '<section class="panel paper-format"><h2>每卷分值</h2><div class="exam-plan">'+plans+'</div>'+
   '<p>交卷后查看解析和课件页码。填空按空计分，简答与编程按要点自评。计时卷离开页面后继续计时，到时自动交卷。</p></section>'+
   '<details class="panel random"><summary>随机模拟考 · 25 题 / 100 分</summary>'+resume()+
   '<p>从全题库随机抽取，尽量覆盖四章。随机卷进度与上方三套卷分开保存。</p><div class="exam-plan">'+random+'</div>'+
   '<div class="field"><label for="minutes">考试时长</label><select id="minutes"><option value="60">60 分钟</option><option value="45">45 分钟</option><option value="90">90 分钟</option><option value="0">不限时</option></select></div>'+
   '<div class="actions" style="margin-top:18px">'+btn("生成随机模拟卷","startExam()","primary")+'</div></details>');
 $("paper-time").value=minutes;
 if(active()?.mode==="exam")document.querySelector(".random").open=true;
}
function openPaper(key,restart=false){
 const slot=paperSlot(key);
 if(restart && !confirm("重做将替换 "+key+" 卷的答卷和成绩，其他试卷和刷题进度不变。继续吗？"))return;
 if(restart || !state[slot]){
   state[slot]={...sessionData("exam",paperIds(key),Number($("paper-time").value)*60),paper:key};
   persist();
 }
 sessionSlot=slot;
 if(state[slot].submitted)renderResult();else renderQuiz();
}

function startExam(){if(!canReplace())return;const mins=Number($("minutes").value),ids=PLAN.flatMap(([t,n])=>pickBalanced(t,n)).map(q=>q.id);startSession("exam",ids,mins*60);}
function resumeSession(){sessionSlot="session";const s=active();if(!s)return;if(s.mode==="exam"&&s.submitted)renderResult();else renderQuiz();}
function objective(q){return ["choice","fill","output"].includes(q.type);}
function answered(q,v){if(q.type==="choice")return v!==undefined&&v!==null&&v!=="";if(q.type==="fill")return Array.isArray(v)&&v.length===q.a[0].length&&v.every(x=>String(x).trim()!=="");return String(v??"").trim()!=="";}
function normCode(s){return String(s??"").replace(/，/g,",").replace(/：/g,":").replace(/（/g,"(").replace(/）/g,")").replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/\s+/g,"").trim();}
function normOutput(s){return String(s??"").replace(/\r\n?/g,"\n").trim().split("\n").map(line=>line.trim().replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/\s+/g," ").replace(/\s*,\s*/g,",").replace(/([[(])\s+/g,"$1").replace(/\s+([\])])/g,"$1")).join("\n");}
function blankHits(q,v){
  return q.accepts.map((choices,i)=>{
    const norm=x=>normCode(x).replace(/"/g,"'");
    return choices.some(a=>norm(a)===norm(v?.[i]));
  });
}
function gradeObjective(q,v){
 if(q.accepts)return blankHits(q,v).filter(Boolean).length/q.accepts.length;
 if(!answered(q,v))return 0;if(q.type==="choice")return Number(v)===q.a?1:0;if(q.type==="fill")return q.a.some(a=>a.length===v.length&&a.every((x,i)=>normCode(x)===normCode(v[i])))?1:0;return q.a.some(x=>normOutput(x)===normOutput(v))?1:0;}
function record(id,ratio){const r=state.stats[id]||{attempts:0,correct:0};r.attempts++;if(ratio===1)r.correct++;r.last=ratio===1?"correct":"wrong";r.lastRatio=ratio;state.stats[id]=r;}
function saveCurrent(){const s=currentSession();if(!$("quiz-root")||!s||s.submitted)return;const q=MAP.get(s.ids[s.idx]);if(!q||s.graded[q.id]!==undefined||q.type==="choice")return;s.answers[q.id]=q.type==="fill"?Array.from(document.querySelectorAll(".blank-input")).map(el=>el.value):($("answer")?.value??"");persist();}
function inputChanged(){saveCurrent();updateMap();}
function selectOption(i){const s=currentSession(),q=MAP.get(s.ids[s.idx]);if(s.submitted||s.graded[q.id]!==undefined)return;s.answers[q.id]=i;persist();renderQuiz(false);}
function goQuestion(i){saveCurrent();const s=currentSession();if(i>=0&&i<s.ids.length){s.idx=i;persist();renderQuiz();}}
function pointValue(t,s=currentSession()){return (s?.paper?PAPER_PLAN:PLAN).find(x=>x[0]===t)?.[2]||1;}
function renderInput(q,v,frozen){
 if(q.type==="choice")return '<div class="option-list">'+q.opts.map((o,i)=>{const selected=v!==undefined&&v!==null&&Number(v)===i;let cls="option";if(selected)cls+=" selected";if(frozen){if(i===q.a)cls+=" right";else if(selected)cls+=" wrong";}return '<button class="'+cls+'" '+(frozen?"disabled":"")+' onclick="selectOption('+i+')" aria-pressed="'+selected+'"><span class="letter">'+String.fromCharCode(65+i)+'</span><span>'+esc(o)+'</span></button>';}).join("")+'</div>';
 if(q.type==="fill"){const values=Array.isArray(v)?v:[];return '<p class="hint">按编号填写代码片段。'+(q.accepts?'每空独立计分。':'')+'</p><div class="blank-list">'+q.a[0].map((x,i)=>'<div class="blank-item"><label class="blank-label" for="blank-'+i+'">第 '+(i+1)+' 空</label><input id="blank-'+i+'" class="answer-input blank-input" value="'+esc(values[i]||"")+'" '+(frozen?"readonly":"")+' oninput="inputChanged()" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="填写代码"></div>').join("")+'</div>';}
 let ph=q.type==="output"?"按实际输出逐行填写，不附解释":q.type==="program"?"在这里编写 Python 程序":"写下你的答案，再看参考作答要点";
 return '<textarea id="answer" class="answer-text '+(q.type==="program"?"editor":"")+'" rows="'+(q.type==="program"?10:5)+'" '+(frozen?"readonly":"")+' placeholder="'+ph+'" oninput="inputChanged()" spellcheck="false" autocapitalize="off" autocomplete="off">'+esc(v||"")+'</textarea>';
}
function renderFeedback(q,s){const g=s.graded[q.id];
 if(q.accepts){
   const hits=blankHits(q,s.answers[q.id]);
   const answers=q.a[0].map((x,i)=>{
     const correct=hits[i]||s.marks[q.id]?.[i];
     const allow=!correct && s.answers[q.id]?.[i]?.trim();
     return '<div class="blank-row">'+badge((i+1)+" · "+(correct?"正确":"待复习"),correct?"green":"red")+'<code>'+esc(x)+'</code>'+(allow?btn("等价，改判","acceptBlank("+i+")","sm"):"")+'</div>';
   }).join("");
   return '<div class="feedback '+(g===1?'correct':'incorrect')+'"><h3>参考填法 · 答对 '+g*4+' / 4 空'+(s.paper?' · '+g*8+' 分':'')+'</h3>'+answers+'<p>'+esc(q.e)+'</p></div>';
 }
 if(objective(q)){const ans=q.type==="choice"?String.fromCharCode(65+q.a)+". "+q.opts[q.a]:q.type==="fill"?q.a[0].map((x,i)=>"第 "+(i+1)+" 空："+x).join("\n"):q.a[0];return '<div class="feedback '+(g===1?"correct":"incorrect")+'"><h3>'+(g===1?"回答正确":"需要复习")+'</h3><p><strong>参考答案</strong></p><pre>'+esc(ans)+'</pre><p><strong>解析：</strong>'+esc(q.e)+'</p>'+(g===0&&answered(q,s.answers[q.id])&&q.type!=='choice'?'<p class="small-muted">若你的写法与参考答案等价，可自行核对并修正判定。</p>'+btn("等价答案，标记正确","overrideCorrect()","sm"):"")+'</div>';}
 const marks=s.marks[q.id]||[];return '<div class="feedback"><h3>'+(q.type==="program"?"参考程序":"参考答案")+'</h3>'+(q.type==="program"?'<pre class="reference-code">'+esc(q.model)+'</pre>':'<p>'+esc(q.model)+'</p>')+'<p><strong>按评分点检查自己的答案'+(s.paper?'（每项 '+(pointValue(q.type)/q.points.length)+' 分）':'')+'</strong></p><div class="rubric">'+q.points.map((p,i)=>'<label><input type="checkbox" class="point-check" onchange="saveMarks()" '+(marks[i]?"checked ":"")+(g!==undefined?"disabled":"")+'><span>'+esc(p)+'</span></label>').join("")+'</div>'+(g!==undefined?badge("自评："+Math.round(g*100)+"%",g===1?"green":"red"):btn("确认自评","saveSelfGrade()","primary sm"))+'</div>';
}
function renderQuiz(scroll=true){const s=currentSession();if(!s)return renderHome();if(s.finished&&!s.submitted&&s.mode!=="drill")return renderResult();nav(s.mode==="exam"?"mock":"practice");const q=MAP.get(s.ids[s.idx]),v=s.answers[q.id],g=s.graded[q.id],frozen=s.submitted||g!==undefined,reference=frozen||s.revealed[q.id];const isDrill=s.mode==="drill";const drillDone=isDrill&&drillProgress(s).done===s.ids.length;const timing=s.mode==="exam"&&!s.submitted&&s.deadline;
 const label=s.paper?"模拟卷 "+s.paper+(s.submitted?" · 讲评":""):s.mode==="exam"?(s.submitted?"模拟考试 · 试卷讲评":"模拟考试"):isDrill?"全题库刷题":"专项练习";
 const exitCall=s.submitted?"renderResult()":"go('"+(s.mode==="exam"?"mock":"practice")+"')";
 const submit=s.mode!=="exam"&&!reference?btn(objective(q)?"提交本题":"查看参考答案","submitPractice()","primary"):"";
 const next=s.idx<s.ids.length-1?btn("下一题","goQuestion("+(s.idx+1)+")"):s.mode==="exam"&&!s.submitted?btn("交卷","submitExam()","primary"):s.submitted?btn("返回成绩","renderResult()","primary"):isDrill?btn(drillDone?"查看本轮总结":"继续未完成题","finishDrill()","primary"):btn("完成练习","finishPractice()","primary");
 show('<div id="quiz-root"><div class="topline"><div><h1>'+label+'</h1><span class="small-muted">'+(s.mode==="exam"&&!s.submitted?"交卷前不显示答案":isDrill?"本轮顺序固定 · 自动保存进度":"认真推导，答完再看解析")+'</span></div>'+btn(s.submitted?"返回成绩":s.paper?"保存并返回":"返回主页",exitCall,"sm")+'</div><div class="quiz-mobile-progress"><strong id="mobile-progress">第 '+(s.idx+1)+' / '+s.ids.length+' 题</strong>'+(timing?'<span class="mini-timer" id="mini-timer">--:--</span>':'<span class="small-muted" id="mobile-done"></span>')+'</div><div class="quiz-area"><section class="panel question-panel"><div class="question-meta">'+(s.paper?badge(sectionName(q)):badge(TYPES[q.type]))+(s.paper&&!reference?"":badge("第 "+q.ch+" 章","gray")+badge(q.tag,"gray"))+(s.mode==="exam"?badge(pointValue(q.type)+" 分","gray"):"")+'</div><h1>'+esc(q.q)+'</h1>'+(q.code?questionCode(q):"")+(q.example?'<p class="hint">样例</p>'+code(q.example):"")+renderInput(q,v,frozen)+(reference?renderFeedback(q,s)+sourceHint(q):"")+'<div class="question-actions"><button class="btn" '+(s.idx===0?"disabled ":"")+'onclick="goQuestion('+(s.idx-1)+')">上一题</button><div class="right-actions">'+submit+next+'</div></div></section><aside class="panel aside"><h3>答题进度</h3>'+(timing?'<div class="timer" id="timer">--:--</div>':"")+'<div id="progress-block"></div><div id="question-map" class="'+(isDrill?"drill-question-map":"")+'"></div><div class="legend-row"><span><i class="mark"></i>已作答</span><span><i class="mark green"></i>正确</span><span><i class="mark red"></i>错误</span><span><i class="mark yellow"></i>待自评</span></div><div class="actions" style="margin-top:18px">'+(s.mode==="exam"&&!s.submitted?btn("交卷并评分","submitExam()","primary"):s.submitted?btn("查看成绩","renderResult()","primary"):isDrill?(drillDone?btn("查看本轮总结","finishDrill()","primary"):btn("跳到未完成题","jumpUnfinished()","sm"))+btn("保存进度并返回","go('practice')","sm"):btn("结束本轮","finishPractice()"))+'</div></aside></div></div>');
 updateMap();tick();if(scroll)scrollPageTop();
}
function updateMap(){const s=currentSession();if(!$("question-map")||!s)return;const done=s.ids.filter(id=>answered(MAP.get(id),s.answers[id])).length,graded=s.ids.filter(id=>s.graded[id]!==undefined).length;
 $("progress-block").innerHTML='<div class="progressbig">'+(s.idx+1)+' / '+s.ids.length+'</div><div class="bar"><i style="width:'+percent(s.mode==="drill"?graded:done,s.ids.length)+'%"></i></div><div class="small-muted">'+(s.mode==="drill"?"本轮已完成 "+graded+" / "+s.ids.length+" 题":"已作答 "+done+" 题 · 已评分 "+graded+" 题")+'</div>';
 $("question-map").innerHTML='<div class="grid-map">'+s.ids.map((id,i)=>{const q=MAP.get(id),g=s.graded[id];let c="qnum";if(g!==undefined)c+=g===1?" correct":" incorrect";else if((s.submitted&&!objective(q))||s.revealed[id])c+=" pending";else if(answered(q,s.answers[id]))c+=" answered";if(i===s.idx)c+=" current";return '<button class="'+c+'" onclick="goQuestion('+i+')" aria-label="第 '+(i+1)+' 题">'+(i+1)+'</button>';}).join("")+'</div>';
 if($("mobile-done"))$("mobile-done").textContent=s.mode==="drill"?"已完成 "+graded+" 题":"已作答 "+done+" 题";
}
function submitPractice(){saveCurrent();const s=currentSession(),q=MAP.get(s.ids[s.idx]),v=s.answers[q.id];if(!answered(q,v)&&!(q.accepts&&v?.some(x=>x.trim()))){toast("请先填写答案");return;}
 if(q.accepts&&!answered(q,v)&&!confirm("仍有空未填写，确定提交本题？"))return;if(objective(q)){const g=gradeObjective(q,v);s.graded[q.id]=g;record(q.id,g);}else s.revealed[q.id]=true;persist();renderQuiz(false);}
function overrideCorrect(){const s=currentSession(),q=MAP.get(s.ids[s.idx]);if(s.graded[q.id]!==0||!objective(q)||!answered(q,s.answers[q.id]))return;if(!confirm("确认你的答案与参考答案等价？"))return;s.graded[q.id]=1;const r=state.stats[q.id];if(r){r.correct++;r.last="correct";r.lastRatio=1;}persist();renderQuiz(false);}
function saveMarks(){
 const s=currentSession(),id=s.ids[s.idx];
 s.marks[id]=Array.from(document.querySelectorAll(".point-check")).map(e=>e.checked);
 persist();
}
function acceptBlank(i){
 const s=currentSession(),id=s.ids[s.idx],q=MAP.get(id);
 if(!q.accepts||!s.answers[id]?.[i]?.trim()||s.marks[id]?.[i]||blankHits(q,s.answers[id])[i])return;
 if(!confirm("确认第 "+(i+1)+" 空与参考填法等价？"))return;
 const marks=s.marks[id]??=[];
 marks[i]=true;
 const ratio=blankHits(q,s.answers[id]).filter((x,j)=>x||marks[j]).length/4;
 s.graded[id]=ratio;
 const r=state.stats[id];
 if(r){if(ratio===1){r.correct++;r.last="correct";}r.lastRatio=ratio;}
 persist();renderQuiz(false);
}
function saveSelfGrade(){const s=currentSession(),q=MAP.get(s.ids[s.idx]);if(s.graded[q.id]!==undefined)return;const marks=Array.from(document.querySelectorAll(".point-check")).map(e=>e.checked),ratio=marks.filter(Boolean).length/q.points.length;s.marks[q.id]=marks;s.graded[q.id]=ratio;record(q.id,ratio);persist();renderQuiz(false);}
function submitExam(force=false,slot=sessionSlot){
 const s=state[slot];
 if(!s||s.mode!=="exam"||s.submitted)return;
 if(sessionSlot===slot)saveCurrent();
 const done=s.ids.filter(id=>answered(MAP.get(id),s.answers[id])).length;
 if(!force&&!confirm("已完整作答 "+done+" / "+s.ids.length+" 题，确定交卷？"))return;
 s.submitted=true;
 s.ids.forEach(id=>{
    const q=MAP.get(id);
    if(objective(q)){
      const g=gradeObjective(q,s.answers[id]);
      s.graded[id]=g;
      record(id,g);
    }
 });
 persist();
 if(!force||(sessionSlot===slot&&$("quiz-root")))renderResult();
 else if(page==="mock"&&$("paper-grid"))renderMock();
}
function finishPractice(){const s=currentSession();if(!s||s.mode!=="practice")return;saveCurrent();const graded=s.ids.filter(id=>s.graded[id]!==undefined).length;if(graded<s.ids.length&&!confirm("还有未评分题目，确定结束练习？"))return;s.finished=true;persist();renderResult();}
function tick(){
 for(const slot of examSlots){
   const s=state[slot];
   if(!s||s.mode!=="exam"||s.submitted||!s.deadline)continue;
   const seconds=Math.max(0,Math.ceil((s.deadline-Date.now())/1000));
   if(slot===sessionSlot)for(const id of ["timer","mini-timer"]){
     const el=$(id);
     if(el){
       el.textContent=String(Math.floor(seconds/60)).padStart(2,"0")+":"+String(seconds%60).padStart(2,"0");
       el.classList.toggle("warn",seconds<=300);
     }
   }
   if(seconds===0){
     submitExam(true,slot);
     toast((s.paper?"模拟卷 "+s.paper+" ":"")+"时间到，已自动交卷");
   }
 }
}
function renderResult(){const s=currentSession();if(!s)return renderHome();const exam=s.mode==="exam",drill=s.mode==="drill",pending=s.ids.filter(id=>s.graded[id]===undefined).length;if(exam&&pending===0){s.finished=true;persist();}nav(exam?"mock":"practice");const score=s.ids.reduce((a,id)=>a+(s.graded[id]||0)*(exam?pointValue(MAP.get(id).type):1),0),correct=s.ids.filter(id=>s.graded[id]===1).length,total=exam?100:s.ids.length;
 const list=s.ids.map((id,i)=>{const q=MAP.get(id),g=s.graded[id],status=g===undefined?badge(exam?"待自评":"未评分","gray"):g===1?badge("正确","green"):badge(g===0?"错误":Math.round(g*100)+"%","red");return '<article class="review-item"><div class="review-index">'+(i+1)+'</div><div><div class="meta">'+badge(TYPES[q.type])+badge("第 "+q.ch+" 章","gray")+status+'</div><p>'+esc(q.q)+'</p></div>'+btn("查看","review("+i+")","sm")+'</article>';}).join("");
 const rows=(s.paper?PAPER_PLAN.map(x=>x[0]):Object.keys(TYPES)).map(t=>{const ids=s.ids.filter(id=>MAP.get(id).type===t);if(!ids.length)return "";return '<tr><td>'+TYPES[t]+'</td><td>'+ids.filter(id=>s.graded[id]===1).length+' / '+ids.filter(id=>s.graded[id]!==undefined).length+'</td><td>'+(s.paper?ids.reduce((n,id)=>n+(s.graded[id]||0)*pointValue(t,s),0)+' / '+ids.length*pointValue(t,s):ids.length)+'</td></tr>';}).join("");
 show('<div class="topline"><h1>'+(s.paper?"模拟卷 "+s.paper+" · 成绩":exam?"模拟考试成绩":drill?"全题库刷题总结":"本轮练习总结")+'</h1>'+btn("返回主页","go('"+(exam?"mock":"practice")+"')")+'</div><div class="summary"><section class="score-card"><span>'+(exam?"当前得分":"完全正确题数")+'</span><div class="score">'+(exam?Number(score.toFixed(1)):correct)+' <span style="font-size:24px;color:#c0d7f8">/ '+total+'</span></div><p>完全正确 '+correct+' 题 · 已评分 '+(s.ids.length-pending)+' / '+s.ids.length+' 题</p><small>'+(exam&&pending?"尚有 "+pending+" 道主观题待自评，完成后会更新总分。":pending?"未评分题仍可继续作答。":"所有题目已评分。")+'</small></section><section class="panel"><h3>题型分析</h3><div class="table-wrap"><table class="result-table"><thead><tr><th>题型</th><th>正确 / 已评分</th><th>'+(s.paper?'得分':'总数')+'</th></tr></thead><tbody>'+rows+'</tbody></table></div></section></div><div class="section-head"><h2>逐题讲评</h2><span>查看解析、补充自评</span></div><section class="panel"><div class="review-list">'+(s.paper&&pending?btn("继续自评（剩 "+pending+" 题）","review("+s.ids.findIndex(id=>s.graded[id]===undefined)+")","primary"):"")+list+'</div></section><div class="actions" style="margin-top:20px">'+btn("复习错题","go('wrong')","primary")+(drill?btn("重新随机一轮","newDrill()"):btn("再练一轮","go('"+(exam?"mock":"practice")+"')"))+'</div>');scrollPageTop();}
function review(i){const s=currentSession();if(s.mode==="practice")s.finished=false;s.idx=i;persist();renderQuiz();}
function renderWrong(){nav("wrong");const wrong=BANK.filter(q=>state.stats[q.id]?.last==="wrong");const list=wrong.map((q,i)=>'<article class="review-item"><div class="review-index">'+(i+1)+'</div><div><div class="meta">'+badge(TYPES[q.type])+badge("第 "+q.ch+" 章","gray")+'</div><p>'+esc(q.q)+'</p><span class="small-muted">练习 '+state.stats[q.id].attempts+' 次</span></div>'+btn("重练","startWrongOne('"+q.id+"')","sm")+'</article>').join("");
 show(hero("错题本","自动收录最近一次未完全答对的题目。再次答对就会从待复习列表移出。","<b>"+wrong.length+"</b>道待练错题")+stats()+'<div class="section-head"><h2>待复习题目</h2><span>按照题库顺序</span></div>'+(wrong.length?'<section class="panel"><div class="actions" style="margin-bottom:15px">'+btn("随机重练全部错题","startWrong()","primary")+'</div><div class="review-list">'+list+'</div></section>':'<div class="empty">暂无错题。先完成一轮练习吧！<br><div style="margin-top:14px">'+btn("前往刷题","go('practice')","primary")+'</div></div>')+'<p class="footnote">'+btn("清空全部练习记录","resetStats()","danger sm")+'</p>');}
function startWrong(){const list=BANK.filter(q=>state.stats[q.id]?.last==="wrong");if(list.length&&canReplace())startSession("practice",shuffle(list).map(q=>q.id));}
function startWrongOne(id){if(canReplace())startSession("practice",[id]);}
function resetStats(){if(confirm("确定清空当前浏览器的全部练习记录和答题进度？此操作不可恢复。")){state={stats:{},session:null,drill:null};sessionSlot="session";persist();renderWrong();}}
function pills(s){return '<div class="pill-list">'+s.split("|").map(x=>'<span class="pill">'+esc(x)+'</span>').join("")+'</div>';}
function chapterCard(ch,title,items,functions){return '<section class="panel">'+badge("第 "+ch+" 章")+'<h2>'+esc(title)+'</h2><ul>'+items.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul>'+pills(functions)+btn("练习本章","chooseChapter("+ch+")","sm")+'</section>';}
function renderKnowledge(){nav("knowledge");show(hero("考点与函数清单","考前快速复习课件和必掌握函数中的高频基础。格式化输出不作为专项重点。","")+'<div class="section-head"><h2>章节考点</h2></div><div class="knowledge-grid">'+chapterCard(2,"数据表示与操作",["input 默认返回字符串；eval 计算表达式；print 的 sep、end。","标识符、赋值、数值类型、字符串索引和切片。","区分列表、元组、集合、字典；append 与 extend；sort 与 sorted。","算术、关系、逻辑、成员运算，注意负数 // 和 %。","math 模块和常见数学函数。"],"input|eval|print|list|tuple|set|find|join|pop|append|extend|sort|sorted|sum|add|discard|keys|values|items|abs|min|max|pow|exp|sin|cos")+chapterCard(3,"结构化程序设计",["顺序、单分支、双分支、多分支、嵌套选择。","while 和 for，range 的左闭右开及步长。","break、continue、pass 和循环 else。","列表解析、循环嵌套、try-except。"],"if|elif|else|while|for|range|break|continue|pass|try|except")+chapterCard(4,"函数",["def、调用、形参实参、return 和多返回值。","位置参数、关键字参数、默认参数。","*args 是元组，**kwargs 是字典。","列表传参：修改对象与重新绑定的区别。","lambda、局部与全局变量。"],"def|return|*args|**kwargs|lambda|global")+chapterCard(5,"数据分析与可视化",["ndarray 创建、索引、切片、复制、逐元素运算与 axis。","array、arange、linspace 的区别。","Pandas Series、DataFrame、read_csv、loc、iloc。","Matplotlib 折线、散点、柱状图；颜色与线型、坐标轴、图例。","subplot 行列数与从 1 开始的编号。"],"array|arange|linspace|Series|DataFrame|read_csv|plot|scatter|bar|subplot|title|xlabel|ylabel|grid|legend|show")+'</div><p class="footnote">范围：第 2–5 章课件、需要掌握的函数和课堂题型示例。题库为同类练习，不代表正式考试原题。</p>');}
readState();
document.querySelectorAll("[data-nav]").forEach(el=>el.addEventListener("click",()=>go(el.dataset.nav)));
tick();
if(location.hash==="#papers")renderMock();else renderHome();
setInterval(tick,1000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)tick();});
if("serviceWorker" in navigator && location.protocol==="https:")navigator.serviceWorker.register("./sw.js").catch(()=>{});
