/* Medicare Access: standalone data module, mounted by the existing IGAN router. */
(function(){
'use strict';
const sources={
oig:'https://www.oversight.gov/sites/default/files/documents/reports/2019-09/oei-09-16-00411.pdf#page=31',
cms:'https://www.cms.gov/medicare/appeals-grievances/prescription-drug/coverage-determinations',
ha:'https://www.healthaffairs.org/doi/10.1377/hlthaff.2021.01742',
taf:'https://pmc.ncbi.nlm.nih.gov/articles/PMC11251142/',
clin:'https://clindose.com/specialty/part-d?drug=tafamidis',
iganPlan:'https://fm.formularynavigator.com/FBO/43/2026MedicareCSNP.pdf',
iganCMS:'https://data.cms.gov/summary-statistics-on-use-and-payments/medicare-medicaid-spending-by-drug/medicare-quarterly-part-d-spending-by-drug',
trutaknaFDA:'https://www.accessdata.fda.gov/drugsatfda_docs/appletter/2026/761486Orig1s000ltr.pdf',
jamaFill:'https://jamanetwork.com/journals/jama/fullarticle/2843259'
};
const M=(v,l,s,d)=>({v,l,s,d});
const all={
0:[M('17,076','New specialty prescriptions','ha','Medicare FFS · 2012–18 · 11 health systems')],
1:[M('43.0M','Nonformulary pharmacy rejections','oig','2017 · 499 Part D contracts · transactions')],
2:[M('23.8M','PA not obtained: pharmacy rejections','oig','2017 · transactions, not patients'),M('0.98%','PA-related rejection / all pharmacy transactions','oig','23,793,071 / 2,426,377,880 · 2017; not PA prevalence')],
3:[M('72 h','Standard coverage decision deadline','cms','CMS rule · not observed turnaround'),M('24 h','Expedited decision deadline','cms','CMS rule')],
4:[M('65.18%','Fully favorable coverage determinations','oig','5,292,131 / 8,119,779 · 2017 · all Part D determinations, not PA alone'),M('34.82%','Fully or partially adverse','oig','2,827,648 / 8,119,779 · 2017')],
5:[],
6:[M('3.45%','Maximum rejection rate: all pharmacies','oig','83,771,736 / 2,426,377,880 transactions · 2017; not specialty-only')],
7:[M('60.6%','First fill within 90 days','ha','Complement of non-initiation · 17,076 new prescriptions · 2012–18'),M('39.4%','No fill within 90 days','ha','Same cohort')],
8:[],
9:[M('26.35%','Adverse decisions appealed','oig','744,987 appeals · 2017'),M('72.97%','Appeals fully or partly successful','oig','543,590 / 744,987 first-level appeals · 2017')]
};
const data=[];
function add(g,name,detail,metrics){data.push({g,name,detail,metrics})}
function init(rate,desc){return [M((100-rate).toFixed(1)+'%','First fill ≤90 days','ha',desc),M(rate.toFixed(1)+'%','Non-initiation ≤90 days','ha',desc)]}
add('Rare diseases','Tafamidis (Vyndaqel / Vyndamax)','ATTR-CM · formulary 2026 Q3; treatment 2019–21',{
1:[M('56%','Plans listing drug','clin','2026 Q3 · 5,496 plans; unweighted by enrollment')],
2:[M('97%','PA required','clin','Among listing plans · 2026 Q3'),M('3%','No PA (rounded complement)','clin','Among listing plans · 2026 Q3')],
5:[M('49%','Received manufacturer PAP supply','taf','3,677 / 7,554 Medicare patients with ≥2 fills from either source; rounded'),M('35%','PAP only','taf','2,657 / 7,554'),M('14%','PAP + Medicare','taf','1,020 / 7,554')],
8:[M('66%','Adherent · Medicare claims alone','taf','PDC ≥80%; dual-source subgroup with ≥2 Medicare fills'),M('88%','Adherent · Medicare + PAP','taf','Same subgroup; linked records'),M('13%','Discontinued · Medicare alone','taf','Gap >60 days; variable follow-up'),M('11%','Discontinued · linked data','taf','Same subgroup'),M('186 days','Mean time to discontinuation · Medicare only','taf','Dual-source subgroup'),M('252 days','Mean time to discontinuation · linked','taf','Same subgroup')]
});
for(const [g,name,count,rate] of [
['Cancer','All studied oral anticancer drugs',8794,28.3],
['Immunology / inflammation','Immune system specialty drugs',5286,54.2],
['Hepatitis C','Direct-acting antivirals',1368,20.9],
['Hypercholesterolemia','PCSK9 inhibitors',1628,66.8]
])add(g,name,'Medicare FFS · 2012–18',{0:[M(count.toLocaleString('en-US'),'New prescriptions written','ha','2012–18 · linked EHR / Medicare FFS')],7:init(rate,count.toLocaleString('en-US')+' new prescriptions · Medicare FFS')});
for(const [name,initial,fill,cost] of [
['Solid tumors · no LIS','34.5%','40.9%','$2,196'],
['Solid tumors · full LIS','73.6%','79.6%','$1.99']
])add('Cancer',name,'2024 · insurer-approved index prescriptions',{
5:[M(cost,'Mean index out-of-pocket cost','jamaFill','2024 · Medicare cohort')],
7:[M(initial,'Initial fill','jamaFill','2024 · adjusted; insurer-approved Rx'),M(fill,'Fill within 60 days','jamaFill','2024 · adjusted; insurer-approved Rx')]
});

const examplePlan='Independent Health Assure Advantage HMO C-SNP · May 2026';
for(const [name,beneficiaries,fills,average,listed,limit] of [
  ['Filspari','956','3,817','4.0',true,'30 tablets per 30 days'],
  ['Tarpeyo','551','1,896','3.4',false],
  ['Fabhalta','293','1,323','4.5',true],
  ['Voyxact','194','619','3.2',true],
  ['Vanrafia','144','535','3.7',true,'30 tablets per 30 days'],
  ['Trutakna',null,null,null,null]
]){
  const metrics={};
  if(listed!==null){
    metrics[1]=[M(listed?'Listed':'Not listed',listed?'Tier 5 · limited access':'Absent from this plan’s formulary','iganPlan',examplePlan+(limit?' · '+limit:''))];
    if(listed)metrics[2]=[M('Yes','Prior authorization required','iganPlan',examplePlan)];
  }else{
    metrics[1]=[M('Pre-launch','Before FDA approval','trutaknaFDA',examplePlan)];
  }
  metrics[10]=beneficiaries
    ?[M(beneficiaries,'Beneficiaries with a dispensing','iganCMS','National Medicare Part D · Jan–Jun 2026 · all indications'),
      M(fills,'Observed dispensings','iganCMS','Includes initial fills and refills'),
      M(average,'Dispensings per beneficiary','iganCMS','Period average; does not measure persistence')]
    :[M('Pre-launch','Before FDA approval','trutaknaFDA','National Medicare Part D · Jan–Jun 2026')];
  add('IgA nephropathy',name,'Plan example and national Part D utilization',metrics);
}
const columns=[[0,'Prescription written'],[1,'Coverage / formulary'],[2,'PA required?'],[3,'PA submission / review'],[4,'PA / coverage decision'],[9,'Appeal / review'],[5,'Patient support / affordability'],[6,'Specialty pharmacy'],[7,'First fill / non-initiation'],[8,'Refill / persistence'],[10,'Observed dispensings']];

const flowNodes=[
  [0,85,25,['Prescription','written']],
  [1,85,103,['Listed on the','formulary?'],true],
  [2,245,103,['Prior authorization','required?'],true],
  [3,400,103,['Submit PA','for review']],
  [4,550,103,['Coverage request','approved?'],true],
  [6,720,103,['Specialty pharmacy','processing']],
  [5,885,103,['Cost & patient','support as needed']],
  [7,885,185,['Drug dispensed','or delivered?'],true],
  [7,720,185,['First fill']],
  [8,720,267,['Subsequent fills','if treatment continues']],
  [11,85,190,['Request a formulary','exception?'],true],
  [12,245,190,['Submit exception','for review']],
  [9,550,190,['File an appeal?'],true],
  [9,550,275,['Appeal approved?'],true],
  [null,318,275,['No access through','this request']],
  [null,885,267,['No first fill']]
];
const flowEdges=[
  ['M85 46V69'],['M156 103H174','Yes',159,94],
  ['M85 137V156','No',95,151],
  ['M316 103H338','Yes',317,94],
  ['M245 69V48H720V82','No',262,41],
  ['M462 103H479'],
  ['M156 190H183','Yes',157,181],
  ['M85 224V275H256','No',97,267,true],
  ['M307 190H408V145H550V137'],
  ['M621 103H658','Yes',628,94],
  ['M550 137V156','No',560,151,true],
  ['M550 224V241','Yes',560,237],
  ['M479 190H454V252H318V254','No',429,182,true],
  ['M479 275H380','No',424,267,true],
  ['M621 275H639V103H658','Yes',649,256],
  ['M782 103H823'],['M885 124V151'],
  ['M814 185H782','Yes',786,175],
  ['M885 219V246','No',895,237,true],
  ['M720 206V246']
];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
window.mountMedicareAccess=function(root){
if(!root)return;
root.innerHTML='<h1>Medicare Access</h1>'+
'<div class="ma-journey"><svg viewBox="0 0 970 307" class="ma-flow" aria-label="Medicare Part D medication access journey"><defs><marker id="ma-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6" fill="var(--accent)"/></marker><marker id="ma-deny-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6" fill="var(--accent2)"/></marker></defs>'+
flowEdges.map(([path,label,x,y,negative],i)=>{
  const secondary=[2,6,7,8,10,11,12,13,14,18].includes(i);
  return '<path class="ma-edge'+(negative?' ma-deny':'')+(secondary?' ma-branch':' ma-main')+'" d="'+path+'"/>'+
    (label?'<text class="ma-edge-label'+(secondary?' ma-branch-label':'')+'" x="'+x+'" y="'+y+'">'+label+'</text>':'');
}).join('')+'</svg></div>'+
'<div class="ma-toolbar" style="margin-top:14px"><strong>Public IgAN statistics:</strong> <button type="button" data-data-stage="10">✓ Observed dispensings</button><button type="button" class="ma-reset">All stages</button></div>'+
'<p class="ma-stage-note" aria-live="polite"></p><style>.medicare-access .ma-journey svg{min-width:0;width:100%;height:auto}.medicare-access .ma-journey{padding-bottom:8px}.medicare-access .ma-node text{font-size:13px}.medicare-access .ma-node.active rect,.medicare-access .ma-node.active polygon{fill:#153f48;stroke:#153f48;stroke-width:2.4}.medicare-access .ma-node.active text{fill:#fff;font-weight:700}.medicare-access .ma-node:focus-visible rect,.medicare-access .ma-node:focus-visible polygon{stroke:var(--ink);stroke-width:3}.medicare-access th.ma-focus{background:var(--paper)!important;box-shadow:inset 0 -3px var(--ink);color:var(--ink)} .medicare-access .ma-edge.ma-main{stroke-width:2.4}.medicare-access .ma-edge.ma-branch{stroke-width:1.15;stroke-dasharray:4 3;opacity:.8}.medicare-access .ma-branch-label{fill:var(--muted)}.medicare-access .ma-node.ma-secondary:not(.active) rect,.medicare-access .ma-node.ma-secondary:not(.active) polygon{fill:var(--paper);stroke:var(--line)}.medicare-access .ma-node.ma-secondary:not(.active) text{fill:var(--muted);font-size:12px}.medicare-access .ma-node.ma-primary:not(.active) rect{fill:var(--soft);stroke:var(--accent);stroke-width:2}.medicare-access .ma-coverage-details{margin:0 0 16px}.medicare-access .ma-coverage-details table{min-width:660px}.medicare-access .ma-coverage-details a{font-size:inherit}.medicare-access .ma-coverage-details .ma-foot{margin-bottom:10px} .medicare-access .ma-igan{margin-top:9px}.medicare-access .ma-igan table{min-width:0;table-layout:fixed}.medicare-access .ma-igan :is(th,td){width:auto;padding:10px 12px;overflow-wrap:anywhere}.medicare-access .ma-igan :is(th,td):first-child{width:16%;position:static;box-shadow:none}.medicare-access .ma-igan :is(th,td):nth-child(2){width:40%}.medicare-access .ma-igan :is(th,td):nth-child(3){width:24%}.medicare-access .ma-igan :is(th,td):nth-child(4){width:20%}.medicare-access .ma-igan td a{font-size:inherit}.medicare-access .ma-igan .ma-plan-line+.ma-plan-line{margin-top:3px}.medicare-access .ma-igan .ma-plan-line b{font-weight:650}.medicare-access .ma-igan-sources a{white-space:normal}@media(max-width:650px){.medicare-access .ma-igan :is(th,td){padding:7px 5px;font-size:11px}.medicare-access .ma-igan td small{font-size:10px}}</style>'+
'<h2>IgAN medications</h2><p class="ma-foot ma-igan-sources"></p><div class="ma-scroll ma-igan"></div>'+
'<h2>Medicare benchmarks</h2><div class="ma-foot">General Medicare evidence from different cohorts and years.</div><div class="ma-scroll ma-bench"><table><thead></thead><tbody></tbody></table></div>';
const $=s=>root.querySelector(s);
let stage=-1, selectedNode=null;
const ns='http://www.w3.org/2000/svg';
function node([stage,x,y,lines,decision]){
const g=document.createElementNS(ns,'g');
g.classList.add('ma-node');
if(stage===null||[9,11,12].includes(stage))g.classList.add('ma-secondary');
if(stage===6||(stage===7&&!decision)||stage===8)g.classList.add('ma-primary');
if(stage!==null){
  g.dataset.stage=stage;
  g.setAttribute('tabindex','0');
  g.setAttribute('role','button');
  g.setAttribute('aria-label',lines.join(' '));
  const show=()=>selectStage(stage,g);
  g.addEventListener('click',show);
  g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show()}});
}else{
  g.setAttribute('aria-label',lines.join(' '));
  g.style.cursor='default';
}
const shape=decision
  ?'<polygon points="'+x+','+(y-34)+' '+(x+71)+','+y+' '+x+','+(y+34)+' '+(x-71)+','+y+'"/>'
  :'<rect x="'+(x-62)+'" y="'+(y-21)+'" width="124" height="42" rx="8"/>';
g.innerHTML=shape+'<text x="'+x+'" y="'+(y+(lines.length===1?5:-2))+'">'+esc(lines[0])+(lines[1]?'<tspan x="'+x+'" dy="14">'+esc(lines[1])+'</tspan>':'')+'</text>';
$('.ma-flow').append(g);
}
flowNodes.forEach(node);
function cell(m){return '<a href="'+esc(sources[m.s])+'" target="_blank" rel="noopener" title="'+esc(m.d)+'"><b>'+esc(m.v)+'</b></a><small>'+esc(m.l)+'</small><small>'+esc(m.d)+'</small>'}
const spending={
  Filspari:[54484233.91,3817],Tarpeyo:[34597622.84,1896],Fabhalta:[62975757.79,1323],
  Voyxact:[19031918.62,619],Vanrafia:[7622654.54,535]
};
const dollars=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
const stageNotes={
  0:'No public count of written prescriptions for the six IgAN medicines.',
  1:'Example plan rule: formulary listing, tier and limits. No IgAN count of formulary checks.',
  2:'Example plan rule: prior authorization requirement. No IgAN count of PA submissions.',
  3:'IgAN data gap: PA submissions and review times by medication.',
  4:'IgAN data gap: PA approvals and denials by medication.',
  5:'IgAN data gap: patient support participation and out-of-pocket costs by medication.',
  6:'IgAN data gap: specialty pharmacy orders and processing times.',
  7:'IgAN data gap: first fills. Public data below show all observed dispensings.',
  8:'IgAN data gap: refill persistence. Dispensing averages cannot measure it.',
  9:'IgAN data gap: appeal counts and outcomes by medication.',
  10:'Public data: national beneficiaries, observed dispensings and gross spending.',
  11:'See which medicines are listed and when a formulary exception can be requested in the medication table below.',
  12:'For a formulary exception, the prescriber provides supporting information and the plan makes a coverage decision.'
};
const kaiserFormulary='https://healthy.kaiserpermanente.org/content/dam/kporg/final/documents/formularies/medicare/2026/comprehensive-formulary-pdp.pdf';
const cmsExceptions='https://www.cms.gov/medicare/appeals-grievances/prescription-drug/exceptions';
function render(){
const benchColumns=columns.filter(([k])=>k!==10);
$('.ma-bench thead').innerHTML='<tr><th>Benchmark</th>'+benchColumns.map(([k,l])=>'<th data-stage="'+k+'" class="'+(stage===k?'ma-focus':'')+'">'+esc(l)+'</th>').join('')+'</tr>';
$('.ma-bench tbody').innerHTML='<tr><td><strong>Medicare benchmarks</strong></td>'+benchColumns.map(([k])=>'<td>'+(all[k]?.map(cell).join('<div class="ma-sep"></div>')||'<span class="ma-missing">—</span>')+'</td>').join('')+'</tr>';
const coverageSelected=[1,2,11,12].includes(stage);
const exceptionSelected=[11,12].includes(stage);
const focus=active=>active?' class="ma-focus"':'';
const source=(value,url)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener">'+esc(value)+'</a>';
$('.ma-igan-sources').innerHTML='Coverage examples: '+source('Independent Health Assure Advantage · May 2026',sources.iganPlan)+' and '+source('Kaiser Permanente Group PDP · Dec 2026',kaiserFormulary)+'. Utilization: '+source('national Medicare Part D · Jan–Jun 2026',sources.iganCMS)+', all indications; dispensings include refills.'+(exceptionSelected?' '+source('CMS exception rules',cmsExceptions)+'.':'');
const rows=data.filter(d=>d.g==='IgA nephropathy').map(d=>{
  const listing=d.metrics[1][0],usage=d.metrics[10],cost=spending[d.name];
  const restrictions={Filspari:'Tier 5 · PA · 30 tablets/30 days',Fabhalta:'Tier 5 · PA',Voyxact:'Tier 5 · PA',Vanrafia:'Tier 5 · PA · 30 tablets/30 days'}[d.name];
  const first=listing.v==='Listed'?'Listed · '+restrictions+' · limited access':listing.v;
  const other=d.name==='Fabhalta'?'Listed · Tier 5 · NDS':'Not listed';
  let route='';
  if(exceptionSelected){
    if(d.name==='Fabhalta')route='Independent Health: standard PA. Check Kaiser restrictions.';
    else if(d.name==='Tarpeyo')route='Exception can be requested in either example.';
    else if(d.name==='Trutakna')route='Kaiser: an exception can be requested.';
    else route='Independent Health: standard PA. Kaiser: an exception can be requested.';
  }
  const coverage='<div class="ma-plan-line"><b>Independent Health</b> · '+esc(first)+'</div><div class="ma-plan-line"><b>Kaiser</b> · '+esc(other)+'</div>'+(route?'<small>'+esc(route)+'</small>':'');
  const utilization=cost?'<strong>'+esc(usage[0].v)+'</strong> beneficiaries<small>'+esc(usage[1].v)+' dispensings · '+esc(usage[2].v)+' per beneficiary</small>':source(usage[0].v,sources[usage[0].s]);
  const spend=cost?'<strong>'+dollars.format(cost[0])+'</strong><small>'+dollars.format(cost[0]/cost[1])+' per dispensing</small>':'—';
  return '<tr><td><strong>'+esc(d.name)+'</strong></td><td>'+coverage+'</td><td>'+utilization+'</td><td>'+spend+'</td></tr>';
});
$('.ma-igan').innerHTML='<table><thead><tr><th>Medication</th><th'+focus(coverageSelected)+'>Formulary &amp; PA</th><th'+focus(stage===10)+'>Observed use</th><th>Gross spending</th></tr></thead><tbody>'+rows.join('')+'</tbody></table>';
$('.ma-stage-note').textContent=stageNotes[stage]||'Public IgAN statistics: beneficiaries, dispensings and gross spending.';
}
function selectStage(i,node=null){
stage=i;selectedNode=node;
root.querySelectorAll('.ma-node[data-stage]').forEach(e=>{
  const active=e===selectedNode;
  e.classList.toggle('active',active);e.setAttribute('aria-pressed',String(active));
});
render();
const header=$('.ma-bench th[data-stage="'+i+'"]');
$('.ma-bench').scrollLeft=header?Math.max(0,header.offsetLeft-$('.ma-bench th:first-child').offsetWidth):0;
}
$('.ma-toolbar').addEventListener('click',e=>{
const button=e.target.closest('[data-data-stage],.ma-reset');
if(button)selectStage(button.hasAttribute('data-data-stage')?Number(button.dataset.dataStage):-1);
});
selectStage(-1);
};
})();
