// Behavior of the public entrance and its pages (LandingPage.razor).
(()=>{
'use strict';
const $=id=>document.getElementById(id), home=$('home'),sources=$('sources'),pause=$('pause');
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),tracks=[...document.querySelectorAll('.ticker-track')];
function syncMotion(){pause.hidden=reduced.matches;}syncMotion();reduced.addEventListener('change',syncMotion);
pause.addEventListener('click',()=>{const paused=pause.getAttribute('aria-pressed')!=='true';tracks.forEach(t=>t.classList.toggle('paused',paused));pause.setAttribute('aria-pressed',String(paused));pause.textContent=paused?'Resume':'Pause';});
const questions=[
{q:"My child is in fourth grade. Why is she still struggling to read?",a:"A reading score tells us where to begin. It does not tell us why a child struggles. Identify the specific skill. Match the instruction to that need. Measure progress. Let the evidence guide the school team's next decision."},
{q:"We started an intervention weeks ago. How do we know if it's working?",a:"Compare repeated measures of the target skill with the goal. Review whether the intervention was delivered as intended. If progress is insufficient, the school team can examine the instruction and consider an adjustment."},
{q:"What happens when my child falls behind? Who is watching their progress?",a:"The school team determines the appropriate support and reviews progress with relevant staff and families. Bellstead is being developed to organize this process, not to replace professional judgment."},
{q:"Will anyone tell me when the plan needs to change?",a:"Families should know the goal, what support is being provided, how progress will be reviewed, and whom to contact with questions. Ask the school team for those details."},
{q:"Is another score really going to make a difference?",a:"A score alone changes nothing. Its value is in a decision: what to teach, how to support the student, and whether that support is helping."}
];
let timeout,mode='idle',index=0;
function familyReset(){clearTimeout(timeout);mode='idle';$('family-start').hidden=false;$('chaos-view').hidden=true;$('calm-view').hidden=true;$('noise-field').replaceChildren();}
function showQuestions(){clearTimeout(timeout);mode='chaos';$('family-start').hidden=true;$('chaos-view').hidden=false;$('calm-view').hidden=true;const field=$('noise-field');field.replaceChildren();
questions.forEach((o,i)=>{const el=document.createElement('div');el.className='float-q';el.textContent=o.q;el.style.setProperty('--top',(10+i*17)+'%');el.style.setProperty('--delay',(i*1.65)+'s');el.style.setProperty('--time',(10+i*.55)+'s');field.appendChild(el);});
$('stop-noise').focus();timeout=setTimeout(showCalm,19000);}
function renderQuestion(){const q=questions[index];$('question-text').textContent=q.q;$('answer-text').textContent=q.a;$('next-question').textContent=index===questions.length-1?'First question ↻':'Next question →';const el=$('question-choices');el.replaceChildren();questions.forEach((_,i)=>{const b=document.createElement('button');b.textContent=String(i+1);b.setAttribute('aria-label','Question '+(i+1));b.setAttribute('aria-current',String(i===index));b.onclick=()=>{index=i;renderQuestion();};el.appendChild(b);});}
function showCalm(){clearTimeout(timeout);mode='calm';$('family-start').hidden=true;$('chaos-view').hidden=true;$('noise-field').replaceChildren();$('calm-view').hidden=false;index=0;renderQuestion();$('next-question').focus();}
$('hear').onclick=showQuestions;$('skip-noise').onclick=showCalm;$('stop-noise').onclick=showCalm;
$('next-question').onclick=()=>{index=(index+1)%questions.length;renderQuestion();};
const patterns={flat:[34,36,32,35,38,36,38,40],rising:[34,38,44,51,60,68,76,83]};
function drawPattern(k){const pts=patterns[k].map((v,i)=>[48+i*527/7,250-v*2.2]);$('progress-line').setAttribute('points',pts.map(p=>p.join(',')).join(' '));const group=$('progress-points');group.replaceChildren();pts.forEach(([x,y])=>{let c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r',4);c.setAttribute('fill','#e2ad59');group.appendChild(c);});$('progress-heading').textContent=k==='flat'?'Review the intervention.':'Continue and monitor.';$('progress-explanation').textContent=k==='flat'?'The target skill is not improving meaningfully in this example. Review implementation and the match between instruction and need before deciding the next step.':'This example shows improvement across eight sessions. Confirm that gains persist and generalize before reducing support.';document.querySelectorAll('[data-pattern]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pattern===k)));}
document.querySelectorAll('[data-pattern]').forEach(b=>b.onclick=()=>drawPattern(b.dataset.pattern));drawPattern('flat');
const levels={district:['A single average can mask variation between schools.','District view: review variation in intervention participation, implementation and progress before directing support.'],school:['A school result can mask variation between grades.','School view: examine which grade-level teams may need support, rather than attributing differences to a single cause.'],grade:['A grade result can mask the needs of individual students.','Grade view: authorized teams review individual progress and implementation to identify the appropriate next steps.']};
document.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-level]').forEach(c=>c.setAttribute('aria-pressed',String(c===b)));const [h,p]=levels[b.dataset.level];$('district-message').textContent=h;$('district-detail').textContent=p;});
function showPage(focus=false){const page=location.hash.slice(1),target=page==='sources'?'evidence':['approach','parents','interventions','educators','districts','evidence'].includes(page)?page:'home';if(target!=='parents')familyReset();[home,...document.querySelectorAll('.site-page')].forEach(el=>el.hidden=el.id!==target);window.scrollTo(0,0);if(target==='evidence')sources.open=true;if(focus){if(target==='home')$('enter').focus({preventScroll:true});else $(target).focus({preventScroll:true});}}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mode==='chaos')showCalm();if(e.key==='Enter'&&!home.hidden&&document.activeElement===document.body){e.preventDefault();location.hash='#approach';}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='chaos')showCalm();});
window.addEventListener('hashchange',()=>showPage(true));showPage(false);
})();
