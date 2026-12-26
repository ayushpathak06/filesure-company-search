// Data comes from the Express API (/api/companies).
// If the page is opened without the server, data.js is used as a fallback.
const q=document.getElementById('q'),res=document.getElementById('results'),count=document.getElementById('count');
const stateSel=document.getElementById('state'),statusSel=document.getElementById('status');
[...new Set(DATA.map(d=>d.state))].sort().forEach(s=>stateSel.add(new Option(s,s)));
[...new Set(DATA.map(d=>d.status))].sort().forEach(s=>statusSel.add(new Option(s,s)));
const norm=s=>(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
function lev(a,b){const m=a.length,n=b.length;if(Math.abs(m-n)>2)return 99;const d=Array.from({length:m+1},(_,i)=>[i,...Array(n).fill(0)]);for(let j=0;j<=n;j++)d[0][j]=j;for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[m][n]}
function score(d,query){
 const nq=norm(query);if(!nq)return 100;let best=0;
 [d.name,d.old_name,d.company_number,d.state,d.status,String(d.incorporated).slice(0,4),String(d.paid_up_capital_inr)].filter(Boolean).forEach((f,fi)=>{const weight=fi===1?0.94:1;
  const nf=norm(f),words=f.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);const isNumber=/^\d+$/.test(f);
  if(nf===nq)best=Math.max(best,100*weight);
  else if(nf.startsWith(nq))best=Math.max(best,92*weight);
  else if(nf.includes(nq))best=Math.max(best,82*weight);
  const qw=query.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  if(qw.length&&!isNumber){let hits=0;for(const t of qw){
    if(words.includes(t))hits+=1;
    else if(words.some(w=>w.startsWith(t)&&t.length>=3))hits+=0.85;
    else if(words.some(w=>Math.abs(w.length-t.length)<=1&&lev(w,t)===1))hits+=0.7;
    else if(t.length>5&&words.some(w=>lev(w,t)===2))hits+=0.5;
  }best=Math.max(best,hits/qw.length*78*weight)}
 });
 return best;
}
const money=v=>{v=+v;if(v>=1e7)return '₹'+(v/1e7).toFixed(2).replace(/\.?0+$/,'')+' Cr';if(v>=1e5)return '₹'+(v/1e5).toFixed(1)+' L';return '₹'+v.toLocaleString('en-IN')};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function render(){
 const query=q.value.trim().slice(0,120);
 document.getElementById('listSection').style.display='block';
 let list=DATA.map(d=>({d,s:score(d,query)})).filter(x=>x.s>=40);
 if(stateSel.value)list=list.filter(x=>x.d.state===stateSel.value);
 if(statusSel.value)list=list.filter(x=>x.d.status===statusSel.value);
 list.sort((a,b)=>b.s-a.s||a.d.name.localeCompare(b.d.name));
 count.textContent=list.length?list.length+' '+(list.length===1?'company':'companies')+' found':'';
 if(!list.length){
  res.innerHTML=`<div class="empty"><h2>No company matches “${esc(query)}”</h2>
  <p>Check the spelling, try only the first word of the name, or search by the full company number (CIN).${stateSel.value||statusSel.value?' A filter is on — clearing it may help.':''}</p>
  <div><button class="chip" onclick="clearAll()">Clear search & filters</button>
  <button class="chip" onclick="setQ('Vasundhra')">Try “Vasundhra”</button></div></div>`;
  return;
 }
 res.innerHTML=list.map(({d})=>`<article class="card">
  <div class="top"><div><div class="name">${esc(d.name)}</div>
  ${d.old_name?`<span class="old">Earlier name: ${esc(d.old_name)}</span>`:''}</div>
  <span class="badge ${d.status.replace(/ /g,'')}">${esc(d.status)}</span></div>
  <div class="meta"><span>State <b>${esc(d.state)}</b></span><span>CIN <b>${esc(d.company_number)}</b></span>
  <span>Incorporated <b>${d.incorporated.slice(0,4)}</b></span><span>Paid-up capital <b>${money(d.paid_up_capital_inr)}</b></span></div>
 </article>`).join('')
 ;
}
function setQ(v){q.value=v;render();q.focus()}
function clearAll(){q.value='';stateSel.value='';statusSel.value='';render()}
q.addEventListener('input',render);stateSel.onchange=render;statusSel.onchange=render;
document.getElementById('go').onclick=render;
document.querySelectorAll('.tries button').forEach(b=>b.onclick=()=>setQ(b.dataset.t));
render();
document.getElementById('allnames').innerHTML=[...DATA].sort((a,b)=>a.name.localeCompare(b.name)).map(d=>`<div><a href="#" onclick="setQ('${d.name.replace(/'/g,"\\'")}');window.scrollTo({top:0,behavior:'smooth'});return false" style="color:var(--ink);text-decoration:none">${esc(d.name)}</a> <span style="color:var(--slate)">· ${esc(d.state)}</span></div>`).join('');
