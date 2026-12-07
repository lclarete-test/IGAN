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
const columns=[[0,'Prescription written'],[1,'Coverage / formulary'],[2,'PA required?'],[3,'PA submission / review'],[4,'PA / coverage decision'],[9,'Appeal / review'],[5,'Patient support / affordability'],[6,'Specialty pharmacy & cost check'],[7,'First fill / non-initiation'],[8,'Refill / persistence'],[10,'Observed dispensings']];

const steps=[
  [0,'Prescription written'],
  [1,'Listed on the formulary?','listing'],
  [2,'Prior authorization required?','pa'],
  [6,'Specialty pharmacy'],
  [7,'First fill & follow-up']
];
const branches={
  exception:{title:'Formulary exception',steps:['Submit a formulary exception','Plan reviews the request'],question:'Did the plan approve the exception?',yes:['pharmacy','Yes'],no:['appeal','No']},
  authorization:{title:'Prior authorization',steps:['Submit prior authorization','Plan reviews the request'],question:'Did the plan approve the request?',yes:['pharmacy','Yes'],no:['appeal','No']},
  appeal:{title:'Coverage denied',steps:[],question:'File an appeal?',yes:['appealReview','Yes'],no:['closed','No']},
  appealReview:{title:'Appeal',steps:['Submit an appeal','Plan reviews the appeal'],question:'Was the appeal approved?',yes:['pharmacy','Yes'],no:['closed','No']},
  closed:{title:'No coverage through this request',steps:[]}
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
window.mountMedicareAccess=function(root){
if(!root)return;
root.innerHTML='<h1>Medicare Access</h1>'+
'<div class="mc-journey" aria-label="Medicare Part D medication access journey"><ol class="mc-path">'+steps.map(([id,label,decision])=>
  '<li><button type="button" class="mc-step" data-mc-stage="'+id+'" aria-pressed="false">'+esc(label)+'</button>'+
  (decision?'<div class="mc-choices" role="group" aria-label="'+esc(label)+'">'+['Yes','No'].map(answer=>'<button type="button" data-mc-decision="'+decision+'" data-mc-answer="'+answer+'" aria-pressed="false">'+answer+'</button>').join('')+'</div>':'')+'</li>'
).join('')+'</ol><section class="mc-branch" id="medicare-access-branch" aria-live="polite" hidden></section></div>'+
'<style>.medicare-access .mc-journey{--mc-line:#466983;--mc-select:#e7f2fd;border:1px solid var(--line);border-radius:12px;background:var(--bg);padding:14px}[data-theme="dark"] .medicare-access .mc-journey{--mc-line:#a0b8cd;--mc-select:#122a44}.medicare-access .mc-path{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:20px;list-style:none;padding:0;margin:0}.medicare-access .mc-path li{position:relative;min-width:0}.medicare-access .mc-path li:not(:last-child)::after{content:"→";color:var(--mc-line);position:absolute;right:-17px;top:12px;font-weight:700}.medicare-access .mc-journey button{font:inherit;color:var(--ink);background:var(--paper);border:1px solid var(--mc-line);border-radius:7px;cursor:pointer}.medicare-access .mc-path .mc-step{width:100%;min-height:48px;padding:5px 8px;line-height:1.25;font-size:13px;font-weight:650}.medicare-access .mc-journey button[aria-pressed="true"]{background:var(--mc-select);outline:2px solid var(--mc-line);outline-offset:-2px}.medicare-access .mc-choices{display:flex;gap:5px;margin-top:5px;flex-wrap:wrap}.medicare-access .mc-choices button,.medicare-access .mc-branch button{padding:3px 10px;font-size:12px}.medicare-access .mc-branch{margin-top:12px;border-top:1px solid var(--line);padding-top:10px}.medicare-access .mc-branch h3{font:700 15px var(--sans);margin:0 0 5px}.medicare-access .mc-branch p{margin:3px 0;font-size:13px}.medicare-access .mc-branch .mc-close{float:right}@media(max-width:670px){.medicare-access .mc-path{grid-template-columns:1fr;gap:16px}.medicare-access .mc-path li:not(:last-child)::after{content:"↓";right:auto;left:10px;top:auto;bottom:-17px}.medicare-access .mc-path .mc-step{text-align:left;min-height:36px}}.medicare-access th.ma-focus{background:var(--paper)!important;box-shadow:inset 0 -3px var(--ink);color:var(--ink)} .medicare-access .ma-igan{margin-top:9px}.medicare-access .ma-igan table{min-width:0;table-layout:fixed}.medicare-access .ma-igan :is(th,td){width:auto;padding:10px 12px;overflow-wrap:anywhere}.medicare-access .ma-igan :is(th,td):first-child{width:16%;position:static;box-shadow:none}.medicare-access .ma-igan :is(th,td):nth-child(2){width:40%}.medicare-access .ma-igan :is(th,td):nth-child(3){width:24%}.medicare-access .ma-igan :is(th,td):nth-child(4){width:20%}.medicare-access .ma-igan td a{font-size:inherit}.medicare-access .ma-igan .ma-plan-line+.ma-plan-line{margin-top:3px}.medicare-access .ma-igan .ma-plan-line b{font-weight:650}.medicare-access .ma-igan-sources a{white-space:normal}@media(max-width:650px){.medicare-access .ma-igan :is(th,td){padding:7px 5px;font-size:11px}.medicare-access .ma-igan td small{font-size:10px}} .medicare-access .ma-igan th,.medicare-access .ma-igan td,.medicare-access .ma-bench th,.medicare-access .ma-bench td{white-space:normal;overflow-wrap:anywhere;word-break:normal;vertical-align:top}.medicare-access .ma-igan a,.medicare-access .ma-bench a,.medicare-access .ma-igan small,.medicare-access .ma-bench small,.medicare-access .ma-igan strong{max-width:100%;white-space:normal;overflow-wrap:anywhere}.medicare-access .ma-igan td:first-child strong{display:block}.medicare-access .ma-igan .ma-plan-line{min-width:0}</style>'+
'<h2>IgAN medications</h2><p class="ma-foot ma-igan-sources"></p><div class="ma-scroll ma-igan"></div>'+
'<h2>Medicare benchmarks</h2><div class="ma-foot">General Medicare evidence from different cohorts and years.</div><div class="ma-scroll ma-bench"><table><thead></thead><tbody></tbody></table></div>';
const $=s=>root.querySelector(s);
let stage=-1, branch=null, selectedDecision=null;
function cell(m){return '<a href="'+esc(sources[m.s])+'" target="_blank" rel="noopener" title="'+esc(m.d)+'"><b>'+esc(m.v)+'</b></a><small>'+esc(m.l)+'</small><small>'+esc(m.d)+'</small>'}
const spending={
  Filspari:[54484233.91,3817],Tarpeyo:[34597622.84,1896],Fabhalta:[62975757.79,1323],
  Voyxact:[19031918.62,619],Vanrafia:[7622654.54,535]
};
const dollars=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
const kaiserFormulary='https://healthy.kaiserpermanente.org/content/dam/kporg/final/documents/formularies/medicare/2026/comprehensive-formulary-pdp.pdf';
function render(){
const benchColumns=columns.filter(([k])=>k!==10);
$('.ma-bench thead').innerHTML='<tr><th>Benchmark</th>'+benchColumns.map(([k,l])=>'<th data-stage="'+k+'">'+esc(l)+'</th>').join('')+'</tr>';
$('.ma-bench tbody').innerHTML='<tr><td><strong>Medicare benchmarks</strong></td>'+benchColumns.map(([k])=>'<td>'+(all[k]?.map(cell).join('<div class="ma-sep"></div>')||'<span class="ma-missing">—</span>')+'</td>').join('')+'</tr>';
const coverageSelected=[1,2,11,12].includes(stage);
const focus=active=>active?' class="ma-focus"':'';
const source=(value,url)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener">'+esc(value)+'</a>';
$('.ma-igan-sources').innerHTML='Coverage examples: '+source('Independent Health Assure Advantage · May 2026',sources.iganPlan)+' and '+source('Kaiser Permanente Group PDP · Dec 2026',kaiserFormulary)+'. Utilization: '+source('national Medicare Part D · Jan–Jun 2026',sources.iganCMS)+', all indications; dispensings include refills.';
const rows=data.filter(d=>d.g==='IgA nephropathy').map(d=>{
  const listing=d.metrics[1][0],usage=d.metrics[10],cost=spending[d.name];
  const restrictions={Filspari:'Tier 5 · PA · 30 tablets/30 days',Fabhalta:'Tier 5 · PA',Voyxact:'Tier 5 · PA',Vanrafia:'Tier 5 · PA · 30 tablets/30 days'}[d.name];
  const first=listing.v==='Listed'?'Listed · '+restrictions+' · limited access':listing.v;
  const other=d.name==='Fabhalta'?'Listed · Tier 5 · NDS':'Not listed';
  const coverage='<div class="ma-plan-line"><b>Independent Health</b> · '+esc(first)+'</div><div class="ma-plan-line"><b>Kaiser</b> · '+esc(other)+'</div>';
  const utilization=cost?'<strong>'+esc(usage[0].v)+'</strong> beneficiaries<small>'+esc(usage[1].v)+' dispensings · '+esc(usage[2].v)+' per beneficiary</small>':source(usage[0].v,sources[usage[0].s]);
  const spend=cost?'<strong>'+dollars.format(cost[0])+'</strong><small>'+dollars.format(cost[0]/cost[1])+' per dispensing</small>':'—';
  return '<tr><td><strong>'+esc(d.name)+'</strong></td><td>'+coverage+'</td><td>'+utilization+'</td><td>'+spend+'</td></tr>';
});
$('.ma-igan').innerHTML='<table><thead><tr><th>Medication</th><th'+focus(coverageSelected)+'>Formulary &amp; PA</th><th'+focus([7,8,10].includes(stage))+'>Observed use</th><th>Gross spending</th></tr></thead><tbody>'+rows.join('')+'</tbody></table>';
}
function renderJourney(){
  const panel=$('.mc-branch');
  panel.hidden=!branch;
  const detail=branches[branch];
  panel.innerHTML=detail?'<button class="mc-close" type="button" data-mc-branch="close">Close</button>'+
    '<h3 tabindex="-1">'+esc(detail.title)+'</h3>'+
    (detail.steps.length?'<p>'+detail.steps.map(esc).join(' → ')+'</p>':'')+
    (detail.question?'<p>'+esc(detail.question)+'</p><div class="mc-choices" role="group" aria-label="'+esc(detail.question)+'">'+[detail.yes,detail.no].map(([id,label])=>
      '<button type="button" data-mc-branch="'+id+'">'+label+'</button>').join('')+'</div>':''):'';
  root.querySelectorAll('[data-mc-stage]').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.mcStage)===stage)));
  root.querySelectorAll('[data-mc-decision]').forEach(button=>button.setAttribute('aria-pressed',String(selectedDecision===button.dataset.mcDecision+button.dataset.mcAnswer)));
}
$('.mc-journey').addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(!button)return;
  const d=button.dataset;
  if(d.mcDecision){
    selectedDecision=d.mcDecision+d.mcAnswer;
    stage=d.mcDecision==='listing'?1:2;
    branch=d.mcDecision==='listing'?(d.mcAnswer==='No'?'exception':null):(d.mcAnswer==='Yes'?'authorization':null);
  }else if(d.mcBranch){
    if(d.mcBranch==='close'||d.mcBranch==='pharmacy'){
      branch=null;
      if(d.mcBranch==='pharmacy')stage=6;
    }else branch=d.mcBranch;
  }else if(d.mcStage!==undefined){
    stage=Number(d.mcStage);
    branch=null;selectedDecision=null;
  }else return;
  renderJourney();
  render();
  if(d.mcBranch){
    const target=branch?$('.mc-branch h3'):$('.mc-journey button[aria-pressed="true"]');
    target?.focus();
  }
});
renderJourney();
render();
};
})();
