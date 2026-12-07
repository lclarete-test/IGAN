(() => {
  const sources = {
    louisiana: 'https://www.lablue.com/-/media/Files/Find%20a%20Doctor/0_2026%20Formularies/2026_Open_3_Tier_Formulary%20pdf.pdf',
    michigan: 'https://www.bcbsm.com/content/dam/public/marketplace/2026-individual/documents/custom-select-drug-list/six-tier.pdf',
    missouri: 'https://www.medica.com/-/media/Documents/Pharmacy/Individual/2026/2026-Prime-4-Tier-Formulary-WFH-MO.pdf?rev=6c0c981c74bb4b58944c1343e55d9cc3',
    providence: 'https://www.providencehealthplan.com/-/media/providence/website/pdfs/providers/medical-policy-and-provider-information/medical-and-pharmacy-alerts/medical-policy-alert-11012026.pdf#page=15',
    centene: 'https://www.ambetterhealth.com/content/dam/centene/policies/pharmacy-policies/phar/CP.PHAR.805.pdf',
    pacific: 'https://pacificsource.com/article/october-2026-drug-list-change-notification-commercial',
    jama: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13090851/#tpf260018t1',
    launch: 'https://www.sec.gov/Archives/edgar/data/1831828/000119312526449780/vera-ex99_1.htm',
    exceptions: 'https://www.healthcare.gov/using-marketplace-coverage/prescription-medications/',
    appeals: 'https://www.healthcare.gov/using-marketplace-coverage/appealing-insurance-company-decisions/',
    support: 'https://trutaknahcp.com/resources-and-support/'
  };
  const link = (key, label) => `<a href="${sources[key]}" target="_blank" rel="noopener">${label}</a>`;

  const formularies = [
    ['louisiana', 'Louisiana Blue', 'Three-Tier Blue Selections Rx · 2026'],
    ['michigan', 'Blue Care Network · Michigan', 'Custom Select HMO · Dec 2026'],
    ['missouri', 'Dean Health Plan by Medica · Missouri', 'Prime formulary · Nov 1, 2026']
  ];
  const medications = [
    ['Tarpeyo', 3, 'Nonpreferred specialty', false],
    ['Filspari', 3, 'Preferred specialty', true],
    ['Fabhalta', 3, 'Nonpreferred specialty', false],
    ['Vanrafia', 2, 'Nonpreferred specialty', true],
    ['Voyxact', 3, 'Nonpreferred specialty', false],
    ['Trutakna', 3, null, false]
  ];

  const stageDetails = {
    rx: ['Prescription written', 'Vera reported approximately 700 TRUTAKNA Patient Start Forms from the U.S. launch through Nov 5, 2026, with no payer breakdown in the release.', 'launch', 'Vera launch update'],
    benefit: ['Identify the pharmacy benefit', 'Match the prescription to the member’s plan, pharmacy benefit manager and formulary version.'],
    listed: ['Check formulary listing', 'Read the tier and restrictions in the table below. If the medication is outside the formulary, check whether the plan offers an exception.'],
    pa: ['Check prior authorization', 'A formulary listing can still carry prior authorization, step therapy or a quantity limit.'],
    submit: ['Submit the review request', 'Include the records the plan requires for the IgAN indication. See the published examples below for differences in prior treatment requirements.'],
    decision: ['Request decision', 'Record the plan’s decision, required follow-up and, if approved, the authorization end date.'],
    pharmacy: ['Specialty pharmacy and cost check', 'Confirm the plan’s dispensing pharmacy and the patient’s cost. Eligible patients with commercial coverage may qualify for Tru Support copay assistance.', 'support', 'Tru Support'],
    fill: ['First fill and refills', 'Track the first dispensing and subsequent refills. Check whether another authorization is due before the current one expires.'],
    exception: ['Formulary exception', 'If the plan accepts an exception, the prescriber submits the clinical rationale and supporting records.', 'exceptions', 'Marketplace guidance'],
    'exception-review': ['Plan reviews the exception', 'The plan may request more documentation. The decision determines whether the prescription can move to dispensing.'],
    appeal: ['Appeal a denial', 'Use the reason, deadlines and filing instructions in the denial notice to determine the next step.', 'appeals', 'Appeal guidance'],
    'appeal-decision': ['Appeal decision', 'If overturned, confirm coverage and cost before dispensing. If the denial is upheld, check whether further review is available.'],
    denied: ['Denial upheld', 'The prescription remains unapproved through this request. Review any further rights in the plan’s notice.']
  };

  const mainNodes = [
    ['rx', 79, 'Prescription', 'written'],
    ['benefit', 227, 'Identify pharmacy', 'benefit'],
    ['listed', 383, 'Listed on', 'formulary?', true],
    ['pa', 542, 'PA', 'required?', true],
    ['submit', 695, 'Submit request', 'for review'],
    ['decision', 848, 'Request', 'approved?', true],
    ['pharmacy', 1007, 'Specialty pharmacy', 'and cost check'],
    ['fill', 1161, 'First fill', 'and refills']
  ];

  const svgDefs = `<defs>
    <marker id="ca-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6" fill="var(--md-path)"/></marker>
    <marker id="ca-alt-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6" fill="var(--md-alt)"/></marker>
  </defs>`;

  function nodeMarkup([id, x, line1, line2, decision = false], y, active) {
    const shape = decision
      ? `<polygon points="${x},${y - 37} ${x + 73},${y} ${x},${y + 37} ${x - 73},${y}"/>`
      : `<rect x="${x - 64}" y="${y - 26}" width="128" height="52" rx="7"/>`;
    return `<g class="ma-node${active ? ' active' : ''}" data-ca-node="${id}" role="button"
                tabindex="0" aria-pressed="${active}" aria-label="${line1} ${line2}">
      ${shape}<text x="${x}" y="${y - 4}">${line1}<tspan x="${x}" dy="16">${line2}</tspan></text>
    </g>`;
  }

  function branchControl(id, x, y, label, open) {
    return `<g class="ca-branch-control" data-ca-branch="${id}" role="button" tabindex="0"
                aria-label="${label}" aria-expanded="${open}">
      <rect x="${x - 22}" y="${y - 12}" width="44" height="24" rx="6"/>
      <text x="${x}" y="${y + 4}">No ${open ? '−' : '+'}</text>
    </g>`;
  }

  function diagramMarkup(open, active) {
    const edges = [
      ['M143 75H163'], ['M291 75H310'], ['M456 75H469', 'Yes', 456, 64],
      ['M615 75H631', 'Yes', 614, 64], ['M759 75H775'], ['M921 75H943', 'Yes', 921, 64],
      ['M1071 75H1097'], ['M542 38V17H1007V49', 'No', 556, 13],
      ['M383 112V121', '', 0, 0, true], ['M848 112V121', '', 0, 0, true]
    ];
    const nodes = mainNodes.map(node => [node, 75]);
    let controls = branchControl('exception', 383, 133, 'Not listed. Show or hide formulary exception', open.exception)
      + branchControl('appeal', 848, 133, 'Request denied. Show or hide appeal', open.appeal);
    if (open.exception) {
      nodes.push([['exception', 383, 'Submit formulary', 'exception'], 183],
        [['exception-review', 603, 'Plan reviews', 'exception'], 183]);
      edges.push(['M383 145V157', '', 0, 0, true], ['M447 183H539', '', 0, 0, true],
        ['M667 183H765V118L815 92', '', 0, 0, true]);
    }
    if (open.appeal) {
      nodes.push([['appeal', 848, 'Submit an', 'appeal'], 183],
        [['appeal-decision', 1007, 'Appeal', 'approved?', true], 183]);
      edges.push(['M848 145V157', '', 0, 0, true], ['M912 183H934', '', 0, 0, true],
        ['M1080 183H1110V123H1007V101', 'Yes', 1087, 172, true],
        ['M1007 220V225', '', 0, 0, true]);
      controls += branchControl('denied', 1007, 237, 'Appeal denied. Show or hide the outcome', open.denied);
    }
    if (open.denied) {
      nodes.push([['denied', 1007, 'No access through', 'this request'], 281]);
      edges.push(['M1007 249V255', '', 0, 0, true]);
    }
    const height = open.denied ? 318 : open.appeal ? 258 : open.exception ? 224 : 158;
    return `<svg viewBox="0 0 1237 ${height}" aria-label="Commercial prescription access flow">
      ${svgDefs}
      ${edges.map(([path, label, x, y, alt]) => `<path d="${path}" class="md-edge${alt ? ' md-alt' : ''}"/>
        ${label ? `<text class="md-edge-label" x="${x}" y="${y}">${label}</text>` : ''}`).join('')}
      ${nodes.map(([node, y]) => nodeMarkup(node, y, active === node[0])).join('')}
      ${controls}</svg>`;
  }

  function coverageTable() {
    const listing = (tier, requirements) => `<td>${tier}<small>${requirements}</small></td>`;
    const notCovered = '<td class="ca-nc">Not covered</td>';
    return `<table><thead><tr><th scope="col">Medication</th>
      ${formularies.map(([source, name, version], i) => `<th scope="col">${name}
        <small>${version}</small>
        <small>${medications.filter(row => row[i + 1]).length} of ${medications.length} listed · ${link(source, 'Formulary')}</small>
      </th>`).join('')}</tr></thead>
      <tbody>${medications.map(([name, la, mi, mo]) => `<tr${name === 'Trutakna' ? ' class="ca-trutakna"' : ''}>
        <th scope="row">${name}</th>
        ${listing(`Tier ${la}`, 'PA · SP · QL')}
        ${mi ? listing(mi, name === 'Filspari' ? 'PA · SP · QL · 15-day supply limit' : 'PA · SP · QL') : notCovered}
        ${mo ? listing('Specialty · Tier 5', 'PA · Limited distribution · 1 tablet/day') : notCovered}
      </tr>`).join('')}</tbody></table>`;
  }

  window.mountCommercialAccess = function mountCommercialAccess(root) {
    if (!root) return;
    root.innerHTML = `
      <h1>Commercial Access</h1>
      <div class="medicaid-access ca-surface">
        <div class="md-diagram ca-diagram" tabindex="0" role="region" aria-label="Commercial access flowchart"></div>
        <section class="md-detail ca-detail" aria-live="polite" hidden></section>
        <div class="md-toolbar"><h2>IgAN medications</h2></div>
        <div class="ma-scroll md-table ca-table" role="region" aria-label="Three commercial formularies compared" tabindex="0">
          ${coverageTable()}
        </div>
        <p class="md-note">Selected formularies. PA = prior authorization, SP = specialty restrictions or designation, QL = quantity limit.</p>
        <section class="ca-policies" aria-labelledby="ca-policies-title">
          <h2 id="ca-policies-title">TRUTAKNA authorization</h2>
          <div class="ma-scroll md-table ca-table" role="region" aria-label="Published TRUTAKNA authorization rules" tabindex="0">
            <table><thead><tr><th scope="col">Insurer</th><th scope="col">Published requirement</th><th scope="col">Initial PA</th><th scope="col">Renewal</th></tr></thead>
              <tbody>
                <tr><th scope="row">Providence Health Plan<small>Nov 2026 · ${link('providence', 'Policy')}</small></th>
                  <td>Non-formulary. Prior RAAS and SGLT2 inhibitor trials, subject to policy exceptions.</td><td>12 months</td><td>12 months with documented response</td></tr>
                <tr><th scope="row">Centene / Ambetter<small>Dec 1, 2026 · ${link('centene', 'Policy')}</small></th>
                  <td>Prior RAAS and SGLT2 inhibitor trials plus Filspari or Vanrafia, subject to exceptions. The policy waives these steps for Illinois Marketplace requests.</td><td>6 months</td><td>Marketplace / ICHRA: 12 months. Commercial: 6 months or until the member’s renewal date, whichever is longer.</td></tr>
                <tr><th scope="row">PacificSource<small>Oct 2026 · ${link('pacific', 'Drug list update')}</small></th>
                  <td>Listed at Tier 3 with medical necessity PA, specialty pharmacy and a quantity limit.</td><td>Not specified</td><td>Not specified</td></tr>
              </tbody></table>
          </div>
        </section>
        <section aria-labelledby="ca-bench-title">
          <h2 id="ca-bench-title">Commercial prior authorization benchmarks</h2>
          <div class="md-stats">
            <div class="md-stat"><strong>76,182</strong>Commercial fill attempts<span>Initially rejected for PA and adjudicated</span></div>
            <div class="md-stat"><strong>32%</strong>Processed the same day</div>
            <div class="md-stat"><strong>56%</strong>Ultimately approved<span>Includes approvals later reversed</span></div>
          </div>
          <p class="md-note">U.S. branded drugs across indications, January–December 2024. The denominator is adjudicated commercial fill attempts with an initial PA rejection. ${link('jama', 'JAMA Health Forum study')}</p>
        </section>
      </div>`;

    const diagram = root.querySelector('.ca-diagram');
    const panel = root.querySelector('.ca-detail');
    const open = {exception: false, appeal: false, denied: false};
    let active = null;

    function selectStep(event) {
      const item = event.target.closest('[data-ca-branch],[data-ca-node]');
      if (!item) return;
      const {caBranch, caNode} = item.dataset;
      if (caBranch) {
        open[caBranch] = !open[caBranch];
        if (!open.appeal) open.denied = false;
      }
      active = caNode || ({exception: 'listed', appeal: 'decision', denied: 'appeal-decision'})[caBranch];
      const scroll = diagram.scrollLeft;
      diagram.innerHTML = diagramMarkup(open, active);
      diagram.scrollLeft = scroll;
      diagram.querySelector(caBranch ? `[data-ca-branch="${caBranch}"]` : `[data-ca-node="${caNode}"]`)?.focus({preventScroll: true});
      const [title, text, source, label] = stageDetails[active];
      panel.innerHTML = `<h2>${title}</h2><p>${text}${source ? ' ' + link(source, label) : ''}</p>`;
      panel.hidden = false;
    }

    diagram.innerHTML = diagramMarkup(open, active);
    diagram.addEventListener('click', selectStep);
    diagram.addEventListener('keydown', event => {
      if (['Enter', ' '].includes(event.key) && event.target.closest('[data-ca-branch],[data-ca-node]')) {
        event.preventDefault();
        selectStep(event);
      }
    });
  };
})();
