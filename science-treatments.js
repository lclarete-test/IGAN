// Dates refer to the first US IgAN indication. Price periods follow the cited sources.
window.iganTreatments = (() => {
  const fda = 'https://www.accessdata.fda.gov/drugsatfda_docs/label/';
  const oklahoma = 'https://oklahoma.gov/content/dam/ok/en/okhca/docs/about/boards-and-committees/dur/';
  const june = oklahoma + '2026/june/06102026%20DUR%20Packet.pdf#page=117';
  const may = oklahoma + '2025/may/05142025%20DUR%20packet_UPDATED.pdf#page=341';
  const drugs = [
    {
      result:'42% lower urine protein-to-creatinine ratio vs placebo at week 36', trial:'ORIGIN 3', use:'Postdates the 2025 Medicaid data.',
      brand:'Trutakna', generic:'atacicept-vymj', company:'Vera Therapeutics', date:'July 2026',
      route:'Injection', dose:'150 mg weekly', priced:'Launch · Jul 2026',
      price:'$32,700 / 28 days', basis:'Four weekly doses. U.S. wholesale acquisition cost at launch, July 2026.',
      pricing:'https://www.reuters.com/business/healthcare-pharmaceuticals/us-fda-approves-veras-kidney-disease-drug-2026-07-07/',
      label:'2026/761486Orig1s000lbl.pdf'
    },
    {
      result:'51% lower urine protein-to-creatinine ratio vs placebo at month 9', trial:'VISIONARY', use:'2025 Medicaid count suppressed.',
      brand:'Voyxact', generic:'sibeprenlimab-szsi', company:'Otsuka Pharmaceutical', date:'November 2025',
      route:'Injection', dose:'400 mg every 4 weeks', priced:'Jun 2026',
      price:'$30,000 / 28 days', basis:'One injection. Oklahoma Health Care Authority acquisition-cost comparison, June 2026.',
      pricing:june, label:'2025/761434s000lbl.pdf'
    },
    {
      result:'36% lower urine protein-to-creatinine ratio vs placebo at week 36', trial:'ALIGN', use:'At least 127 disclosed Medicaid prescriptions (2025).',
      brand:'Vanrafia', generic:'atrasentan', company:'Novartis', date:'April 2025',
      route:'Oral', dose:'0.75 mg once daily', priced:'May 2025',
      price:'$13,356 / 30 days', basis:'30 tablets. Oklahoma Health Care Authority acquisition-cost comparison, May 2025.',
      pricing:may, label:'2026/219208Orig1s001Correctedlbl.pdf'
    },
    {
      result:'Kidney filtration declined by 3.0 vs 5.7 mL/min/1.73 m² per year with placebo over 24 months', trial:'APPLAUSE-IgAN', use:'724 claims · 129 beneficiaries (Medicare Part D, 2024)',
      brand:'Fabhalta', generic:'iptacopan', company:'Novartis', date:'August 2024',
      route:'Oral', dose:'200 mg twice daily', priced:'Jun 2026',
      price:'$44,761 / 28 days', basis:'56 capsules. Oklahoma Health Care Authority acquisition-cost comparison, June 2026.',
      pricing:june, label:'2026/218276s007lbl.pdf'
    },
    {
      result:'Kidney filtration declined by 3.0 vs 4.2 mL/min/1.73 m² per year with irbesartan over 110 weeks', trial:'PROTECT', use:'2,074 claims · 323 beneficiaries (Medicare Part D, 2024)',
      brand:'Filspari', generic:'sparsentan', company:'Travere Therapeutics', date:'February 2023',
      route:'Oral', dose:'200 mg daily for 14 days, then 400 mg daily as tolerated', priced:'Maintenance · May 2025',
      price:'$12,432 / 30 days', basis:'30 maintenance-dose tablets (400 mg). Oklahoma Health Care Authority acquisition-cost comparison, May 2025.',
      pricing:may, label:'2026/216403s006lbl.pdf'
    },
    {
      result:'Kidney filtration was better preserved at year 2: a 5.9 mL/min/1.73 m² difference in change from baseline vs placebo', trial:'NefIgArd', use:'2,385 claims · 468 beneficiaries (Medicare Part D, 2024)',
      brand:'Tarpeyo', generic:'targeted-release budesonide', company:'Calliditas Therapeutics (Asahi Kasei)', date:'December 2021',
      route:'Oral', dose:'16 mg each morning for a 9-month course, tapering to 8 mg for the last 2 weeks', priced:'Launch · Dec 2021',
      price:'$14,160 / 30 days', basis:'Historical U.S. wholesale acquisition cost at launch, December 2021.',
      pricing:'https://www.calliditas.se/en/wp-content/uploads/sites/2/2018/01/fda-approval-webcast-presentation.pdf#page=21', label:'2024/215935s005lbl.pdf'
    }
  ];
  const link = (href, title) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${title}</a>`;
  const icons = {
    Oral:'<rect x="3" y="7" width="18" height="10" rx="5" transform="rotate(-45 12 12)"/><path d="m8.5 8.5 7 7"/>',
    Injection:'<path d="m15 3 6 6m-3-3-3 3m-3-3 6 6m-5-5-8 8 4 4 8-8M6 18l-4 4m8-11 2 2"/>'
  };
  const rows = drugs.map(d => `<li class="rx-line">
    <time>${d.date}</time>
    <div class="rx-name"><h2>${link(fda+d.label,d.brand)}</h2><small>${d.generic} · ${d.company}</small></div>
    <div class="rx-regimen"><b class="rx-route ${d.route.toLowerCase()}"><svg viewBox="0 0 24 24" aria-hidden="true">${icons[d.route]}</svg>${d.route}</b><small>${d.dose}</small></div>
    <div class="rx-price" title="${d.basis}">${link(d.pricing,d.price)}<small>${d.priced}</small></div>
    <div class="rx-evidence"><p><b>Trial result</b> ${d.result}. ${link(fda+d.label,d.trial)}</p><p><b>U.S. use</b> ${d.use}</p></div>
  </li>`).join('');
  return `<section class="rx-guide"><h1>IgAN treatments</h1>
    <p class="rx-intro"><strong>Tarpeyo</strong> (targeted-release budesonide) became the first FDA-approved medicine for adults with primary IgA nephropathy on December 15, 2021. Its initial approval was for reducing protein in the urine in adults at risk of rapid disease progression. ${link('https://www.accessdata.fda.gov/drugsatfda_docs/nda/2022/215935Orig1s000Approv.pdf','FDA approval')}</p>
    <h2 class="rx-sub">FDA approvals for adult primary IgAN</h2>
    <ol class="rx-list">${rows}</ol>
    <p class="rx-note">U.S. acquisition prices before rebates, per 28 or 30 days. Patient costs vary by coverage.</p>
    <p class="rx-note">Urine protein measures kidney damage. Estimated filtration (eGFR) measures kidney function. These separate trials do not establish years of life gained or directly compare the six drugs.</p>
    <p class="rx-note">CMS counts include refills and all covered indications. Beneficiaries are counted separately from claims. <a href="./data/cms-drug-spending.json">CMS data extract</a></p>
    <h2 class="rx-sub">How was IgAN treated before 2021?</h2>
    <p class="rx-history"><strong>Protein in the urine.</strong> Doctors used an ACE inhibitor or an angiotensin receptor blocker (ARB) to reduce protein loss and control blood pressure. A ${link('https://pubmed.ncbi.nlm.nih.gov/8311083/','1994 registry study')} documented ACE inhibitor use in patients with substantial protein loss.</p>
    <p class="rx-history"><strong>Persistent protein loss.</strong> When protein levels stayed high after several months of supportive care, doctors considered a course of corticosteroids for selected patients. Researchers had already studied steroids in patients with moderate protein loss in ${link('https://pubmed.ncbi.nlm.nih.gov/3628707/','1986')}.</p>
    <p class="rx-history"><strong>Rapid loss of kidney function.</strong> When a biopsy showed extensive crescent-shaped damage in the kidney filters and function was deteriorating rapidly, treatment could include corticosteroids plus cyclophosphamide. ${link('https://kdigo.org/wp-content/uploads/2017/02/KDIGO-2012-GN-Guideline-English.pdf#page=80','2012 KDIGO guideline')}</p>
    <h2 class="rx-sub">Other care used today</h2>
    <p class="rx-history"><strong>Kidney protection</strong> ACE inhibitors or ARBs, SGLT2 inhibitors, blood pressure control and sodium reduction.</p>
    <p class="rx-history"><strong>Selected cases</strong> Systemic corticosteroids, mycophenolate in selected Chinese patients, or cyclophosphamide with corticosteroids for rapidly progressive IgAN.</p>
    <p class="rx-history"><strong>Kidney failure</strong> Transplant, dialysis or conservative kidney management.</p>
    <p class="rx-note">${link('https://kdigo.org/wp-content/uploads/2026/04/KDIGO-2025-IgAN-IgAV-Guideline.pdf','KDIGO guideline')} · Reviewed December 5, 2026</p></section>`;
})();
