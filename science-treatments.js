// Dates refer to the first US IgAN indication. Price periods follow the cited sources.
window.iganTreatments = (() => {
  const fda = 'https://www.accessdata.fda.gov/drugsatfda_docs/label/';
  const oklahoma = 'https://oklahoma.gov/content/dam/ok/en/okhca/docs/about/boards-and-committees/dur/';
  const june = oklahoma + '2026/june/06102026%20DUR%20Packet.pdf#page=117';
  const may = oklahoma + '2025/may/05142025%20DUR%20packet_UPDATED.pdf#page=341';
  const drugs = [
    {
      brand:'Trutakna', generic:'atacicept-vymj', company:'Vera Therapeutics', date:'July 2026',
      role:'Blocks BAFF and APRIL, two signals that support antibody-producing cells. Its accelerated approval covers reduction of protein in the urine in adults at risk of progression.',
      dose:'150 mg injected under the skin once a week using a prefilled autoinjector.',
      history:'2024 · ORIGIN phase 2b results', study:'https://pubmed.ncbi.nlm.nih.gov/38552841/',
      price:'$32,700 / 28 days', basis:'Four weekly doses. U.S. wholesale acquisition cost at launch, July 2026.',
      pricing:'https://www.reuters.com/business/healthcare-pharmaceuticals/us-fda-approves-veras-kidney-disease-drug-2026-07-07/',
      label:'2026/761486Orig1s000lbl.pdf'
    },
    {
      brand:'Voyxact', generic:'sibeprenlimab-szsi', company:'Otsuka Pharmaceutical', date:'November 2025',
      role:'Blocks APRIL, a signal involved in IgA production. Its accelerated approval covers reduction of protein in the urine in adults at risk of progression.',
      dose:'400 mg injected under the skin every four weeks using a prefilled syringe.',
      history:'2023 · ENVISION phase 2 results published online', study:'https://www.nejm.org/doi/full/10.1056/NEJMoa2305635',
      price:'$30,000 / 28 days', basis:'One injection. Oklahoma Health Care Authority acquisition-cost comparison, June 2026.',
      pricing:june, label:'2025/761434s000lbl.pdf'
    },
    {
      brand:'Vanrafia', generic:'atrasentan', company:'Novartis', date:'April 2025',
      role:'Blocks endothelin A receptors. Its accelerated approval covers reduction of protein in the urine in adults at risk of rapid progression, generally with a urine protein-to-creatinine ratio of at least 1.5 g/g.',
      dose:'One 0.75 mg tablet by mouth once daily.',
      history:'2024 · ALIGN phase 3 interim results', study:'https://www.nejm.org/doi/10.1056/NEJMoa2409415',
      price:'$13,356 / 30 days', basis:'30 tablets. Oklahoma Health Care Authority acquisition-cost comparison, May 2025.',
      pricing:may, label:'2026/219208Orig1s001Correctedlbl.pdf'
    },
    {
      brand:'Fabhalta', generic:'iptacopan', company:'Novartis', date:'August 2024',
      role:'Inhibits factor B in the alternative complement pathway. Full approval in July 2026 covers slowing kidney function decline in adults at risk of progression.',
      dose:'One 200 mg capsule by mouth twice daily. The label requires precautions against serious infections caused by encapsulated bacteria, including vaccination.',
      history:'2024 · APPLAUSE-IgAN phase 3 interim results', study:'https://www.nejm.org/doi/full/10.1056/NEJMoa2410316',
      price:'$44,761 / 28 days', basis:'56 capsules. Oklahoma Health Care Authority acquisition-cost comparison, June 2026.',
      pricing:june, label:'2026/218276s007lbl.pdf'
    },
    {
      brand:'Filspari', generic:'sparsentan', company:'Travere Therapeutics', date:'February 2023',
      role:'Blocks endothelin A and angiotensin II type 1 receptors. Full approval in September 2024 covers slowing kidney function decline in adults at risk of progression.',
      dose:'200 mg by mouth once daily for 14 days, increasing to 400 mg once daily as tolerated. Discontinue other renin–angiotensin system inhibitors and endothelin receptor antagonists before starting.',
      history:'PROTECT · phase 3 comparison with irbesartan', study:'https://clinicaltrials.gov/study/NCT03762850',
      price:'$12,432 / 30 days', basis:'30 maintenance-dose tablets (400 mg). Oklahoma Health Care Authority acquisition-cost comparison, May 2025.',
      pricing:may, label:'2026/216403s006lbl.pdf'
    },
    {
      brand:'Tarpeyo', generic:'targeted-release budesonide', company:'Calliditas Therapeutics (Asahi Kasei)', date:'December 2021',
      role:'Delivers a corticosteroid to the intestine, where immune cells produce IgA. Full approval in December 2023 covers reducing loss of kidney function in adults at risk of progression.',
      dose:'16 mg by mouth each morning at least one hour before a meal. The recommended course is nine months, with 8 mg daily for the final two weeks.',
      history:'2017 · NEFIGAN phase 2b results', study:'https://pubmed.ncbi.nlm.nih.gov/28363480/',
      price:'$14,160 / 30 days', basis:'Historical U.S. wholesale acquisition cost at launch, December 2021.',
      pricing:'https://www.calliditas.se/en/wp-content/uploads/sites/2/2018/01/fda-approval-webcast-presentation.pdf#page=21', label:'2024/215935s005lbl.pdf'
    }
  ];
  const link = (href, title) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${title}</a>`;
  const cards = drugs.map(d => `<article class="card therapy"><header><time>${d.date}</time><h2>${d.brand}</h2><p>${d.generic} · ${d.company}</p></header>
    <p>${d.role}</p><dl><div><dt>Adult regimen</dt><dd>${d.dose}</dd></div>
    <div><dt>U.S. drug cost</dt><dd><strong>${d.price}</strong><small>${d.basis}</small></dd></div></dl>
    <p class="therapy-links">${link(fda+d.label,'Prescribing information')} · ${link(d.study,d.history)} · ${link(d.pricing,'Price source')}</p></article>`).join('');
  return `<section class="therapy-section"><h1>Treatments for IgA nephropathy</h1>
    <p class="therapy-intro">Six medicines have a U.S. indication for primary IgA nephropathy in adults. Dates mark the first FDA approval for IgAN, from newest to oldest. Each entry also links to a milestone in the drug’s development.</p>
    <p class="therapy-caption">United States · Reviewed December 5, 2026. Prices are dated drug acquisition benchmarks before rebates. What a patient pays depends on coverage and assistance.</p>
    <div class="therapy-list">${cards}</div>
    <h2>Other treatments used in IgAN care</h2>
    <div class="grid g2"><article class="card"><h3>Protecting kidney function</h3>
    <p>An ACE inhibitor such as lisinopril or an ARB such as losartan helps control blood pressure and urinary protein loss. Clinicians adjust one agent to the highest tolerated dose. Dietary sodium reduction, exercise and smoking cessation also support kidney health.</p>
    <p>For adults at risk of progression, SGLT2 inhibitors include dapagliflozin or empagliflozin, each taken by mouth at 10 mg once daily for chronic kidney disease.</p></article>
    <article class="card"><h3>Selected clinical situations</h3>
    <p>When targeted-release budesonide is unavailable, reduced-dose systemic glucocorticoids with antimicrobial prophylaxis are an option for selected patients. Mycophenolate may be considered as a steroid-sparing treatment in Chinese patients. Rapidly progressive IgAN can require cyclophosphamide and systemic glucocorticoids.</p>
    <p>For kidney failure, options include transplantation, hemodialysis, peritoneal dialysis and conservative kidney management.</p></article></div>
    <p class="therapy-links">${link('https://kdigo.org/wp-content/uploads/2026/04/KDIGO-2025-IgAN-IgAV-Guideline.pdf','KDIGO clinical practice guideline')} · ${link('https://www.kidney.org/sites/default/files/2026-11/742-0568_2609-teachcard_igan_medication_table-v2.pdf','National Kidney Foundation medication guide')}</p></section>`;
})();
