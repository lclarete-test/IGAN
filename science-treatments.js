// Dates refer to the first US IgAN indication. Price periods follow the cited sources.
window.iganTreatments = (() => {
  const fda = 'https://www.accessdata.fda.gov/drugsatfda_docs/label/';
  const oklahoma = 'https://oklahoma.gov/content/dam/ok/en/okhca/docs/about/boards-and-committees/dur/';
  const june = oklahoma + '2026/june/06102026%20DUR%20Packet.pdf#page=117';
  const may = oklahoma + '2025/may/05142025%20DUR%20packet_UPDATED.pdf#page=341';
  const drugs = [
    {
      brand:'Trutakna', generic:'atacicept-vymj', company:'Vera Therapeutics', date:'July 2026',
      route:'Injection', dose:'150 mg weekly', priced:'Launch · Jul 2026',
      price:'$32,700 / 28 days', basis:'Four weekly doses. U.S. wholesale acquisition cost at launch, July 2026.',
      pricing:'https://www.reuters.com/business/healthcare-pharmaceuticals/us-fda-approves-veras-kidney-disease-drug-2026-07-07/',
      label:'2026/761486Orig1s000lbl.pdf'
    },
    {
      brand:'Voyxact', generic:'sibeprenlimab-szsi', company:'Otsuka Pharmaceutical', date:'November 2025',
      route:'Injection', dose:'400 mg every 4 weeks', priced:'Jun 2026',
      price:'$30,000 / 28 days', basis:'One injection. Oklahoma Health Care Authority acquisition-cost comparison, June 2026.',
      pricing:june, label:'2025/761434s000lbl.pdf'
    },
    {
      brand:'Vanrafia', generic:'atrasentan', company:'Novartis', date:'April 2025',
      route:'Oral', dose:'0.75 mg once daily', priced:'May 2025',
      price:'$13,356 / 30 days', basis:'30 tablets. Oklahoma Health Care Authority acquisition-cost comparison, May 2025.',
      pricing:may, label:'2026/219208Orig1s001Correctedlbl.pdf'
    },
    {
      brand:'Fabhalta', generic:'iptacopan', company:'Novartis', date:'August 2024',
      route:'Oral', dose:'200 mg twice daily', priced:'Jun 2026',
      price:'$44,761 / 28 days', basis:'56 capsules. Oklahoma Health Care Authority acquisition-cost comparison, June 2026.',
      pricing:june, label:'2026/218276s007lbl.pdf'
    },
    {
      brand:'Filspari', generic:'sparsentan', company:'Travere Therapeutics', date:'February 2023',
      route:'Oral', dose:'200 mg daily for 14 days, then 400 mg daily as tolerated', priced:'Maintenance · May 2025',
      price:'$12,432 / 30 days', basis:'30 maintenance-dose tablets (400 mg). Oklahoma Health Care Authority acquisition-cost comparison, May 2025.',
      pricing:may, label:'2026/216403s006lbl.pdf'
    },
    {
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
  </li>`).join('');
  return `<section class="rx-guide"><h1>IgAN treatments</h1>
    <p class="rx-intro">Doctors were treating IgAN by ${link('https://pubmed.ncbi.nlm.nih.gov/3628707/','1986')}. In December 2021, ${link('https://content.govdelivery.com/accounts/USFDA/bulletins/301351c','Tarpeyo became the first drug with a U.S. IgAN indication')}.</p>
    <h2 class="rx-sub">FDA approvals for adult primary IgAN</h2>
    <ol class="rx-list">${rows}</ol>
    <p class="rx-note">U.S. acquisition prices before rebates, per 28 or 30 days. Patient costs vary by coverage.</p>
    <h2 class="rx-sub">Before the first approval</h2>
    <p class="rx-history"><b>1994</b> A Canadian registry documented use of ACE inhibitors to protect kidney function. ${link('https://pubmed.ncbi.nlm.nih.gov/8311083/','Study')}</p>
    <p class="rx-history"><b>1986</b> A clinical study evaluated corticosteroids in patients with IgAN and protein in the urine. ${link('https://pubmed.ncbi.nlm.nih.gov/3628707/','Study')}</p>
    <h2 class="rx-sub">Other care used today</h2>
    <p class="rx-history"><strong>Kidney protection</strong> ACE inhibitors or ARBs, SGLT2 inhibitors, blood pressure control and sodium reduction.</p>
    <p class="rx-history"><strong>Selected cases</strong> Systemic corticosteroids, mycophenolate in selected Chinese patients, or cyclophosphamide with corticosteroids for rapidly progressive IgAN.</p>
    <p class="rx-history"><strong>Kidney failure</strong> Transplant, dialysis or conservative kidney management.</p>
    <p class="rx-note">${link('https://kdigo.org/wp-content/uploads/2026/04/KDIGO-2025-IgAN-IgAV-Guideline.pdf','KDIGO guideline')} · Reviewed December 5, 2026</p></section>`;
})();
