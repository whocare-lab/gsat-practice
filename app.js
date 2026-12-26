const $=s=>document.querySelector(s),root=$('main'),dlg=$('dialog'),names={'G':'高中學測'},years=[115,114,113,112,111,110],books=Object.keys(DB),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),ids=books.flatMap(k=>DB[k].nums.map(n=>k+'_'+n)),book=id=>DB[id.split('_')[0]],number=id=>+id.split('_')[1],key=id=>book(id).a[number(id)],qid=id=>id.startsWith('數學110_')&&number(id)>13?String.fromCharCode(51+number(id)):number(id),title=id=>book(id).y+' 年 '+book(id).t+' · 第 '+qid(id)+' 題'
const button=(t,c,cl='',dis=false)=>`<button data-c="${c}" class="${cl}" ${dis?'disabled':''}>${t}</button>`,pick=(t,c,on)=>button(t,c,on?'on':''),link=(s,url)=>url?`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${s} ↗</a>`:'',line='<div class="line"></div>',profile=n=>({n,hist:[],wrong:[],seen:[],d:null}),K='gsat-practice:'
let db={i:0,p:[profile('本機')],large:false},u,g='G',year=115,t='國文',mode=10,skip=false,solved=false,pg,view,session,zoom=false,current=0
try{db=JSON.parse(localStorage.getItem(K))||db}catch{}
function save(){try{localStorage.setItem(K,JSON.stringify(db))}catch{$('#warn').hidden=false}}
function show(which,html,top=true){
view=which;document.body.className=g+(db.large?' large':'')
$('#err').textContent='錯題本 '+u.wrong.length;$('#who').innerHTML='<span>'+esc(u.n)+'</span> ▾';$('#size').textContent=db.large?'標準字':'大字版';root.innerHTML=html
if(top)scrollTo(0,0)
}
function ask(s,act,label='確定'){dlg.innerHTML=`<h3>${s}</h3><div class="split snug">${button('取消','close')+button(label,act,'main')}</div>`;dlg.showModal()}
const matchesYear=(d,x)=>d.t===x&&(!year||d.y===year)
function subjects(){return [...new Set(books.filter(k=>DB[k].g==g&&(!year||year==DB[k].y)).map(k=>DB[k].t))].sort((a,b)=>'國文國綜英語閱讀英語聽力英文數學數學A數學B社會自然寫作國寫商管專一'.indexOf(a)-'國文國綜英語閱讀英語聽力英文數學數學A數學B社會自然寫作國寫商管專一'.indexOf(b))}
const matches=d=>d.g==g&&(!year||d.y==year)&&d.t==t
const pool=()=>ids.filter(id=>matches(book(id))&&(!solved||book(id).solved.includes(number(id)))&&!(skip&&book(id).fig.includes(number(id))))
const fresh=()=>pool().filter(i=>!u.seen.includes(i))
function home(top=true){
 const ss=subjects();if(!ss.includes(t))t=ss[0]
 if((!year&&!mode)||!year&&['國寫','寫作'].includes(t)){if(!mode)mode=10;if(['國寫','寫作'].includes(t)){year=115;return home(false)}}
 const range=pool(),left=fresh(),bk=books.find(k=>matches(DB[k])),d=DB[bk],n=range.length,manual=!d.nums.length,wrong=u.wrong.filter(id=>book(id).g==g),seen=u.seen.filter(id=>book(id).g==g).length,done=u.hist.filter(h=>h.g==g)
 const total=done.reduce((v,h)=>v+h.list.length,0),correct=done.reduce((v,h)=>v+h.score,0)
 show('home',`<div class="row banner"><div><b>110–115 學年度　·　1363 題</b><h1>高中學測</h1>國綜、英文、數學、社會、自然與國寫</div><img width="96" height="96" src="icon192.png" alt=""></div>
 ${u.d?`<div class="card row sp"><div><b>尚未完成　${u.d.name}</b><p class="sub">已答 ${Object.values(u.d.ans).filter(Boolean).length} / ${u.d.list.length} 題</p></div>${button('接續作答 →','resume','main')}</div>`:''}
 <div class="layout"><div class="card"><div class="row"><h2>${names[g]}</h2><span class="tag">${year?year+' 年':'跨年混合'} ・ ${manual?'自評':n+' 題'}</span></div>
 <div class="label">年度</div><div class="chips">${[...years,0].map(y=>pick(y?y+' 年':'跨年混合','year:'+y,year==y)).join('')}</div>
 ${g!='B'?`<div class="label">科目</div><div class="chips">${ss.filter(x=>year||!['國寫','寫作'].includes(x)).map(x=>pick(x+' '+(books.filter(k=>matchesYear(DB[k],x)).reduce((n,k)=>n+DB[k].nums.length,0)||'自評'),'subject:'+x,t==x)).join('')}</div>`:''}
 ${manual?'':`<div class="label">練習方式</div><div class="chips">${[5,10,20,...(year?[0]:[])].map(v=>pick(v?'隨機 '+v+' 題':'全卷依序','mode:'+v,v==mode)).join('')}</div>`}
 ${!manual?`<label class="inline snug"><input type="checkbox" id="skip" ${skip?'checked':''}>略過圖表題（自動辨識）</label><label class="inline snug"><input type="checkbox" id="solved" ${solved?'checked':''}>只練有解題說明的題目（${ids.filter(id=>matches(book(id))&&book(id).solved.includes(number(id))).length} 題）</label>`:''}
 <p class="sub snug">${manual?'可在作答欄練習，依官方資料自評。':mode?'本輪還有 '+left.length+' 題。抽過的題目不重複，剩餘不足時只出剩下的題目。':'依序練習可自動批改的題目。非選題可開啟完整題本自評。'}</p>
 ${!manual&&!n?'<p class="warn">這個篩選條件沒有題目，請取消勾選或更換科目。</p>':button(manual?'開啟寫作題本 →':mode&&!left.length?'重開本輪練習':'開始練習 · '+(mode?Math.min(left.length,mode):n)+' 題 →',manual?'read:'+bk:mode&&!left.length?'reset':'start','wide go main')}
 ${year?`<div class="row snug info">${button('完整題本與評分資料','read:'+bk,'flat thin')}${link('官方試題',d.url)}</div>`:''}
 </div>
 <aside class="stack side"><section class="card"><div class="row"><h3>本區練習紀錄</h3>${button('查看 →','logs','flat thin')}</div><div class="stat"><div class="ring" style="--p:${total?correct/total*100:0}%"><div><b>${total?Math.round(correct/total*100)+'%':'—'}</b><small>答對率</small></div></div><div>已完成 <b>${done.length}</b> 回<br>已練 <b>${seen}</b> 題</div></div>${button('重練本區錯題（'+wrong.length+'）','retry','wide',!wrong.length)}</section>
 <section class="card"><h3>陪讀建議</h3><p class="sub snug">${g=='C'?'請孩子先圈出關鍵字，再指出文章、圖表中支持答案的證據。訂正時比較自己和當年考生常選的答案。':g=='G'?'多選題請逐項標註理由。選填題按格號輸入，非選題對照評分規準。110 年數學未分 A、B。':'先確認題目描述的是企業決策、作業流程還是資訊工具。計算題先寫單位，再代入數字。'}</p></section></aside></div>
 <section class="card"><h3>離線與安裝</h3>${local?'電腦版已包含全部年度。':year?`<button id="dl" onclick="offline(this,${year})">下載這個年度 · ${(sizes[year]/1e6).toFixed(2)} MB</button>`:'請先選擇單一年度下載。'}<p>iPhone 用 Safari → 分享 → 加入主畫面。Android 用 Chrome → 選單 → 安裝應用程式。</p><div class="info"><a href="https://github.com/whocare-lab/gsat-practice/releases/latest">下載電腦版 ZIP ↗</a></div>解壓縮後開啟 index.html。答案依公告，解析草稿尚未逐題核定，未完成處標示整理中。</section>`,top);downloaded(year)
}
function begin(kind,yes=false){
 if(!yes&&(u.d||kind=='again'))return ask((u.d?'開始後會取代未交卷的練習。':'')+(kind=='again'?'重新開放目前範圍的題目，保留歷史成績。':''),'new:'+kind,'開始')
 const retry=kind=='retry'
 if(kind=='again'){const set=new Set(pool());u.seen=u.seen.filter(x=>!set.has(x))}
 let list=retry?u.wrong.filter(id=>book(id).g==g):mode?fresh():pool()
 if(mode||retry){for(let i=list.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}list=list.slice(0,retry?10:mode)}
 if(!list.length){alert('沒有符合的題目，請調整選項。');return home()}
 u.d={list,g,ans:{},i:0,name:retry?names[g]+'錯題':(year||'跨年')+' · '+t,full:!retry&&!mode};save();resume()
}
function resume(){session=u.d;g=session.g;current=session.i;question()}
function refs(d){return `<div class="info sub snug">${link('官方卷',d.url)+link('公布答案',d.ans)+link('評分原則',d.rubric)+link('試題分析',d.ref)}</div>`}
function viewer(k){
 let d=DB[k]
 return `<div><div class="row bar">${button('‹ 前頁','page:-1','',pg==1)}<select aria-label="題本頁碼" id="pg">${Array.from({length:d.pages},(_,j)=>`<option value="${j+1}" ${pg==j+1?'selected':''}>${j+1} / ${d.pages} 頁</option>`).join('')}</select>${button('後頁 ›','page:1','',pg==d.pages)+button(zoom?'縮回':'放大','zoom')}</div><div class="page"><img alt="原卷第 ${pg} 頁" class="${zoom?'big':''}" data-c="zoom" loading="lazy" src="${d.dir}${pg}.webp"></div><p class="sub"><b id="focusN"></b>題組前文可按「前頁」查閱。點圖放大後可左右拖動。</p></div>`
}
let openK
function readBook(k,p=1){
 openK=k;pg=p;let d=DB[k];g=d.g
 show('read',`<div class="viewer">${viewer(k)}<aside class="card desk">${button('← 回選題','home','flat')}<h2 class="snug">${d.y} 年 · ${d.t}</h2>${refs(d)}${line}<h3>自評練習</h3><p class="snug">${d.t=='國寫'||d.t=='寫作'?'先用一句話重述題目的任務，再列出立場、具體事例與事例如何支持立場。完成後逐段圈出細節，檢查結尾是否回應題旨。國寫請再核對各小題的字數與評分規準。':'先在紙上完成。非選題請寫出判斷依據、推導過程與結論，再比對提供的參考資料。這個閱讀模式不計分。'}</p><label>非選擇題作答（本機自存，不自動計分）<textarea rows="6" oninput="db.notes??={};db.notes[openK]=this.value;save()">${esc(db.notes?.[k]||'')}</textarea></label>${line}${button('回到選題','home','wide main')}</aside></div>`)
}
function correct(h,id){return key(id).split('|').includes(h.ans[id])}
const local=location.protocol==='file:',stored={},storeName=K+VERSION
if(!local&&'serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})
async function loadOne(k){
 if(DB[k].ready)return
 if(local)await new Promise((ok,no)=>{let s=document.createElement('script');s.src=DB[k].dir+'exam.js';s.onload=ok;s.onerror=no;document.head.append(s)})
 else stored[k]=await (await fetch(DB[k].dir+'exam.json')).json()
 if(!stored[k]?.a)throw Error()
 Object.assign(DB[k],stored[k],{ready:true})
}
let loading=false
async function ensure(keys){
 if(loading)return false;loading=true
 try{await Promise.all([...new Set(keys)].map(loadOne));return true}
 catch{alert('題庫未能開啟。請確認已下載相關年度，或將電腦版完整解壓縮。');return false}
 finally{loading=false}
}
function files(y){return books.filter(k=>DB[k].y==y).flatMap(k=>[DB[k].dir+'exam.json',...Array.from({length:DB[k].pages},(_,j)=>DB[k].dir+(j+1)+'.webp')])}
async function offline(btn,y){
 btn.disabled=true
 try{
 if(!navigator.serviceWorker.controller)throw Error()
 let c=await caches.open(storeName),ls=files(y)
 for(let i=0;i<ls.length;i+=4){btn.textContent='下載中 '+i+' / '+ls.length;await c.addAll(ls.slice(i,i+4))}
 btn.textContent=y+' 年已下載，可離線作答'
 }catch{btn.textContent='請連網重新整理，再點此重試';btn.disabled=false}
}
async function downloaded(y){
 if(local||!window.caches||!y)return
 try{const c=await caches.open(storeName),set=new Set((await c.keys()).map(v=>v.url))
 if(files(y).every(x=>set.has(new URL(x,location.href).href))&&year==y&&$('#dl')){$('#dl').disabled=true;$('#dl').textContent=y+' 年已可離線練習'}}catch{}
}
function multiQ(id){
 let d=book(id),n=number(id)
 return d.g==='G'&&!d.f.includes(n)&&(key(id).split('|')[0].length>1||d.t.startsWith('數學')&&n>=(d.t==='數學B'?8:7)&&n<=(d.y===110?13:12))
}
function choices(id){
 let d=book(id),n=number(id)
 if(g==='C')return 'ABCD'
 if(d.t.startsWith('數學'))return '12345'
 if(d.t==='英文'){
 if(d.y===110)return n>=31&&n<=40?'ABCDEFGHIJ':'ABCD'
 if(n===49)return 'ABCDEFGHIJ'.slice(0,({111:6,112:8,113:6,114:10,115:6})[d.y])
 return n>=21&&n<=30?'ABCDEFGHIJ':n>=31&&n<=34?'ABCDE':'ABCD'
 }
 return d.t==='自然'&&d.y===112&&[6,8].includes(n)?'ABCDEF':'ABCDE'
}
function part(h,id){
 let a=h.ans[id]||''
 if(!a||!multiQ(id))return correct(h,id)?1:0
 let opts=choices(id)
 return Math.max(0,...key(id).split('|').map(k=>1-2*[...opts].filter(c=>k.includes(c)!==a.includes(c)).length/opts.length))
}
function tips(id){
 const d=book(id),n=number(id),e=d.details[n],a=session.ans[id]||'',opts=choices(id),right=key(id).split('|')[0],s=e?.stats
 let out='<div class="advice">'
 if(e?.goal)out+='<b>評量目標</b><p>'+esc(e.goal)+'</p>'
 if(e?.steps)out+='<b>AI 整理，非官方解析</b><p>'+esc(e.steps)+'</p>'
 else out+='<b>解析整理中</b>'
 if(d.g==='C'&&!(d.y==114&&d.t==='國文'&&n==4)){
 const slug={'國文':'chinese','自然':'science','社會':'social'}[d.t]
 out+='<p><a target="_blank" rel="noopener noreferrer" href="https://youbei.tw/exam/'+d.y+'/'+slug+'/'+n+'">有備｜看第 '+n+' 題詳解 ↗</a><br>外站參考，需連網，本站未逐題審核。計分依官方答案。</p>'
 }
 if(d.g==='G')out+='<p><a target="_blank" rel="noopener noreferrer" href="https://student.104.com.tw/hs/file/">104 落點分析｜查找 '+d.y+' 年'+esc(d.t)+'試題解析 ↗</a><br>外站需登入，請依年度與科目查閱。本站未審核外站內容。</p>'
 if(multiQ(id)){
 let best=key(id).split('|').sort((x,y)=>[...opts].filter(c=>x.includes(c)!==a.includes(c)).length-[...opts].filter(c=>y.includes(c)!==a.includes(c)).length)[0]
 let extra=[...a].filter(c=>!best.includes(c)),missing=[...best].filter(c=>!a.includes(c))
 out+='<p>多選題 · 練習得分 '+part(session,id).toFixed(2)+' / 1</p><p>多選了 '+(extra.join('、')||'無')+'　漏選了 '+(missing.join('、')||'無')+'</p><p>'+(a?'共 '+opts.length+' 個選項，判斷錯 '+(extra.length+missing.length)+' 個。每錯一項扣 2 ÷ '+opts.length+'，最低 0 分。':'整題未答為 0 分。')+'</p>'
 }
 if(s&&Object.keys(s).length){
 out+='<h3>當年全體考生選答比例</h3>'+[...'ABCD'].map(c=>'<p class="dist">'+c+' '+(c===right?'✓':'')+'<meter min="0" max="100" value="'+s[c]+'"></meter>'+s[c]+'%</p>').join('')+'<p>資料取自會考官方試題分析 PDF 第 '+e.page+' 頁，另有未答或複選，合計可能不足 100%。</p>'
 }
 return out+'</div>'+refs(d)
}


function question(page,top=true){
 const h=session,id=h.list[current],n=number(id),d=book(id),k=id.split('_')[0],a=h.ans[id]||'',end=!!h.time,fill=d.g=='G'&&d.f.includes(n),letters=choices(id),multi=multiQ(id),l=h.list.length
 pg=page||d.p[n];openK=k
 let input=fill?`<label>依格號順序填入 ${key(id).length} 格，不加分隔符號<input type="text" autocomplete="off" id="digits" class="wide snug" placeholder="一格一碼，負號也占一格" value="${esc(a)}"></label>`:`<div class="keys">${[...letters].map(c=>pick(c,'answer:'+c,a.includes(c))).join('')}</div>`
 show('quiz',`<div class="row bar"><div class="inline">${button(end?'← 成績':'← 暫停',end?'result':'home','flat')}<b>${title(id)}</b></div><small>${esc(u.n)} ｜ 第 ${current+1} / ${l} 題</small></div><div class="viewer">${viewer(k)}<aside class="card desk">
 <div class="row"><h3>${title(id)}</h3>${button('定位','locate','flat thin')}</div>
 <div class="progress"><div id="pr" style="width:${100*(current+1)/l}%"></div></div>

 ${end?`<div class="notice ${correct(h,id)?'ok':'bad'}">${correct(h,id)?'答對':'待複習'}　作答 <b>${esc(a||'空白')}</b>　正解 <b>${key(id).replace('|',' 或 ')}</b></div>`:`<p class="sub">${fill?'選填題':multi?'依原卷選項作答，可複選。單選僅勾一項，再按可取消。':'單選題，再按一次可取消。'}</p><div class="space">${input}</div>`}
 <div class="row snug">${button('上一題','move:-1','',!current)}${current+1<l?button('下一題 →','move:1','main'):button(end?'查看成績':'交卷批改',end?'result':'finish','main')}</div>
 ${end?tips(id):''}${line}
 <div class="row"><small id="counter">${end?'綠色答對，紅色待複習':'已答 '+Object.values(h.ans).filter(Boolean).length+' / '+l+' 題'}</small>${end?'':button('提前交卷','finish','flat thin')}</div>
 <div class="numbers snug">${h.list.map((x,j)=>button(j+1,'goto:'+j,'num '+(end?correct(h,x)?'ok':'bad':h.ans[x]?'done':'')+(j==current?' current':''))).join('')}</div></aside></div>`,top)
 $('#focusN').textContent='作答第 '+qid(id)+' 題。';if(!page&&d.pages>1){const box=$('.page'),img=box.firstChild;img.onload=()=>{if(d.loc?.[n]){const pos=img.clientHeight*d.loc[n];box.scrollTop=Math.max(0,pos-40);box.querySelector(".pointer")?.remove();let mark=document.createElement('span');mark.className='pointer';mark.textContent='▶';mark.style.top=Math.max(1,pos-5)+'px';box.append(mark)}};if(img.complete)img.onload()}
}
function mark(a){
 const id=session.list[current];session.ans[id]=a;save()
 $('.num.current').classList.toggle('done',!!a)
 document.querySelectorAll('.keys button').forEach(b=>b.classList.toggle('on',a.includes(b.textContent)))
 $('#counter').textContent='已答 '+Object.values(session.ans).filter(Boolean).length+' / '+session.list.length+' 題'
}
function finish(){
 const h=session
 if(!u.d||h.time)return
 h.time=Date.now();h.score=0
 for(const id of h.list){
  if(!u.seen.includes(id))u.seen.push(id)
  u.wrong=u.wrong.filter(x=>x!=id)
  if(correct(h,id))h.score++;else u.wrong.push(id)
 }
 u.hist.unshift(h);u.d=null;save();result()
}
function result(){
 let h=session,wrong=h.list.filter(id=>!correct(h,id)),n=h.list.length
 g=h.g;show('result',`<div class="narrow stack"><div class="row">${button('← 回選題','home','flat')+button('列印成績','print','compact')}</div><div class="card"><span class="tag">${esc(u.n)}　·　${names[g]}</span><h2 class="snug">${h.name}</h2>
 <div class="report"><div><small>答對</small><strong>${h.score} / ${n}</strong></div><div><small>待複習</small><strong>${wrong.length}</strong></div><div><small>${h.full&&g=='B'?'模擬分數':'答對率'}</small><strong>${Math.round(h.score/n*100)}${h.full&&g=='B'?' 分':'%'}</strong></div></div>
 <p class="sub">含多選部分給分　${h.list.reduce((sum,id)=>sum+part(h,id),0).toFixed(2)} / ${n} 分。每題等權，答對率只計全對題。練習計分，非正式級分。</p>
 <div class="inline snug">${button('逐題複習','goto:0','main')+button('重練本區錯題','retry','',!u.wrong.some(x=>book(x).g==g))+button('繼續選題','home')}</div></div>
 <div class="card"><h3>點題號看原卷與講解</h3><p class="sub">左邊是作答，右邊是正解。錯題排在最前面。</p><div class="gridlist snug">${[...wrong,...h.list.filter(x=>correct(h,x))].map(id=>button(`<span>${title(id)}</span><span>${esc(h.ans[id]||'－')} → ${key(id).replace('|',' 或 ')}　›</span>`,'goto:'+h.list.indexOf(id),correct(h,id)?'ok':'bad')).join('')}</div></div></div>`)
}
function logs(err=false){
 show(err?'mistakes':'logs',`<div class="narrow stack"><div class="row"><h2>${esc(u.n)}的${err?'錯題本':'練習紀錄'}</h2>${button('回到選題','home')+button('列印','print')}</div>
 ${Object.keys(names).map(x=>{
 let hs=u.hist.filter(h=>h.g==x),ws=u.wrong.filter(i=>book(i).g==x),a=hs.reduce((v,h)=>v+h.list.length,0),b=hs.reduce((v,h)=>v+h.score,0)
 return `<div class="card ${x}"><div class="row"><h3>${names[x]}</h3>${button('錯題重練 · '+ws.length,'redo:'+x,'compact',!ws.length)}</div>
 <p class="sub snug">共 ${hs.length} 回，答對 ${b} / ${a} 題，累計含重練。每次最多重練 10 題，答對後移出。</p><div class="gridlist snug">${err?ws.map(id=>button(title(id)+'　查看講解','look:'+id)).join(''):hs.map(h=>button(`<span>${h.name}<br><small>${new Date(h.time).toLocaleString('zh-TW')}</small></span><b>${h.score} / ${h.list.length}　›</b>`,'past:'+u.hist.indexOf(h))).join('')}</div></div>`}).join('')}</div>`)
}
document.addEventListener('input',e=>{
 if(e.target.id=='digits'){const s=e.target.value.normalize('NFKC').replace(/[−–]/g,'-').replace(/[^0-9-]/g,'');e.target.value=s;mark(s)}
})
document.addEventListener('change',e=>{if(e.target.id=='pg')turn(+e.target.value);if(e.target.id=='solved'){solved=e.target.checked;home(false)}if(e.target.id=='skip'){skip=e.target.checked;home(false)}})
function turn(n){if(view=='read')readBook(openK,n);else question(n,false)}
document.addEventListener('click',async e=>{
 let el=e.target.closest('[data-c]');if(!el||el.disabled)return
 let [c,x]=el.dataset.c.split(':'),h=session
 if(dlg.open&&c!='add')dlg.close()
 let need=[]
 if(['start','reset'].includes(c)||c==='new'&&x!=='retry')need=pool()
 if(['retry','redo'].includes(c)||c==='new'&&x==='retry')need=u.wrong
 if(c==='resume')need=u.d.list
 if(c==='past')need=u.hist[+x].list
 if(c==='look')need=u.hist.find(h=>h.list.includes(x)).list
 if(loading)return; if(need.length&&!await ensure(need.map(id=>id.split('_')[0])))return
 switch(c){
 case 'home':return home()
 case 'large':db.large=!db.large;document.body.classList.toggle('large',db.large);$('#size').textContent=db.large?'標準字':'大字版';save();if(view=='quiz')question(pg==book(h.list[current]).p[number(h.list[current])]?null:pg,false);return
 case 'group':g=x;mode=10;t=subjects()[0];break
 case 'year':solved=false;year=+x;if(!year&&['國寫','寫作'].includes(t))t=subjects()[0];break
 case 'subject':solved=false;t=x;break
 case 'mode':mode=+x;break
 case 'reset':return begin('again')
 case 'start':case 'retry':return begin(c)
 case 'new':return begin(x,true)
 case 'resume':return resume()
 case 'read':return readBook(x)
 case 'locate':return question()
 case 'zoom':zoom=!zoom;if(view=='read')return readBook(openK,pg);return question(pg==book(h.list[current]).p[number(h.list[current])]?null:pg,false)
 case 'page':return turn(pg+(+x))
 case 'answer':{let id=h.list[current],a=h.ans[id]||'';return mark(a.includes(x)?a.replace(x,''):multiQ(id)?[...a,x].sort().join(''):x)}
 case 'goto':case 'move':current=c=='goto'?+x:current+(+x);if(!h.time){h.i=current;save()}return question()
 case 'finish':{let n=h.list.filter(id=>!h.ans[id]).length;return ask(n?'還有 '+n+' 題空白，交卷後列入錯題。':'已完成本回作答，現在批改嗎？','yes','確認交卷')}
 case 'yes':return finish()
 case 'result':return result()
 case 'logs':case 'mistakes':return logs(c=='mistakes')
 case 'past':session=u.hist[+x];return result()
 case 'look':session=u.hist.find(h=>h.list.includes(x));current=session.list.indexOf(x);g=session.g;return question()
 case 'redo':g=x;return begin('retry')
 case 'print':return print()
  default:return
 }
 home(false)
})
u=db.p[db.i];home()