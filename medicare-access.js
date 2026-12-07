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
  [0,75,100,['Prescription','written']],
  [1,245,100,['Listed on the','formulary?'],true],
  [2,425,100,['Prior authorization','required?'],true],
  [3,615,100,['Submit PA','for review']],
  [4,800,100,['Coverage request','approved?'],true],
  [6,990,100,['Specialty pharmacy','processing']],
  [5,990,195,['Cost and patient','support as needed']],
  [7,990,295,['Drug dispensed','or delivered?'],true],
  [7,1170,295,['First fill']],
  [8,1170,395,['Subsequent fills','if treatment continues']],
  [1,245,225,['Request a formulary','exception?'],true],
  [3,480,225,['Submit exception','for review']],
  [9,800,225,['File an appeal?'],true],
  [9,800,345,['Appeal approved?'],true],
  [null,495,345,['No access through','this request']],
  [null,990,395,['No first fill']]
];
const flowEdges=[
  ['M141 100H163'],['M327 100H343','Yes',331,89],
  ['M245 140V185','No',257,165],
  ['M507 100H549','Yes',516,89],
  ['M425 60V30H990V72','No',450,23],
  ['M681 100H718'],
  ['M327 225H414','Yes',353,213],
  ['M245 265V345H429','No',254,288,true],
  ['M546 225H615V153H800V140'],
  ['M882 100H924','Yes',891,89],
  ['M800 140V185','No',811,166,true],
  ['M800 265V305','Yes',812,290],
  ['M718 225H674V326H495V317','No',684,214,true],
  ['M718 345H561','No',635,333,true],
  ['M882 345H906V100H924','Yes',911,333],
  ['M990 128V167'],['M990 223V255'],
  ['M1072 295H1104','Yes',1075,284],
  ['M990 335V367','No',1001,355,true],
  ['M1170 323V367']
];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
window.mountMedicareAccess=function(root){
if(!root)return;
root.innerHTML='<h1>Medicare Access</h1>'+
'<div class="ma-journey"><svg viewBox="0 0 1250 434" class="ma-flow" aria-label="Medicare Part D medication access journey"><defs><marker id="ma-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6" fill="var(--accent)"/></marker><marker id="ma-deny-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6" fill="var(--accent2)"/></marker></defs>'+
flowEdges.map(([path,label,x,y,negative])=>'<path class="ma-edge'+(negative?' ma-deny':'')+'" d="'+path+'"/>'+(label?'<text class="ma-edge-label" x="'+x+'" y="'+y+'">'+label+'</text>':'')).join('')+'</svg></div>'+
'<h2>Access by disease and medication</h2><div class="ma-toolbar"><select class="ma-disease" aria-label="Disease"><option value="">All diseases</option></select><input class="ma-search" placeholder="Search disease or medication" aria-label="Search"><button type="button" class="ma-reset">All stages</button></div><div class="ma-scroll"><table><thead></thead><tbody></tbody></table></div><div class="ma-foot">— = no public measure for this cohort. Plan rules and national utilization have different scopes. Observed dispensings include first fills and refills. Values link to sources.</div>';
const $=s=>root.querySelector(s);
const groups=[...new Set(data.map(d=>d.g))];
let expanded=new Set(groups),stage=-1;
for(const g of groups)$('select').add(new Option(g,g));
const ns='http://www.w3.org/2000/svg';
function node([stage,x,y,lines,decision]){
const g=document.createElementNS(ns,'g');
g.classList.add('ma-node');
if(stage!==null){
  g.dataset.stage=stage;
  g.setAttribute('tabindex','0');
  g.setAttribute('role','button');
  g.setAttribute('aria-label',lines.join(' '));
  const show=()=>{
    const igan=$('.ma-disease').value==='IgA nephropathy';
    selectStage(igan&&stage===7?10:stage);
  };
  g.addEventListener('click',show);
  g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show()}});
}else{
  g.setAttribute('aria-label',lines.join(' '));
  g.style.cursor='default';
}
const shape=decision
  ?'<polygon points="'+x+','+(y-40)+' '+(x+82)+','+y+' '+x+','+(y+40)+' '+(x-82)+','+y+'"/>'
  :'<rect x="'+(x-66)+'" y="'+(y-28)+'" width="132" height="56" rx="8"/>';
g.innerHTML=shape+'<text x="'+x+'" y="'+(y+(lines.length===1?5:-3))+'">'+esc(lines[0])+(lines[1]?'<tspan x="'+x+'" dy="16">'+esc(lines[1])+'</tspan>':'')+'</text>';
$('.ma-flow').append(g);
}
flowNodes.forEach(node);
function cell(m){return '<a href="'+esc(sources[m.s])+'" target="_blank" rel="noopener" title="'+esc(m.d)+'"><b>'+esc(m.v)+'</b></a><small>'+esc(m.l)+'</small><small>'+esc(m.d)+'</small>'}
function row(d,label,detail){
return '<tr><td><strong>'+esc(label)+'</strong><small>'+esc(detail)+'</small></td>'+columns.map(([k])=>'<td class="'+(stage===k?'ma-focus':'')+'">'+((d[k]||[]).length?d[k].map(cell).join('<div class="ma-sep"></div>'):'<span class="ma-missing">—</span>')+'</td>').join('')+'</tr>';
}
function render(){
const q=$('.ma-search').value.trim().toLowerCase(),f=$('.ma-disease').value;
$('thead').innerHTML='<tr><th>Disease / medication</th>'+columns.map(([k,l])=>'<th data-stage="'+k+'" class="'+(stage===k?'ma-focus':'')+'"><button type="button" data-select-stage="'+k+'">'+esc(l)+'</button></th>').join('')+'</tr>';
let out='';
if(!f&&!q)out+=row(all,'Medicare benchmarks','Different datasets · not drug-level');
groups.forEach((g,gi)=>{
const rr=data.filter(d=>d.g===g&&(!f||f===g)&&(d.g+' '+d.name+' '+d.detail).toLowerCase().includes(q));
if(!rr.length)return;
const open=expanded.has(g)||Boolean(q);
out+='<tr class="ma-group"><td colspan="'+(columns.length+1)+'"><button type="button" data-group="'+gi+'" aria-expanded="'+open+'">'+(open?'▾':'▸')+' &nbsp;'+esc(g)+' ('+rr.length+')</button></td></tr>';
if(open)rr.forEach(d=>{out+=row(d.metrics,d.name,d.detail)});
});
$('tbody').innerHTML=out||'<tr><td colspan="'+(columns.length+1)+'">No matching medications.</td></tr>';
}
function selectStage(i){
stage=i;
root.querySelectorAll('.ma-node').forEach(e=>{const active=(Number(e.dataset.stage)===i||(i===10&&Number(e.dataset.stage)===7));e.classList.toggle('active',active);e.setAttribute('aria-pressed',String(active))});
render();
if(i>=0){const h=$('th[data-stage="'+i+'"]'),sc=$('.ma-scroll');if(h)sc.scrollLeft=Math.max(0,h.offsetLeft-$('th:first-child').offsetWidth)}
}
$('table').addEventListener('click',e=>{
const b=e.target.closest('[data-select-stage],[data-group]');
if(!b)return;
if(b.hasAttribute('data-select-stage'))selectStage(Number(b.dataset.selectStage));
else{const g=groups[Number(b.dataset.group)];expanded.has(g)?expanded.delete(g):expanded.add(g);render()}
});
$('.ma-disease').addEventListener('change',()=>{if($('.ma-disease').value)expanded.add($('.ma-disease').value);render()});
$('.ma-search').addEventListener('input',render);
$('.ma-reset').addEventListener('click',()=>{$('.ma-disease').value='';$('.ma-search').value='';expanded=new Set(groups);selectStage(-1);$('.ma-scroll').scrollLeft=0});
selectStage(-1);
};
})();