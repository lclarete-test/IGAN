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

const mainNodes=[
  ['rx',0,79,['Prescription','written']],
  ['benefit',1,227,['Identify Part D','plan']],
  ['listed',1,383,['Listed on','formulary?'],true],
  ['pa',2,542,['PA','required?'],true],
  ['submit',3,695,['Submit PA','for review']],
  ['decision',4,848,['Request','approved?'],true],
  ['pharmacy',6,1007,['Specialty pharmacy','and cost check']],
  ['fill',7,1161,['First fill','and follow-up']]
];
const svgDefs='<defs><marker id="mc-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6" fill="var(--md-path)"/></marker><marker id="mc-alt-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6" fill="var(--md-alt)"/></marker></defs>';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
window.mountMedicareAccess=function(root){
if(!root)return;
root.innerHTML='<h1>Medicare Access</h1>'+
'<div class="medicaid-access mc-surface"><div class="md-diagram mc-diagram"></div></div>'+
'<style>.medicare-access .mc-surface{width:100%;margin:0;color:var(--ink)}.medicare-access .mc-diagram{margin-bottom:0}.medicare-access .mc-diagram svg{min-width:900px}.medicare-access .mc-diagram .md-edge{marker-end:url(#mc-arrow)}.medicare-access .mc-diagram .md-edge.md-alt{marker-end:url(#mc-alt-arrow)}.medicare-access .mc-branch-control{cursor:pointer;outline:none}.medicare-access .mc-branch-control rect{fill:var(--paper);stroke:var(--md-alt);stroke-width:1}.medicare-access .mc-branch-control:hover rect,.medicare-access .mc-branch-control:focus-visible rect,.medicare-access .mc-branch-control[aria-expanded="true"] rect{fill:var(--md-active);stroke:var(--md-blue);stroke-width:1.7}.medicare-access .mc-branch-control text{fill:var(--ink);text-anchor:middle;font:600 12px var(--sans);pointer-events:none}.medicare-access th.ma-focus{background:var(--paper)!important;box-shadow:inset 0 -3px var(--ink);color:var(--ink)} .medicare-access .ma-igan{margin-top:9px}.medicare-access .ma-igan table{min-width:0;table-layout:fixed}.medicare-access .ma-igan :is(th,td){width:auto;padding:10px 12px;overflow-wrap:anywhere}.medicare-access .ma-igan :is(th,td):first-child{width:16%;position:static;box-shadow:none}.medicare-access .ma-igan :is(th,td):nth-child(2){width:40%}.medicare-access .ma-igan :is(th,td):nth-child(3){width:24%}.medicare-access .ma-igan :is(th,td):nth-child(4){width:20%}.medicare-access .ma-igan td a{font-size:inherit}.medicare-access .ma-igan .ma-plan-line+.ma-plan-line{margin-top:3px}.medicare-access .ma-igan .ma-plan-line b{font-weight:650}.medicare-access .ma-igan-sources a{white-space:normal}@media(max-width:650px){.medicare-access .ma-igan :is(th,td){padding:7px 5px;font-size:11px}.medicare-access .ma-igan td small{font-size:10px}} .medicare-access .ma-igan th,.medicare-access .ma-igan td,.medicare-access .ma-bench th,.medicare-access .ma-bench td{white-space:normal;overflow-wrap:anywhere;word-break:normal;vertical-align:top}.medicare-access .ma-igan a,.medicare-access .ma-bench a,.medicare-access .ma-igan small,.medicare-access .ma-bench small,.medicare-access .ma-igan strong{max-width:100%;white-space:normal;overflow-wrap:anywhere}.medicare-access .ma-igan td:first-child strong{display:block}.medicare-access .ma-igan .ma-plan-line{min-width:0}</style>'+
'<h2>IgAN medications</h2><p class="ma-foot ma-igan-sources"></p><div class="ma-scroll ma-igan"></div>'+
'<h2>Medicare benchmarks</h2><div class="ma-foot">General Medicare evidence from different cohorts and years.</div><div class="ma-scroll ma-bench"><table><thead></thead><tbody></tbody></table></div>';
const $=s=>root.querySelector(s);
let stage=-1, activeNode=null, exception=false, appeal=false, denied=false;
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
function renderJourney(focusAction){
  const edges=[
    ['M143 75H163'],['M291 75H310'],['M456 75H469','Yes',456,64],
    ['M615 75H631','Yes',614,64],['M759 75H775'],['M921 75H943','Yes',921,64],['M1071 75H1097'],
    ['M542 38V17H1007V49','No',556,13],['M383 112V121',null,0,0,true],['M848 112V121',null,0,0,true]
  ];
  const nodes=mainNodes.map(([id,key,x,labels,decision=false])=>[id,key,x,labels,decision,75]);
  if(exception){
    nodes.push(['exception',12,383,['Submit formulary','exception'],false,183],
      ['exception-review',4,603,['Plan reviews','exception'],false,183]);
    edges.push(['M383 145V157',null,0,0,true],['M447 183H539',null,0,0,true],
      ['M667 183H765V118L815 92',null,0,0,true]);
  }
  if(appeal){
    nodes.push(['appeal',9,848,['Submit an','appeal'],false,183],
      ['appeal-decision',9,1007,['Appeal','approved?'],true,183]);
    edges.push(['M848 145V157',null,0,0,true],['M912 183H934',null,0,0,true],
      ['M1080 183H1110V123H1007V101','Yes',1087,172,true]);
  }
  if(denied){
    nodes.push(['denied',null,1007,['No access through','this request'],false,275]);
    edges.push(['M1007 249V254',null,0,0,true]);
  }
  const control=(id,x,y,label,open)=>'<g class="mc-branch-control" data-mc-action="'+id+'" tabindex="0" role="button" aria-label="'+esc(label)+'" aria-expanded="'+open+'"><rect x="'+(x-22)+'" y="'+(y-12)+'" width="44" height="24" rx="6"/><text x="'+x+'" y="'+(y+4)+'">No '+(open?'−':'+')+'</text></g>';
  const nodeMarkup=nodes.map(([id,key,x,labels,decision,y])=>{
    const active=activeNode===id;
    return '<g class="ma-node'+(active?' active':'')+'" '+(key!==null?'tabindex="0" role="button" aria-pressed="'+active+'" data-mc-node="'+id+'" data-mc-stage="'+key+'" ':'')+'aria-label="'+esc(labels.join(' '))+'">'+
      (decision?'<polygon points="'+x+','+(y-37)+' '+(x+73)+','+y+' '+x+','+(y+37)+' '+(x-73)+','+y+'"/>':'<rect x="'+(x-64)+'" y="'+(y-26)+'" width="128" height="52" rx="7"/>')+
      '<text x="'+x+'" y="'+(y-4)+'">'+esc(labels[0])+'<tspan x="'+x+'" dy="16">'+esc(labels[1])+'</tspan></text></g>';
  }).join('');
  const height=denied?313:(exception||appeal?256:158);
  const edgeMarkup=edges.map(([path,label,x,y,alt])=>'<path d="'+path+'" class="md-edge'+(alt?' md-alt':'')+'"/>'+
    (label?'<text class="md-edge-label" x="'+x+'" y="'+y+'">'+label+'</text>':'')).join('');
  $('.mc-diagram').innerHTML='<svg viewBox="0 0 1237 '+height+'" aria-label="Medicare Part D prescription access flow">'+svgDefs+edgeMarkup+nodeMarkup+
    control('exception',383,133,'Not listed: show or hide formulary exception steps',exception)+
    control('appeal',848,133,'Coverage denied: show or hide appeal steps',appeal)+
    (appeal?control('denied',1007,237,'Appeal denied: show or hide final outcome',denied):'')+'</svg>';
  if(focusAction)$('.mc-diagram [data-mc-action="'+focusAction+'"]')?.focus();
}
function activateJourney(e){
  const item=e.target.closest('[data-mc-action],[data-mc-node]');
  if(!item)return;
  const d=item.dataset;
  if(d.mcAction){
    if(d.mcAction==='exception'){exception=!exception;stage=1;activeNode='listed';}
    if(d.mcAction==='appeal'){appeal=!appeal;denied=false;stage=4;activeNode='decision';}
    if(d.mcAction==='denied'){denied=!denied;stage=9;activeNode='appeal-decision';}
    renderJourney(d.mcAction);
  }else{
    stage=Number(d.mcStage);
    activeNode=d.mcNode;
    $('.mc-diagram').querySelectorAll('[data-mc-node]').forEach(node=>{
      const active=node===item;
      node.classList.toggle('active',active);node.setAttribute('aria-pressed',String(active));
    });
  }
  render();
}
$('.mc-diagram').addEventListener('click',activateJourney);
$('.mc-diagram').addEventListener('keydown',e=>{
  if((e.key==='Enter'||e.key===' ')&&e.target.closest('[data-mc-action],[data-mc-node]')){
    e.preventDefault();
    activateJourney(e);
  }
});
renderJourney();
render();
};
})();
