(() => {
  const sources = {
    marketplace: 'https://www.healthcare.gov/using-marketplace-coverage/prescription-medications/',
    appeals: 'https://www.healthcare.gov/using-marketplace-coverage/appealing-insurance-company-decisions/',
    cms: 'https://www.cms.gov/marketplace/resources/data/public-use-files',
    truSupport: 'https://trutaknahcp.com/resources-and-support/',
    pacific: 'https://pacificsource.com/article/october-2026-drug-list-change-notification-commercial',
    providence: 'https://www.providencehealthplan.com/-/media/providence/website/pdfs/providers/medical-policy-and-provider-information/medical-and-pharmacy-alerts/medical-policy-alert-11012026.pdf#page=15',
    centene: 'https://www.ambetterhealth.com/content/dam/centene/policies/pharmacy-policies/phar/CP.PHAR.805.pdf',
    bcn: 'https://www.bcbsm.com/content/dam/public/marketplace/2026-individual/documents/custom-select-drug-list/six-tier.pdf#page=79'
  };

  const link = (key, label) => `<a href="${sources[key]}" target="_blank" rel="noopener">${label}</a>`;

  const policies = [
    {
      payer: 'PacificSource',
      product: 'Commercial drug list · Oct 2026',
      formulary: 'Listed · Tier 3',
      requirements: 'Medical necessity prior authorization, specialty pharmacy and a quantity limit.',
      authorization: 'Duration unreported',
      source: 'pacific'
    },
    {
      payer: 'Providence Health Plan',
      product: 'Commercial pharmacy alert · Nov 2026',
      formulary: 'Non-formulary',
      requirements: 'Published prior authorization criteria include biopsy, kidney function and proteinuria, and prior RAAS and SGLT2 inhibitor trials, subject to the policy’s exceptions.',
      authorization: '12 months initial and renewal',
      source: 'providence'
    },
    {
      payer: 'Blue Care Network',
      product: 'Michigan Marketplace · Custom Select HMO · Nov 2026',
      formulary: 'Not covered on this drug list',
      requirements: 'The drug list marks TRUTAKNA as not covered. Check the plan’s exception process.',
      authorization: 'Duration unreported',
      source: 'bcn'
    },
    {
      payer: 'Centene / Ambetter',
      product: 'Commercial and Marketplace policy · Dec 2026',
      formulary: 'Verify the member’s drug list',
      requirements: 'Prior authorization criteria include prior RAAS and SGLT2 inhibitor trials and Filspari or Vanrafia, subject to exceptions. The policy waives these steps for Illinois Marketplace requests.',
      authorization: '6 months initial. Renewal varies by line of business.',
      source: 'centene'
    }
  ];

  const decisions = {
    formulary: [
      {
        label: 'Yes',
        title: 'Check the listed benefit',
        body: 'Confirm the tier, prior authorization, step therapy, quantity limits and specialty pharmacy requirements.'
      },
      {
        label: 'No',
        title: 'Check the exception route',
        body: 'Confirm whether the plan accepts a formulary exception. If it does, the prescriber submits the rationale and required records for review.',
        reference: 'marketplace',
        referenceLabel: 'Marketplace exceptions'
      }
    ],
    decision: [
      {
        label: 'Approved',
        title: 'Verify access before dispensing',
        body: 'Confirm the authorization dates, the dispensing pharmacy and the patient’s expected cost. Eligible patients with commercial coverage may qualify for Tru Support copay assistance.',
        reference: 'truSupport',
        referenceLabel: 'Tru Support terms'
      },
      {
        label: 'Denied',
        title: 'Review the denial reason',
        body: 'If documentation is missing, check whether the plan accepts an updated submission. If coverage is denied, follow the appeal instructions and deadline in the notice.',
        reference: 'appeals',
        referenceLabel: 'Appeal guidance'
      }
    ]
  };

  function choices(id, label) {
    return `<div class="ca-choices" role="group" aria-label="${label}">
      ${decisions[id].map((choice, index) =>
        `<button type="button" data-ca-choice="${index}" aria-expanded="false" aria-controls="ca-${id}-detail">${choice.label}</button>`
      ).join('')}
    </div>`;
  }

  function detail(id) {
    return `<div class="ca-detail" id="ca-${id}-detail" aria-live="polite" hidden></div>`;
  }

  window.mountCommercialAccess = function mountCommercialAccess(root) {
    if (!root) return;

    root.innerHTML = `
      <h1>Commercial Access</h1>
      <ol class="ca-flow" aria-label="Commercial prescription approval and dispensing">
        <li class="ca-stage">
          <div class="ca-card">
            <h2>Verify the benefit</h2>
            <p>Match the prescription to the member’s plan and pharmacy benefit.</p>
          </div>
        </li>
        <li class="ca-stage" data-ca-stage="formulary">
          <div class="ca-card">
            <h2>On the formulary?</h2>
            <p>Check the exact medication on the plan’s drug list.</p>
            ${choices('formulary', 'Formulary listing')}
          </div>
          ${detail('formulary')}
        </li>
        <li class="ca-stage">
          <div class="ca-card">
            <h2>Coverage review</h2>
            <p>Submit the required prior authorization or exception. Send additional records if requested.</p>
          </div>
        </li>
        <li class="ca-stage" data-ca-stage="decision">
          <div class="ca-card">
            <h2>Plan decision</h2>
            <p>Check the outcome and any coverage conditions.</p>
            ${choices('decision', 'Prior authorization outcome')}
          </div>
          ${detail('decision')}
        </li>
        <li class="ca-stage" data-ca-stage="fill">
          <div class="ca-card">
            <h2>First fill &amp; refill</h2>
            <p>Confirm patient cost and specialty pharmacy. Check the authorization end date before refills.</p>
          </div>
        </li>
      </ol>
      <section class="ca-policies" aria-labelledby="ca-policy-title">
        <h2 id="ca-policy-title">TRUTAKNA coverage examples</h2>
        <div class="ma-scroll" role="region" aria-label="Published commercial coverage examples" tabindex="0">
          <table>
            <thead><tr>
              <th scope="col">Insurer and product</th>
              <th scope="col">Formulary status</th>
              <th scope="col">Access requirements</th>
              <th scope="col">Authorization window</th>
            </tr></thead>
            <tbody>
              ${policies.map(policy => `<tr>
                <th scope="row">${link(policy.source, policy.payer)}<span>${policy.product}</span></th>
                <td>${policy.formulary}</td><td>${policy.requirements}</td><td>${policy.authorization}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
        <p class="ca-note">Published policies and formularies apply to the products shown. The ${link('cms', 'CMS Marketplace files')} provide plan and formulary data. Patient-level approval and fill outcomes require linked authorization and dispensing records.</p>
      </section>`;

    const fill = root.querySelector('[data-ca-stage="fill"]');
    for (const [id, options] of Object.entries(decisions)) {
      const step = root.querySelector(`[data-ca-stage="${id}"]`);
      const panel = step.querySelector('.ca-detail');
      const buttons = [...step.querySelectorAll('[data-ca-choice]')];

      buttons.forEach((button, index) => {
        button.addEventListener('click', () => {
          const expanded = button.getAttribute('aria-expanded') === 'false';
          for (const peer of buttons) peer.setAttribute('aria-expanded', String(expanded && peer === button));
          panel.hidden = !expanded;

          if (expanded) {
            const { title, body, reference, referenceLabel } = options[index];
            panel.innerHTML = `<strong>${title}</strong><p>${body}${reference ? ' ' + link(reference, referenceLabel) : ''}</p>`;
          }
          if (id === 'decision') fill.classList.toggle('ca-approved', expanded && index === 0);
        });
      });
    }
  };
})();
