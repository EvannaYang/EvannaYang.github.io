const $=s=>document.querySelector(s), app=$('#app'),dlg=$('dialog'),tip=$('#tip')
const ic=(k,n=16)=>'<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">'+icons[k]+'</svg>'
const btn=(a,t,c='',ext='')=>'<button class="'+c+'" '+(a?'data-a="'+a+'"':'disabled')+' '+ext+'>'+t+'</button>'
const icon=(a,k,name)=>btn(a,ic(k,18),'square','aria-label="'+name+'" title="'+name+'"')
const row=(a,b,c='')=>'<div class="spread '+c+'">'+a+b+'</div>', link=(a,t)=>btn(a,t+ic('chevron-right'),'link')
const num=n=>n.toLocaleString('en-US'),pct=(x,t)=>t?+(100*x/t).toFixed(1)+'%':'—'
const badge=(x,i=0)=>'<span class="badge c'+i+'">'+x+'</span>',dot=(name,i)=>'<span class="dot c'+i+'">'+name+'</span>'
const table=(headers,rows)=>'<div class="scroll"><table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const DAY=86400000,end=Date.UTC(2026,11,12),at=i=>end-i*DAY,iso=d=>new Date(d).toISOString().slice(0,10)
const fmt=(d,opt={month:'short',day:'numeric'})=>new Date(d).toLocaleDateString('en-US',{...opt,timeZone:'UTC'})
const mon=d=>fmt(d,{month:'short'}),day=d=>new Date(d).getUTCDate()
const channels=['All channels','Voicemail','SMS'],ranges=['Last 7 days','Last 30 days','Last 90 days','Last 365 days','Week to date','Month to date','Quarter to date','Year to date','Custom range']
const labels=['Delivered','Failed','Pending'],keys=['del','fail','pend']
const names=['Winter demo invite','November demo reminder','Registration follow-up','Product walkthrough','November open house','Member check-in','Workshop reminder','Welcome series','Fall survey','October open house','Customer feedback','Autumn preview','Partner update','Event confirmation','September check-in','Demo reminder','New member welcome','Registration reminder']
const data=Array.from({length:96},(_,i)=>{
 const age=[3,6,9,12,16,20,24,28,32,38,43,49,56,63,70,76,83,88][i]??(91+Math.floor((i-18)*3.53))
 const date=at(age),voice=i<8?[1,5].includes(i):i%2===0
 const sent=[400,280,155,125,90,200,110,80,65,60,55,70,45,60,40,70,35,100][i]??(90+i*79%830)
 const pend=i===0?12:0,fail=[14,70,0,11,9,50,13,0,10,15,6,10,5,12,4,19,5,11][i]??Math.floor(sent*(voice?.08+i%6*.04:i%5*.012))
 const del=sent-fail-pend
 return {i,date,name:names[i]||mon(date)+' '+['demo invite','event follow-up','workshop','open house','member update','check-in','reminder','welcome series','feedback'][i%9],channel:channels[voice?1:2],sent,del,fail,pend,rate:del/sent,replies:voice?0:Math.floor(del*.084),out:voice?0:Math.floor(del*.012),cost:sent*(voice?.5:.25)}
})
const sum=(list,key)=>list.reduce((s,r)=>s+r[key],0)
const initial=()=>({page:'Dashboard',small:innerWidth<1120,chart:true,ch:0,range:2,from:at(89),to:end,quick:0,key:'date',dir:-1,pg:0,menu:'',bill:'date',order:-1})
let s=initial()
const pages=['Dashboard','Analytics','My Voice','Billing','Settings'],navIcons=['layout-dashboard','chart-column','audio-lines','credit-card','settings']
function sidebarToggle(){
 const label=s.small?'Expand sidebar':'Collapse sidebar'
 const shape='<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 3v18"/>'
 return btn('small','<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.7">'+shape+'</svg>','square','aria-label="'+label+'" aria-expanded="'+!s.small+'"')
}
function render(){
 tip.hidden=true;document.body.classList.toggle('small',s.small)
 const active=s.page==='Plans'?'Billing':s.page==='Campaigns'?'Dashboard':s.page
 const nav=pages.map((p,i)=>btn([2,4].includes(i)?'':'go:'+p,ic(navIcons[i],20)+'<span>'+p+'</span>',p===active?'on':'','title="'+p+'" aria-label="'+p+'"')).join('')
 const view=document.createElement('div')
 view.innerHTML='<aside><div class="brand">'+btn('go:Dashboard','<i></i><i></i>','row','aria-label="Gabriel AI"')+sidebarToggle()+'</div><nav>'+nav+'</nav><nav class="bottom">'+btn('reset',ic('rotate-ccw',18)+'<span>Reset demo</span>','','title="Reset demo"')+'</nav></aside><main><header><label class="search row">'+ic('search',18)+'<input type="search" placeholder="Ask me anything about Gabriel AI" aria-label="Search preview" readonly></label><div class="filter">'+btn('account','JA','avatar')+(s.menu==='account'?'<div class="pop"><div style="padding:10px">John Anderson<br><small>Demo account</small></div>'+btn('go:Billing','Billing')+btn('reset','Reset demo')+'</div>':'')+'</div></header><article>'+({Dashboard:home,Analytics:analytics,Billing:billing,Plans:plans,Campaigns:campaigns}[s.page])()+'</article></main>'
 const article=$('article'),next=view.querySelector('article')
 const signature=JSON.stringify([s.page,s.ch,s.from,s.to,s.chart,s.range])
 const retain=article&&article.dataset.view===signature&&['Dashboard','Analytics'].includes(s.page)
 next.dataset.view=signature
 if(retain){
   $('aside').replaceWith(view.querySelector('aside'))
   $('header').replaceWith(view.querySelector('header'))
   if(s.page==='Analytics'){
     article.firstElementChild.replaceWith(next.firstElementChild)
     const region=$('#campaign-results'),updated=next.querySelector('#campaign-results')
     if(region&&updated&&region.innerHTML!==updated.innerHTML)region.replaceWith(updated)
   }
 }else app.replaceChildren(...view.childNodes)
}
let lastToggle=-Infinity
document.addEventListener('pointerover',e=>{
 if(s.small&&performance.now()-lastToggle>260&&e.pointerType==='mouse'&&e.target.closest('[data-a="small"]')){
   const rail=$('aside')
   rail.classList.add('peek')
   rail.onpointerleave=()=>rail.classList.remove('peek')
 }
})
function home(){
 const list=data.filter(d=>d.channel==='Voicemail'&&d.date>=at(29)),total=sum(list,'sent'),ok=sum(list,'del'),bad=total-ok,h=80*ok/total
 const tabs='<div class="tabs">'+['Chart','Data'].map((t,i)=>btn('tab:'+i,t,s.chart===!i?'on':'')).join('')+'</div>'
 const values=[['Successful',ok],['Failed',bad]]
 const flow='<div class="flow"><svg viewBox="0 0 300 110" preserveAspectRatio="none"><defs><linearGradient id="a"><stop stop-color="#e0e5f9"/><stop offset="1" stop-color="#798ae0"/></linearGradient><linearGradient id="b"><stop stop-color="#e7ebf2"/><stop offset="1" stop-color="#b4bfd5"/></linearGradient></defs>'+values.map(([t,v],i)=>{
 const y=i?35+h/2:35,z=i?104-(80-h)/2:9,w=v/total*40
 return '<path class="'+(i?'no':'yes')+'" data-tip="'+t+' · '+v+' recipients ('+pct(v,total)+')" fill="url(#'+(i?'b':'a')+')" d="M0 '+y+' C110 '+y+' 190 '+z+' 300 '+z+' v'+w+' C190 '+(z+w)+' 110 '+(y+w)+' 0 '+(y+w)+'Z"/>'
 }).join('')+'</svg><div class="stack">'+values.map(([t,v],i)=>btn('voice',dot(t,i)+'<span>'+v+' · '+pct(v,total)+'</span>','spread '+(i?'no':'yes'),'data-tip="'+v+' of '+total+' voicemails · Last 30 days"')).join('')+'</div></div>'
 return '<h1>Welcome back, John!</h1><div class="tools actions">'+['Start a campaign','Continue editing','Review scheduled'].map((t,i)=>btn('',ic(['megaphone','pencil','calendar-clock'][i])+t,'pill '+(i?'':'primary'))).join('')+'</div><div class="pair home"><div class="card">'+row('<h3>Campaign performance</h3>',tabs)+'<div class="row metric" data-tip="Last 30 days · Voicemail">'+total+'<span class="muted" style="font-size:14px;letter-spacing:0">voicemails launched</span></div><hr>'+(s.chart?flow:table(['Outcome','Recipients','Share'],values.map(([t,v],i)=>[dot(t,i),v,pct(v,total)])))+'</div><div class="card">'+row('<h3>Credits & Billing</h3>',link('go:Billing','View billing'))+'<div class="metric">$4,000</div><span class="muted">Current balance</span><hr>'+row('<span class="muted">Last campaign charge</span>','$'+data[0].cost)+'<br>'+row('<span class="muted">Scheduled campaign costs</span>','$320')+'</div></div>'+row('<h2>Recent Campaigns</h2>',link('go:Campaigns','View all'),'section')+recent(data.slice(0,2),true)
}
function recent(list,first){
 const rows=first?[['Alder demo reminder','Voicemail',badge('On hold',2),'—',btn('draft','Continue editing','link')],['Spring follow-up','SMS',badge('Scheduled'),'Dec 16 · 10:00 AM PST',btn('schedule','View schedule','link')]]:[]
 return table(['Campaign','Channel','Status','Send time',''],rows.concat(list.map(d=>[d.name,d.channel,d.pend?badge('Sending'):badge('Sent',3),fmt(d.date)+' · 10:00 AM PST',btn('detail:'+d.i,'View results','link')])))
}
function campaigns(){return btn('go:Dashboard',ic('chevron-left')+'Dashboard','muted')+'<h1 class="section">All campaigns</h1>'+recent(data.slice(Math.max(0,s.pg*10-2),s.pg*10+8),!s.pg)+pager(data.length+2)}
function filter(k,opts,title){return '<div class="filter">'+btn('menu:'+k,(k==='range'?ic('calendar-clock'):'')+title+ic('chevron-down'),'control','aria-expanded="'+(s.menu===k)+'"')+(s.menu===k?'<div class="pop">'+opts.map((o,i)=>btn(k+':'+i,o+(s[k]===i?ic('check'):''),s[k]===i?'on':'')).join('')+'</div>':'')+'</div>'}
function buckets(list){
 const span=(s.to-s.from)/DAY+1,arr=[]
 for(let d=s.from;d<=s.to;){
 const next=span<=10?d+DAY:span<=57?d+7*DAY:Date.UTC(new Date(d).getUTCFullYear(),new Date(d).getUTCMonth()+1,1)
 const last=Math.min(next-DAY,s.to),full=span>57&&day(d)===1&&last===next-DAY
 const label=full?mon(d):fmt(d)+(last===d?'':'–'+(mon(last)===mon(d)?day(last):fmt(last)))
 const rows=list.filter(r=>r.date>=d&&r.date<=last)
 arr.push({label,total:sum(rows,'sent'),counts:keys.map(k=>sum(rows,k))});d=next
 }return arr
}
function plot(list){
 const a=buckets(list),max=Math.max(...a.map(b=>b.total),1),factor=10**Math.floor(Math.log10(max/4)),step=[1,1.5,2,2.5,3,4,5,6,8,10].find(x=>x*factor*4>=max)*factor,limit=4*step
 return '<div class="plot">'+a.map(b=>{const desc=b.label+' · '+num(b.total)+' sent&#10;'+labels.map((l,i)=>l+'   '+num(b.counts[i])+'   '+pct(b.counts[i],b.total)).join('&#10;')
 return '<div class="bar tiny" data-tip="'+desc+'"><span>'+b.label+'</span><div class="track">'+(b.total?b.counts.map((v,i)=>v?'<span class="seg c'+i+'" style="width:'+100*v/limit+'%;min-width:3px"></span>':'').join(''):'0')+'</div></div>'}).join('')+'<div class="axis spread tiny">'+[0,1,2,3,4].map(i=>'<span>'+num(step*i)+'</span>').join('')+'</div></div>'
}
function breakdown(list){
 const meter=(name,v,t)=>'<div><div class="spread"><span>'+name+'</span><small>'+num(v)+' of '+num(t)+' · '+pct(v,t)+'</small></div><div class="meter"><div style="width:'+(t?100*v/t:0)+'%"></div></div></div>'
 let content=s.ch?meter(channels[s.ch]+' delivered',sum(list,'del'),sum(list,'sent'))+row('Failed',num(sum(list,'fail')))+row('Pending',num(sum(list,'pend'))):['SMS','Voicemail'].map(k=>{let l=list.filter(d=>d.channel===k);return meter(k,sum(l,'del'),sum(l,'sent'))}).join('')
 if(s.ch===2)content+=row('Replies',sum(list,'replies'))+row('Opt-outs',sum(list,'out'))
 return '<div class="card channel"><h3>'+(s.ch?channels[s.ch]+' delivery':'Delivery by channel')+'</h3>'+content+'<small>'+(s.ch===1?'Delivery confirms mailbox delivery only.':'Delivered messages as a share of sends.')+'</small></div>'
}
const info='Delivery rate = delivered ÷ sent. Voicemail delivery confirms mailbox delivery only.'
function sort(k,l,b=false){
 const active=(b?s.bill:s.key)===k,order=b?s.order:s.dir
 return btn((b?'bill:':'sort:')+k,l+(k==='rate'?'':ic(active?order===1?'arrow-up':'arrow-down':'arrow-up-down',14)),active?'link':'')+(k==='rate'?btn('info',ic('info',14),'sort','aria-label="Delivery rate definition" data-tip="'+info+'"')+btn('sort:rate',ic(active?order===1?'arrow-up':'arrow-down':'arrow-up-down',14),active?'sort link':'sort','aria-label="Sort by delivery rate"'):'')
}
function pager(n){return row('<small>'+ (n?s.pg*10+1:0)+'–'+Math.min(n,s.pg*10+10)+' of '+n+' campaigns</small>','<div class="row">'+icon(s.pg?'prev':'','chevron-left','Previous page')+(s.pg+1)+icon((s.pg+1)*10<n?'next':'','chevron-right','Next page')+'</div>','pager')}
const filtered=()=>data.filter(d=>d.date>=s.from&&d.date<=s.to&&(!s.ch||channels[s.ch]===d.channel))
function analytics(){
 const l=filtered(),total=sum(l,'sent')
 let top=row('<h1>Analytics</h1>','<div class="tools">'+(s.range!==2||s.ch?icon('clear','rotate-ccw','Reset filters'):'')+filter('ch',channels,channels[s.ch])+filter('range',ranges,s.range===8?fmt(s.from)+' – '+fmt(s.to):ranges[s.range])+'</div>')
 if(!total)return top+'<div class="empty card section"><h2>No sends in this period</h2><p>Try a different date range or channel.</p><br>'+btn('clear','Reset filters','control')+'</div>'
 const summary='<div class="summary card"><div>Messages sent<div class="metric">'+num(total)+'</div><small>'+l.length+' campaign'+(l.length===1?'':'s')+'</small></div>'+keys.map((k,i)=>'<div>'+dot(labels[i],i)+'<div class="row metric">'+num(sum(l,k))+badge(pct(sum(l,k),total),i)+'</div></div>').join('')+'</div>'
 const charts='<div class="pair charts"><div class="card">'+row('<h3>Delivery over time</h3>','<div class="row legend tiny">'+labels.map(dot).join('')+'</div>')+plot(l)+'</div>'+breakdown(l)+'</div>'
 return top+summary+charts+'<section id="campaign-results">'+results(l)+'</section>'
}
function results(l){
 const tabs=['All campaigns','With failures','Pending delivery','High delivery'].map((t,i)=>btn('quick:'+i,t,'chip '+(s.quick===i?'on':''),i===3?'data-tip="Delivery rate of 95% or higher"':'')).join('')
 const rows=l.filter(d=>[true,d.fail>0,d.pend>0,d.rate>=.95][s.quick]).sort((a,b)=>s.dir*(s.key==='name'?a.name.localeCompare(b.name):a[s.key]-b[s.key])||b.date-a.date)
 return '<h2 class="section">Campaign results</h2><div class="tools results">'+tabs+'</div>'+table(['Campaign',sort('date','Sent on'),'Channel',sort('sent','Sent'),'Delivered','Failed','Pending',sort('rate','Delivery rate')],rows.slice(s.pg*10,s.pg*10+10).map(d=>[btn('detail:'+d.i,d.name),fmt(d.date),d.channel,num(d.sent),num(d.del),num(d.fail),num(d.pend),pct(d.del,d.sent)]))+(rows.length?pager(rows.length):'<div class="empty">No matching campaigns. '+btn('quick:0','Show all','link')+'</div>')
}
const invoices=[['Nov 20, 2026','Scale',60000,600],['Oct 20, 2026','Scale',60000,600],['Sep 20, 2026','Launch',20000,200]]
function billing(){
 const list=invoices.slice().sort((a,b)=>s.order*(s.bill==='date'?Date.parse(a[0])-Date.parse(b[0]):a[3]-b[3]))
 return '<h1>Billing</h1><div class="billing pair"><div class="card stack">'+row('<h3>Current plan</h3>',btn('go:Plans','View plan','link'))+row('<div class="row"><span class="metric">Scale</span><span class="muted">$600 / month</span></div>',badge('Active',3))+'<hr style="margin:5px 0">'+row('Next charge','Dec 20, 2026')+'</div><div class="card stack">'+row('<h3>Payment method</h3>',btn('accountInfo','Change card','link'))+'<div class="row" style="height:38px">'+ic('credit-card',19)+' Mastercard ending in 4242</div><hr style="margin:5px 0">'+row('John · Mountain View, CA 94040',btn('accountInfo','Edit details','link'))+'</div></div><h2 class="section">Payment history & invoices</h2>'+table([sort('date','Date',true),'Plan','Credits',sort('amount','Amount',true),'Status',''],list.map(d=>[d[0],d[1],num(d[2]),'$'+d[3],badge('Paid',3),btn('invoice:'+invoices.indexOf(d),'Download','link')]))
}
function plans(){return '<h1 class="row">'+icon('go:Billing','chevron-left','Back to Billing')+'Subscription options</h1><h2 class="section">Monthly plans</h2><p class="muted">Unused credits roll over each month.</p><br><div class="plans">'+[['Launch',200,20000,50,65],['Scale',600,60000,40,50],['Dominate',1000,100000,25,25]].map(([name,price,credits,call,extra],i)=>'<div class="card '+(i===1?'current':'')+'">'+row('<h2>'+name+'</h2>',i===1?badge('Current plan'):'')+'<div class="metric">$'+num(price)+' <small>/ month</small></div><hr><div class="stack">'+row('Monthly credits',num(credits))+row('Credits per call',call)+row('Per extra call',extra)+'</div></div>').join('')+'</div>'}
function modal(title,body){tip.hidden=true;dlg.innerHTML=row('<h2>'+title+'</h2>',icon('close','x','Close'))+'<div class="stack">'+body+'</div>';dlg.showModal()}
function dates(i){s.range=i;s.from=[at(6),at(29),at(89),at(364),at(5),at(11),Date.UTC(2026,9,1),Date.UTC(2026,0,1)][i];s.to=end}
function updateSort(k,b){let key=b?'bill':'key',dir=b?'order':'dir',first=k==='name'?1:-1
 if(s[key]!==k){s[key]=k;s[dir]=first}else if(s[dir]===first)s[dir]*=-1;else{s[key]='date';s[dir]=-1}}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]')
 if(!b){if(e.target===dlg)dlg.close();if(s.menu){s.menu='';render()}return}
 const [a,v]=b.dataset.a.split(':'),n=+v,prior=s.menu;s.menu=''
 if(dlg.open)dlg.close()
 if(['ch','range','quick','clear','go','sort','voice','apply'].includes(a))s.pg=0
 switch(a){
 case 'go':s.page=v;if(innerWidth<=700)s.small=true;scrollTo(0,0);break
 case 'small':{
   lastToggle=performance.now()
   s.small=!s.small
   const rail=b.closest('aside')
   rail.classList.remove('peek')
   document.body.classList.toggle('small',s.small)
   b.setAttribute('aria-expanded',String(!s.small))
   b.setAttribute('aria-label',s.small?'Expand sidebar':'Collapse sidebar')
   document.querySelectorAll('.pop').forEach(n=>n.remove())
   return
 }
 case 'tab':s.chart=!n;break
 case 'reset':$('article').dataset.view='';s=initial();scrollTo(0,0);break
 case 'account':case 'menu':s.menu=prior===(v||a)?'':v||a;break
 case 'clear':s.ch=0;s.quick=0;dates(2);break
 case 'voice':s.page='Analytics';s.ch=1;s.quick=0;dates(1);break
 case 'ch':s.ch=n;s.quick=0;break
 case 'range':if(n===8){modal('Custom range','<small>Demo data · Dec 13, 2025 – Dec 12, 2026</small>'+['From','To'].map((t,i)=>'<label>'+t+'<input type="date" id="d'+i+'" min="'+iso(at(364))+'" max="'+iso(end)+'" value="'+iso(i?s.to:s.from)+'" required></label>').join('')+btn('apply','Apply','pill primary'));dlg.oninput=()=>{$('[data-a="apply"]').disabled=!$('#d0').checkValidity()||!$('#d1').checkValidity()||$('#d0').value>$('#d1').value}}else{dates(n);s.quick=0}break
 case 'apply':s.from=$('#d0').valueAsNumber;s.to=$('#d1').valueAsNumber;s.range=8;s.quick=0;break
 case 'quick':s.quick=n;break
 case 'sort':case 'bill':updateSort(v,a==='bill');break
 case 'prev':s.pg--;break
 case 'next':s.pg++;break
 case 'info':modal('Delivery rate',info);break
 case 'draft':modal('Alder demo reminder','<p>Voicemail · On hold</p><p>Editing is unavailable in this reporting demo.</p>');break
 case 'schedule':modal('Spring follow-up',row('Channel','SMS')+row('Scheduled','Dec 16 · 10:00 AM PST')+row('Recipients',320)+row('Estimated cost','$320'));break
 case 'detail':{const d=data[n];modal(d.name,row(d.channel,fmt(d.date))+row('Messages sent',num(d.sent))+keys.map((k,i)=>row(dot(labels[i],i),num(d[k])+' · '+pct(d[k],d.sent))).join('')+(d.channel==='SMS'?row('Replies',d.replies)+row('Opt-outs',d.out):'')+btn('go:Analytics','View analytics','pill primary'));break}
 case 'accountInfo':modal('Demo account','Payment details are read-only in this preview.');break
 case 'invoice':{let d=invoices[n],el=document.createElement('a');el.href='data:text/plain;charset=utf-8,'+encodeURIComponent(['Gabriel AI · Sample invoice',d[0],d[1],num(d[2])+' credits','$'+d[3]+' · Paid','For demonstration only'].join('\n'));el.download='GA-sample-'+d[0].slice(0,3)+'.txt';el.click();return}
 }
 if(s.page==='Analytics'&&['quick','sort','next','prev'].includes(a)){
   tip.hidden=true
   const region=$('#campaign-results'),left=region.querySelector('.scroll').scrollLeft
   region.innerHTML=results(filtered())
   region.querySelector('.scroll').scrollLeft=left
   if(prior)render()
 }else render()
 if(a==='next'||a==='prev')$('.scroll')?.scrollIntoView({block:'nearest'})
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&s.menu){s.menu='';render()}})
document.addEventListener('pointermove',e=>{
 let t=e.target.closest('[data-tip]');tip.hidden=!t;if(!t)return
 tip.textContent=t.dataset.tip;tip.style.left=Math.max(6,Math.min(innerWidth-tip.offsetWidth-8,e.clientX+12))+'px';tip.style.top=(e.clientY+tip.offsetHeight+20>innerHeight?e.clientY-tip.offsetHeight-10:e.clientY+14)+'px'
})
window.addEventListener('scroll',()=>tip.hidden=true)
document.addEventListener('mouseleave',()=>tip.hidden=true)
render()
