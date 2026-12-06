/* Medicare Access: standalone data module, mounted by the existing IGAN router. */
(function(){
'use strict';
const sources={
oig:'https://www.oversight.gov/sites/default/files/documents/reports/2019-09/oei-09-16-00411.pdf#page=31',
cms:'https://www.cms.gov/medicare/appeals-grievances/prescription-drug/coverage-determinations',
ha:'https://www.healthaffairs.org/doi/10.1377/hlthaff.2021.01742',
taf:'https://pmc.ncbi.nlm.nih.gov/articles/PMC11251142/',
clin:'https://clindose.com/specialty/part-d?drug=tafamidis',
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
const columns=[[0,'Prescription written'],[1,'Coverage / formulary'],[2,'PA required?'],[3,'PA submission / review'],[4,'PA / coverage decision'],[9,'Appeal / review'],[5,'Patient support / affordability'],[6,'Specialty pharmacy'],[7,'First fill / non-initiation'],[8,'Refill / persistence']];
const names=[['Prescription','written'],['Coverage &','formulary check'],['Prior authorization','required?'],['PA submission','& review'],['PA decision','Approved?'],['Patient support','& affordability'],['Specialty pharmacy','processing'],['First fill /','therapy start'],['Refill /','persistence']];
const xs=[5,145,278,430,570,710,850,990,1130];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
window.mountMedicareAccess=function(root){
if(!root)return;
root.innerHTML='<h1>Medicare Access</h1>'+
'<div class="ma-journey"><svg viewBox="0 0 1280 244" class="ma-flow" aria-label="Medicare Part D medication access journey"><defs><marker id="ma-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6" fill="var(--accent)"/></marker><marker id="ma-deny-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6" fill="var(--accent2)"/></marker></defs>'+
'<g class="ma-edge"><path d="M125 110H145"/><path d="M265 110H278"/><path d="M412 110H430"/><path d="M550 110H570"/><path d="M690 110H710"/><path d="M830 110H850"/><path d="M970 110H990"/><path d="M1110 110H1130"/><path d="M345 50V24H770V65"/><path d="M695 203H700V110H710"/></g><path class="ma-edge ma-deny" d="M630 155V186"/><text class="ma-edge-label" x="365" y="18">No</text><text class="ma-edge-label" x="414" y="100">Yes</text><text class="ma-edge-label" x="693" y="100">Yes</text><text class="ma-edge-label" x="640" y="177" style="fill:var(--accent2)">Denied</text></svg></div>'+
'<h2>Access by disease and medication</h2><div class="ma-toolbar"><select class="ma-disease" aria-label="Disease"><option value="">All diseases</option></select><input class="ma-search" placeholder="Search disease or medication" aria-label="Search"><button type="button" class="ma-reset">All stages</button></div><div class="ma-scroll"><table><thead></thead><tbody></tbody></table></div><div class="ma-foot">— = not available for this cohort. Distinct cohorts; not a linked national funnel. Values link to sources.</div>';
const $=s=>root.querySelector(s);
const groups=[...new Set(data.map(d=>d.g))];
let expanded=new Set(groups),stage=-1;
for(const g of groups)$('select').add(new Option(g,g));
const ns='http://www.w3.org/2000/svg';
function node(i,x,lines){
const g=document.createElementNS(ns,'g');
g.classList.add('ma-node');g.dataset.stage=i;g.setAttribute('tabindex','0');g.setAttribute('role','button');g.setAttribute('aria-label',lines.join(' '));
const cx=i===2?345:x+60;
g.innerHTML=(i===2?'<polygon points="345,50 412,110 345,170 278,110"/>':'<rect x="'+x+'" y="65" width="120" height="90" rx="6"/>')+'<text x="'+cx+'" y="104">'+esc(lines[0])+'<tspan x="'+cx+'" dy="19">'+esc(lines[1])+'</tspan></text>';
g.addEventListener('click',()=>selectStage(i));
g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectStage(i)}});
$('.ma-flow').append(g);
}
names.forEach((a,i)=>node(i,xs[i],a));
const ap=document.createElementNS(ns,'g');ap.classList.add('ma-node');ap.dataset.stage=9;ap.setAttribute('role','button');ap.setAttribute('tabindex','0');ap.setAttribute('aria-label','Appeal / review');ap.innerHTML='<rect x="565" y="186" width="130" height="34" rx="5"/><text x="630" y="208">Appeal / review</text>';ap.addEventListener('click',()=>selectStage(9));ap.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectStage(9)}});$('.ma-flow').append(ap);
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
out+='<tr class="ma-group"><td colspan="11"><button type="button" data-group="'+gi+'" aria-expanded="'+open+'">'+(open?'▾':'▸')+' &nbsp;'+esc(g)+' ('+rr.length+')</button></td></tr>';
if(open)rr.forEach(d=>{out+=row(d.metrics,d.name,d.detail)});
});
$('tbody').innerHTML=out||'<tr><td colspan="11">No matching medications.</td></tr>';
}
function selectStage(i){
stage=i;
root.querySelectorAll('.ma-node').forEach(e=>{const active=Number(e.dataset.stage)===i;e.classList.toggle('active',active);e.setAttribute('aria-pressed',String(active))});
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