(() => {
  'use strict';

  const data = window.iganDashboardData;
  const nfmt = new Intl.NumberFormat('en-US');
  const money = new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',maximumFractionDigits:0});
  const cents = new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',minimumFractionDigits:2});
  const fmt = value => value === null ? 'Unavailable' : nfmt.format(value);
  const usd = value => value === null ? 'Unavailable' : money.format(value);
  const pct = value => value === null ? 'Suppressed' : value.toFixed(1) + '%';
  const escape = value => String(value).replace(/[&<>"']/g, char => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[char]);
  const source = (key, title) => `<a href="${data.sources[key]}">${title}</a>`;
  const buttons = (items, attr, selected) => items.map(([value,label]) =>
    `<button type="button" data-${attr}="${escape(value)}" aria-pressed="${value === selected}">${escape(label)}</button>`
  ).join('');
  const choices = (items, id, label, selected) => `<label for="${id}">${label} <select id="${id}">${items.map(([value,text]) =>
    `<option value="${escape(value)}"${value === selected ? ' selected' : ''}>${escape(text)}</option>`
  ).join('')}</select></label>`;
  const metrics = (rows, max, format) => rows.map(([label, value, detail]) =>
    `<div class="metric-row"><span>${escape(label)}</span><span class="metric-track" aria-hidden="true"><i class="metric-fill" style="width:${100 * (value ?? 0) / max}%"></i></span><strong title="${escape(detail ?? '')}">${format(value)}${detail ? ` <small>${escape(detail)}</small>` : ''}</strong></div>`
  ).join('');
  const table = (head, rows) => `<div class="table-wrap"><table><thead><tr>${head.map(h => `<th scope="col">${escape(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(([label,...cells]) =>
    `<tr><th scope="row">${escape(label)}</th>${cells.map(html => `<td>${html}</td>`).join('')}</tr>`
  ).join('')}</tbody></table></div>`;
  const cell = (amount, max, format=usd) => `<strong>${format(amount)}</strong>${amount > 0 ? `<i class="mini-bar" aria-hidden="true" style="width:${100 * amount / max}%"></i>` : ''}`;
  const summary = items => `<div class="summary">${items.map(([label,value]) => `<div><strong>${value}</strong>${label}</div>`).join('')}</div>`;

  const palette = ['#b8def7','#76b8eb','#4496d8','#286eb9','#175496'];
  const MAP_MISSING = '#899bae';
  let mapRequest;
  let drugRequest;

  function medicareView(cohort) {
    const [,rows,use] = data.medicare[cohort];
    const overall = rows[0];
    const max = Math.max(...rows.map(row => row[2]));
    const bars = rows.map(([label,n,total,,...costs]) => {
      const marks = costs.map((amount,i) => `<span title="${data.medicareServices[i][0]} · ${usd(amount)}" style="width:${100 * amount / max}%;background:${data.medicareServices[i][1]}"></span>`).join('');
      return `<div class="cost-line"><header><span>${label} <small class="muted">n = ${fmt(n)}</small></span><strong>${usd(total)}</strong></header><div class="cost-stack" aria-hidden="true">${marks}</div></div>`;
    }).join('');
    const details = [['Total',2],['Medical subtotal',3],...data.medicareServices.map(([label],i) => [label,i+4])];
    return `<div class="controls">${choices(data.medicare.map(([label],i) => [i,label]),'medicare-cohort','Cohort',cohort)}</div>
      <article class="panel"><h2>Where the Medicare dollars went</h2>
      ${summary([['Medical services',usd(overall[3])],['Pharmacy',usd(overall[11])],['Total per patient per month',usd(overall[2])]])}
      <figure aria-label="Stacked costs by treatment received">${bars}<div class="legend">${data.medicareServices.map(([label,color]) => `<span><i style="background:${color}"></i>${label}</span>`).join('')}</div>
      <figcaption>Common dollar scale. Mean spending per patient per month, in 2020 USD. USRDS registrations from 2008–2018, first year after registration or until death. ${source('usrds','Bensink et al., Table 4')}.</figcaption></figure></article>
      <article class="panel"><h2>Cost matrix by service and treatment</h2>
      ${table(['Cost component',...rows.map(([name,n])=>name+' · n='+fmt(n))],details.map(([label,i]) => [label,...rows.map(row => cell(row[i],max))]))}
      <p class="muted">The transplant column counts all recorded care for patients who received a transplant. It includes inpatient care and excludes organ acquisition. Surgery, individual prescriptions and dialysis sessions lack separate dollar lines in this table. “Other medical” includes some kidney-failure facilities. Part D coverage was optional, so pharmacy spending may be understated. Rounded components may differ slightly from published totals.</p></article>
      <article class="panel"><h2>Patients who used each service</h2>
      <figure aria-label="Percentage with at least one visit">${metrics(use.map(([l,n,p]) => [l,p,n === null ? '' : '('+fmt(n)+')']),100,pct)}
      <figcaption>At least one encounter in the first year. Denominator ${fmt(overall[1])}. ${source('usrds','Bensink et al., Table 3')}.</figcaption></figure>
      <p><a href="?cohort=medicare#epidemiology">View the Medicare patient profile</a></p></article>`;
  }

  function optumView(group) {
    const [label,rows] = data.optum[group];
    const services = ['Inpatient','Outpatient','Emergency department','Pharmacy'];
    const max = Math.max(...rows.map(row => row[2]));
    return `<article class="panel"><h2>Total spending by ${label.toLowerCase()}</h2>
      <figure aria-label="Total cost by cohort">${metrics(rows.map(row=>[row[0],row[2],'n='+fmt(row[1])]),max,usd)}
      <figcaption>Standardized all-cause claims costs per patient per month in 2020 USD. Optum Market Clarity, 2007–2020. ${source('optum','Lerma et al., Tables S2 and S4')}.</figcaption></figure></article>
      <article class="panel"><h2>Costs and use by service</h2>
      ${table(['Service',...rows.map(row=>row[0])],services.map((name,i)=>{
        const maxService = Math.max(...rows.map(row=>row[i+3]));
        return [name,...rows.map(row=>cell(row[i+3],maxService)+`<small>${fmt(row[i+7])} of ${fmt(row[1])} used · ${pct(100*row[i+7]/row[1])}</small>`)];
      }))}
      <p class="muted">Each row uses the patients who used that service for the displayed cost. Utilization uses everyone in the corresponding group. The dollar rows have different denominators and cannot be added to reconstruct the total. The source groups consultations, tests and other outpatient services together and pools pharmacy claims across products.</p></article>
      ${group === data.optum.length - 1 ? `<article class="panel"><h2>Where the 813 patients in the parent claims cohort were recorded</h2>
      <figure aria-label="Region of the Optum cost cohort">${metrics(data.optumCostGeography.map(([name,n])=>[name,100*n/813,'('+fmt(n)+')']),100,pct)}
      <figcaption>Region at baseline for the parent cohort. State-level counts and region by stage or proteinuria were unavailable. ${source('optumArticle','Lerma et al., Table 1')}.</figcaption></figure></article>` : ''}`;
  }

  function procedureView() {
    const selected = data.partB.filter(row=>['50200','90935','50360','50365'].includes(row[0]));
    return `<article class="panel"><h2>Physician payments for biopsy, dialysis and surgery</h2>
      <figure aria-label="Part B mean payment for selected kidney procedures">${metrics(selected.map(row=>[row[1],row[5]]),Math.max(...selected.map(row=>row[5])),value=>cents.format(value))}
      <figcaption>Medicare payment per billed service in a facility, calendar year 2024.</figcaption></figure></article>
      <article class="panel"><h2>What each service was paid</h2>
      ${table(['Service and code','Billing setting','Billed services','Allowed per service','Medicare paid per service'],data.partB.map(([code,label,setting,services,allowed,paid])=>[label+' · '+code,setting,fmt(services),cents.format(allowed),cents.format(paid)]))}
      <p class="muted">U.S. Original Medicare Part B. All diagnoses. These are professional and supplier claims benchmarks for the indicated setting. Hospital facility bills, the bundled dialysis facility payment and organ acquisition are outside these benchmarks. The allowed amount can include amounts paid by patients and other payers. ${source('partB','CMS Physician & Other Practitioners by Geography and Service')}.</p></article>`;
  }

  function mapMarkup(title, caption, picker='') {
    return `<article class="panel"><h2>${title}</h2>${picker}<figure><div class="map-layout"><div class="map-surface" data-map>Loading map…</div><div data-map-detail aria-live="polite"></div></div><div class="map-options" data-map-options></div><figcaption>${caption}</figcaption></figure></article>`;
  }

  function loadMap() {
    mapRequest ??= fetch('./data/us-map.svg').then(response => {
      if (!response.ok) throw Error('Map request failed');
      return response.text();
    }).then(raw => {
      const doc = new DOMParser().parseFromString(raw,'image/svg+xml');
      const paths = [...doc.querySelectorAll('path[id]')].filter(path => /^[A-Z]{2}$/.test(path.id))
        .map(path => [path.id,path.getAttribute('d')]);
      const district = doc.querySelector('#DC circle');
      if (paths.length !== 50 || !district) throw Error('Unexpected state boundaries');
      const [x,y,radius] = ['cx','cy','r'].map(name=>Number(district.getAttribute(name)));
      paths.push(['DC',`M ${x-radius} ${y} a ${radius} ${radius} 0 1 0 ${2*radius} 0 a ${radius} ${radius} 0 1 0 ${-2*radius} 0 Z`]);
      return paths;
    }).catch(error => { mapRequest = null; throw error; });
    return mapRequest;
  }

  function renderMap(container, marks, options, selected, onSelect, title) {
    const surface = container.querySelector('[data-map]');
    const legend = container.querySelector('[data-map-options]');
    legend.innerHTML = options.map(row => `<button type="button" data-place="${row.key}" aria-pressed="${row.key===selected}"><i style="background:${row.color}"></i>${escape(row.button)}</button>`).join('');
    legend.onclick = event => {
      const button = event.target.closest('[data-place]');
      if (button) onSelect(button.dataset.place);
    };
    loadMap().then(paths => {
      if (!surface.isConnected) return;
      surface.innerHTML = `<svg viewBox="174 100 959 593" aria-label="${escape(title)}">${paths.map(([id,d]) => {
        const mark = marks[id];
        const label = mark?.label || id+' · data unavailable';
        return `<path d="${escape(d)}" data-state="${id}" data-key="${mark?.key ?? id}" style="fill:${mark?.color ?? MAP_MISSING}" class="${mark?.key === (surface.dataset.region ?? selected) ? 'is-selected' : ''}" aria-label="${escape(label)}"><title>${escape(label)}</title></path>`;
      }).join('')}</svg>`;
      surface.onclick = event => {
        const path = event.target.closest('path[data-key]');
        if (path) onSelect(path.dataset.key);
      };
    }).catch(() => { surface.textContent = 'Map unavailable. Use the geographic selections and values below.'; });
  }

  function profileChart(title, items, n, caption = 'Share of '+fmt(n)+' participants.') {
    return `<article class="panel"><h2>${title}</h2>${items ? `<figure aria-label="${title}">${metrics(items.map(([label,count])=>[label,100*count/n,'('+fmt(count)+')']),100,pct)}<figcaption>${caption}</figcaption></figure>` : '<p class="muted">Age bands unavailable for this cohort.</p>'}</article>`;
  }

  function publishedRatesChart(title, rows, caption) {
    return `<article class="panel"><h2>${title}</h2><figure aria-label="${title}">
      ${metrics(rows.map(([label,rate,count])=>[label,rate,count===undefined ? '' : '('+fmt(count)+')']),100,pct)}
      <figcaption>${caption}</figcaption></figure></article>`;
  }

  function comparisonChart(chart,c) {
    if (chart.values) {
      const max=Math.max(...chart.values.map(([,value])=>value));
      return `<article class="panel"><h2>${escape(chart.title)}</h2><figure aria-label="${escape(chart.title)}">${metrics(chart.values,max,value=>Number(value).toFixed(2))}<figcaption>${chart.caption ?? ''}</figcaption></figure></article>`;
    }
    return chart.rates ? publishedRatesChart(chart.title,chart.rates,chart.caption) : profileChart(chart.title,chart.rows,c.n,chart.caption);
  }

  const payerDownload = '<a href="./data/igan-payer-profile.csv" download>Download Medicare and Medicaid aggregates (CSV)</a>';

  function medicaidCoverage(studies) {
    return `<article class="panel"><h2>Medicaid coverage among people with IgAN</h2>
      ${studies.map(({title,note,source:sourceKey,citation,rows})=>`<figure aria-label="Share with Medicaid in ${title}">
        <h3>${title}</h3>
        ${metrics(rows.map(([label,count,n])=>[label,100*count/n,'('+fmt(count)+' / '+fmt(n)+')']),100,pct)}
        <figcaption>${note} ${source(sourceKey,citation)}.</figcaption></figure>`).join('')}
      <p class="muted">Each bar uses its own cohort denominator. These are study counts, and cohorts and subgroups may overlap.</p>
      <p>${payerDownload}</p></article>
      <article class="panel"><h2>Medicaid patient characteristics</h2>
      <p>Age, sex, race, education and state of residence are unavailable for the Medicaid patients in these published IgAN tables. Patient-level Medicaid claims and demographics require approved access to ${source('taf','CMS T-MSIS Analytic Files')}.</p>
      <p><a href="?cost=drugs#healthcare">Explore Medicaid drug reimbursements by state</a></p>
      <p class="muted">The CMS pharmacy map measures payments and fills across recorded indications.</p></article>`;
  }

  function medicareProfile(c) {
    return `<article class="panel"><h2>Age at kidney failure registration</h2>${summary(c.ageStats)}
      <p class="muted">The Medicare subgroup table reports age summary statistics. Age-band counts, patient residence and schooling by payer are unavailable in the publication.</p>
      <p>${payerDownload} · <a href="?cost=medicare#healthcare">See medical and pharmacy costs for this subgroup</a></p></article>
      <div class="grid g2">${profileChart('Sex, as recorded',c.sex,c.n)}${profileChart('Race, as recorded',c.race,c.n)}</div>
      ${profileChart('Comorbidities at registration',c.comorbidities,c.n,'Most frequently recorded comorbidities. Median eGFR was '+c.egfr+' mL/min/1.73 m². '+source(c.source,'Bensink et al., Table 1')+'.')}`;
  }

  function cohortProfile(c, isArkana) {
    const heading = `<p><strong>n=${fmt(c.n)}</strong> · ${c.period}</p><p class="muted">${c.note} ${source(c.source,c.citation ?? 'Cohort source')}${c.id==='optum' ? ' · <a href="./data/optum-igan-profile.csv" download>Download Optum profile (CSV)</a>' : ''}.</p>`;
    if (c.id==='medicare') return heading + medicareProfile(c);

    const ageCaption = isArkana ? 'Share of all '+fmt(c.n)+' patients. '+source('arkanaSupplement','Supplementary Table S3')+'.' : c.ageCaption;
    const raceCaption = c.raceN ? 'Share of '+fmt(c.raceN)+' patients with a race or ethnicity recorded. '+fmt(c.n-c.raceN)+' patients had no value.' : isArkana ? 'Share of all '+fmt(c.n)+' patients. The unknown category includes 1,377 patients.' : undefined;
    const raceTitle = c.raceTitle ?? (c.ethnicity ? 'Race, as recorded' : 'Race and ethnicity, as recorded');
    const schooling = c.education
      ? profileChart('Education at first transplant',c.education,c.n)
      : c.neighborhood
        ? publishedRatesChart('Neighborhood socioeconomic indicators',c.neighborhood,'Mean neighborhood shares around treatment initiation. Average neighborhood median household income was '+usd(c.neighborhoodIncome)+'. These measures describe the neighborhoods where patients lived.')
        : '';
    const demographicsChart = (title, rows, n=c.n, caption) => {
      if (!rows) return '';
      return c.demographicsAsRates
        ? publishedRatesChart(title,rows,'Share of the full cohort (published percentages).')
        : profileChart(title,rows,n,caption);
    };

    return heading + `
      ${c.coverage ? mapMarkup('Arkana laboratory network coverage','The map shows the states of institutions served by Arkana. Patient residence and state patient counts were not published. '+source('arkanaSupplement','Supplementary Table S1')+'.') : c.regions || c.regionRates ? mapMarkup('Where '+(c.geoUnit ?? 'patients')+' were recorded','Share of '+(c.geoUnit ?? 'patients')+' in each Census region. All states in a region share one color. State counts and population prevalence are unavailable in these samples.') : c.studyArea ? mapMarkup(c.studyArea.label,'Study location') : '<article class="panel"><h2>Where patients were recorded</h2><p>Regional counts are unavailable for this cohort.</p><a href="#epidemiology/geography">Compare cohorts with regional data</a></article>'}
      <div class="grid g2">${c.age ? profileChart('Age bands',c.age,c.n,ageCaption) : c.ageStats ? `<article class="panel"><h2>Age summary</h2>${summary(c.ageStats)}</article>` : ''}${demographicsChart('Sex, as recorded',c.sex)}</div>
      <div class="grid g2">${demographicsChart(raceTitle,c.race,c.raceN ?? c.n,raceCaption)}
      ${demographicsChart('Hispanic ethnicity, as recorded',c.ethnicity)}
      ${c.insurance ? profileChart(c.insuranceTitle ?? 'Insurance at baseline',c.insurance,c.n,c.insuranceCaption) : ''}
      ${c.singlePayer ? publishedRatesChart('Published insurance share',[c.singlePayer],'Share of the full cohort.') : ''}
      ${c.charts ? c.charts.map(chart=>chart.rates
        ? publishedRatesChart(chart.title,chart.rates,chart.caption)
        : profileChart(chart.title,chart.rows,c.n,chart.caption)).join('') : ''}
      ${schooling}</div>
      ${isArkana ? biopsyProfile(c) : '<article class="panel"><h2>Clinical profile at biopsy</h2><p>Explore kidney function, proteinuria and biopsy findings for 4,375 adults.</p><button type="button" data-arkana>View the Arkana cohort</button></article>'}`;
  }

  function biopsyProfile(cohort) {
    const {egfr,ckd,proteinuria,findings} = cohort.clinical;
    const stage3Up = ckd.slice(2).reduce((total,[,count])=>total+count,0);
    const combined = [...findings,['CKD stage 3 or higher',stage3Up,egfr.n]];
    const rows = combined.map(([label,count,n])=>[label,100*count/n,'('+fmt(count)+' / '+fmt(n)+')']);
    return `<article class="panel"><h2>Clinical profile at biopsy</h2>
      ${summary([['Median age','46 years'],['Median eGFR · n='+fmt(egfr.n),egfr.median+' mL/min/1.73 m²'],['Median proteinuria · n='+fmt(proteinuria.n),proteinuria.median.toFixed(1)+' g/day']])}
      <figure aria-label="Arkana clinical findings">${metrics(rows,100,pct)}<figcaption>Each percentage uses patients with that measurement. ${source('biopsy','Caster et al., Table 1')}.</figcaption></figure></article>
      <div class="grid g2">
        ${profileChart('CKD stage at biopsy',ckd,egfr.n,'Creatinine available for '+fmt(egfr.n)+' of '+fmt(cohort.n)+' adults.')}
        ${profileChart('Proteinuria at biopsy',proteinuria.bands,proteinuria.n,'Proteinuria available for '+fmt(proteinuria.n)+' of '+fmt(cohort.n)+' adults. Bands were derived from the published thresholds.')}
      </div>`;
  }

  function mountCoverageMap(frame, listedStates) {
    const listed = {key:'listed',color:palette[2],button:'State listed by Arkana'};
    const other = {key:'other',color:MAP_MISSING,button:'State not listed'};
    const covered = new Set(listedStates.split(' '));
    const stateCodes = data.regions.flatMap(([,states])=>states.split(' '));
    const marks = Object.fromEntries(stateCodes.map(state => {
      const category = covered.has(state) ? listed : other;
      return [state,{key:state,color:category.color,label:state+' · '+category.button}];
    }));
    const detail = frame.querySelector('[data-map-detail]');
    const select = key => {
      const isListed = key === listed.key || covered.has(key);
      detail.innerHTML = key.length === 2
        ? `<h3>${escape(key)}</h3><p>${isListed ? 'Listed in the laboratory network.' : 'Outside the published list.'}</p>`
        : `<h3>${isListed ? covered.size+' states' : 'Outside the published list'}</h3><p>${isListed ? 'U.S. institutions served by Arkana.' : 'The publication gives no count of patients by state.'}</p>`;
      frame.querySelectorAll('[data-place]').forEach(button=>button.setAttribute('aria-pressed',button.dataset.place===(isListed ? listed.key : other.key)));
      frame.querySelectorAll('[data-state]').forEach(path=>path.classList.toggle('is-selected',path.dataset.state===key));
    };
    renderMap(frame,marks,[listed,other],null,select,'Arkana laboratory network coverage by state');
    select(listed.key);
  }

  function regionOptions(cohort) {
    const unit = cohort.geoUnit ?? 'patients';
    return data.regions.map(([name,states],i) => {
      const count = cohort.regions?.[i];
      const share = cohort.regionRates?.[i] ?? 100*count/cohort.n;
      return {
        key:name, states, count, share, color:palette[Math.min(4,Math.floor(share/10))],
        button:name+' · '+pct(share), label:name+' · '+pct(share)+(count === undefined ? '' : ' · '+fmt(count)+' '+unit)
      };
    });
  }

  function mountRegionalMap(frame, cohort, opts, selected, onSelect) {
    const unit = cohort.geoUnit ?? 'patients';
    const marks = Object.fromEntries(opts.flatMap(row=>row.states.split(' ').map(id=>[id,row])));
    const showRegion = key => {
      const region = opts.find(row=>row.key===key);
      frame.querySelector('[data-map]').dataset.region = key;
      frame.querySelector('[data-map-detail]').innerHTML =
        `<h3>${region.key}</h3><div class="map-stat">${pct(region.share)}</div><p>${region.count === undefined ? 'Published share · n='+fmt(cohort.n) : fmt(region.count)+' '+unit+' of '+fmt(cohort.n)}</p>${cohort.other ? `<p class="muted">${cohort.other[0]} · ${cohort.regionRates ? pct(cohort.other[1]) : fmt(cohort.other[1])}</p>` : ''}`;
      frame.querySelectorAll('[data-place]').forEach(button=>button.setAttribute('aria-pressed',button.dataset.place===key));
      frame.querySelectorAll('path[data-key]').forEach(path=>path.classList.toggle('is-selected',path.dataset.key===key));
    };
    const select = key => {
      if (!opts.some(row=>row.key===key)) return;
      onSelect(key);
      showRegion(key);
    };
    renderMap(frame,marks,opts,selected,select,(cohort.mapTitle ?? cohort.name)+' by U.S. Census region');
    if (selected !== null) showRegion(selected);
  }

  function mountStudyAreaMap(frame, cohort) {
    const {states,label} = cohort.studyArea;
    const marks = Object.fromEntries(states.split(' ').map(state => [state, {key:state, label:state+' · '+label, color:'#4e7d72'}]));
    renderMap(frame,marks,[],null,()=>{},shortStudyName(cohort.name)+' · '+label);
  }

  const cohortLabels={
    optum:'Optum Market Clarity', arkana:'Arkana', 'pathologist-survey':'Pathologist survey',
    'optum-linked-claims':'Optum claims', 'sentinel-original':'FDA Sentinel',
    'sentinel-expanded':'FDA Sentinel Expanded', 'cure-ckd':'CURE-CKD',
    'komodo-norstella':'Komodo + Norstella', 'usrds-historical':'USRDS historical',
    'cedars-sinai':'Cedars-Sinai', 'unc-biopsy':'UNC Nephropathology',
    'kaiser-southern-california':'Kaiser Southern California', 'kaiser-northern-california':'Kaiser Northern California',
    'usrds-incident':'USRDS kidney failure onset', 'usrds-transplant':'USRDS first transplant', 'komodo-biopsy':'Komodo biopsy claims',
    picnichealth:'PicnicHealth', 'usrds-kidney-failure':'USRDS kidney failure',
    medicare:'Medicare subgroup', medicaid:'Medicaid cohorts'
  };
  function shortStudyName(name) {
    const cohort=data.cohorts.find(row=>row.name===name);
    if(cohort)return cohortLabels[cohort.id]??cohort.name;
    if(name==='All Medicare coverage')return 'Medicare · overall';
    if(name==='Full year of Medicare coverage')return 'Medicare · full-year';
    if(name==='Optum · CKD stage')return 'Optum · CKD';
    if(name==='Optum · Baseline proteinuria')return 'Optum · proteinuria';
    return name;
  }

  function mountComparisonMap(frame) {
    const surface = frame.querySelector('[data-comparison-map]');
    const detail = frame.querySelector('[data-region-studies]');
    const overviewButton = frame.querySelector('[data-region-overview]');
    const studyPicker = frame.querySelector('[data-map-study]');
    const legend = frame.querySelector('[data-map-legend]');
    const distributions = data.cohorts.filter(c => c.regions || c.regionRates).map(c => ({cohort:c, regions:regionOptions(c)}));
    const studyAreas = data.cohorts.filter(c => c.studyArea || c.coverage);
    const labelPositions = {Northeast:[1027,270],Midwest:[737,299],South:[807,484],West:[419,305]};
    // Keep patient counts from one cohort instead of summing overlapping samples.
    let current = distributions.find(({cohort}) => cohort.id === 'optum');
    const studyLeaders = current.regions.map(({key}) => ({key,studies:distributions.filter(({regions}) => {
      const share = regions.find(row => row.key === key).share;
      return regions.every(row => row.key === key || row.share < share);
    }).length})).sort((a,b) => b.studies - a.studies);
    const leadingRegion = studyLeaders[0];
    let selected = null;
    let outsideSelection;
    let mapShapes;

    studyPicker.innerHTML = choices(distributions.map(({cohort}) => [cohort.id,shortStudyName(cohort.name)]),
      'map-study','Study shown on map',current.cohort.id);

    const updateSelection = name => {
      outsideSelection?.abort();
      selected = name;
      for (const group of surface.querySelectorAll('[data-region-choice]')) {
        group.setAttribute('aria-pressed',String(group.dataset.regionChoice === selected));
      }
      overviewButton.hidden = name === null;
      if (name === null) return;
      outsideSelection = new AbortController();
      const {signal} = outsideSelection;
      document.addEventListener('click', event => {
        if (!surface.contains(event.target) && !overviewButton.contains(event.target)) showOverview();
      }, {capture:true,signal});
      document.addEventListener('keydown', event => {
        if (event.key === 'Escape') showOverview();
      }, {signal});
      window.addEventListener('hashchange', () => outsideSelection.abort(), {once:true,signal});
    };

    const regionValue = ({count,share}) => count === undefined ? pct(share) : fmt(count);

    const showOverview = () => {
      updateSelection(null);
      const {cohort,regions} = current;
      const unit = cohort.geoUnit ?? 'patients';
      const ranked = [...regions].sort((a,b) => b.share - a.share);
      const total = fmt(cohort.n)+' '+unit;
      const regionalCount = regions.reduce((sum,row) => sum + (row.count ?? 0),0);
      const reconciliation = cohort.regionRates
        ? `Published percentages · study total: ${total}${cohort.other ? ` · ${pct(cohort.other[1])} with missing region` : ''}.`
        : `${fmt(regionalCount)} across the four regions${cohort.n > regionalCount ? ` + ${fmt(cohort.n - regionalCount)} other or unknown region` : ''} = ${total}.`;
      detail.innerHTML = `<h3>${cohort.regionRates ? 'Share by region' : unit === 'episodes' ? 'Episodes recorded by region' : 'Patients recorded by region'}</h3><p class="muted">${escape(shortStudyName(cohort.name))}</p>
        <ul class="region-overview">${ranked.map((row,index) => `<li${index === 0 ? ' class="region-largest"' : ''}><span>${escape(row.key)}</span><strong>${regionValue(row)}</strong></li>`).join('')}</ul>
        <p class="muted">${escape(reconciliation)}</p>
        <p class="region-study-peak"><strong>${escape(leadingRegion.key)} led in ${fmt(leadingRegion.studies)} of ${fmt(distributions.length)} study samples.</strong></p>`;
    };

    const select = name => {
      if (!name || name === selected) {
        showOverview();
        return;
      }
      const definition = data.regions.find(([region]) => region === name);
      if (!definition) return;
      updateSelection(name);
      const regions = new Set(definition[1].split(' '));
      const rows = distributions.map(({cohort,regions}) => ({cohort,...regions.find(row => row.key === name)}))
        .sort((a,b) => b.share - a.share);
      const locations = studyAreas.flatMap(c => {
        const states = (c.studyArea?.states ?? c.coverage).split(' ').filter(state => regions.has(state));
        return states.length ? [{name:shortStudyName(c.name),label:c.studyArea ? c.studyArea.label.split(' · ')[0] : 'Laboratory network'}] : [];
      });
      detail.innerHTML = `<h3>${escape(name)}</h3><p class="muted">Share of each study recorded in this region</p>
        <ul class="region-shares">${rows.map(({cohort,count,share}) => {
          const unit = cohort.geoUnit ?? 'patients';
          const total = fmt(cohort.n)+' '+unit;
          const basis = count === undefined ? 'Study total: '+total+' · published %' : fmt(count)+' of '+total;
          return `<li><span class="region-study-name">${escape(shortStudyName(cohort.name))}</span><span class="region-denominator">${escape(basis)}</span><strong>${pct(share)}</strong></li>`;
        }).join('')}</ul>
        ${locations.length ? `<h4>Study locations without regional counts</h4><ul class="region-locations">${locations.map(row => `<li>${escape(row.name)} <small>${escape(row.label)}</small></li>`).join('')}</ul>` : ''}`;
    };

    const drawMap = () => {
      const {cohort,regions} = current;
      const unit = cohort.geoUnit ?? 'patients';
      legend.textContent = cohort.regionRates ? 'Darker blue means a larger share of the selected study.' : 'Darker blue means more '+unit+' in the selected study.';
      if (!mapShapes) return;
      const largestShare = Math.max(...regions.map(row => row.share));
      surface.innerHTML = `<svg viewBox="174 100 959 593" role="group" aria-label="U.S. regions in IgAN studies">${data.regions.map(([region,states]) => {
        const [x,y] = labelPositions[region];
        const row = regions.find(row => row.key === region);
        const value = regionValue(row);
        return `<g role="button" tabindex="0" aria-label="${region}" aria-describedby="regional-value-${region}" aria-pressed="${region === selected}" data-region-choice="${region}" style="--region-weight:${largestShare ? row.share / largestShare : 0}">
          <desc id="regional-value-${region}">${value}${row.count === undefined ? ' of the study' : ' '+unit} · ${escape(shortStudyName(cohort.name))}</desc>
          ${states.split(' ').map(state => `<path d="${escape(mapShapes.get(state))}"></path>`).join('')}
          <text x="${x}" y="${y}" text-anchor="middle" aria-hidden="true">${region}<tspan x="${x}" dy="1.05em">${value}</tspan></text>
        </g>`;
      }).join('')}</svg>`;
    };

    showOverview();
    drawMap();
    overviewButton.onclick = () => {
      const previous = [...surface.querySelectorAll('[data-region-choice]')].find(group => group.dataset.regionChoice === selected);
      showOverview();
      previous?.focus();
    };
    studyPicker.onchange = event => {
      current = distributions.find(({cohort}) => cohort.id === event.target.value) ?? current;
      showOverview();
      drawMap();
    };
    surface.onclick = event => select(event.target.closest('[data-region-choice]')?.dataset.regionChoice);
    surface.onkeydown = event => {
      const choice = event.target.closest('[data-region-choice]');
      if (!choice || !['Enter',' '].includes(event.key)) return;
      event.preventDefault();
      select(choice.dataset.regionChoice);
    };
    loadMap().then(paths => {
      if (!surface.isConnected) return;
      mapShapes = new Map(paths);
      drawMap();
    }).catch(() => { surface.textContent = 'Map unavailable.'; });
  }

  function mountGeography(root) {
    const frame = document.createElement('div');
    frame.className = 'dash';
    frame.innerHTML = `<p><a href="#epidemiology">Back to patient profiles</a></p><h1>Compare IgAN research cohorts</h1>
      <section class="panel study-map"><div class="study-map-header"><h2>Study geography</h2><div data-map-study></div></div>
        <div class="study-map-layout"><figure><div class="map-surface" data-comparison-map>Loading map…</div>
          <figcaption><strong data-map-legend></strong> The map shows one study at a time because samples can overlap.</figcaption></figure>
          <div class="region-detail"><button type="button" data-region-overview hidden>All regions</button><div data-region-studies aria-live="polite"></div></div>
        </div>
      </section>`;
    root.prepend(frame);
    mountComparisonMap(frame);
    mountCohortComparison(frame);
    const requestedTopic = new URLSearchParams(location.search).get('compare');
    const target = [...frame.querySelectorAll('[data-comparison-topic]')]
      .find(section => section.dataset.comparisonTopic === requestedTopic);
    if (target) {
      const scrollToTopic = () => { if (target.isConnected) target.scrollIntoView({block:'start'}); };
      loadMap().then(scrollToTopic, scrollToTopic);
    }
  }

  function comparisonSections(c) {
    const demographic = [];
    if (c.age) demographic.push(profileChart(c.ageCaption ? 'Age at diagnosis' : 'Age bands',c.age,c.n,c.ageCaption));
    if (c.ageStats) demographic.push(`<article class="panel"><h3>Age summary</h3>${summary(c.ageStats)}<p class="muted">Age-band counts were not published.</p></article>`);
    if (c.sex) demographic.push(profileChart('Sex, as recorded',c.sex,c.n));
    if (c.race) demographic.push(profileChart(c.raceTitle ?? (c.ethnicity ? 'Race, as recorded' : 'Race and ethnicity, as recorded'),c.race,c.raceN ?? c.n,c.raceN ? 'Among '+fmt(c.raceN)+' people with a recorded value.' : undefined));
    if (c.ethnicity) demographic.push(profileChart('Hispanic ethnicity, as recorded',c.ethnicity,c.n));

    const coverage = [];
    if (c.insurance) coverage.push(profileChart(c.insuranceTitle ?? 'Insurance coverage',c.insurance,c.n,c.insuranceCaption));
    if (c.coverageStudies) {
      const rows=c.coverageStudies.flatMap(study=>study.rows.map(([group,count,n])=>[study.title+' · '+group,100*count/n,'('+fmt(count)+' / '+fmt(n)+')']));
      coverage.push(publishedRatesChart('Medicaid recorded among IgAN cohorts',rows,'Study-specific count / denominator. Insurance reference period and patient selection differ across studies. Cohorts overlap, including the USRDS Medicare subgroup; these percentages must not be added or treated as a U.S. Medicaid prevalence estimate.'));
    }
    if (c.neighborhood) coverage.push(publishedRatesChart('Neighborhood socioeconomic indicators',c.neighborhood,'Average neighborhood measures at treatment initiation. Median household income: '+usd(c.neighborhoodIncome)+'.'));
    if (c.id==='cure-ckd') for(const chart of c.charts ?? []) if(/health system/i.test(chart.title)) coverage.push(profileChart(chart.title,chart.rows,c.n,chart.caption));
    if (c.coverage) coverage.push('<article class="panel"><h3>Laboratory network footprint</h3><p>State coverage of biopsy processing laboratories is published, but patient residence and patient counts by state are not.</p></article>');
    if (c.id==='usrds-historical') for(const chart of c.charts ?? []) if(/insurance payer|employment and ethnicity/i.test(chart.title)) coverage.push(publishedRatesChart(chart.title,chart.rates,chart.caption));

    const clinical = [];
    if (c.clinicalSummary) clinical.push(`<article class="panel"><h3>Baseline laboratory and comorbidity measures</h3>${summary(c.clinicalSummary)}</article>`);
    if (c.clinical) {
      const x=c.clinical;
      clinical.push(`<article class="panel"><h3>Kidney function and presentation</h3>${summary([['Median eGFR · n='+fmt(x.egfr.n),x.egfr.median+' mL/min/1.73 m²'],['Median proteinuria · n='+fmt(x.proteinuria.n),x.proteinuria.median.toFixed(1)+' g/day']])}</article>`);
      clinical.push(profileChart('CKD stage at biopsy',x.ckd,x.egfr.n,'Creatinine available for '+fmt(x.egfr.n)+' of '+fmt(c.n)+' adults.'));
      clinical.push(profileChart('Proteinuria at biopsy',x.proteinuria.bands,x.proteinuria.n,'Urine protein available for '+fmt(x.proteinuria.n)+' of '+fmt(c.n)+' adults.'));
      clinical.push(publishedRatesChart('Biopsy findings and kidney disease',x.findings.map(([label,count,denom])=>[label,100*count/denom,count]),'Denominators vary by clinical measure.'));
    }
    if (c.comorbidities) clinical.push(profileChart('Comorbidities at registration',c.comorbidities,c.n,'Median eGFR: '+c.egfr+' mL/min/1.73 m².'));
    for (const chart of c.charts ?? []) {
      const title=chart.title.toLowerCase();
      if (/condition|clinical|proteinuria|kidney|baseline/.test(title) && !/medication|outcome|risk/.test(title)) clinical.push(comparisonChart(chart,c));
    }

    const treatment = [];
    for (const chart of c.charts ?? []) if (/medication|treatment|dialysis|transplant|outcome|make-36|care use|adjusted kidney failure risk/i.test(chart.title)) treatment.push(comparisonChart(chart,c));
    if (c.careUse) treatment.push(publishedRatesChart('Health care use in the 12-month baseline',[['Hospitalization',100*c.careUse.hospitalizations/c.n,c.careUse.hospitalizations]],'Median outpatient visits: '+c.careUse.medianOutpatientVisits+' (IQR '+c.careUse.outpatientIqr+').'));
    if (c.id==='medicare') treatment.push('<article class="panel"><h3>Medical and pharmacy costs</h3><p>Medicare cost and service-use breakdown is available in the linked dashboard, including inpatient, outpatient, emergency, home health and pharmacy categories.</p><a href="?cost=medicare#healthcare">Open Medicare costs and care use</a></article>');
    if (c.source==='optumArticle' && (c.n===813 || c.id==='optum')) treatment.push('<article class="panel"><h3>All-cause costs by CKD stage and proteinuria</h3><p>Open the linked analysis for total and service-specific cost, including inpatient, outpatient, emergency and pharmacy claims.</p><a href="?cost=optum#healthcare">Open Optum costs and care use</a></article>');
    return {demographic,coverage,clinical,treatment};
  }

  function comparisonBarGraph(title, rows, caption, max=100, format=value=>pct(value), detailed=false) {
    if (!rows.length) return '';
    const colors=['#2767b2','#167c72','#aa6546','#7059a7','#c58b19','#337a9f','#a4455a','#61823d','#525f78','#bf6c28','#3b7795','#94656d','#74583e'];
    const studies=[...new Set(rows.map(row=>row.study))];
    const colorFor=row=>colors[Math.max(0,Number.isInteger(row.studyIndex)?row.studyIndex:studies.indexOf(row.study))%colors.length];
    const categories=[...new Set(rows.map(row=>row.category))];
    if(/age distribution/i.test(title))categories.sort((a,b)=>{
      const ageKey=value=>{
        if(/unknown|not reported|n\/?a/i.test(value))return [999,999];
        if(/under|below|less than/i.test(value))return [0,0];
        const numbers=String(value).match(/\d+/g)?.map(Number)??[999];
        return [numbers[0],numbers[1]??numbers[0]];
      };
      const x=ageKey(a),y=ageKey(b);return x[0]-y[0]||x[1]-y[1]||a.localeCompare(b);
    });
    if(/sex distribution/i.test(title))categories.sort((a,b)=>['Male','Female'].indexOf(a)-['Male','Female'].indexOf(b));
    const body=categories.map(category=>{
      const categoryRows=rows.filter(row=>row.category===category).sort((a,b)=>studies.indexOf(a.study)-studies.indexOf(b.study));
      const duplicateHeading = detailed && categories.length === 1 && category === title;
      const tag = duplicateHeading ? 'div' : 'section';
      const heading = duplicateHeading ? '' : `<h4>${escape(category)}</h4>`;
      return `<${tag} class="comparison-category">${heading}<div class="comparison-bars">${categoryRows.map(row=>{
        const width=Math.max(0,Math.min(100,100*row.value/max));
        const color=colorFor(row);
        return `<div class="comparison-bar" title="${escape(shortStudyName(row.study))} · ${escape(format(row.value))}${row.detail ? ' · '+escape(row.detail) : ''}"><span class="comparison-bar-study"><i style="background:${color}"></i>${escape(shortStudyName(row.study))}</span><span class="comparison-bar-track"><i style="width:${width}%;background:${color}"></i></span><strong>${escape(format(row.value))}</strong></div>`;
      }).join('')}</div></${tag}>`;
    }).join('');
    const wide=/age distribution|race or race\/ethnicity|clinical conditions|health care use/i.test(title);
    return `<article class="panel comparison-chart${wide?' comparison-chart-wide':''}"><h3>${escape(title)}</h3><figure aria-label="${escape(title)}"><div class="comparison-categories${detailed && categories.length === 1 ? ' comparison-categories-single' : ''}">${body}</div>${caption?`<figcaption>${caption}</figcaption>`:''}</figure></article>`;
  }

  function sexDistributionByStudy(cohorts) {
    const rows=cohorts.flatMap(c=>{
      if(!c.sex?.length)return [];
      const male=c.sex.filter(([label])=>/^(male|men|man)$/i.test(label.trim())).reduce((n,[,count])=>n+count,0);
      const female=c.sex.filter(([label])=>/^(female|women|woman)(?:\b|,)/i.test(label.trim())).reduce((n,[,count])=>n+count,0);
      const n=male+female;
      if(!n)return [];
      const years=[...new Set((c.period.match(/\b(?:19|20)\d{2}\b/g)??[]))];
      const period=years.length>1?years[0]+'–'+years[years.length-1]:(years[0]??'');
      return [{name:shortStudyName(c.name),n:c.demographicsAsRates ? c.n : n,period,male:100*male/n,female:100*female/n}];
    });
    const axis=`<div class="sex-study-axis"><span></span><div><span>0</span><span>50</span><span>100%</span></div></div>`;
    return `<article class="panel comparison-chart comparison-chart-wide sex-study-panel"><h3>Sex distribution</h3><figure aria-label="Sex distribution by study"><div class="sex-study-chart">${axis}${rows.map(row=>`<div class="sex-study-row" aria-label="${escape(row.name)} · n=${fmt(row.n)} · ${escape(row.period)} · Male ${row.male.toFixed(1)}% · Female ${row.female.toFixed(1)}%"><div class="sex-study-meta"><strong>${escape(row.name)}</strong><small>n=${fmt(row.n)} · ${escape(row.period)}</small></div><div class="sex-study-bar" role="img" aria-label="Male ${row.male.toFixed(1)}%, Female ${row.female.toFixed(1)}%"><span class="sex-study-male" style="width:${row.male.toFixed(3)}%">Male ${row.male.toFixed(1)}%</span><span class="sex-study-female" style="width:${row.female.toFixed(3)}%">Female ${row.female.toFixed(1)}%</span></div></div>`).join('')}</div></figure></article>`;
  }

  function ethnicityDistributionChart(cohorts, field='race', title='Race / ethnicity by study') {
    const raceCategories = [
      ['White','#315f91'], ['Black','#a83f70'],
      ['Asian (incl. combined Asian/PI)','#0e8b7d'],
      ['Hispanic / Latino','#cf6b31'],
      ['American Indian / Alaska Native','#7250a3'],
      ['Native Hawaiian / Pacific Islander','#3686ad'],
      ['AI/AN or NH/PI (combined)','#a27758'], ['Multiple races','#739044']
    ];
    const ethnicityCategories = [
      ['Hispanic / Latino','#cf6b31'], ['Not Hispanic','#315f91']
    ];
    const categories=field==='ethnicity'?ethnicityCategories:raceCategories;
    const classify = label => {
      const value=String(label).toLowerCase();
      if(field==='ethnicity'){
        if(/unknown|missing|other|unreported|not reported/.test(value))return null;
        if(/not\s+hispanic|non[- ]?hispanic/.test(value))return 'Not Hispanic';
        if(/hispanic|latino/.test(value))return 'Hispanic / Latino';
        return null;
      }
      if (/ai\/an or nh\/pi/.test(value)) return 'AI/AN or NH/PI (combined)';
      if (/native hawaiian/.test(value)) return 'Native Hawaiian / Pacific Islander';
      if (/american indian|alaska native/.test(value)) return 'American Indian / Alaska Native';
      if (/multiple races/.test(value)) return 'Multiple races';
      if (/asian/.test(value)) return 'Asian (incl. combined Asian/PI)';
      if (/hispanic|latino/.test(value)) return 'Hispanic / Latino';
      if (/black/.test(value)) return 'Black';
      if (/white/.test(value)) return 'White';
      return null;
    };
    const rows=cohorts.filter(c=>c[field]?.length).map(c=>{
      const counts=Object.fromEntries(categories.map(([name])=>[name,0]));
      let excluded=0, reported=0;
      for (const [label,count] of c[field]) {
        reported+=count;
        const category=classify(label);
        if (category) counts[category]+=count;
        else excluded+=count;
      }
      const denominator=c.demographicsAsRates ? 100 : c.n;
      const partialEthnicity=field==='ethnicity' && counts['Not Hispanic']===0 && reported<denominator;
      if (!partialEthnicity) excluded+=Math.max(0,denominator-reported);
      const known=Object.values(counts).reduce((sum,count)=>sum+count,0);
      const years=[...new Set((c.period?.match(/\b(?:19|20)\d{2}\b/g)??[]))];
      const period=years.length>1?years[0]+'–'+years[years.length-1]:(years[0]??'');
      return {name:shortStudyName(c.name),n:c.n,period,counts,known,excluded,denominator,partialEthnicity};
    });
    const legend=categories.map(([label,color])=>'<span><i style="background:'+color+'"></i>'+escape(label)+'</span>').join('');
    const content=rows.map(row=>{
      let cursor=0;
      const segments=categories.map(([label,color])=>{
        const count=row.counts[label];
        if (!count || !row.known) return '';
        const share=100*count/(row.partialEthnicity ? row.denominator : row.known);
        const start=cursor; cursor+=share;
        return '<span class="ethnicity-segment" style="left:'+start.toFixed(4)+'%;width:'+share.toFixed(4)+'%;background:'+color+'" title="'+escape(label)+' · '+share.toFixed(1)+(row.partialEthnicity?'% of the full sample':'% of identified records')+'">'+(share>=7.2?'<b>'+share.toFixed(0)+'%</b>':'')+'</span>';
      }).join('');
      const outside=100*row.excluded/row.denominator;
      const trackLabel=row.partialEthnicity ? '; Hispanic share of the full sample' : '; known category mix totals 100 percent';
      const outsideLabel=row.partialEthnicity ? '—' : outside.toFixed(1)+'%';
      const label=row.name+' · n='+fmt(row.n)+(row.period?' · '+row.period:'');
      return '<div class="ethnicity-row"><div class="ethnicity-meta"><strong>'+escape(row.name)+'</strong><small>n='+fmt(row.n)+(row.period?' · '+escape(row.period):'')+'</small></div><div class="ethnicity-track" role="img" aria-label="'+escape(label+trackLabel)+'">'+segments+'</div><strong class="ethnicity-excluded" title="'+(row.partialEthnicity ? 'Complete ethnicity distribution unavailable' : 'Other, missing, unknown, or unreported share of the full sample')+'">'+outsideLabel+'</strong></div>';
    }).join('');
    const note=field==='race'
      ? 'Each bar shows the mix of identified race / ethnicity categories, re-scaled to 100%. Other, missing, unknown, and unreported values are combined at right as a share of the full sample. *The pathologist survey allowed multiple selections.'
      : 'Complete distributions use known values. When only the Hispanic share is available, the filled bar shows that share of the full sample.';
    return '<article class="panel ethnicity-panel"><h3>'+escape(title)+'</h3><figure aria-label="'+escape(title)+'"><div class="ethnicity-axis"><span>Study · sample · period</span><div><span>0%</span><span>50%</span><span>100%</span></div><strong>Other / miss. / unk.</strong></div><div class="ethnicity-rows">'+content+'</div><div class="ethnicity-legend">'+legend+'</div><figcaption>'+note+'</figcaption></figure></article>';
  }

  function ageDistributionSection(cohorts) {
    const ageColor=lower=>lower<20?'#d8e8ef':lower<30?'#bdd8e5':lower<40?'#98c4d8':lower<50?'#6fa8c2':lower<60?'#4b8ca9':lower<70?'#326f8e':'#1e526f';
    const ageText=lower=>lower<50?'#183239':'#ffffff';
    const ageLower=label=>{
      const value=String(label).toLowerCase();
      if(/unknown|missing|not reported|n\/?a/.test(value))return null;
      if(/under|below|less than/.test(value))return 0;
      const number=value.match(/\d+/)?.[0];
      return number===undefined?null:Number(number);
    };
    const years=period=>[...new Set((period?.match(/\b(?:19|20)\d{2}\b/g)??[]))];
    const periodLabel=c=>{
      const found=years(c.period);
      return found.length>1?found[0]+'–'+found[found.length-1]:(found[0]??'');
    };
    const rows=cohorts.filter(c=>c.age?.length).map(c=>{
      const entries=c.age.map(([label,count])=>({label,count,lower:ageLower(label)}));
      const bands=entries.filter(item=>item.lower!==null).sort((a,b)=>a.lower-b.lower);
      const known=bands.reduce((sum,item)=>sum+item.count,0);
      const unidentified=Math.max(0,c.n-known);
      let cursor=0;
      const segments=bands.map(item=>{
        if(!known||item.count<=0)return '';
        const share=100*item.count/known;
        const start=cursor;cursor+=share;
        const color=ageColor(item.lower);
        const text=share>=13?escape(item.label)+' · '+share.toFixed(0)+'%':share>=8.5?escape(item.label):'';
        return '<span class="age-segment" style="left:'+start.toFixed(4)+'%;width:'+share.toFixed(4)+'%;background:'+color+';color:'+ageText(item.lower)+'" title="'+escape(item.label)+' · '+share.toFixed(1)+'% of patients with age reported"><b>'+text+'</b></span>';
      }).join('');
      const unknownPct=100*unidentified/c.n;
      const unknownLabel=unknownPct<0.1?unknownPct.toFixed(2)+'%':unknownPct.toFixed(1)+'%';
      const meta=escape(shortStudyName(c.name));
      return '<div class="age-study-row"><div class="age-meta"><strong>'+meta+'</strong><small>n='+fmt(c.n)+(periodLabel(c)?' · '+escape(periodLabel(c)):'')+'</small></div><div class="age-track" role="img" aria-label="'+meta+' · age bands as reported; identified age categories total 100 percent">'+segments+'</div><strong class="age-outside" title="'+fmt(unidentified)+' of '+fmt(c.n)+' patients have unknown or unreported age">'+unknownLabel+'</strong></div>';
    }).join('');
    const summaryRows=cohorts.filter(c=>!c.age?.length&&c.ageStats?.length).flatMap(c=>{
      const stats=c.ageStats.filter(([label,value])=>/mean|median/i.test(label)).map(([label,value])=>{
        const numeric=Number(String(value).match(/[0-9]+(?:\.[0-9]+)?/)?.[0]);
        return Number.isFinite(numeric)?{study:shortStudyName(c.name),n:c.n,period:periodLabel(c),label,value,numeric,detail:c.ageStats.filter(([name])=>/median/i.test(label)?/interquartile/i.test(name):/standard deviation/i.test(name)).map(([name,val])=>name+': '+val).join(' · ')}:null;
      }).filter(Boolean);
      return stats;
    });
    const summary=summaryRows.length?'<div class="age-summary"><h3>Studies reporting mean or median only</h3><div class="age-summary-axis"><span>Study · statistic</span><div><span>0</span><span>50</span><span>100 years</span></div><span></span></div>'+summaryRows.map(row=>{
      const width=Math.max(0,Math.min(100,row.numeric));
      return '<div class="age-summary-row"><div class="age-meta"><strong>'+escape(row.study)+'</strong><small>n='+fmt(row.n)+(row.period?' · '+escape(row.period):'')+' · '+escape(row.label)+(row.detail?' · '+escape(row.detail):'')+'</small></div><div class="age-summary-track" role="img" aria-label="'+escape(row.study)+' · '+escape(row.label)+' '+row.numeric+' years"><i style="left:'+width+'%"></i></div><strong>'+row.numeric.toFixed(1)+' years</strong></div>';
    }).join('')+'<p class="muted">Age summaries are shown where exact band counts are unavailable.</p></div>':'';
    return '<section class="age-comparison-section"><div class="age-distribution"><h3>Age distribution by study</h3><figure aria-label="Age distribution by study"><div class="age-axis"><span>Study · sample · period</span><div><span>0%</span><span>50%</span><span>100%</span></div><strong>Unknown / unreported</strong></div>'+rows+'<div class="age-color-key"><span>Younger</span><i></i><span>Older</span></div><figcaption>Each bar shows the published age bands in their original boundaries, ordered youngest to oldest and re-scaled to 100% among patients with age reported. Unknown or unreported age is outside the bar as a share of the full cohort.</figcaption></figure></div>'+summary+'</section>';
  }


  function insuranceDistributionChart(cohorts) {
    const categories = [
      ['Commercial / private', '#315f91'],
      ['Medicare', '#11756d'],
      ['Medicaid', '#ab4e1f'],
      ['Other payer', '#6a5a91'],
      ['Uninsured', '#58636c']
    ];
    const rows = cohorts.filter(cohort => cohort.insurance?.length).map(cohort => {
      const counts = new Map(cohort.insurance);
      counts.set('Commercial / private',(counts.get('Commercial') ?? 0)+(counts.get('Private') ?? 0));
      counts.set('Other payer',(counts.get('Other payer') ?? 0)+(counts.get('Veterans Affairs') ?? 0));
      const known = categories.reduce((total, [label]) => total + (counts.get(label) ?? 0), 0);
      const unknown = cohort.n - known;
      const name = shortStudyName(cohort.name);
      const years = [...new Set(cohort.period.match(/\b(?:19|20)\d{2}\b/g) ?? [])];
      const segments = categories.flatMap(([label, color]) => {
        const count = counts.get(label);
        if (!count) return [];
        const share = 100 * count / known;
        const detail = label + ' · ' + pct(share) + ' (' + fmt(count) + ' of ' + fmt(known) + ')';
        return [{color, share, detail, labelTenths: Math.floor(share * 10)}];
      });
      // Keep the rounded labels consistent with the 100% width.
      const tenthsLeft = 1000 - segments.reduce((total, segment) => total + segment.labelTenths, 0);
      [...segments].sort((a, b) => (b.share * 10 - b.labelTenths) - (a.share * 10 - a.labelTenths))
        .slice(0, tenthsLeft).forEach(segment => { segment.labelTenths++; });
      return `<div class="ethnicity-row">
        <div class="ethnicity-meta"><strong>${escape(name)}</strong><small>n=${fmt(cohort.n)} · ${escape(years.join('–'))}</small></div>
        <div class="ethnicity-track insurance-track" role="img" aria-label="${escape(name + ': ' + segments.map(segment => segment.detail).join(', '))}">
          ${segments.map(({color, share, detail, labelTenths}) => `<span class="insurance-segment" style="width:${share}%;background:${color}" title="${escape(detail)}">${share >= 5 ? `<b>${pct(labelTenths / 10)}</b>` : ''}</span>`).join('')}
        </div>
        <strong class="ethnicity-excluded" title="${fmt(unknown)} of ${fmt(cohort.n)} with coverage unknown or unreported">${pct(100 * unknown / cohort.n)}</strong>
      </div>`;
    }).join('');
    const legend = categories.map(([label, color]) => `<span><i style="background:${color}"></i>${label}</span>`).join('');
    return `<article class="panel comparison-chart comparison-chart-wide insurance-panel">
      <h3>Insurance distribution by study</h3>
      <figure aria-label="Insurance distribution by study">
        <div class="ethnicity-axis"><span>Study · sample · period</span><div><span>0%</span><span>50%</span><span>100%</span></div><strong>Unknown / unreported</strong></div>
        ${rows}
        <div class="ethnicity-legend">${legend}</div>
        <figcaption>Bars use known insurance values. The last column uses the full cohort. The USRDS row measures insurance at first transplant.</figcaption>
      </figure>
    </article>`;
  }


  function neighborhoodComparison(cohorts) {
    const cohort = cohorts.find(study => study.neighborhood?.length);
    if (!cohort) return '';
    const indicators = cohort.neighborhood.map(([label, value]) => [label, pct(value)]);
    if (cohort.neighborhoodIncome != null) {
      indicators.push(['Median household income', usd(cohort.neighborhoodIncome)]);
    }
    return `<article class="panel comparison-chart comparison-chart-wide neighborhood-comparison">
      <h3>Neighborhood context at kidney failure treatment</h3>
      <p class="muted">U.S. Renal Data System · 1996–2011 · IgAN cohort n=${fmt(cohort.n)}</p>
      <dl class="neighborhood-indicators">${indicators.map(([label, value]) => `<div><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>
      <p class="muted">Each value is an average of neighborhood characteristics linked to patients when they started kidney failure treatment. Individual education, income and employment are separate measures.</p>
    </article>`;
  }

  function proteinuriaComparison(cohorts) {
    const panels = cohorts.flatMap(cohort => {
      const name = shortStudyName(cohort.name);
      const biopsy = cohort.clinical?.proteinuria;
      const baseline = cohort.charts?.find(chart => chart.title === 'Baseline time-averaged proteinuria' && chart.rows?.length);
      const upcr = cohort.charts?.find(chart => chart.title === 'Baseline UPCR' && chart.rows?.length);
      const distributions = [
        ...(biopsy ? [{measurement:'At biopsy', bands:biopsy.bands, n:biopsy.n}] : []),
        ...(baseline ? [{measurement:'Time-averaged at baseline · g/day', bands:baseline.rows, n:cohort.n}] : []),
        ...(upcr ? [{measurement:'Baseline urine protein-to-creatinine ratio · g/g', bands:upcr.rows, n:cohort.n}] : [])
      ];
      return distributions.map(({measurement, bands, n}) => `<section class="proteinuria-study">
        <h4>${escape(name)}</h4><p class="muted">${measurement} · n=${fmt(n)}</p>
        ${metrics(bands.map(([label, count]) => [label, 100 * count / n, '(' + fmt(count) + ')']), 100, pct)}
      </section>`);
    });
    if (!panels.length) return '';
    return `<article class="panel comparison-chart comparison-chart-wide">
      <h3>Proteinuria distribution by study</h3>
      <div class="proteinuria-studies">${panels.join('')}</div>
      <p class="muted">Ranges follow each study’s units, cutoffs and measurement periods.</p>
    </article>`;
  }

  function careUseComparison(cohorts) {
    const services = ['Inpatient', 'Outpatient', 'ED visits', 'Pharmacy'];
    const rateCell = (rate, count, n) => rate == null
      ? '<span class="muted">Suppressed</span>'
      : `<strong>${pct(rate)}</strong><small aria-label="${fmt(count)} of ${fmt(n)} patients">${fmt(count)}/${fmt(n)}</small>`;
    const optum = data.optum.map(([measure, rows]) => `
      <section class="care-use-group">
        <h4>Optum claims by ${escape(measure === 'CKD stage' ? measure : measure.toLowerCase())}</h4>
        ${table([measure, ...services], rows.map(([label, n,,,,,, ...counts]) => {
          const rowLabel = label + ' (n=' + fmt(n) + ')';
          return [rowLabel, ...counts.slice(0, services.length).map(count => rateCell(100 * count / n, count, n))];
        }))}
      </section>`).join('');
    const medicareGroups = data.medicare.map(([label, groups, use]) => ({label, n:groups[0][1], use}));
    const medicareServices = [...new Set(medicareGroups.flatMap(group => group.use.map(([label]) => label)))];
    const medicareRows = medicareServices.map(label => [label, ...medicareGroups.map(({use, n}) => {
      const entry = use.find(([service]) => service === label);
      return entry ? rateCell(entry[2], entry[1], n) : '<span class="muted">Unreported</span>';
    })]);
    const cohort = cohorts.find(study => study.careUse);
    const clinic = cohort ? `<section class="care-use-group">
        <h4>${escape(shortStudyName(cohort.name))} · 12-month baseline period</h4>
        ${table(['Measure', 'Result'], [
          ['Patients hospitalized', rateCell(100 * cohort.careUse.hospitalizations / cohort.n, cohort.careUse.hospitalizations, cohort.n)],
          ['Outpatient visits per patient', '<strong>Median ' + fmt(cohort.careUse.medianOutpatientVisits) + '</strong><small>IQR ' + escape(cohort.careUse.outpatientIqr) + '</small>']
        ])}
      </section>` : '';
    return `<article class="panel comparison-chart comparison-chart-wide care-use-comparison">
      <h3>Health care use by service</h3>
      <p class="muted">Percent of patients with recorded use, with patient counts below each percentage. ED means emergency department. Patients may appear in more than one service column.</p>
      ${optum}
      <section class="care-use-group">
        <h4>Medicare after dialysis or transplant registration</h4>
        ${table(['Service', ...medicareGroups.map(({label,n}) => label + ' (n=' + fmt(n) + ')')], medicareRows)}
      </section>
      ${clinic}
    </article>`;
  }

  function mountCohortComparison(frame) {
    const groups = [
      ['demographic', 'Demographics'],
      ['coverage', 'Coverage and social factors'],
      ['clinical', 'Clinical profile'],
      ['treatment', 'Treatment, outcomes and costs']
    ];
    const getStudyIndex=c=>data.cohorts.indexOf(c);
    const citationFor=(c,title=c.citation??'Study source')=>c.source?source(c.source,title):'';
    const percentageRows=(c,items,denom=c.n,labelOf=x=>x[0],countOf=x=>x[1])=>items.map(item=>({study:c.name,studyIndex:getStudyIndex(c),category:labelOf(item),value:100*countOf(item)/denom,detail:fmt(countOf(item))+' / '+fmt(denom),citation:citationFor(c)}));
    const sectionMarkup=key=>{
      const graphs=[];
      const detailed = key === 'clinical' || key === 'treatment';
      const plot = (title, rows, caption, max, format) =>
        comparisonBarGraph(title, rows, caption, max, format, detailed);
      if(key==='demographic'){
        graphs.push(ageDistributionSection(data.cohorts));
        graphs.push(sexDistributionByStudy(data.cohorts));
        const raceEthnicitySection=ethnicityDistributionChart(data.cohorts,'race','Race distribution by study')+
          ethnicityDistributionChart(data.cohorts,'ethnicity','Ethnicity reported separately');
        graphs.push('<section class="ethnicity-comparison-section">'+raceEthnicitySection+'</section>');
      }
      if(key==='coverage'){
        graphs.push(insuranceDistributionChart(data.cohorts));
        const singlePayerRows = data.cohorts.filter(c => c.singlePayer).map(c => ({
          study:c.name, studyIndex:getStudyIndex(c), category:c.singlePayer[0], value:c.singlePayer[1], detail:'n='+fmt(c.n)
        }));
        graphs.push(plot('Insurance shares reported individually',singlePayerRows,'Percent of each study cohort.'));
        const transplant = data.cohorts.find(c => c.education);
        if (transplant) graphs.push(publishedRatesChart('Education at first transplant',
          transplant.education.map(([label,count]) => [label,100*count/transplant.n,count]),
          shortStudyName(transplant.name)+' · '+fmt(transplant.n)+' recipients · 1996–2011.'));
        graphs.push(neighborhoodComparison(data.cohorts));
      }
      if(key==='clinical'){
        const conditions=new Map();
        const add=(label,c,count,denom=c.n,rate=null)=>{
          const key=label.toLowerCase().includes('hypertension')?'Hypertension':label.toLowerCase().includes('diabet')?'Diabetes':label.toLowerCase().includes('hematuria')?'Hematuria':label;
          const row={study:c.name,studyIndex:getStudyIndex(c),category:key,value:rate===null?100*count/denom:rate,detail:count===null?'published rate · n='+fmt(denom):'n='+fmt(count)+' / '+fmt(denom),citation:citationFor(c)};
          conditions.set(key,[...(conditions.get(key)??[]),row]);
        };
        for(const c of data.cohorts){
          for(const [label,count,denom] of c.clinical?.findings??[]) add(label,c,count,denom);
          for(const [label,count] of c.comorbidities??[]) add(label,c,count,c.n);
          for(const [label,rate] of c.clinicalRates??[]) add(label,c,null,c.n,rate);
          for(const chart of c.charts??[]){
            if(/clinical profile at baseline|conditions recorded|recorded clinical characteristics/i.test(chart.title)) for(const [label,count] of chart.rows??[]) if(!/measurement available/i.test(label)) add(label,c,count,c.n);
          }
        }
        for(const name of ['Hypertension','Diabetes','Hematuria']) graphs.push(plot(name,conditions.get(name)??[],'Definitions differ across studies.'));
        const other=[...conditions.entries()].filter(([name])=>!['Hypertension','Diabetes','Hematuria'].includes(name));
        if(other.length) graphs.push(plot('Other reported conditions',other.flatMap(([,rows])=>rows),'Reported categories only; definitions differ.'));
        const egfr=[];
        for(const c of data.cohorts){
          if(c.clinical?.egfr) egfr.push({study:c.name,studyIndex:getStudyIndex(c),category:'Median eGFR at biopsy',value:c.clinical.egfr.median,detail:'n='+fmt(c.clinical.egfr.n)+' · mL/min/1.73 m²',citation:citationFor(c)});
          if(c.egfr!==undefined) egfr.push({study:c.name,studyIndex:getStudyIndex(c),category:'Median eGFR at kidney-failure registration',value:c.egfr,detail:'mL/min/1.73 m²',citation:citationFor(c)});
          for(const [label,value] of c.clinicalSummary??[]) if(/egfr/i.test(label)) egfr.push({study:c.name,studyIndex:getStudyIndex(c),category:label,value:Number(String(value).match(/[0-9]+(?:\.[0-9]+)?/)?.[0]),detail:value,citation:citationFor(c)});
          for(const chart of c.charts??[]) if(/recorded clinical characteristics/i.test(chart.title)&&chart.caption?.match(/eGFR/i)){
            const value=Number(chart.caption.match(/(?:Mean )?eGFR was ([0-9.]+)/i)?.[1]);if(Number.isFinite(value))egfr.push({study:c.name,studyIndex:getStudyIndex(c),category:'Mean eGFR with measurement available',value,detail:chart.caption.match(/among ([0-9,]+) patients/)?.[1]+' patients · mL/min/1.73 m²',citation:citationFor(c)});
          }
        }
        graphs.push(plot('eGFR values',egfr,'Mean and median values use different clinical contexts.',90,value=>Number(value).toFixed(1)+' mL/min/1.73 m²'));
        graphs.push(proteinuriaComparison(data.cohorts));
        const stages=[];
        for (const c of data.cohorts) {
          if (c.clinical?.ckd) stages.push(...percentageRows(c,c.clinical.ckd,c.clinical.egfr.n));
          for (const chart of c.charts ?? []) if (chart.title==='CKD stage at biopsy') stages.push(...percentageRows(c,chart.rows));
        }
        graphs.push(plot('CKD stage at biopsy',stages,'Stage categories and eligibility differ by study.'));
      }
      if(key==='treatment'){
        const meds=[];
        for(const c of data.cohorts) for(const chart of c.charts??[]) if(/medication use|selected medications/i.test(chart.title)) meds.push(...percentageRows(c,chart.rows,c.n));
        graphs.push(plot('Medication use',meds,'Baseline periods differ; this is not a treatment comparison.'));
        const modality=[];for(const c of data.cohorts)for(const chart of c.charts??[])if(/treatment modality/i.test(chart.title))modality.push(...chart.rates.map(([label,value,count])=>({study:c.name,studyIndex:getStudyIndex(c),category:label,value,detail:fmt(count)+' patients'})));
        graphs.push(plot('Kidney-failure treatment modality',modality,'USRDS historical cohort, 1996–2011.'));
        const medicareIndex = data.cohorts.findIndex(c => c.id === 'medicare');
        const optumIndex = data.cohorts.findIndex(c => c.id === 'optum');
        graphs.push(careUseComparison(data.cohorts));
        const monthlyCosts=[];
        for(const [label,rows] of data.medicare){const r=rows[0];monthlyCosts.push({study:label,studyIndex:medicareIndex,category:'Overall · all-cause total',value:r[2],detail:'n='+fmt(r[1])+' · 2020 USD per patient-month'});}
        for(const [group,rows] of data.optum)for(const r of rows)monthlyCosts.push({study:'Optum · '+group,studyIndex:optumIndex,category:r[0],value:r[2],detail:'n='+fmt(r[1])+' · 2020 USD per patient-month'});
        graphs.push(plot('All-cause cost per patient-month',monthlyCosts,'Mean claims cost, 2020 USD. Payer cohorts differ.',Math.max(1,...monthlyCosts.map(row=>row.value)),value=>usd(value)));
        const outcome=[],hazard=[];for(const c of data.cohorts)for(const chart of c.charts??[])if(/outcome|risk|predictor/i.test(chart.title)){
          if(chart.rates) outcome.push(...chart.rates.map(([label,value,count])=>({study:c.name,studyIndex:getStudyIndex(c),category:chart.title+' · '+label,value,detail:count===undefined?'published rate':fmt(count)+' events',citation:citationFor(c)})));
          if(chart.values) hazard.push(...chart.values.map(([label,value,ci])=>({study:c.name,studyIndex:getStudyIndex(c),category:chart.title+' · '+label,value,detail:ci,citation:citationFor(c)})));
        }
        graphs.push(plot('Kidney outcome rates',outcome,'Definitions and follow-up differ.',100,value=>Number(value).toFixed(1)+'%'));
        graphs.push(plot('Adjusted hazard ratios',hazard,'Models and reference groups differ.',Math.max(1,...hazard.map(row=>row.value)),value=>'HR '+Number(value).toFixed(2)));
        graphs.push(`<article class="panel comparison-chart"><h3>Detailed costs and care use</h3><p>Open the source-specific dashboards for service-level costs and use. Medicare separates inpatient, outpatient, emergency, home health, skilled nursing, hospice, and pharmacy. Optum separates inpatient, outpatient, emergency, and pharmacy costs by CKD stage and proteinuria.</p><p><a href="?cost=medicare#healthcare">Medicare cost and service-use dashboard</a> · <a href="?cost=optum#healthcare">Optum costs by stage and proteinuria</a></p></article>`);
      }
      return graphs.join('')||'<p class="not-reported">No published variable in this topic is available in the included cohorts.</p>';
    };
    const panel = document.createElement('div');
    panel.className = 'cohort-explorer';
    panel.innerHTML = groups.map(([key, title]) => `
      <section class="comparison-topic${key === 'clinical' || key === 'treatment' ? ' comparison-topic-detailed' : ''}" data-comparison-topic="${key}" aria-labelledby="compare-${key}">
        <h2 id="compare-${key}">${escape(title)}</h2>
        <div data-variable-charts>${sectionMarkup(key)}</div>
      </section>`).join('');
    frame.append(panel);
    const sources=new Map();
    const addSource=(name,period,n,sourceKey,citation,note)=>{
      if(!sourceKey||!data.sources[sourceKey])return;
      const key=[sourceKey,citation].join('|');
      const description=[period,n ? 'n='+fmt(n) : ''].filter(Boolean).join(' · ');
      if(!sources.has(key))sources.set(key,{name,description,sourceKey,citation,note});
    };
    for(const c of data.cohorts){
      addSource(shortStudyName(c.name),c.period,c.n,c.source,c.citation,c.note);
      for(const study of c.coverageStudies??[])addSource(study.title,study.note,null,study.source,study.citation);
    }
    const sourcePanel=document.createElement('section');
    sourcePanel.className='comparison-sources';
    sourcePanel.innerHTML=`<h2>Sources and study definitions</h2><ol>${[...sources.values()].map(item=>`<li><strong>${escape(item.name)}</strong>${item.description?' · '+escape(item.description):''} · ${source(item.sourceKey,item.citation)}${item.note ? ' <small>'+escape(item.note)+'</small>' : ''}</li>`).join('')}</ol><p class="muted">Arkana reports laboratory coverage by state, not patient residence; therefore its network map is not included as a patient-distribution map.</p>`;
    frame.append(sourcePanel);
  }

  function mountEpidemiology(root, title) {
    let selected = 'Northeast';
    const frame = document.createElement('div');
    frame.className = 'dash';
    root.prepend(frame);
    const arkana = data.cohorts.find(cohort=>cohort.id==='arkana');
    const draw = (cohortIndex, focus) => {
      const c = data.cohorts[cohortIndex];
      frame.innerHTML = `<h1>${title}</h1>
        <article class="panel"><h2>Estimated U.S. prevalence</h2>
        ${summary([['People with IgAN · 2021 model','199,000–208,000'],['Cases per 100,000 · 2021 model','60–63'],['Cases per 100,000 · 2016–2020 EHR estimate','33']])}
        <p class="muted">DeCongelio et al. extrapolated from a pathologist survey and two claims databases, Komodo Health and Oracle Life Sciences. The 378 charts supplied a demographic sample. Lerma et al. used a separate EHR-based definition. The estimates use different methods and periods. ${source('prevalence','DeCongelio et al., 2025')} · ${source('optumArticle','Lerma et al., 2023')}.</p></article>
        <div class="controls">${choices(data.cohorts.map((row,i)=>[i,row.name]),'profile-cohort','Patient cohort',cohortIndex)} <a href="#epidemiology/geography">Compare regional maps</a></div>
        ${c.coverageStudies ? medicaidCoverage(c.coverageStudies) : cohortProfile(c, c===arkana)}
        <article class="panel"><h2>Where to obtain more detailed data</h2>
        <p><strong>All-payer claims:</strong> Request a de-identified extract or aggregate state counts from a commercial data provider, such as Komodo. The published national estimate gives aggregate results and its underlying claims require separate access. ${source('komodo','Komodo research data inquiries')}.</p>
        <p><strong>Medicare and Medicaid:</strong> Eligible research projects can request claims through CMS and ResDAC, subject to application, fees and a data use agreement. ${source('cmsResearch','CMS research data access')}.</p>
        <p><strong>Biopsy-linked cohort:</strong> NIDDK accepts requests for the CureGN IgA research dataset. ${source('curegn','CureGN data and documentation')}.</p></article>`;
      frame.querySelector('select').onchange = event => draw(Number(event.target.value),'profile-cohort');
      const arkanaButton = frame.querySelector('[data-arkana]');
      if (arkanaButton) arkanaButton.onclick = () => draw(data.cohorts.indexOf(arkana),'profile-cohort');
      if (c.coverage) mountCoverageMap(frame,c.coverage);
      if (c.regions || c.regionRates) mountRegionalMap(frame,c,regionOptions(c),selected,key=>{selected=key;});
      if (c.studyArea) mountStudyAreaMap(frame,c);
      if (focus) frame.querySelector('#'+focus).focus();
    };
    const cohortId = new URLSearchParams(location.search).get('cohort');
    const initialIndex = data.cohorts.findIndex(cohort=>cohort.id===cohortId);
    draw(Math.max(0,initialIndex));
  }

  function medicationView(container, records, selectedDrug, selectedType, selectedState) {
    const rows = records.medicaid.filter(([brand,state,type])=>brand===selectedDrug && state!=='XX' && (selectedType==='both' || selectedType===type));
    const states = {};
    for (const [,state,,fills,amount,suppressed] of rows) {
      const values = states[state] ??= [0,0,0];
      values[0] += fills;
      values[1] += amount;
      values[2] += suppressed;
    }
    const ranks = Object.entries(states).filter(([,v])=>v[0]>0).sort((a,b)=>b[1][1]-a[1][1]);
    const max = Math.max(1,...ranks.map(([,v])=>v[1]));
    const marks = Object.fromEntries(Object.entries(states).map(([key,[fills,amount,suppressed]])=>{
      const color = fills ? palette[Math.min(4,Math.floor(5*amount/max))] : MAP_MISSING;
      return [key,{key,color,button:key,label:key+' · '+(fills ? usd(amount) : (suppressed ? 'suppressed' : 'unavailable'))}];
    }));
    const payerRows = records.partD.filter(([,year])=>year===2024).map(([name,,amount,fills,people])=>[name,usd(amount),fmt(fills),fmt(people),usd(amount/fills)]);
    const mcdRows = data.drugs.map(([name,generic])=>{
      const values = records.medicaid.filter(([brand,state])=>brand===name && state!=='XX');
      const count = values.reduce((sum,row)=>sum+row[3],0);
      const dollars = values.reduce((sum,row)=>sum+row[4],0);
      const hidden = values.reduce((sum,row)=>sum+row[5],0);
      const national = records.medicaid.filter(([brand,state])=>brand===name && state==='XX');
      const nationalFills = national.reduce((sum,row)=>sum+row[3],0);
      const nationalDollars = national.reduce((sum,row)=>sum+row[4],0);
      return [name+' ('+generic+')',nationalFills ? usd(nationalDollars) : 'Unavailable',count ? usd(dollars) : 'Unavailable',count ? fmt(count) : 'Unavailable',values.length ? fmt(hidden) : 'No records'];
    });
    container.innerHTML = `<article class="panel"><h2>Medicare Part D spending by medication</h2>
      <figure aria-label="Medicare Part D gross spending by medication">${metrics(records.partD.filter(([,y])=>y===2024).map(([name,,amount])=>[name,amount]),Math.max(1,...records.partD.map(row=>row[2])),usd)}</figure>
      ${table(['Product','Gross spending','Fills','Beneficiaries','Gross per fill'],payerRows)}
      <p class="muted">2024, U.S. Part D. Gross claim cost before manufacturer rebates includes Medicare, plan and beneficiary payments. The file reports products across all indications. Fabhalta has multiple indications. ${source('partD','CMS Part D Spending by Drug')}.</p></article>
      ${mapMarkup('Medicaid reimbursement by state','Calendar year 2025. Displayed dollars sum disclosed Medicaid pharmacy reimbursements before rebates. Gray includes suppressed or unreported data. Amounts may be partial when records are suppressed. Each map uses its selected product’s own scale.',
        `<div class="controls">${choices(data.drugs.map(([brand,generic])=>[brand,brand+' ('+generic+')']),'map-drug','Medication',selectedDrug)} ${choices([['both','FFS + managed care'],['FFSU','Fee-for-service'],['MCOU','Managed care']],'map-plan','Reporting type',selectedType)} ${choices([['','Choose a state'],...Object.keys(marks).sort().map(key=>[key,key])],'map-state','State',selectedState)}</div>`)}
      ${ranks.length ? `<article class="panel"><h2>Highest disclosed state payments for ${selectedDrug}</h2><figure aria-label="Medicaid reimbursement in the top reporting states">${metrics(ranks.slice(0,10).map(([key,[fills,amount]])=>[key,amount,'('+fmt(fills)+' fills)']),max,usd)}</figure></article>` : ''}
      <article class="panel"><h2>Medicaid pharmacy totals by medication</h2>
      ${table(['Medication','CMS national payments','Sum of disclosed state payments','Disclosed state fills','Suppressed state records'],mcdRows)}
      <p class="muted">2025 SDUD, grouped by NDC across FFS and managed care. CMS national totals use the separate XX records. State sums exclude them and omit suppressed amounts. Fills can include refills. CMS does not report diagnoses in these pharmacy files. Drugs used in multiple conditions cannot be attributed to IgAN from these rows. ${source('sdud','CMS State Drug Utilization Data')} · <a href="./data/cms-drug-spending.json">Download analyzed data (JSON)</a>.</p>
      <p><a href="?cohort=medicaid#epidemiology">View Medicaid coverage among patients with IgAN</a></p></article>`;
    const first = selectedState || ranks[0]?.[0] || Object.keys(states)[0] || '';
    return {marks,states,ranks,first};
  }

  function mountCosts(root) {
    const frame = document.createElement('div');
    frame.className = 'dash cost-story';
    frame.innerHTML = `<h1>Costs and care use</h1>
      <section id="cost-optum"><h2>What care costs as kidney disease progresses</h2>
      <p>In the Optum IgAN cohort, monthly all-cause spending averaged $3,388 at stage 3, $5,373 at stage 4 and $10,703 at stage 5 or kidney failure. Patients with baseline proteinuria of at least 1 g/day also had higher average spending.</p>
      ${data.optum.map((_,i)=>optumView(i)).join('')}</section>
      <section id="cost-medicare"><h2>Care after kidney failure</h2>
      <p>Among 1,696 Medicare patients with IgAN and kidney failure, care averaged $6,293 per patient per month in the first year after registration. The breakdown shows how much went to each service and how many patients used it.</p>
      <div data-medicare></div></section>
      <section id="cost-procedures"><h2>What Medicare pays per procedure</h2>
      <p>Individual service payments give a different view of cost. These national benchmarks cover procedures used in kidney care across all diagnoses.</p>${procedureView()}</section>
      <section id="cost-drugs"><h2>Medication spending and Medicaid coverage</h2>
      <p>Medicare Part D reports gross spending by product. Medicaid reports pharmacy reimbursements nationally and by state. Both sources include all indications for each drug.</p>
      <p>Medicaid expansion extends coverage to eligible low-income adults in participating states. Eligibility varies by state, and the spending records below combine eligibility groups. <a href="https://www.medicaid.gov/medicaid/national-medicaid-chip-program-information/medicaid-childrens-health-insurance-program-basic-health-program-eligibility-levels">CMS eligibility levels by state</a>.</p>
      <div data-pharmacy><p role="status">Loading CMS pharmacy data…</p></div></section>`;
    root.prepend(frame);
    const medicare = frame.querySelector('[data-medicare]');
    medicare.innerHTML = medicareView(0);
    medicare.onchange = event => {
      medicare.innerHTML = medicareView(Number(event.target.value));
      medicare.querySelector('select').focus();
    };
    const panel = frame.querySelector('[data-pharmacy]');
    let drug = 'Tarpeyo';
    let plan = 'both';
    let state = '';
    const draw = (focusId) => {
        drugRequest ??= fetch('./data/cms-drug-spending.json').then(response=>{
          if (!response.ok) throw Error('Drug dataset unavailable');
          return response.json();
        }).catch(error=>{drugRequest=null; throw error;});
        drugRequest.then(records=>{
          if (!panel.isConnected) return;
          const {marks,states,ranks,first} = medicationView(panel,records,drug,plan,state);
          const selectState = key => {
            state = key;
            const row = states[key];
            const selection = panel.querySelector('#map-state');
            if (key && ![...selection.options].some(option=>option.value===key)) selection.add(new Option(key,key));
            selection.value = key;
            panel.querySelector('[data-map-detail]').innerHTML = key
              ? `<h3>${escape(key)} · ${drug}</h3><div class="map-stat">${row?.[0] ? usd(row[1]) : 'Unavailable'}</div><p>${row?.[0] ? fmt(row[0])+' disclosed fills' : 'No disclosed values for this selection'}${row?.[2] ? ' · '+fmt(row[2])+' suppressed records' : ''}</p>`
              : '<p>Choose a state on the map.</p>';
            panel.querySelectorAll('[data-place]').forEach(button=>button.setAttribute('aria-pressed',button.dataset.place===key));
            panel.querySelectorAll('path[data-key]').forEach(path=>path.classList.toggle('is-selected',path.dataset.key===key));
          };
          renderMap(panel,marks,ranks.slice(0,5).map(([key])=>({...marks[key],button:key+' · '+usd(states[key][1])})),first,selectState,'United States map of disclosed Medicaid drug reimbursement');
          selectState(first);
          if (focusId) panel.querySelector('#'+focusId)?.focus({preventScroll:true});
        }).catch(()=>{
          if (!panel.isConnected) return;
          panel.innerHTML = '<p>CMS pharmacy data could not be loaded. <button type="button">Retry</button></p>';
          panel.querySelector('button').onclick = () => draw();
        });
    };
    panel.onchange = event => {
      const {id,value} = event.target;
      if (id==='map-drug') { drug=value; state=''; }
      if (id==='map-plan') { plan=value; state=''; }
      if (id==='map-state') state=value;
      draw(id);
    };
    const section = new URLSearchParams(location.search).get('cost');
    if (section) requestAnimationFrame(()=>document.getElementById('cost-'+section)?.scrollIntoView());
    draw();
  }

  window.mountIganDashboard = (id, root) => {
    if (['healthcare','analytics','costs-detail'].includes(id)) mountCosts(root);
    if (['epidemiology','epi-profile','patients/profile'].includes(id)) mountEpidemiology(root, id === 'patients/profile' ? 'IgAN epidemiology' : 'U.S. Patients');
    if (id==='epidemiology/geography') mountGeography(root);
  };
})();
