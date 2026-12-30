const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/api-DvXhHWlh.js","assets/scoring-IYM8ruMf.js"])))=>i.map(i=>d[i]);
import{$ as e,A as t,F as n,I as r,J as i,K as a,Q as o,R,T,X as l,Z as u,_,b,et as p,i as m,nt as h,q as g,w,y}from"./scoring-IYM8ruMf.js";var v=`modulepreload`,f={},x={},S=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},C=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=function(e){return`/bandon-crew/`+e}(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=i.pathname.endsWith(`.css`);return S(f,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?x[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:v,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete x[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(x[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},d=`America/Los_Angeles`,c=document.querySelector(`#widget`),E=`schedule`,D=[],O={wagers:[],results:[],rounds:[],scores:[],bets:[]};function k(e=new Date){let t=new Intl.DateTimeFormat(`en-US`,{timeZone:d,year:`numeric`,month:`2-digit`,day:`2-digit`,hour:`2-digit`,minute:`2-digit`,hourCycle:`h23`}).formatToParts(e),n=e=>t.find(t=>t.type===e)?.value||``;return{date:`${n(`year`)}-${n(`month`)}-${n(`day`)}`,hour:Number(n(`hour`)),minute:Number(n(`minute`))}}function A(e){if(!e)return``;let[t,n]=e.split(`:`),r=Number(t),i=r>=12?`PM`:`AM`;return`${r%12==0?12:r%12}:${n} ${i}`}function j(e){return new Intl.DateTimeFormat(`en-US`,{weekday:`short`,timeZone:`UTC`}).format(new Date(`${e}T12:00:00Z`))}function M(t,n){return(h(t,n)===`A`?t.sideB:t.sideA).map(t=>function(e){let t=e.trim().split(/\s+/);return t.at(-1)?.toLowerCase()===`sr`&&t.length>1?`${t.at(-2)} Sr`:t.at(-1)||e}(e(t)?.name||t)).join(`, `)}function N(e){let t=O.results.filter(t=>t.matchId===e.id);return O.rounds.length>0&&O.scores.length>0?y(e,t,O.rounds,O.scores):t.find(e=>e.source===`manual`)??null}function P(e,t){let n=N(e);return n?n.winner===`tie`?`Halved`:h(e,t)===n.winner?`W`:`L`:``}function F(e,t){return`/bandon-crew/?me=${encodeURIComponent(e.id)}${t}`}async function I(){if(R()){let e=T();return{wagers:e.wagers,results:e.matchResults,rounds:e.rounds,scores:e.scores,bets:e.bets}}let e=await C(()=>import(`./api-DvXhHWlh.js`).then(e=>e.r),__vite__mapDeps([0,1])),[t,n,r,i,a]=await Promise.all([e.listWagers(),e.listMatchResults(),e.listRounds(),e.listScores(),e.listBets()]);return{wagers:t,results:n,rounds:r,scores:i,bets:a}}function L(e){return Number.isInteger(e)?String(e):e.toFixed(2)}function s(e,t){return e.status===`open`&&e.proposer!==t.name&&(!e.counterparty||e.counterparty===t.name)}function z(t,n){let r=l(t.matchId),i=r?w(r.courseSlug)?.name||r.courseSlug:`Match`,a=r?u(n.id).some(e=>e.id===r.id):!1,o=!!(r&&[...r.sideA,...r.sideB].some(t=>e(t)?.crew)),R=a?i:o?`${i} · friends' match`:i;return t.status===`open`&&t.proposer===n.name?`${R} · $${L(t.amount)}<br>Waiting for someone to take the other side`:s(t,n)?`${R} · $${L(t.amount)}<br>${t.proposer} · Take the other side`:`${R} · $${L(t.amount)}<br>Open with ${t.acceptedBy||t.counterparty||t.proposer}`}function B(e){let t=function(e){var t;let n=D.find(t=>t.date===e),r=n?.consensus.highF,i=n?.consensus.windMph;return r==null||i==null?{icon:``,text:`—`,muted:!0}:{icon:(t=n?.condition||`Dry`)===`Rain`||t===`Showers`?`<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M7 15a4 4 0 0 1 .4-8 5.5 5.5 0 0 1 10.5 1.6A3.5 3.5 0 0 1 17.5 15H7zm2.2 2.2 1.1 2.4h-1.6l-1.1-2.4h1.6zm4 0 1.1 2.4h-1.6l-1.1-2.4h1.6zm4 0 1.1 2.4h-1.6l-1.1-2.4h1.6z"/></svg>`:t===`Windy`?`<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M4 8h10a2 2 0 1 0-2-2h-2a4 4 0 1 1 4 4H4V8zm0 4h13a2 2 0 1 1-2 2h-2a4 4 0 1 0 4-4H4v2zm0 4h8v2H4v-2z"/></svg>`:`<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M7 16a4 4 0 0 1 .5-8 5.5 5.5 0 0 1 10.6 1.7A3.5 3.5 0 0 1 17.5 16H7z"/></svg>`,text:`${Math.round(r)}°  ${Math.round(i)} mph`,muted:!1}}(e);return`<div class="weather ${t.muted?`muted`:``}">${t.icon} ${t.text}</div>`}function V(){let R=function(){let n=new URLSearchParams(window.location.search).get(`me`)?.trim().toLowerCase()||``,r=n?e(n):void 0;return r?(localStorage.setItem(t,r.name),r):p(localStorage.getItem(`bandon-crew-display-name`)||``)}();R?E===`action`?function(e){if(!c)return;let t=function(e){let t=new Set(u(e.id).map(e=>e.id));return O.wagers.filter(n=>n.status===`settled`?!1:function(e,t){return e.proposer===t||e.counterparty===t||e.acceptedBy===t}(n,e.name)?!0:t.has(n.matchId)&&s(n,e))}(e),n=t.filter(e=>e.status===`open`),r=[...t.filter(e=>e.status!==`open`).map(t=>`<div class="action"><a href="${F(e,`#/bets/${t.matchId}`)}">${z(t,e)}</a></div>`),...n.map(t=>`<div class="action"><a href="${F(e,`#/bets/${t.matchId}`)}">${z(t,e)}</a></div>`)];c.innerHTML=`<section class="card">
    <div class="top">
      <button class="icon-btn" type="button" id="schedule" aria-label="Back to schedule">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M6 3h9l3 3v15H6V3zm2 2v14h8V7h-2V5H8zm2 5h4v2h-4v-2zm0 4h4v2h-4v-2z"/></svg>
      </button>
      <div>
        <h1 class="title">My action</h1>
        <p class="who">${e.name}</p>
      </div>
      <button class="icon-btn" type="button" id="refresh" aria-label="Refresh">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 5V2L8 6l4 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z"/></svg>
      </button>
    </div>
    <p class="balance">${function(e){let t=g.flatMap(e=>{let t=N(e);return t?[t]:[]}),n=m([...O.bets,...b(O.wagers,t)]),r=0;for(let t of n)t.to===e&&(r+=t.amount),t.from===e&&(r-=t.amount);return r>0?`You're up $${L(r)}`:r<0?`You owe $${L(-r)}`:`You're even`}(e.name)}</p>
    <div class="action-list">${r.join(``)||`<p class="note">No open bets.</p>`}</div>
    <a class="open-app" href="${F(e,`#/`)}">Open Bandon Crew</a>
  </section>`,c.querySelector(`#schedule`)?.addEventListener(`click`,()=>{E=`schedule`,V()}),c.querySelector(`#refresh`)?.addEventListener(`click`,()=>{H()})}(R):function(t){if(!c)return;let i=new Date,R=k(i),T=[...u(t.id)].sort((e,t)=>`${e.date}${e.teeTime}`.localeCompare(`${t.date}${t.teeTime}`)),l=R.date>=`2027-01-10`&&R.date<=`2027-01-14`,_=R.date>n,b=function(e,t){let n=Date.parse(`${e}T12:00:00Z`),r=Date.parse(`${t}T12:00:00Z`);return Math.round((r-n)/864e5)}(R.date,r),p=_?function(e){let t=u(e).map(t=>P(t,e)).filter(Boolean);return t.length?`Final record ${t.filter(e=>e===`W`).length}–${t.filter(e=>e===`L`).length}–${t.filter(e=>e===`Halved`).length}`:`No results marked yet`}(t.id):l?`Today`:`${b} ${b===1?`day`:`days`} to Mayor's Cup`,m=T.find(e=>e.date===R.date),h=m?e(o(m,t.id)||``):void 0,g=m?P(m,t.id):``,y=m&&!g?function(e,t){let n=Date.parse(`${e.date}T${e.teeTime}:00-08:00`)-t.getTime();if(n<=0)return``;let r=Math.floor(n/36e5),i=Math.floor(n%36e5/6e4);return r<=0?`tees off in ${i}m`:`tees off in ${r}h ${i}m`}(m,i):``,v=T.flatMap(e=>{let n=[function(e,t){let n=w(e.courseSlug)?.name||e.courseSlug,r=P(e,t.id);return`<a class="row" href="${F(t,`#/bets/${e.id}`)}">
    <span class="day">${j(e.date)}<strong>${function(e){return String(Number(e.slice(8,10)))}(e.date)}</strong></span>
    <span>
      <p class="course">${n}${r?`<span class="mark">${r}</span>`:``}</p>
      <p class="opponents">${M(e,t.id)}</p>
    </span>
    <span class="meta">${A(e.teeTime)}${B(e.date)}</span>
  </a>`}(e,t)];return e.date===`2027-01-12`&&t.preserve&&n.push(`<a class="row" href="${F(t,`#/courses/bandon-preserve`)}">
        <span class="day">Tue<strong>12</strong></span>
        <span>
          <p class="course">Preserve, after Trails</p>
        </span>
        <span class="meta">${B(e.date)}</span>
      </a>`),n}),f=l?function(e,t){let n=a.filter(e=>e.kind!==`golf`).map(e=>({item:e,minutes:e.time?Number(e.time.slice(0,2))*60+Number(e.time.slice(3,5)):1440})).filter(({item:n,minutes:r})=>n.day>e||n.day===e&&r>=t).sort((e,t)=>`${e.item.day}${String(e.minutes).padStart(4,`0`)}`.localeCompare(`${t.item.day}${String(t.minutes).padStart(4,`0`)}`))[0];if(!n)return``;let r=!!(n.item.time&&Number(n.item.time.slice(0,2))>=17);return`${n.item.day===e?r?`Tonight`:`Today`:j(n.item.day)}${n.item.time?` ${A(n.item.time)}`:``}: ${function(e,t){return e===`Fire pit`&&t.startsWith(`Main Lodge fire pit`)?`Fire pit at the Main Lodge`:e}(n.item.title,n.item.detail)}`}(R.date,R.hour*60+R.minute):``;c.innerHTML=`<section class="card">
    <div class="top">
      <button class="icon-btn" type="button" id="action" aria-label="My action">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm.8 13.2h-1.6v-1.1c-1.3-.2-2.3-1-2.5-2.3h1.7c.2.6.7 1 1.6 1 .8 0 1.4-.4 1.4-1 0-.5-.3-.8-1.6-1.1-1.8-.4-2.8-1.1-2.8-2.6 0-1.3 1-2.2 2.2-2.5V5.8h1.6v1.1c1.2.3 2 1.1 2.2 2.3h-1.7c-.1-.6-.6-.9-1.4-.9-.8 0-1.3.4-1.3.9 0 .5.4.8 1.7 1.1 1.7.4 2.7 1.1 2.7 2.6 0 1.3-.9 2.3-2.2 2.6v1.1z"/></svg>
      </button>
      <div>
        <h1 class="title">${p}</h1>
        <p class="who">${t.name}</p>
      </div>
      <button class="icon-btn" type="button" id="refresh" aria-label="Refresh">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 5V2L8 6l4 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z"/></svg>
      </button>
    </div>
    ${m?`<a class="today" href="${F(t,`#/bets/${m.id}`)}">
      <p class="kicker">Today · ${A(m.teeTime)}</p>
      <p class="course">${w(m.courseSlug)?.name||m.courseSlug}${g?`<span class="mark">${g}</span>`:``}</p>
      <p class="opponents">With ${h?.name||`your partner`} vs ${M(m,t.id)}</p>
      ${y?`<p class="note">${y}</p>`:``}
    </a>`:``}
    <div>${v.join(``)}</div>
    ${f?`<p class="event">${f}</p>`:``}
  </section>`,c.querySelector(`#action`)?.addEventListener(`click`,()=>{E=`action`,V()}),c.querySelector(`#refresh`)?.addEventListener(`click`,()=>{H()})}(R):function(){if(!c)return;let n=i.filter(e=>e.crew).sort((e,t)=>e.name.localeCompare(t.name)),r=i.filter(e=>!e.crew).sort((e,t)=>e.name.localeCompare(t.name)),a=e=>e.map(e=>`<option value="${e.id}">${e.name}</option>`).join(``);c.innerHTML=`<section class="card pick">
    <h1 class="title">Who are you?</h1>
    <label>Choose your name
      <select id="who">
        <option value="">Choose your name</option>
        <optgroup label="Crew">${a(n)}</optgroup>
        <optgroup label="Everyone">${a(r)}</optgroup>
      </select>
    </label>
    <button type="button" id="go">Let's go</button>
  </section>`,c.querySelector(`#go`)?.addEventListener(`click`,()=>{let n=c.querySelector(`#who`)?.value||``,r=e(n);if(!r)return;localStorage.setItem(t,r.name);let i=new URL(window.location.href);i.searchParams.set(`me`,r.id),window.location.replace(i.toString())})}()}async function H(){try{D=(await _()).days}catch{D=[]}try{O=await I()}catch{O={wagers:[],results:[],rounds:[],scores:[],bets:[]}}V()}V(),H(),window.setInterval(()=>V(),3e4);