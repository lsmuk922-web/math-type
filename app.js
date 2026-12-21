// 수험생 수학 유형 검사 — 화면 동작. 문항 · 유형 · 교재 루트는 data.js(AX · Q · T · B · RT · FIN · route).
// 유형 그림은 uni/<유형>.webp (유니티콘), 교재 표지는 books/<열쇠>.webp.
{
const N=Q.length;
const KEY='suneung-math-type-v2';
const $=id=>document.getElementById(id);
const TINT={nt:'#D9CBF0',nf:'#CDEACB',sj:'#CBE4F6',sp:'#FBEBB0'};
const tint=c=>TINT[c[1]==='N'?(c[2]==='T'?'nt':'nf'):(c[3]==='J'?'sj':'sp')];
const uni=c=>`uni/${c}.webp`;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

let st={ans:Array(N).fill(null),cur:0,show:false};
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&Array.isArray(s.ans)&&s.ans.length===N)st=s}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
// 성명 칸에 적은 이름: 답과 따로 두어 「다시 검사하기」 를 해도 남음. 통지표 머리 · 결과 그림 · 복사 글에 들어감.
const NKEY=KEY+'-name',esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let who='';try{who=(localStorage.getItem(NKEY)||'').slice(0,10)}catch(e){}
const filled=()=>st.ans.filter(v=>v!==null).length;
const opp=c=>c.split('').map((l,i)=>AX[i].a===l?AX[i].b:AX[i].a).join('');
const side=(l,i)=>AX[i].a===l?AX[i].la:AX[i].lb;

// 채점: 축마다 점수가 높은 쪽 글자. 같으면 더 많은 문항에서 고른 쪽.
const score=()=>{
  const pa=AX.map(()=>0),pb=AX.map(()=>0),ca=AX.map(()=>0);
  Q.forEach((q,i)=>{if(st.ans[i]===null)return;const o=q.o[st.ans[i]];if(o[1]===AX[q.x].a){pa[q.x]+=o[2];ca[q.x]++}else{pb[q.x]+=o[2];ca[q.x]--}});
  const code=AX.map((a,i)=>pa[i]>pb[i]||(pa[i]===pb[i]&&ca[i]>0)?a.a:a.b).join('');
  return {code,n:AX.map((a,i)=>pa[i]+pb[i]?pa[i]/(pa[i]+pb[i]):.5)};
};

// 유형 통지표 한 장. n 이 있으면 내 결과(축 막대까지), 없으면 유형 살펴보기.
const typeHTML=(code,n)=>{
  const t=T[code],m=opp(code);
  const axes=n?`<div class="axes">${AX.map((a,i)=>{const left=code[i]===a.a,p=Math.round(n[i]*100);return `<div class="ax"><span class="${left?'on':''}">${a.a} ${a.la}</span><div class="bar" role="img" aria-label="${a.la} ${p}%, ${a.lb} ${100-p}%"><i style="${left?`left:0;width:${p}%`:`right:0;width:${100-p}%`}"></i></div><span class="${left?'':'on'}">${a.lb} ${a.b}</span></div>`}).join('')}</div>`:'';
  return `<div class="rhead"><h2>${n?'유형 통지표':'유형 살펴보기'}</h2><span>${n&&who?`성명 <b>${esc(who)}</b> · 수학 영역`:'수학 영역 · 공부 성향'}</span></div>
  <div class="hero" style="--tint:${tint(code)}">
    <div class="fig"><img src="${uni(code)}" alt="${code} ${t[0]} 유니티콘 그림"></div>
    <div>
      <div class="code">${code.split('').map((l,i)=>`<div><strong>${l}</strong><span>${side(l,i)}</span></div>`).join('')}</div>
      <h3 class="tname"><mark>${t[0]}</mark></h3>
      <p class="tag">“${t[1]}”</p>
      <p class="desc">${t[2]}</p>
    </div>
  </div>
  ${axes}
  <div class="cols">
    <div class="col"><h3>이런 게 강점</h3><ul>${t[3].map(x=>`<li>${x}</li>`).join('')}</ul></div>
    <div class="col"><h3>이건 조심</h3><ul>${t[4].map(x=>`<li>${x}</li>`).join('')}</ul></div>
    <div class="col"><h3>공부 처방</h3><ul>${t[5].map(x=>`<li>${x}</li>`).join('')}</ul></div>
  </div>
  <div class="route"><h3>${code}에게 맞는 커리큘럼</h3><p class="lead">위에서부터 차례로 가요.</p><div class="steps">${route(code).map((x,i)=>`<div class="step"><img src="books/${x[0]}.webp" alt="${B[x[0]][0]} 표지" loading="lazy"><div><div class="n"><i>${i+1}</i><strong>${B[x[0]][0]}</strong><small>${B[x[0]][1]} · ${B[x[0]][2]}</small></div><p>${x[1]}</p></div></div>`).join('')}</div></div>
  <div class="mate"><img src="${uni(m)}" alt="" loading="lazy"><div><h3>찰떡 스터디 메이트</h3><b>${m} ${T[m][0]}</b><span>네 글자가 모두 반대라 서로의 빈 곳을 채워 줘요.</span></div></div>`;
};

const renderRows=()=>{
  $('rows').innerHTML=Q.map((q,i)=>`<button type="button" class="row${i===st.cur&&!st.show?' cur':''}" data-go="${i}" aria-label="${i+1}번 문항${st.ans[i]===null?'':', '+(st.ans[i]+1)+'번에 마킹함'}"><b>${i+1}</b>${[0,1,2].map(k=>`<span class="bub${st.ans[i]===k?' on':''}">${k+1}</span>`).join('')}</button>`).join('');
  $('cnt').textContent=`${filled()} / ${N} 마킹`;
};
const renderGrid=(me,sel)=>{
  $('tgrid').innerHTML=Object.keys(T).map(c=>`<button type="button" class="tc${c===me?' me':''}${c===sel?' sel':''}" data-t="${c}"><img src="${uni(c)}" alt="" loading="lazy"><em>${c}</em><strong>${T[c][0]}</strong><small>${T[c][1]}</small></button>`).join('');
};

let selT=null,scanning=false;
const render=()=>{
  const main=$('main'),all=filled()===N,showing=st.show&&all;
  $('sheet').classList.toggle('wide',showing||scanning);
  $('omr').hidden=showing||scanning;
  let me=null;
  if(scanning){
    main.innerHTML=`<div class="scan"><h2>답안지를 읽고 있어요</h2><p>마킹 ${N}개 확인 중</p></div>`;
  }else if(showing){
    const r=score();me=r.code;
    main.innerHTML=`<div class="res">${typeHTML(r.code,r.n)}<div class="acts"><button class="btn" id="saveimg" type="button">결과 이미지 저장</button><button class="btn alt" id="copy" type="button">결과 복사하기</button><button class="btn alt" id="again" type="button">다시 검사하기</button><span class="toast" id="toast" role="status"></span></div></div>`;
  }else if(st.cur>=N){
    main.innerHTML=`<div class="done"><h2>마킹 완료</h2><p>${N}문항에 모두 답했어요. 답안지를 내면 결과가 나와요.</p><button class="btn" id="submit" type="button">답안지 제출하기</button><div class="nav" style="justify-content:center"><button class="ghost" id="prev" type="button">마지막 문항 다시 보기</button></div></div>`;
  }else{
    const q=Q[st.cur];
    main.innerHTML=`<div class="qtop"><span>${filled()} / ${N}</span><div class="prog"><i style="width:${filled()/N*100}%"></i></div></div>
      <div class="qnum">${st.cur+1}.</div>
      <h2 class="qtext">${q.q}</h2>
      <div class="opts">${q.o.map((o,k)=>`<button type="button" class="opt${st.ans[st.cur]===k?' on':''}" data-k="${k}"><span class="bub">${k+1}</span><span>${o[0]}</span></button>`).join('')}</div>
      <div class="nav"><button class="ghost" id="prev" type="button" ${st.cur===0?'disabled':''}>← 이전 문항</button><button class="ghost" id="next" type="button" ${st.ans[st.cur]===null?'disabled':''}>다음 문항 →</button></div>`;
  }
  $('idcode').textContent=me?me.split('').join(' '):'? ? ? ?';
  renderGrid(me,selT);renderRows();save();prep();
};
const nextEmpty=from=>{for(let i=from;i<N;i++)if(st.ans[i]===null)return i;for(let i=0;i<N;i++)if(st.ans[i]===null)return i;return N};
const wipe=()=>{st={ans:Array(N).fill(null),cur:0,show:false};selT=null;$('detail').innerHTML='';render()};

$('main').addEventListener('click',e=>{
  const o=e.target.closest('.opt');
  if(o){
    st.ans[st.cur]=+o.dataset.k;
    o.parentNode.querySelectorAll('.opt').forEach(b=>b.classList.toggle('on',b===o));
    renderRows();save();
    const at=st.cur;
    setTimeout(()=>{if(st.cur===at&&!st.show){st.cur=nextEmpty(at+1);render()}},calm?0:260);
    return;
  }
  const b=e.target.closest('button'),id=b&&b.id;
  if(id==='prev'){st.cur=Math.max(0,Math.min(st.cur,N)-1);render()}
  if(id==='next'){st.cur=Math.min(N,st.cur+1);render()}
  if(id==='submit'){
    const open=()=>{scanning=false;st.show=true;render();$('sheet').scrollIntoView({block:'start'})};
    if(calm)open();else{scanning=true;render();setTimeout(open,1150)}
  }
  if(id==='again'){wipe();scrollTo({top:0})}
  if(id==='saveimg')saveImg(b);
  if(id==='copy'){
    const r=score(),t=T[r.code];
    const txt=`${who?who+'의':'나의'} 수학 공부 유형: ${r.code} ${t[0]}\n"${t[1]}"\n강점: ${t[3].join(', ')}\n공부 처방: ${t[5].join(' / ')}\n추천 커리큘럼: ${route(r.code).map(x=>B[x[0]][0]).join(' → ')}\n찰떡 메이트: ${opp(r.code)} ${T[opp(r.code)][0]}`+(FRAME?'':`\n나도 해 보기: ${location.origin+location.pathname}`);
    navigator.clipboard.writeText(txt).then(()=>{$('toast').textContent='복사했어요. 친구에게 붙여 넣어 보세요!'},()=>{$('toast').textContent='복사가 막혀 있어요. 화면을 캡처해 공유해 주세요.'});
  }
});
$('rows').addEventListener('click',e=>{const r=e.target.closest('[data-go]');if(!r)return;st.show=false;st.cur=+r.dataset.go;render();$('main').scrollIntoView({block:'nearest'})});
$('reset').addEventListener('click',wipe);
$('tgrid').addEventListener('click',e=>{
  const c=e.target.closest('[data-t]');if(!c)return;
  selT=selT===c.dataset.t?null:c.dataset.t;
  $('detail').innerHTML=selT?`<div class="card res">${typeHTML(selT,null)}</div>`:'';
  $('tgrid').querySelectorAll('.tc').forEach(b=>b.classList.toggle('sel',b.dataset.t===selT));
  if(selT)$('detail').scrollIntoView({block:'nearest',behavior:calm?'auto':'smooth'});
});
$('axtable').innerHTML=AX.map((a,i)=>`<tr><td>${a.la} / ${a.lb}</td><td>${a.a} ${a.la}</td><td>${a.b} ${a.lb}</td><td>${Q.map((q,k)=>q.x===i?k+1:null).filter(Boolean).join(', ')}번</td></tr>`).join('');

// ── 결과 이미지 (1080×1350, 인스타 세로 한 장) ──
const loadImg=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
const makeCard=async r=>{
  const code=r.code,t=T[code],m=opp(code),steps=route(code);
  const BODY="'Pretendard Variable',Pretendard,'Apple SD Gothic Neo','Malgun Gothic',sans-serif",SERIF="'Noto Serif KR',serif",CODE="'Black Han Sans',"+BODY;
  try{await Promise.all([document.fonts.load("100px 'Black Han Sans'",'가A'),document.fonts.load("900 40px 'Noto Serif KR'",'가A'+t[1]),document.fonts.load("600 30px 'Noto Serif KR'",t[1]),document.fonts.load("800 30px 'Pretendard Variable'",'가A')])}catch(e){}
  const [logo,me,mate,...covers]=await Promise.all(['logo.webp',uni(code),uni(m),...steps.map(x=>`books/${x[0]}.webp`)].map(loadImg));
  const W=1080,H=1350,PAPER='#FBF9F3',INK='#16171A',MUTE='#666A72',LINE='#D9D4C7',OMR='#E2466A',DEEP='#B92B50',SOFT='#FCE4EA',TN=tint(code),L=64;
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const wrap=(s,max)=>{const out=[];let cur='';s.split(' ').forEach(w=>{const nx=cur?cur+' '+w:w;if(x.measureText(nx).width>max&&cur){out.push(cur);cur=w}else cur=nx});if(cur)out.push(cur);return out};
  const fit=(img,X,Y,w,h,alignBottom)=>{if(!img)return;const s=Math.min(w/img.width,h/img.height),iw=img.width*s,ih=img.height*s;x.drawImage(img,X+(w-iw)/2,alignBottom?Y+h-ih:Y+(h-ih)/2,iw,ih)};
  x.fillStyle=PAPER;x.fillRect(0,0,W,H);x.textBaseline='alphabetic';
  // 머리
  if(logo){const h=30;x.drawImage(logo,L,44,logo.width*h/logo.height,h)}
  x.textAlign='right';x.fillStyle=MUTE;x.font=`600 24px ${BODY}`;x.fillText('수험생 수학 유형 검사',W-L,68);
  x.fillStyle=INK;x.fillRect(L,96,W-2*L,5);x.fillRect(L,107,W-2*L,1.5);
  // 그림
  x.fillStyle=TN;x.beginPath();x.ellipse(826,452,204,214,0,0,Math.PI*2);x.fill();
  fit(me,630,150,392,520,true);
  // 유형
  x.textAlign='left';x.fillStyle=MUTE;x.font=`600 28px ${BODY}`;x.fillText(who?`${who}의 수학 공부 유형은`:'나의 수학 공부 유형은',L,170);
  const bw=128,bh=150,gap=12;
  code.split('').forEach((l,i)=>{const X=L+i*(bw+gap),Y=196;x.fillStyle='#fff';x.fillRect(X,Y,bw,bh);x.lineWidth=2.5;x.strokeStyle=INK;x.strokeRect(X,Y,bw,bh);
    x.textAlign='center';x.fillStyle=INK;x.font=`104px ${CODE}`;x.fillText(l,X+bw/2,Y+104);
    x.fillStyle=MUTE;x.font=`600 19px ${BODY}`;x.fillText(side(l,i),X+bw/2,Y+136)});
  x.textAlign='left';let fs=68;x.font=`900 ${fs}px ${BODY}`;while(x.measureText(t[0]).width>548&&fs>40){fs-=2;x.font=`900 ${fs}px ${BODY}`}
  const nw=x.measureText(t[0]).width;x.fillStyle=TN;x.fillRect(L-4,432-fs*.36,nw+8,fs*.42);x.fillStyle=INK;x.fillText(t[0],L,432);
  x.font=`600 29px ${SERIF}`;let y=486;wrap(`“${t[1]}”`,548).forEach(s=>{x.fillText(s,L,y);y+=40});
  x.fillStyle=MUTE;x.font=`500 24px ${BODY}`;y+=6;wrap(t[2],548).slice(0,5).forEach(s=>{x.fillText(s,L,y);y+=36});
  // 강점 · 처방
  x.fillStyle=INK;x.fillRect(L,706,W-2*L,2);
  const list=(title,arr,X,w)=>{x.fillStyle=DEEP;x.font=`800 23px ${BODY}`;x.fillText(title,X,752);x.fillStyle=INK;x.font=`500 23px ${BODY}`;let yy=792;arr.forEach(s=>{x.fillStyle=OMR;x.fillRect(X,yy-15,7,7);x.fillStyle=INK;wrap(s,w-22).forEach(ln=>{x.fillText(ln,X+20,yy);yy+=33});yy+=5});return yy};
  // 커리큘럼 — 위 목록이 짧으면 줄을 올려 표지를 크게
  const RY=Math.min(1004,Math.max(924,Math.max(list('이런 게 강점',t[3],L,410),list('공부 처방',t[5],520,496))-4));
  x.fillStyle=INK;x.fillRect(L,RY,W-2*L,2);
  x.fillStyle=DEEP;x.font=`800 23px ${BODY}`;x.fillText(`${code}에게 맞는 커리큘럼`,L,RY+42);
  const cw=(W-2*L)/steps.length;
  steps.forEach((s2,i)=>{const X=L+i*cw;fit(covers[i],X,RY+60,cw-26,1176-RY-60,true);
    x.fillStyle=OMR;x.font=`900 24px ${SERIF}`;x.fillText(i+1,X,1216);
    x.fillStyle=INK;x.font=`700 21px ${BODY}`;x.fillText(B[s2[0]][0],X+22,1216);
    if(i<steps.length-1){x.fillStyle=LINE;x.font=`700 24px ${BODY}`;x.fillText('→',X+cw-30,(RY+60+1176)/2+8)}});
  // 메이트
  x.fillStyle=SOFT;x.fillRect(0,1262,W,88);
  x.fillStyle=DEEP;x.font=`700 24px ${BODY}`;x.fillText('찰떡 스터디 메이트',L,1316);const mw=x.measureText('찰떡 스터디 메이트').width;
  x.fillStyle=INK;x.font=`800 28px ${BODY}`;x.fillText(`${m} ${T[m][0]}`,L+mw+20,1317);
  fit(mate,W-L-96,1236,96,110,true);
  return new Promise(res=>c.toBlob(res,'image/png'));
};
// 어디서 열렸나: Claude 아티팩트 틀 안(미리 보기)인지, 우리 주소의 보통 웹(배포)인지
const FRAME=!!(window.__FRAME_PREAMBLE||window.claude);
let dl=null;
const getDL=async()=>{
  if(dl||!FRAME)return dl;
  for(let i=0;i<20&&!window.claude?.use;i++)await new Promise(r=>setTimeout(r,100));
  if(!window.claude?.use)return null;
  try{dl=await Promise.race([window.claude.use('downloads'),new Promise(r=>setTimeout(()=>r(null),4000))])}catch(e){dl=null}
  return dl;
};
const preview=(blob,code)=>{
  $('pvimg').src=URL.createObjectURL(blob);$('pvimg').alt=`수학 공부 유형 ${code} 결과 이미지`;$('pv').hidden=false;$('pvclose').focus();
};
// 보통 웹에서 저장: 휴대폰은 공유 창(사진 저장 · 인스타 스토리) → 안 되면 그림을 띄워 길게 눌러 저장, 컴퓨터는 바로 내려받기
const plainSave=async(blob,name,code,toast)=>{
  if(matchMedia('(pointer:coarse)').matches){
    const f=new File([blob],name,{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[f]})){
      try{await navigator.share({files:[f]});toast.textContent='';return}catch(e){if(e&&e.name==='AbortError'){toast.textContent='';return}}
    }
    toast.textContent='';preview(blob,code);return;
  }
  const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);
  toast.textContent='이미지를 저장했어요. 친구에게 보여 주세요!';
};
let card={key:'',blob:null};
const prep=()=>{
  if(!st.show||filled()<N)return;
  const key=st.ans.join('')+who;if(card.key===key)return;
  card={key,blob:null};makeCard(score()).then(b=>{if(card.key===key)card.blob=b},()=>{});
};
const saveImg=async btn=>{
  const toast=$('toast'),key=st.ans.join('')+who,r=score(),name=`수학공부유형_${r.code}.png`;
  let blob=card.key===key?card.blob:null;
  const fail=err=>{const c=err&&err.code;if(c==='declined')toast.textContent='저장을 취소했어요.';else if(c==='rate_limited')toast.textContent='잠시 후 다시 눌러 주세요.';else{toast.textContent='';preview(blob,r.code)}};
  if(dl&&blob){try{await dl.save({filename:name,data:blob});toast.textContent='이미지를 저장했어요. 친구에게 보여 주세요!'}catch(err){fail(err)}return}
  btn.disabled=true;toast.textContent='이미지를 만드는 중이에요…';
  try{if(!blob)blob=await makeCard(r)}catch(e){toast.textContent='이미지를 만들지 못했어요. 다시 눌러 주세요.';btn.disabled=false;return}
  if(!FRAME){await plainSave(blob,name,r.code,toast);btn.disabled=false;return}
  const d=await getDL();
  if(!d){toast.textContent='';preview(blob,r.code);btn.disabled=false;return}
  try{await d.save({filename:name,data:blob});toast.textContent='이미지를 저장했어요. 친구에게 보여 주세요!'}catch(err){fail(err)}finally{btn.disabled=false}
};
$('pvclose').addEventListener('click',()=>{$('pv').hidden=true;const u=$('pvimg').src;if(u.startsWith('blob:'))URL.revokeObjectURL(u);$('pvimg').removeAttribute('src')});
$('pv').addEventListener('click',e=>{if(e.target.id==='pv')$('pvclose').click()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('pv').hidden)$('pvclose').click()});

const nm=$('nm');nm.value=who;
nm.addEventListener('input',()=>{who=nm.value.trim().slice(0,10);try{localStorage.setItem(NKEY,who)}catch(e){}});
nm.addEventListener('change',()=>{nm.value=who;if(st.show)render()});
nm.addEventListener('keydown',e=>{if(e.key==='Enter')nm.blur()});
const start=d=>{if(d&&Array.isArray(d.ans)&&d.ans.length===N)st=d;render()};
window.claude?.hot?.snapshot?.(()=>st);
getDL();
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data);
}
