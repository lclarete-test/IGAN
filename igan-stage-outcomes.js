(() => {
  'use strict';

  const {cohorts, optum, sources} = window.iganDashboardData;
  const mountDashboard = window.mountIganDashboard;
  const number = new Intl.NumberFormat('en-US');
  const usd = new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD', maximumFractionDigits: 0
  });
  const kaiser = 'https://jheor.org/article/158847-clinical-characteristics-as-predictors-of-healthcare-resource-utilization-in-immunoglobulin-a-nephropathy-a-retrospective-database-study';
  const optumStage = optum[0][1];
  const stages = [
    ['G1', '≥90'], ['G2', '60–89'], ['G3a', '45–59'],
    ['G3b', '30–44'], ['G4', '15–29'], ['G5', '<15']
  ];

  const study = (url, label) =>
    `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  const rowLabel = (title, sample, url, ref) =>
    `<strong>${title}</strong><small>${sample}</small>${study(url, ref)}`;

  const meter = (value, max, label, detail = '') =>
    `<strong class="stage-number">${label}</strong>
      ${detail ? `<small>${detail}</small>` : ''}
      <span class="stage-meter" aria-hidden="true"><i style="width:${100 * value / max}%"></i></span>`;

  function cohortCells(counts, total, reported = []) {
    const combined = counts.length === 5;
    return counts.map((count, i) => {
      if (count === null) return '<td class="stage-excluded">Excluded</td>';
      const ratio = reported[i] ?? (100 * count / total);
      return `<td ${combined && i === 2 ? 'colspan="2"' : ''}>${meter(ratio, 50,
        ratio.toFixed(1) + '%', number.format(count) + (combined && i === 2 ? ' · G3 combined' : ''))}</td>`;
    }).join('');
  }

  function bodyRow(label, cells) {
    return `<tr><th scope="row">${label}</th>${cells}</tr>`;
  }

  function stageTable() {
    const arkana = cohorts.find(cohort => cohort.id === 'arkana').clinical;
    const kaiserCounts = cohorts.find(cohort => cohort.id === 'kaiser-southern-california')
      .charts.find(chart => chart.title === 'CKD stage at biopsy').rows.map(([, n]) => n);
    return `<div class="stage-scroll" tabindex="0" role="region" aria-label="Compare evidence by CKD stage">
      <table class="stage-table">
        <thead><tr><th scope="col">Study / measure<small>eGFR in mL/min/1.73 m²</small></th>
        ${stages.map(([stage, range]) => `<th scope="col">${stage}<small>${range.replace('<', '&lt;')}</small></th>`).join('')}
        </tr></thead>
        <tbody class="stage-distribution">
          <tr><th scope="rowgroup" colspan="7">Who was studied <span>Patients with a recorded stage</span></th></tr>
          ${bodyRow(rowLabel('Arkana Laboratories', '3,828 of 4,375 · at biopsy', sources.biopsy, 'Caster et al. · Table 1'),
            cohortCells(arkana.ckd.map(([, n]) => n), arkana.egfr.n))}
          ${bodyRow(rowLabel('Kaiser Southern California', '612 of 612 · at biopsy', kaiser, 'Cannizzaro et al. · Table 1'),
            cohortCells([...kaiserCounts, null], 612))}
          ${bodyRow(rowLabel('Optum Market Clarity', '6,473 of 9,984 · baseline', sources.optumArticle, 'Lerma et al. · Table 1'),
            cohortCells([1447, 1080, 1554, 826, 1566], 6473, [22.4, 16.7, 24.0, 12.8, 24.2]))}
          ${bodyRow(rowLabel('Optum linked claims', '584 of 813 · baseline', sources.optumArticle, 'Lerma et al. · Table 1'),
            cohortCells(optumStage.map(([, n]) => n), 584))}
        </tbody>
        <tbody class="stage-clinical">
          <tr><th scope="rowgroup" colspan="7">Clinical profile at biopsy <span>Median UPCR, g/g</span></th></tr>
          ${bodyRow(rowLabel('Kaiser Southern California', '579 with baseline UPCR · of 612', kaiser, 'Cannizzaro et al. · Table 1'),
            [1.3, 1.5, 1.8, 2.6].map((value, i) => `<td ${i === 2 ? 'colspan="2"' : ''}>${meter(
              value, 3, value.toFixed(1), i === 2 ? 'G3 combined' : '')}</td>`).join('') +
            '<td class="stage-excluded">Excluded</td>')}
        </tbody>
        <tbody class="stage-burden">
          <tr><th scope="rowgroup" colspan="7">Healthcare use and cost <span>Per patient per month</span></th></tr>
          ${bodyRow(rowLabel('Healthcare services', 'Kaiser Southern California · n = 612', kaiser, 'Cannizzaro et al. · Figure 1'),
            '<td colspan="4"><strong class="stage-number">1.56–2.04</strong><small>Range across G1–G3</small></td>' +
            '<td><strong class="stage-number">2.94</strong></td><td class="stage-excluded">Excluded</td>')}
          ${bodyRow(rowLabel('Mean total healthcare cost', 'Optum linked claims · n = 584', sources.optumArticle, 'Lerma et al. · Figure 5 / Table S4'),
            optumStage.map(([, , value], i) => `<td ${i === 2 ? 'colspan="2"' : ''}>${meter(value, 11000,
              usd.format(value), i === 2 ? 'G3 combined' : i === 4 ? 'G5 / kidney failure' : '')}</td>`).join(''))}
        </tbody>
      </table>
    </div>`;
  }

  function kidneyFailureRisk() {
    const komodo = cohorts.find(cohort => cohort.id === 'komodo-norstella');
    const timepoints = [36, 84].map(month =>
      komodo.charts.find(chart => chart.title.endsWith(`· ${month} months`)).rates);
    return `<article class="stage-card stage-clinical">
      <h3>Kidney failure risk by proteinuria</h3>
      <p>Adjusted cumulative incidence by time-averaged proteinuria · Komodo + Norstella (n = 1,820)</p>
      <table class="stage-chart">
        <thead><tr><th scope="col">Proteinuria</th><th scope="col">36 months</th><th scope="col">84 months</th></tr></thead>
        <tbody>${timepoints[0].map(([band, early], i) => `<tr><th scope="row">${band.replace('<', '&lt;').replace('–<', '–&lt;')}</th>
          <td>${meter(early, 60, early.toFixed(1) + '%')}</td>
          <td>${meter(timepoints[1][i][1], 60, timepoints[1][i][1].toFixed(1) + '%')}</td></tr>`).join('')}</tbody>
      </table>
      <p>The study reports these estimates by proteinuria band. The same estimates cannot be assigned to individual G stages.</p>
      ${study(sources.komodoNorstella, 'Shah et al. · study')}
    </article>`;
  }

  function afterKidneyFailure() {
    const historical = cohorts.find(cohort => cohort.id === 'usrds-historical');
    const modalities = historical.charts.find(chart => chart.title === 'Kidney failure treatment modality').rates;
    const known = modalities.reduce((sum, [, , count]) => sum + count, 0);
    return `<article class="stage-card stage-burden">
      <h3>After kidney failure</h3>
      <p>First treatment recorded · historical USRDS (n = ${number.format(known)} with known modality)</p>
      <table class="stage-chart">
        <tbody>${modalities.map(([name, , count]) => {
          const share = 100 * count / known;
          return `<tr><th scope="row">${name}</th><td>${meter(share, 100, share.toFixed(1) + '%', number.format(count))}</td></tr>`;
        }).join('')}</tbody>
      </table>
      ${study(sources.usrdsHistorical, 'Plantinga et al. · study')}
      <p class="stage-medicare"><strong>$6,293</strong> mean all-cause cost per patient per month<br>
        <strong>74.4%</strong> had an inpatient admission<br>
        <small>First year after registration · USRDS Medicare subgroup (n = 1,696)</small></p>
      ${study(sources.usrds, 'Bensink et al. · study')}
    </article>`;
  }

  // Cannizzaro et al., Table 1. Columns follow G1, G2, combined G3, and G4.
  const kaiserStageSizes = [110, 152, 258, 92];
  const kaiserStageProfile = [
    ['Age at biopsy', [
      ['Mean age, years', [34.2, 43.0, 49.3, 52.1], {sd: [10.5, 12.8, 12.8, 15.8], max: 70}],
      ['18–29 years', [42, 23, 20, 5]],
      ['30–44 years', [52, 71, 77, 29]],
      ['45–64 years', [14, 48, 127, 32]],
      ['65+ years', [2, 10, 34, 26]]
    ]],
    ['Sex, as recorded', [
      ['Female', [75, 69, 107, 41]],
      ['Male', [35, 83, 151, 51]]
    ]],
    ['Race and ethnicity, as recorded', [
      ['Asian / Pacific Islander', [34, 50, 78, 27]],
      ['Black', [2, 10, 4, 4]],
      ['Hispanic', [51, 57, 102, 33]],
      ['White', [19, 31, 69, 26]],
      ['Other / unknown', [4, 4, 5, 2]]
    ]],
    ['Clinical characteristics at biopsy', [
      ['Hypertension', [31, 85, 196, 79]],
      ['Diabetes', [10, 17, 37, 17]],
      ['Hematuria', [73, 89, 113, 31]],
      ['Coronary artery disease', [2, 3, 8, 8]],
      ['Heart failure', [0, 2, 3, 6]],
      ['Obesity (BMI ≥30)', [27, 59, 84, 35]],
      ['BMI unavailable', [10, 12, 17, 11]]
    ]]
  ];

  function profileRow([label, values, summary]) {
    const cells = values.map((value, i) => {
      const percent = 100 * value / kaiserStageSizes[i];
      const content = summary
        ? meter(value, summary.max, value.toFixed(1), `SD ${summary.sd[i].toFixed(1)}`)
        : meter(percent, 100, percent.toFixed(1) + '%', number.format(value));
      return `<td>${content}</td>`;
    }).join('');
    return bodyRow(label, cells + '<td class="stage-excluded">—</td>');
  }

  function stageProfile() {
    return `<section class="panel stage-outcomes" id="ckd-stage-profile" aria-labelledby="ckd-stage-profile-heading">
      <h2 id="ckd-stage-profile-heading">Patient Characteristics by CKD Stage</h2>
      <p>Kaiser Southern California · 612 adults with biopsy-confirmed primary IgAN</p>
      ${study(kaiser, 'Cannizzaro et al. · Table 1')}
      <div class="stage-scroll" tabindex="0" role="region" aria-label="Compare patient characteristics by CKD stage">
        <table class="stage-table">
          <thead><tr><th scope="col">Characteristic<small>% within stage · count below</small></th>
            ${['G1', 'G2', 'G3 combined', 'G4'].map((stage, i) =>
              `<th scope="col">${stage}<small>n = ${kaiserStageSizes[i]}</small></th>`).join('')}
            <th scope="col">G5<small>Excluded</small></th>
          </tr></thead>
          ${kaiserStageProfile.map(([label, rows], i) => `<tbody class="${i === 3 ? 'stage-clinical' : 'stage-distribution'}">
            <tr><th scope="rowgroup" colspan="6">${label}</th></tr>
            ${rows.map(profileRow).join('')}
          </tbody>`).join('')}
        </table>
      </div>
      <p class="stage-note">The stage denominator includes patients with unknown BMI. The study combined G3a and G3b and excluded kidney failure at baseline. Percentages describe this Kaiser cohort.</p>
    </section>`;
  }

  const style = `<style>
    .dash .stage-outcomes{background:var(--paper);margin:0 0 1.25rem;padding:clamp(16px,2vw,26px);
      --stage-fill:#257a78;--stage-tint:#edf6f4;--stage-subtle:#f6f8f8}
    [data-theme="dark"] .dash .stage-outcomes{background:#000;--stage-fill:#7ccac3;--stage-tint:#101c1b;--stage-subtle:#161616}
    .stage-outcomes,.stage-outcomes *{box-sizing:border-box}
    .dash .stage-outcomes h2{margin:0 0 6px}
    .dash .stage-outcomes h3{margin:0}
    .dash .stage-outcomes p{margin:6px 0 12px}
    .stage-outcomes .stage-note,.stage-outcomes small{color:var(--muted)}
    .stage-scroll{overflow:auto;max-width:100%;border:1px solid var(--line);border-radius:10px;margin-top:16px}
    .stage-scroll:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
    .stage-outcomes .stage-table,.stage-outcomes .stage-chart{width:100%;border-collapse:collapse;
      font-size:.875rem;margin:0;line-height:1.35}
    .stage-outcomes .stage-table{min-width:690px;table-layout:fixed}
    .stage-outcomes :is(th,td){padding:9px 8px;border:0;border-bottom:1px solid var(--line);text-align:left}
    .stage-outcomes .stage-table thead th{background:var(--stage-subtle);text-align:center}
    .stage-outcomes .stage-table thead th:first-child{width:clamp(162px,23%,240px);text-align:left}
    .stage-outcomes .stage-table th[scope="rowgroup"]{background:var(--stage-tint);padding:8px 12px}
    .stage-outcomes .stage-table th[scope="rowgroup"] span{font-size:.78rem;color:var(--muted);font-weight:500;margin-left:8px}
    .stage-outcomes :is(small,a){display:block;font-size:.76rem;line-height:1.4}
    .stage-outcomes th[scope="row"]{font-weight:500}
    .stage-outcomes th[scope="row"] a{margin-top:3px}
    .stage-outcomes .stage-table td{text-align:center}
    .stage-outcomes .stage-number{font-size:1rem;font-variant-numeric:tabular-nums;white-space:nowrap}
    .stage-outcomes .stage-meter{display:block;height:4px;margin:5px 0 0;background:var(--line);overflow:hidden;border-radius:2px}
    .stage-outcomes .stage-meter i{display:block;height:100%;background:var(--stage-fill);border-radius:2px}
    .stage-outcomes .stage-clinical{--stage-fill:#705692}
    .stage-outcomes .stage-burden{--stage-fill:#9d502c}
    [data-theme="dark"] .stage-outcomes .stage-clinical{--stage-fill:#c2a2dc}
    [data-theme="dark"] .stage-outcomes .stage-burden{--stage-fill:#e6a77e}
    .stage-outcomes .stage-excluded{color:var(--muted);font-size:.77rem;background:var(--stage-subtle)}
    .stage-outcomes .stage-note{font-size:.8rem}
    .stage-outcomes .stage-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:16px}
    .stage-outcomes .stage-card{border:1px solid var(--line);border-radius:10px;padding:14px;min-width:0}
    .stage-outcomes .stage-card p{font-size:.84rem}
    .stage-outcomes .stage-chart{font-size:.81rem;margin-bottom:8px}
    .stage-outcomes .stage-chart th{width:40%}
    .stage-outcomes .stage-table tbody:last-child tr:last-child>*{border-bottom:0}
    @media(max-width:740px){.stage-outcomes .stage-cards{grid-template-columns:1fr}}
  </style>`;

  window.mountIganDashboard = (id, root) => {
    mountDashboard(id, root);
    if (id !== 'epidemiology' || new URLSearchParams(location.search).has('cohort')) return;
    const frame = root.querySelector('.dash');
    const overview = frame?.firstElementChild;
    if (!overview || frame.querySelector('#ckd-stage-outcomes')) return;
    overview.insertAdjacentHTML('afterend', `${style}
      <section class="panel stage-outcomes" id="ckd-stage-outcomes" aria-labelledby="ckd-stage-heading">
        <h2 id="ckd-stage-heading">IgAN Outcomes by CKD Stage</h2>
        <p>Compare the patients studied, their clinical profile and the healthcare burden from G1 to G5.</p>
        ${stageTable()}
        <p class="stage-note">Percentages describe each staged sample. The Optum samples overlap and use eGFR or diagnosis codes. Kaiser services include outpatient, inpatient and emergency visits, imaging and laboratory services. Optum costs are unadjusted in 2020 U.S. dollars.</p>
        <div class="stage-cards">${kidneyFailureRisk()}${afterKidneyFailure()}</div>
      </section>${stageProfile()}`);
  };
})();
