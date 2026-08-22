/**
 * Community Welfare & Resource Directory Service
 * Centralized data ground truth and filtering logic for Schemes,
 * Support Organizations, and Eligibility Verification.
 * Ground truth aligned with current DEPwD, ALIMCO, and Tele-MANAS government portals.
 */

// Ground-truth Central & National Welfare Schemes (Verified DEPwD / GoI Sources)
export const CENTRAL_SCHEMES = [
  {
    id: 'ADIP',
    name: 'ADIP Scheme (Assistance to Disabled Persons)',
    agency: 'DEPwD, Ministry of Social Justice & Empowerment',
    type: 'Assistive',
    state: 'All India',
    desc: 'Free distribution of modern assistive aids and appliances (hearing aids, motorized tricycles, smart canes, braille kits) to eligible persons with disabilities through ALIMCO camps.',
    portal: 'https://adip.depwd.gov.in'
  },
  {
    id: 'UDID',
    name: 'UDID Card (Unique Disability ID)',
    agency: 'Department of Empowerment of Persons with Disabilities (DEPwD)',
    type: 'General',
    state: 'All India',
    desc: 'National single-document identifier for persons with disabilities, enabling seamless nationwide digital verification across public welfare schemes, healthcare, and transit concessions.',
    portal: 'https://www.swavlambancard.gov.in'
  },
  {
    id: 'SUGAMYA',
    name: 'Sugamya Bharat Abhiyan (Accessible India)',
    agency: 'Department of Empowerment of Persons with Disabilities (DEPwD)',
    type: 'Assistive',
    state: 'All India',
    desc: 'National flagship initiative targeting universal barrier-free access across built public infrastructure, transportation ecosystems, and government ICT portals.',
    portal: 'https://accessibleindia.gov.in'
  },
  {
    id: 'NHFDC',
    name: 'NDFDC Concessional Loans & Scholarships',
    agency: 'National Divyangjan Finance and Development Corporation (NDFDC)',
    type: 'Education',
    state: 'All India',
    desc: 'Concessional credit facilities for self-employment enterprises, vocational skill training stipends, and higher education scholarships for students with disabilities.',
    portal: 'https://www.nhfdc.nic.in'
  },
  {
    id: 'DDRS',
    name: 'Deendayal Disabled Rehabilitation Scheme (DDRS)',
    agency: 'Ministry of Social Justice & Empowerment',
    type: 'Education',
    state: 'All India',
    desc: 'Grant-in-aid financial assistance to voluntary non-governmental organizations running special schools, vocational training centers, and community rehabilitation programs.',
    portal: 'https://disabilityaffairs.gov.in'
  }
];

// Ground-truth State-Specific Welfare Schemes
export const STATE_SCHEMES_MAP = {
  Karnataka: [
    {
      id: 'KA-PENSION',
      name: 'Karnataka State Disabled Monthly Pension',
      agency: 'Directorate for the Empowerment of Differently Abled and Senior Citizens, Govt of Karnataka',
      type: 'Financial',
      state: 'Karnataka',
      desc: 'Monthly direct financial pension assistance for eligible state residents with 40% or more certified disability.'
    },
    {
      id: 'KA-LAPTOP',
      name: 'Free Laptop Scheme for Disabled Students',
      agency: 'Department of Empowerment, Govt of Karnataka',
      type: 'Education',
      state: 'Karnataka',
      desc: 'Free assistive laptops with pre-installed screen reading and magnification tools for disabled students enrolled in higher education.'
    }
  ],
  Delhi: [
    {
      id: 'DL-PENSION',
      name: 'Delhi Financial Assistance to Persons with Special Needs',
      agency: 'Department of Social Welfare, Govt of NCT of Delhi',
      type: 'Financial',
      state: 'Delhi',
      desc: 'Monthly financial assistance of ₹2,500 per month for disabled Delhi residents below family income limits.'
    }
  ],
  Maharashtra: [
    {
      id: 'MH-SANJAY',
      name: 'Sanjay Gandhi Niradhar Anudan Yojana',
      agency: 'Social Justice and Special Assistance Department, Govt of Maharashtra',
      type: 'Financial',
      state: 'Maharashtra',
      desc: 'Monthly financial pension support for destitute persons with disabilities living below the poverty line in Maharashtra.'
    }
  ]
};

// Ground-truth Verified Support Organizations & Official Helplines
export const SUPPORT_ORGANIZATIONS = [
  {
    name: 'Tele-MANAS National Mental Health Helpline (24x7)',
    state: 'All India',
    phone: '14416',
    alternatePhone: '1800-89-14416',
    type: 'General',
    focus: '24x7 toll-free comprehensive mental health & psychosocial counseling (MoHFW / NIMHANS)',
    portal: 'https://telemanas.mohfw.gov.in'
  },
  {
    name: 'ALIMCO ADIP Assistive Appliances Helpline (Toll-Free)',
    state: 'All India',
    phone: '1800-180-5129',
    type: 'Assistive',
    focus: 'Official DEPwD / ALIMCO toll-free helpline for aids, appliances & motorized tricycle camp inquiries',
    portal: 'https://www.alimco.in'
  },
  {
    name: 'Association of People with Disability (APD)',
    state: 'Karnataka',
    phone: '+91-80-25475267',
    type: 'Assistive',
    focus: 'Mobility therapy, spinal injury support, early intervention & inclusive schooling',
    portal: 'https://www.apd-india.org'
  },
  {
    name: 'National Association for the Blind (NAB)',
    state: 'Delhi',
    phone: '+91-11-26176379',
    type: 'Education',
    focus: 'Braille literacy, digital screen reader training, vocational skills & employment placement',
    portal: 'https://www.nabindia.org'
  },
  {
    name: 'Sense International India',
    state: 'Maharashtra',
    phone: '+91-22-26301323',
    type: 'Assistive',
    focus: 'Deafblindness specialized education, multi-sensory kits & family support networks',
    portal: 'https://www.senseintindia.org'
  },
  {
    name: 'Enable India',
    state: 'Karnataka',
    phone: '+91-80-25722648',
    type: 'Employment',
    focus: 'Workplace accessibility training, corporate hiring drives & tech upskilling',
    portal: 'https://www.enableindia.org'
  },
  {
    name: 'Spastics Society of India (ADAPT)',
    state: 'Maharashtra',
    phone: '+91-22-26443666',
    type: 'Assistive',
    focus: 'Cerebral palsy therapy, neurodevelopmental care & assistive communication',
    portal: 'https://www.adaptssi.org'
  }
];

/**
 * Returns all schemes combined (Central + State specific)
 */
export function getAllSchemes() {
  const list = [...CENTRAL_SCHEMES];
  Object.values(STATE_SCHEMES_MAP).forEach((stateArr) => {
    list.push(...stateArr);
  });
  return list;
}

/**
 * Filter schemes by search keyword, category, and state
 */
export function filterSchemes(schemes, { searchQuery = '', category = 'All', state = '' } = {}) {
  const query = (searchQuery || '').trim().toLowerCase();

  return (schemes || []).filter((scheme) => {
    const matchesSearch = !query ||
      (scheme.name || '').toLowerCase().includes(query) ||
      (scheme.desc || '').toLowerCase().includes(query) ||
      (scheme.agency || '').toLowerCase().includes(query);

    const matchesCategory = !category || category === 'All' || scheme.type === category;
    const matchesState = !state || scheme.state === state || scheme.state === 'All India';

    return matchesSearch && matchesCategory && matchesState;
  });
}

/**
 * Filter support organizations and helplines by search keyword, category, and state
 */
export function filterOrganizations(organizations, { searchQuery = '', category = 'All', state = '' } = {}) {
  const query = (searchQuery || '').trim().toLowerCase();

  return (organizations || []).filter((org) => {
    const matchesSearch = !query ||
      (org.name || '').toLowerCase().includes(query) ||
      (org.focus || '').toLowerCase().includes(query) ||
      (org.state || '').toLowerCase().includes(query) ||
      (org.phone || '').toLowerCase().includes(query) ||
      (org.alternatePhone || '').toLowerCase().includes(query);

    const matchesCategory = !category || category === 'All' || org.type === category;
    const matchesState = !state || org.state === state || org.state === 'All India';

    return matchesSearch && matchesCategory && matchesState;
  });
}

/**
 * Verifies scheme eligibility based on certificate status, residence state, and support need
 */
export function checkSchemeEligibility({ hasCertificate = 'Yes', state = '', supportType = 'All' } = {}) {
  if (hasCertificate === 'No') {
    return [
      {
        id: 'UDID-REQD',
        name: 'UDID Card Application (Primary Requirement)',
        agency: 'DEPwD, Government of India',
        type: 'General',
        state: 'All India',
        desc: 'A disability certificate or UDID card is required to access government welfare benefits. Please apply for a UDID card at your nearest district hospital or through the official Swavlamban national portal.',
        portal: 'https://www.swavlambancard.gov.in'
      }
    ];
  }

  let results = [...CENTRAL_SCHEMES];
  if (state && STATE_SCHEMES_MAP[state]) {
    results = [...results, ...STATE_SCHEMES_MAP[state]];
  }

  if (supportType && supportType !== 'All') {
    results = results.filter((scheme) => scheme.type === supportType || scheme.type === 'General');
  }

  return results;
}
