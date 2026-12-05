window.iganDashboardData = {
  sources: {
    usrds: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10818081/',
    usrdsProfile: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10818081/pdf/#page=6',
    optum: 'https://ars.els-cdn.com/content/image/1-s2.0-S2590059523001115-mmc1.pdf',
    optumArticle: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10457441/',
    ali: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11659967/#T2',
    prevalence: 'https://pubmed.ncbi.nlm.nih.gov/39559835/',
    curegn: 'https://repository.niddk.nih.gov/study/171',
    cmsResearch: 'https://www.cms.gov/data-research/cms-data/data-available-researchers',
    taf: 'https://www.medicaid.gov/medicaid/data-systems/macbis/medicaid-chip-research-files/transformed-medicaid-statistical-information-system-t-msis-analytic-files-taf',
    komodo: 'https://knowledge.komodohealth.com/hubfs/2025/PDFs/Komodo_HEOR_RWE_Consulting_Services.pdf',
    biopsy: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10496075/',
    arkanaSupplement: 'https://ars.els-cdn.com/content/image/1-s2.0-S2468024923013621-mmc1.pdf',
    picnic: 'https://www.ispor.org/docs/default-source/intl2024/ispor2024abnereph234poster139702-pdf.pdf',
    sentinel: 'https://www.sentinelinitiative.org/sites/default/files/documents/Sentinel_Report_cder_mpl1r_wp192_v1.0.pdf#page=9',
    sdud: 'https://data.medicaid.gov/dataset/158a1baa-5506-400a-8ec3-97756f0b0536',
    partD: 'https://data.cms.gov/summary-statistics-on-use-and-payments/medicare-medicaid-spending-by-drug/medicare-part-d-spending-by-drug',
    partB: 'https://data.cms.gov/provider-summary-by-type-of-service/medicare-physician-other-practitioners/medicare-physician-other-practitioners-by-geography-and-service',
    schooling: 'https://academic.oup.com/ndt/article/37/4/749/6426120',
    kdigo: 'https://kdigo.org/guidelines/iga-nephropathy/'
  },
  medicareServices: [
    ['Inpatient', '#3b70b8'], ['Outpatient', '#319795'], ['Other medical', '#9468bd'],
    ['Home health', '#5e7a9b'], ['Skilled nursing group', '#dbe27e'],
    ['Emergency department', '#dc777f'], ['Hospice', '#9ab350'], ['Pharmacy', '#ecac54']
  ],
  // Table 4. Total and medical subtotal followed by the eight components above.
  medicare: [
    ['All Medicare coverage', [
      ['Overall',1696,6293,6056,2592,2206,998,140,71,46,3,237],
      ['In-center hemodialysis',862,7779,7513,3487,2463,1245,117,129,67,5,266],
      ['Peritoneal dialysis',331,4033,3845,603,2311,864,49,0,17,0,188],
      ['Other / mixed dialysis',226,6047,5850,1933,2617,1121,99,38,42,0,197],
      ['Kidney transplant',277,4569,4332,2723,944,289,355,2,19,0,237]
    ], [['Outpatient',1656,97.6],['Hospital admission',1261,74.4],['Emergency department',1142,67.3],['Home health',916,54],['Skilled nursing facility',223,13.1],['Hospice',33,1.9]]],
    ['Full year of Medicare coverage', [
      ['Overall',1510,5284,5040,1666,2215,950,140,35,32,2,244],
      ['In-center hemodialysis',691,6087,5801,1801,2556,1213,113,72,42,4,286],
      ['Peritoneal dialysis',327,3878,3689,443,2325,861,43,0,16,0,190],
      ['Other / mixed dialysis',215,5761,5563,1734,2593,1090,96,11,40,0,198],
      ['Kidney transplant',277,4569,4332,2723,944,289,355,2,19,0,237]
    ], [['Outpatient',1482,98.2],['Hospital admission',1091,72.3],['Emergency department',972,64.4],['Home health',816,54],['Skilled nursing facility',144,9.5],['Hospice',null,null]]]
  ],
  // Optum Supplement S1–S4. Component figures use service users.
  optum: [
    ['CKD stage', [
      ['Stage 1',104,2111,3152,976,112,443,22,99,36,93],
      ['Stage 2',108,1465,886,658,95,671,18,105,42,101],
      ['Stage 3',167,3388,3722,1556,117,641,53,164,74,158],
      ['Stage 4',77,5373,3828,2957,337,951,29,76,31,71],
      ['Stage 5 / kidney failure',128,10703,2914,7675,138,1307,78,124,82,121]
    ]],
    ['Baseline proteinuria', [
      ['<1 g/day',71,1457,1977,682,74,454,12,69,25,68],
      ['≥1 g/day',96,3732,2223,1848,91,1197,31,93,38,89]
    ]]
  ],
  optumCostGeography: [['Northeast',208],['Midwest',326],['South',124],['West',121],['Other or unknown',34]],
  schooling: [['Compulsory school (≤9 years)',844],['Upper secondary school',1716],['University level',1228],['Unknown',94]],
  // 2024 CMS national file. Representative billing settings, not combined across settings.
  partB: [
    ['99214','Established-patient office or outpatient visit','Nonfacility',95439230.1,119.71,83.75],
    ['80069','Renal function blood panel','Nonfacility',1097992,8.48,8.48],
    ['82570','Creatinine test','Nonfacility',5536279,5.06,5.06],
    ['84156','Total urine protein test','Nonfacility',1374676,3.59,3.59],
    ['76942','Ultrasound guidance for needle placement','Facility',287271,29.28,22.97],
    ['50200','Kidney needle biopsy','Facility',30237,118.54,91.92],
    ['90935','Hemodialysis with physician evaluation','Facility',462205,68.70,54.38],
    ['90937','Hemodialysis with repeated evaluation','Facility',23978,102.32,81.18],
    ['50360','Donor kidney transplant surgery','Facility',11754,1922.56,1536.12],
    ['50365','Kidney removal and donor kidney transplant','Facility',102,2350.05,1879.57]
  ],
  cohorts: [
    {name:'Optum Market Clarity · 9,984', period:'2007–2021 · U.S. electronic health records', n:9984, source:'optumArticle',
      age:[['Under 18',802],['18–45',4106],['46–65',3848],['Over 65',1224],['Unknown',4]],
      sex:[['Female',4271],['Male',5707],['Unknown',6]],
      race:[['White',7401],['Asian',958],['Black',481],['Other or unknown',1144]],
      ethnicity:[['Hispanic',815],['Not Hispanic',8228],['Unknown',941]],
      insurance:[['Commercial',5726],['Medicare',2235],['Medicaid',1372],['Other payer',236],['Uninsured',254],['Unknown',161]],
      regions:[1670,4523,1748,1626], other:['Other or unknown',417],
      note:'Patients were identified from repeated IgAN mentions in clinical notes. Biopsy data were limited. Midwest patients account for 45.3% of this dataset, and these distributions describe the Optum cohort.'},
    {
      id: 'arkana',
      name: 'Arkana Laboratories · 4,375',
      period: 'January 2016–May 2020 · U.S. adults with biopsy-confirmed IgAN',
      n: 4375,
      source: 'biopsy',
      note: 'The cohort includes adults whose kidney biopsies were processed by Arkana Laboratories. Patients with a prior kidney transplant were excluded. Median age was 46 years (IQR 34–60).',
      age: [['18–44',1995],['45–64',1566],['65+',814]],
      sex: [['Male',2742],['Female',1633]],
      race: [['White',2172],['Black',225],['Hispanic',230],['Asian',247],['Other',124],['Unknown',1377]],
      coverage: 'AL AK AZ AR CA CO CT FL GA HI ID IL IN IA KS KY LA ME MD MI MN MS MO MT NE NV NJ NM NY NC OH OK OR PA RI SC TN TX UT VA WA WV WI',
      clinical: {
        egfr: { n: 3828, median: 35.3 },
        ckd: [['Stage 1',491],['Stage 2',481],['Stage 3a',481],['Stage 3b',769],['Stage 4',865],['Stage 5',741]],
        proteinuria: { n: 2280, median: 3.0, bands: [['Below 1 g/day',343],['1 to less than 3.5 g/day',919],['3.5 g/day or higher',1018]] },
        findings: [['Hypertension',2852,3230],['Hematuria',2761,2958]]
      }
    },
    {name:'Biopsy-confirmed patient charts · 378', period:'2021 pathologist survey', n:378, source:'ali',
      age:[['Under 18',28],['18–24',47],['25–34',65],['35–44',81],['45–54',60],['55+',97]],
      sex:[['Male',238],['Female',136],['Other',4]],
      race:[['White',159],['Black',73],['Asian',59],['Hispanic / Latino',47],['American Indian',8],['Other',3],['Unknown',37]],
      regions:[124,78,105,71], note:'Convenience sample of biopsy-confirmed patient charts supplied by pathologists. Race and ethnicity allowed multiple selections.'},
    {name:'Optum linked-claims cost cohort', period:'2007–2020 identification · adult claims cohort', n:813, source:'optumArticle',
      age:[['18–45',350],['46–65',393],['Over 65',70]],
      sex:[['Female',303],['Male',510]],
      race:[['White',609],['Asian',82],['Black',32],['Other or unknown',90]],
      regions:[208,326,124,121], other:['Other or unknown',34], note:'Parent cohort for the costs dashboard. Insurance at baseline included commercial coverage (554), Medicare (146) and Medicaid (92). Hispanic ethnicity was reported separately (57).'},
    {name:'FDA Sentinel claims cohort', period:'2016–2019 · claims algorithm, Definition B', n:7568, source:'sentinel',
      age:[['0–19',222],['20–29',410],['30–39',670],['40–49',966],['50–59',1214],['60–69',1843],['70+',2243]],
      sex:[['Female',3435],['Male',4133]],
      race:[['White',3680],['Black',1254],['Asian',194],['AI/AN or NH/PI',59],['Unknown',2381]],
      regions:[1424,1422,3150,1528], other:['Other region',44], note:'Claims-based case definition using codes predating dedicated IgAN codes. It can include misclassified patients. Hispanic origin was reported separately (278).'},
    {name:'PicnicHealth participants', period:'2022–2023 · enrolled participants', n:165, source:'picnic',
      sex:[['Female',92],['Male',73]], race:[['White',122],['Asian',14],['Black',11],['American Indian / Alaska Native',2],['Multiple races',6],['Unknown',10]],
      regions:[25,30,75,33], other:['Unknown region',2], note:'Volunteer cohort with confirmed IgAN in medical records and a nephrology visit. Median age at diagnosis was 37 (IQR 29–48). Age bands were unavailable. Hispanic ethnicity was reported separately (21).'},
    {name:'USRDS treated kidney failure', period:'2008–2018 · IgAN-attributed', n:10101, source:'usrds',
      sex:[['Male',6650],['Female, by difference',3451]],
      race:[['White',7661],['Asian',1446],['Black',644],['Native Hawaiian / Pacific Islander',168],['Other',182]],
      note:'Registry of patients with kidney failure treated by dialysis or transplant. Median age at registration was 47. Residence and age-band counts for these patients were unavailable in the main table.'},
    {
      id: 'medicare',
      name: 'Medicare · USRDS kidney failure · 1,696',
      period: '2008–2018 · U.S. treated kidney failure attributed to IgAN',
      n: 1696,
      source: 'usrdsProfile',
      note: 'Patients had continuous Medicare Parts A and B for one year from the first dialysis or transplant, or until death if earlier. This is the same subgroup used in Costs and care use.',
      ageStats: [['Median age','65 years'],['Mean age','59.7 years'],['Standard deviation','17.1 years']],
      sex: [['Male',1130],['Female, by difference',566]],
      race: [['White',1372],['Asian',155],['Black',108],['Native Hawaiian / Other Pacific Islander',22],['Other',39]],
      egfr: 8.8,
      comorbidities: [['History of hypertension',1506],['Diabetes',395],['Congestive heart failure',276]]
    },
    {
      id: 'medicaid',
      name: 'Medicaid · coverage in published cohorts',
      coverageStudies: [
        {
          title: 'Optum Market Clarity',
          note: 'U.S. health records, January 2007–March 2021. Adults in the linked-claims subset were identified between July 2007 and September 2020. Insurance was recorded at baseline.',
          source: 'optumArticle',
          citation: 'Lerma et al., Table 1',
          rows: [['All identified IgAN patients',1372,9984],['Adults with linked claims',92,813]]
        },
        {
          title: 'USRDS kidney failure registry',
          note: 'U.S. registrations, 2008–2018. Medicaid was recorded at registration. The Medicare subgroup sits within the overall registry cohort, and coverage types could overlap.',
          source: 'usrdsProfile',
          citation: 'Bensink et al., Table 1',
          rows: [['All treated kidney failure attributed to IgAN',1682,10101],['Within the Medicare Parts A and B subgroup',406,1696]]
        }
      ]
    }
  ],
  regions: [
    ['Northeast','CT ME MA NH RI VT NJ NY PA'],
    ['Midwest','IN IL MI OH WI IA KS MN MO NE ND SD'],
    ['South','DE FL GA MD NC SC VA DC WV AL KY MS TN AR LA OK TX'],
    ['West','AZ CO ID MT NV NM UT WY AK CA HI OR WA']
  ],
  drugs: [['Tarpeyo','Budesonide'],['Filspari','Sparsentan'],['Fabhalta','Iptacopan'],['Vanrafia','Atrasentan'],['Voyxact','Sibeprenlimab'],['Trutakna','Atacicept']]
};
