import { STATE_NAMES } from './src/india-inclusion-data.js';
import {
  CENTRAL_SCHEMES,
  STATE_SCHEMES_MAP,
  SUPPORT_ORGANIZATIONS,
  getAllSchemes,
  filterSchemes,
  filterOrganizations,
  checkSchemeEligibility
} from './src/services/communityService.js';

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✓ PASS: ${message}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    failed++;
  }
}

console.log('=== RUNNING COMMUNITY RESOURCE HUB TEST SUITE (DATA LAYER AUDIT) ===\n');

// --------------------------------------------------------------------------
// SUITE 1: Ground Truth Data & Portal Verification
// --------------------------------------------------------------------------
console.log('[Suite 1: Ground Truth Data & Official Portal Verification]');
assert(typeof STATE_NAMES === 'object' && Object.keys(STATE_NAMES).length >= 30, `Loaded ${Object.keys(STATE_NAMES).length} Indian States & UTs from repository`);
assert(Array.isArray(CENTRAL_SCHEMES) && CENTRAL_SCHEMES.length >= 5, `CENTRAL_SCHEMES ground truth array contains ${CENTRAL_SCHEMES.length} schemes`);
assert(Array.isArray(SUPPORT_ORGANIZATIONS) && SUPPORT_ORGANIZATIONS.length >= 5, `SUPPORT_ORGANIZATIONS contains ${SUPPORT_ORGANIZATIONS.length} verified organizations/helplines`);

// Verify all central schemes point to official portals
assert(CENTRAL_SCHEMES.every((s) => s.portal && s.portal.startsWith('https://')), 'All Central Government schemes have official secure portal URLs');

// Verify Tele-MANAS helpline
const teleManas = SUPPORT_ORGANIZATIONS.find((o) => o.name.includes('Tele-MANAS'));
assert(teleManas !== undefined, 'Tele-MANAS National Mental Health Helpline is present');
assert(teleManas?.phone === '14416' || teleManas?.alternatePhone === '1800-89-14416', 'Tele-MANAS has official dial shortcode 14416 / 1800-89-14416');

// Verify ALIMCO ADIP helpline
const alimco = SUPPORT_ORGANIZATIONS.find((o) => o.name.includes('ALIMCO'));
assert(alimco !== undefined, 'ALIMCO ADIP Assistive Appliances Helpline is present');
assert(alimco?.phone === '1800-180-5129', 'ALIMCO has official toll-free helpline 1800-180-5129');

// --------------------------------------------------------------------------
// SUITE 2: Scheme Eligibility Verification (checkSchemeEligibility)
// --------------------------------------------------------------------------
console.log('\n[Suite 2: Scheme Eligibility Logic (checkSchemeEligibility)]');

// Case 1: Certificate = 'No' -> Must return UDID Card application advisory
const noCertResults = checkSchemeEligibility({ hasCertificate: 'No', state: 'Karnataka', supportType: 'Financial' });
assert(noCertResults.length === 1 && noCertResults[0].id === 'UDID-REQD', 'When no disability certificate, returns UDID registration advisory');
assert(noCertResults[0].portal === 'https://www.swavlambancard.gov.in', 'UDID advisory points to official Swavlamban card portal');

// Case 2: State = 'Karnataka', supportType = 'Financial' -> Returns Karnataka State Disabled Pension
const kaFinancialResults = checkSchemeEligibility({ hasCertificate: 'Yes', state: 'Karnataka', supportType: 'Financial' });
assert(kaFinancialResults.some((s) => s.id === 'KA-PENSION'), 'Karnataka resident requesting Financial aid receives Karnataka State Disabled Pension');
assert(kaFinancialResults.some((s) => s.id === 'UDID'), 'General welfare schemes (UDID) are included across category filters');

// Case 3: State = 'Delhi', supportType = 'All' -> Returns Delhi schemes + Central schemes
const delhiResults = checkSchemeEligibility({ hasCertificate: 'Yes', state: 'Delhi', supportType: 'All' });
assert(delhiResults.some((s) => s.id === 'DL-PENSION'), 'Delhi resident receives Delhi Disability Financial Assistance');
assert(delhiResults.some((s) => s.id === 'ADIP'), 'Central schemes (ADIP) are included for all state residents');

// Case 4: Non-mapped state defaults cleanly to Central Schemes
const goaResults = checkSchemeEligibility({ hasCertificate: 'Yes', state: 'Goa', supportType: 'All' });
assert(goaResults.some((s) => s.id === 'SUGAMYA'), 'Non-mapped state receives all Central Government schemes without runtime errors');

// --------------------------------------------------------------------------
// SUITE 3: Schemes Directory Filtering (filterSchemes)
// --------------------------------------------------------------------------
console.log('\n[Suite 3: Schemes Directory Filtering (filterSchemes)]');

const allSchemes = getAllSchemes();

// Case 1: Keyword search matching description/name
const brailleSearch = filterSchemes(allSchemes, { searchQuery: 'braille' });
assert(brailleSearch.length >= 1 && brailleSearch.some((s) => s.id === 'ADIP'), 'Search query "braille" matches ADIP scheme');

// Case 2: Category filter 'Education'
const educationSchemes = filterSchemes(allSchemes, { category: 'Education' });
assert(educationSchemes.every((s) => s.type === 'Education'), 'Category filter "Education" strictly returns Education schemes');
assert(educationSchemes.some((s) => s.id === 'NHFDC'), 'NDFDC Scholarships returned under Education filter');

// Case 3: State filter 'Karnataka'
const kaFilteredSchemes = filterSchemes(allSchemes, { state: 'Karnataka' });
assert(kaFilteredSchemes.some((s) => s.state === 'Karnataka'), 'State filter returns Karnataka-specific schemes');
assert(kaFilteredSchemes.some((s) => s.state === 'All India'), 'State filter includes All India national schemes');

// --------------------------------------------------------------------------
// SUITE 4: Support Organizations & Helplines Filtering (filterOrganizations)
// --------------------------------------------------------------------------
console.log('\n[Suite 4: Support Organizations & Helplines Filtering (filterOrganizations)]');

// Case 1: Keyword search across organization focus area
const mobilitySearch = filterOrganizations(SUPPORT_ORGANIZATIONS, { searchQuery: 'mobility' });
assert(mobilitySearch.length >= 1 && mobilitySearch.some((o) => o.name.includes('APD')), 'Search query "mobility" finds Association of People with Disability (APD)');

// Case 2: Search for mental health / Tele-MANAS
const mentalHealthSearch = filterOrganizations(SUPPORT_ORGANIZATIONS, { searchQuery: 'mental health' });
assert(mentalHealthSearch.some((o) => o.name.includes('Tele-MANAS')), 'Search query "mental health" matches Tele-MANAS');

// Case 3: State filter 'Karnataka'
const karnatakaOrgs = filterOrganizations(SUPPORT_ORGANIZATIONS, { state: 'Karnataka' });
assert(karnatakaOrgs.some((o) => o.name.includes('Enable India')) && karnatakaOrgs.some((o) => o.name.includes('APD')), 'State filter "Karnataka" returns Karnataka organizations');
assert(karnatakaOrgs.some((o) => o.state === 'All India'), 'All India national helplines appear for state-specific searches');

// Case 4: Category filter 'Employment'
const employmentOrgs = filterOrganizations(SUPPORT_ORGANIZATIONS, { category: 'Employment' });
assert(employmentOrgs.length >= 1 && employmentOrgs.some((o) => o.name === 'Enable India'), 'Category filter "Employment" returns Enable India');

// Case 5: Direct telephone number / helpline presence
assert(SUPPORT_ORGANIZATIONS.every((o) => o.phone && typeof o.phone === 'string'), 'All support organizations have valid contact telephone / helpline numbers');

console.log(`\n=== ALL TESTS COMPLETED: ${passed} PASSED, ${failed} FAILED ===\n`);
if (failed > 0) process.exit(1);
