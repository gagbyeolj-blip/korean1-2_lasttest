'use strict';
// 관리자 비밀번호 변경: 실제 보안이 아닌 로컬 학습용 잠금입니다.
const ADMIN_PASSWORD = '73918426';
const $ = id => document.getElementById(id);
let session = [], responses = [], index = 0, selected = '', answered = false;
// Fisher–Yates 셔플: 원본 문제은행을 변경하지 않고 중복 없는 무작위 순서를 생성합니다.
function shuffle(items){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
// 띄어쓰기, 대소문자, 문장 끝 기호 차이를 허용합니다.
function normalize(s){return s.normalize('NFKC').toLowerCase().replace(/\s+/g,'').replace(/[.!?。]+$/g,'');}
function correct(q,a){return q.answers.some(v=>normalize(v)===normalize(a));}
function screen(name){for(const id of ['home','game','result'])$(id).hidden=id!==name;}
for(let n=10;n<=100;n+=10){const o=document.createElement('option');o.value=n;o.textContent=`${n}문제`;$('count').append(o);}
$('count').value='20';
$('start').onclick=()=>{session=shuffle(QUESTIONS).slice(0,Number($('count').value));responses=[];index=0;screen('game');render();};
function render(){const q=session[index];selected='';answered=false;$('feedback').hidden=true;$('answer').disabled=false;document.querySelectorAll('[data-answer]').forEach(b=>b.disabled=false);$('answer').value='';$('notice').textContent='';$('unit').textContent=q.unit;$('kind').textContent=q.type==='O'?'O / X 퀴즈':'단답형';$('question').textContent=q.question;$('progressText').textContent=`${index+1} / ${session.length}`;$('progress').value=index/session.length*100;$('ox').hidden=q.type!=='O';$('short').hidden=q.type!=='S';document.querySelectorAll('[data-answer]').forEach(b=>{b.classList.remove('selected');b.setAttribute('aria-pressed','false');});$('submit').textContent='답안 확인';if(q.type==='S')$('answer').focus();}
document.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{selected=b.dataset.answer;document.querySelectorAll('[data-answer]').forEach(x=>{x.classList.toggle('selected',x===b);x.setAttribute('aria-pressed',String(x===b));});$('notice').textContent='';});
// 첫 제출에서만 채점하고 정답을 표시합니다. 다음 클릭은 문제 이동 전용입니다.
$('answerForm').onsubmit = e => {
  e.preventDefault();
  if (answered) {
    index++;
    if (index < session.length) { render(); return; }
    const n = responses.filter(r => r.ok).length;
    $('score').textContent = `${Math.round(n/session.length*100)}점`;
    $('resultText').textContent = `${session.length}문제 중 ${n}문제 정답 · ${session.length-n}문제 오답`;
    screen('result');
    return;
  }
  const q = session[index];
  const a = q.type === 'O' ? selected : $('answer').value.trim();
  if (!a) { $('notice').textContent = '답안을 먼저 입력하거나 선택하세요.'; return; }
  const ok = correct(q,a);
  responses.push({q,a,ok});
  answered = true;
  $('notice').textContent = '';
  $('answer').disabled = true;
  document.querySelectorAll('[data-answer]').forEach(b => b.disabled = true);
  $('feedback').className = 'feedback ' + (ok ? 'right' : 'wrong');
  $('verdict').textContent = ok ? '정답이에요!' : '오답이에요.';
  $('solution').textContent = '정답: ' + q.answers[0];
  $('explanation').textContent = '해설: ' + q.explanation;
  $('feedback').hidden = false;
  $('progress').value = (index+1)/session.length*100;
  $('submit').textContent = index === session.length-1 ? '결과 보기' : '다음 문제';
  $('submit').focus();
};
$('quit').onclick=()=>{if(confirm('현재 회차를 종료하고 처음으로 돌아갈까요?')){session=[];responses=[];screen('home');}};$('retry').onclick=()=>{session=[];responses=[];index=0;answered=false;screen('home');};
// 관리자 인증은 매번 필요하며 창을 닫으면 잠깁니다.
function login(){ $('password').value='';$('loginError').textContent='';$('login').showModal();$('password').focus(); }
$('admin').onclick=login;$('review').onclick=login;$('cancelLogin').onclick=()=>$('login').close();
$('loginForm').onsubmit=e=>{e.preventDefault();if($('password').value!==ADMIN_PASSWORD){$('loginError').textContent='비밀번호가 올바르지 않습니다.';return;}$('password').value='';$('login').close();$('filter').value=responses.length?'session':'all';renderKey();$('keyDialog').showModal();};
$('closeKey').onclick=()=>$('keyDialog').close();$('keyDialog').addEventListener('close',()=>$('keyList').replaceChildren());$('filter').onchange=renderKey;
function renderKey(){const mode=$('filter').value;const items=mode==='all'?QUESTIONS:mode==='session'?session:responses.filter(r=>!r.ok).map(r=>r.q);const list=$('keyList');list.replaceChildren();if(!items.length){list.textContent='표시할 문제가 없습니다.';return;}items.forEach((q,i)=>{const box=document.createElement('article');box.className='keyitem';const r=responses.find(x=>x.q.id===q.id);for(const [tag,value] of [['strong',`${i+1}. ${q.question}`],['p',q.unit],['p',`정답: ${q.answers.join(' / ')}`],['p',`해설: ${q.explanation}`],...(r?[['p',`제출 답안: ${r.a} (${r.ok?'정답':'오답'})`]]:[])]){const el=document.createElement(tag);el.textContent=value;box.append(el);}list.append(box);});}
