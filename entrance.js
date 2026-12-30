// Behavior of the public entrance and its five pages (LandingPage.razor).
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
// Recorded clips are fetched only after someone presses a button that plays sound.
const audioData=Object.fromEntries(["q0", "q1", "q2", "q3", "q4", "a1", "a2", "a3", "a4", "statement", "a0"].map(k=>[k,'audio/entrance/'+k+'.mp3?v=1']));
let audioCtx,active=[],generation=0,timeout,voiceTimers=[],mode='idle',index=0,muted=false,hasVoice=false;
const speechAvailable=()=>typeof speechSynthesis!=='undefined' && typeof SpeechSynthesisUtterance!=='undefined';
function clearSound(){document.querySelector('.question-display')?.classList.remove('await-question');generation++;active.forEach(n=>{try{n.stop()}catch(e){}});active=[];voiceTimers.forEach(clearTimeout);voiceTimers=[];if(speechAvailable())speechSynthesis.cancel();clearTimeout(timeout);}
const buffers={};
function audioBuffer(key){if(!audioData[key]||!audioCtx)return Promise.resolve(null);
 return buffers[key]??=(async()=>{const r=await fetch(audioData[key]);if(!r.ok)throw new Error('clip '+r.status);return audioCtx.decodeAudioData(await r.arrayBuffer());})().catch(()=>{delete buffers[key];return null;});}
function initAudio(){if(!audioCtx){const C=window.AudioContext||window.webkitAudioContext;if(C)audioCtx=new C();}if(audioCtx)audioCtx.resume().catch(()=>{});}
async function playClips(keys,offsets,token,volume=1){if(!audioCtx||muted)return false;try{const bs=await Promise.all(keys.map(audioBuffer));if(token!==generation||muted||bs.some(b=>!b))return false;const now=audioCtx.currentTime+.08;bs.forEach((b,i)=>{const n=audioCtx.createBufferSource(),g=audioCtx.createGain();n.buffer=b;g.gain.value=volume;n.connect(g);g.connect(audioCtx.destination);active.push(n);n.start(now+offsets[i]);});return true;}catch(e){return false;}}
function speak(text,rate=.94,voiceIndex=0){if(!speechAvailable()||muted)return;const u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=rate;const v=speechSynthesis.getVoices().filter(x=>/^en[-_]/i.test(x.lang));if(v.length)u.voice=v[voiceIndex%v.length];speechSynthesis.speak(u);}
function familyReset(){clearSound();mode='idle';$('family-start').hidden=false;$('chaos-view').hidden=true;$('calm-view').hidden=true;$('noise-field').replaceChildren();muted=false;$('mute-noise').setAttribute('aria-pressed','false');$('mute-noise').textContent='Mute';}
function startNoise(){clearSound();initAudio();mode='chaos';$('family-start').hidden=true;$('chaos-view').hidden=false;$('calm-view').hidden=true;const field=$('noise-field');field.replaceChildren();
questions.forEach((o,i)=>{const el=document.createElement('div');el.className='float-q';el.textContent=o.q;el.style.setProperty('--top',(10+i*17)+'%');el.style.setProperty('--delay',(i*1.65)+'s');el.style.setProperty('--time',(10+i*.55)+'s');field.appendChild(el);});
const token=generation;const clips=['q0','q1','q2','q3','q4'];hasVoice=clips.every(k=>audioData[k]);if(hasVoice){playClips(clips,[0,1.65,3.3,4.9,6.6],token,.34).then(ok=>{if(!ok&&token===generation&&!muted)questions.slice(0,3).forEach((o,i)=>speak(o.q,1.05,i));});}else if(!muted){questions.slice(0,3).forEach((o,i)=>speak(o.q,1.05,i));}
$('stop-noise').focus();timeout=setTimeout(()=>showCalm(true),19000);}
async function narrate(includeStatement=false){
 clearSound();initAudio();if(muted)return;
 const token=generation, q=questions[index], qi='q'+index, ai='a'+index;
 $('audio-status').textContent='Preparing narration…';
 if(audioData[qi]&&audioData[ai]&&audioCtx){
   const keys=includeStatement?['statement',qi,ai]:[qi,ai];
   try{const buffers=await Promise.all(keys.map(audioBuffer));if(token!==generation)return;
    if(buffers.every(Boolean)){
     const offsets=[0];for(let i=1;i<buffers.length;i++)offsets.push(offsets[i-1]+buffers[i-1].duration+.25);
     const ok=await playClips(keys,offsets,token,.82);
     if(ok){$('audio-status').textContent='Recorded narration plays here. Select Stop audio at any time.';
      if(includeStatement&&!reduced.matches){const qd=document.querySelector('.question-display');qd.classList.add('await-question');voiceTimers.push(setTimeout(()=>qd.classList.remove('await-question'),offsets[1]*1000+100));}
      voiceTimers.push(setTimeout(()=>{if(token===generation)$('audio-status').textContent='Narration complete.';},(offsets.at(-1)+buffers.at(-1).duration+0.2)*1000));return;}
    }
   }catch(e){}
 }
 if(token!==generation)return;
 if(speechAvailable()){if(includeStatement)speak('Uncertainty is not a plan.',.85);speak(q.q,.96,0);speak(q.a,.9,1);$('audio-status').textContent='Device narration. Voice quality and availability vary.';}else $('audio-status').textContent='Audio is unavailable on this device. The full response is provided in text.';
}
function renderQuestion(){const q=questions[index];$('question-text').textContent=q.q;$('answer-text').textContent=q.a;$('next-question').textContent=index===questions.length-1?'First question ↻':'Next question →';const el=$('question-choices');el.replaceChildren();questions.forEach((_,i)=>{const b=document.createElement('button');b.textContent=String(i+1);b.setAttribute('aria-label','Question '+(i+1));b.setAttribute('aria-current',String(i===index));b.onclick=()=>{clearSound();index=i;renderQuestion();};el.appendChild(b);});}
function showCalm(voice){clearSound();mode='calm';$('family-start').hidden=true;$('chaos-view').hidden=true;$('noise-field').replaceChildren();$('calm-view').hidden=false;index=0;renderQuestion();$('audio-status').textContent='';$('replay-answer').focus();if(voice&&!muted)narrate(true);}
$('hear').onclick=startNoise;$('skip-noise').onclick=()=>showCalm(false);$('stop-noise').onclick=()=>showCalm(true);
$('mute-noise').onclick=()=>{muted=!muted;$('mute-noise').setAttribute('aria-pressed',String(muted));$('mute-noise').textContent=muted?'Unmute':'Mute';if(muted){clearSound();timeout=setTimeout(()=>showCalm(false),6000);}else{startNoise();}};
$('replay-answer').onclick=()=>{muted=false;narrate(false);};$('stop-audio').onclick=()=>{clearSound();$('audio-status').textContent='Audio stopped.';};$('next-question').onclick=()=>{clearSound();index=(index+1)%questions.length;renderQuestion();};
const patterns={flat:[34,36,32,35,38,36,38,40],rising:[34,38,44,51,60,68,76,83]};
function drawPattern(k){const pts=patterns[k].map((v,i)=>[48+i*527/7,250-v*2.2]);$('progress-line').setAttribute('points',pts.map(p=>p.join(',')).join(' '));const group=$('progress-points');group.replaceChildren();pts.forEach(([x,y])=>{let c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r',4);c.setAttribute('fill','#e2ad59');group.appendChild(c);});$('progress-heading').textContent=k==='flat'?'Review the intervention.':'Continue and monitor.';$('progress-explanation').textContent=k==='flat'?'The target skill is not improving meaningfully in this example. Review implementation and the match between instruction and need before deciding the next step.':'This example shows improvement across eight sessions. Confirm that gains persist and generalize before reducing support.';document.querySelectorAll('[data-pattern]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pattern===k)));}
document.querySelectorAll('[data-pattern]').forEach(b=>b.onclick=()=>drawPattern(b.dataset.pattern));drawPattern('flat');
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{$('tool-preview').textContent=b.dataset.tool+' · Intended use: '+b.querySelector('span').textContent+' Operational implementation and outcome validation are separate development tasks.';});
const levels={district:['A single average can mask variation between schools.','District view: review variation in intervention participation, implementation and progress before directing support.'],school:['A school result can mask variation between grades.','School view: examine which grade-level teams may need support, rather than attributing differences to a single cause.'],grade:['A grade result can mask the needs of individual students.','Grade view: authorized teams review individual progress and implementation to identify the appropriate next steps.']};
document.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-level]').forEach(c=>c.setAttribute('aria-pressed',String(c===b)));const [h,p]=levels[b.dataset.level];$('district-message').textContent=h;$('district-detail').textContent=p;});
function showPage(focus=false){const page=location.hash.slice(1),target=page==='sources'?'evidence':['approach','parents','educators','districts','evidence'].includes(page)?page:'home';if(target!=='parents')familyReset();[home,...document.querySelectorAll('.site-page')].forEach(el=>el.hidden=el.id!==target);window.scrollTo(0,0);if(target==='evidence')sources.open=true;if(focus){if(target==='home')$('enter').focus({preventScroll:true});else $(target).focus({preventScroll:true});}}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mode==='chaos')showCalm(false);if(e.key==='Enter'&&!home.hidden&&document.activeElement===document.body){e.preventDefault();location.hash='#approach';}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='chaos')showCalm(false);else if(document.hidden)clearSound();});
window.addEventListener('hashchange',()=>showPage(true));showPage(false);
})();
