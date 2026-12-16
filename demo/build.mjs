// Renders the card for the example customers with the same rules the CRM card
// uses, so the page and the card cannot disagree.
import { writeFileSync } from 'node:fs';
import { joinContacts } from '../data/joinContacts.js';
import { readCustomer } from '../src/app/cards/customer.ts';
import { customerTime } from '../src/app/cards/customerTime.ts';
import { nextStep } from '../src/app/cards/hint.ts';
import { scoreCustomer } from '../src/app/cards/score.ts';
import { customers, NOW } from './customers.js';

const FRESH = ['Replied today', 'Asked about price', 'Site visit done'];

const when = (at, timeZone) => {
  const day = (d) => d.toLocaleDateString('en-US', { timeZone, month: 'short', day: 'numeric' });
  return day(at) === day(NOW) ? `today ${customerTime(timeZone, at).text}` : day(at);
};

const view = ({ name, crm, logs }, index) => {
  const c = readCustomer({ ...crm, demo_contact_summary: JSON.stringify(joinContacts(logs)) });
  const s = scoreCustomer(c, NOW);
  const h = nextStep(c, s, NOW);
  // Three are enough here: the freshest good signs first, then what is missing
  const good = s.reasons.filter((r) => r.good && FRESH.includes(r.text));
  const missing = s.reasons.filter((r) => !r.good);
  const reasons = [...good, ...missing].slice(0, 3);
  const fact = (label, value, more = '') => `<div><small>${label}</small><b>${value}</b>${more ? `<br>${more}` : ''}</div>`;
  return `<section id="c${index}"${index ? ' hidden' : ''}>
<div class="top"><div><h2>What the team asked</h2><p class="mut">and the data behind it</p></div><div><h2>${name}</h2><p class="mut">Custom card on the deal page</p></div></div>
<div class="r"><div class="q"><b>Who do I call first?</b><p>Score from budget, timing and recent replies, agreed with sales</p></div>
<div class="box"><div class="s"><strong>${s.value}</strong><span class="mut">of 100, ${s.summary}</span><span class="tag ${s.level}">${s.advice}</span></div><div class="bar ${s.level}"><i style="width:${s.value}%"></i></div><div class="why">${reasons.map((r) => `<span class="${r.good ? '' : 'm'}">${r.text}</span>`).join('')}</div></div></div>
<div class="r"><div class="q"><b>What happened before?</b><p>Calls, SMS and emails cleaned and joined, automatic messages left out</p></div>
<div class="box g">${fact('Last contact', c.lastContact ? `${c.lastContact.channel}, ${when(c.lastContact.at, c.timeZone)}` : 'Nothing recorded', c.lastContact?.text)}${fact('Last call result', c.lastCall ? `Talked for ${c.lastCall.minutes} min` : 'No calls yet', c.lastCall?.result)}${fact('Payment option', { monthly: 'Monthly plan', full: 'Full price' }[c.paymentOption] ?? 'Not discussed')}${fact('Customer’s time now', customerTime(c.timeZone, NOW)?.text ?? 'Unknown')}</div></div>
<div class="r"><div class="q"><b>What do I do next?</b><p>Hint texts written together with the team lead, shown by rules in code</p></div>
<div class="box hint"><small class="mut">Next step</small><br><b class="big">${h.title}</b><p>${h.text}</p>${h.task ? `<button class="btn" data-task="${h.task}">Create call task</button>` : ''}</div></div>
</section>`;
};

const page = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Easy CRM Cards</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&display=swap"><style>
*{box-sizing:border-box;margin:0}:root{--ink:#17212b;--mut:#5a6876;--line:#d9dfe6;--green:#1d6b43}
body{background:#eef1f5;color:var(--ink);font:400 15px/1.4 "Instrument Sans",system-ui,sans-serif;padding:38px 26px}main{max-width:820px;margin:auto}b{font-weight:600}.mut{color:var(--mut)}small{font-size:13.5px}
.top,.r{display:grid;grid-template-columns:262px 1fr;gap:34px;margin-bottom:12px}.top{align-items:end}.top h2{font-size:18px;font-weight:600}.top p{font-size:14px}
.q{display:flex;flex-direction:column;justify-content:center;position:relative}.q b{font-size:17px;line-height:1.3}.q p{color:var(--mut);margin-top:4px;font-size:14.5px}
.q:after{content:"";position:absolute;right:-27px;top:50%;width:20px;border-top:2px solid #a9b5c1}.q:before{content:"";position:absolute;right:-28px;top:calc(50% - 3px);width:7px;height:7px;border:solid #a9b5c1;border-width:2px 2px 0 0;transform:rotate(45deg)}
.box{background:#fff;border:1px solid var(--line);border-radius:10px;padding:14px 18px}.s{display:flex;align-items:baseline;gap:8px}.s strong{font-size:33px;line-height:1.1;font-weight:600}
.tag{margin-left:auto;background:#e7ebf0;color:#3d4b59;padding:3px 11px;border-radius:20px;font-weight:500}.tag.high{background:#e0f1e7;color:var(--green)}
.bar{height:8px;border-radius:4px;background:#e3e9ef;margin:9px 0 11px}.bar i{display:block;height:8px;border-radius:4px;background:#7c8b9a}.bar.high i{background:var(--green)}
.why{display:flex;flex-wrap:wrap;gap:2px 16px;font-size:14px}.why span:before{content:"+ ";color:var(--green);font-weight:600}.why span.m:before{content:"− ";color:#a14a12}
.g{display:grid;grid-template-columns:1fr 1fr;gap:12px 20px}.g small{display:block;color:var(--mut)}.hint{background:#e8f0f9;border-color:#a9c6e6}.big{font-size:17px}
button{font:inherit;cursor:pointer}.btn{background:var(--ink);color:#fff;border:0;border-radius:7px;padding:6px 14px;font-weight:500;margin-top:10px}.btn:disabled{background:#5a6876}button:focus-visible{outline:2px solid #184b86;outline-offset:3px}
nav{display:flex;flex-wrap:wrap;gap:8px;margin-top:66px;align-items:center}nav button{background:#fff;border:1px solid #aab5c0;border-radius:7px;padding:6px 12px}nav button[aria-pressed=true]{background:var(--ink);color:#fff}footer{color:var(--mut);font-size:14px;margin-top:18px}
@media(max-width:700px){.top,.r{grid-template-columns:1fr;gap:8px}.q:before,.q:after{display:none}}
</style></head><body><main>${customers.map(view).join('\n')}
<nav><span class="mut">Other customers:</span>${customers.map((c, i) => `<button aria-pressed="${!i}" data-show="${i}">${c.name.split(',')[0]}</button>`).join('')}</nav>
<footer>Personal project. All data here is only an example.</footer></main>
<script>
document.querySelectorAll('[data-show]').forEach((b) => { b.onclick = () => {
  document.querySelectorAll('section').forEach((s, i) => { s.hidden = i !== Number(b.dataset.show); });
  document.querySelectorAll('[data-show]').forEach((x) => x.setAttribute('aria-pressed', x === b)); }; });
document.querySelectorAll('[data-task]').forEach((b) => { b.onclick = () => { b.textContent = 'Task created: ' + b.dataset.task; b.disabled = true; }; });
</script></body></html>`;
writeFileSync(new URL('../docs/index.html', import.meta.url), page);
