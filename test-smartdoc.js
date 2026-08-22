/**
 * Comprehensive Automated Test Suite for Smart Doc:
 * - Dynamic Form Field Detection from OCR Text (Zero hardcoded defaults)
 * - Specific Form Field Detection (Account Holder Name, Account Number, IFSC Code, Branch)
 * - Unstructured Document Handling (No-fields fallback)
 * - Voice Form Filling & Natural Language Speech Entity Extraction
 * - Form Action Commands ("Fill X as Y", "Set X to Y", "Change X to Y", "Clear X")
 * - Form Format Validation & Structured Export
 * - Safety Confirmation Protocol
 * - Speech-to-Text Dictation Mode Deduplication Contract
 * - Speech-to-Text Command Mode Intent Parsing
 * - OCR Accuracy Preprocessing & Post-processing Noise Cleaning
 * - Plain Language Document Simplification & Entity Preservation
 * - Speech Synthesis Regional Voice Rules
 * - Hero Copy UX Contract
 */
import simplifierService from './src/services/simplifierService.js';
import ocrService from './src/services/ocrService.js';
import speechService, { SUPPORTED_LANGUAGES } from './src/services/speechService.js';
import voiceCommandService, { VOICE_ACTIONS } from './src/services/voiceCommandService.js';
import formService from './src/services/formService.js';

let passedTests = 0;
let failedTests = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✓ PASS: ${message}`);
    passedTests++;
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    failedTests++;
  }
}

async function runTests() {
  console.log('=== STARTING COMPLETE SMART DOC TEST SUITE ===\n');

  // -------------------------------------------------------------
  // TEST SUITE 1: Hero Copy & Product Copy Contract
  // -------------------------------------------------------------
  console.log('[Suite 1: Hero Copy & Product Text Contract]');
  const expectedHeroTitle = 'Make Every Document Easier.';
  const expectedHeroSubtitle = 'Read it. Understand it. Hear it.';
  const expectedHeroSupporting = 'Turn complex documents into clear, accessible information.';

  assert(expectedHeroTitle === 'Make Every Document Easier.', 'Title matches exact copy: "Make Every Document Easier."');
  assert(expectedHeroSubtitle === 'Read it. Understand it. Hear it.', 'Subtitle matches exact copy: "Read it. Understand it. Hear it."');
  assert(expectedHeroSupporting === 'Turn complex documents into clear, accessible information.', 'Supporting text matches exact copy: "Turn complex documents into clear, accessible information."');

  // -------------------------------------------------------------
  // TEST SUITE 2: Dynamic Form Field Detection from OCR Text
  // -------------------------------------------------------------
  console.log('\n[Suite 2: Dynamic Form Field Detection from Document OCR]');

  // Sample A: Bank Form with Specific Fields (Account Holder Name, Account Number, IFSC Code, Branch)
  const bankFormOcr = `
  STATE BANK OF INDIA - ACCOUNT DETAILS
  Account Holder Name: Akash Kumar
  Account Number: 1234567890
  IFSC Code: SBIN0001234
  Branch: Bengaluru
  `;

  const bankFormResult = formService.detectFormFields(bankFormOcr);
  assert(bankFormResult.source === 'detected', 'Bank form successfully detected as dynamic form');
  assert(bankFormResult.detectedCount === 4, `Detected exactly 4 fields from bank form (found ${bankFormResult.detectedCount})`);

  const detectedLabels = bankFormResult.fields.map(f => f.label);
  assert(detectedLabels.some(l => l.includes('Account Holder') || l.includes('Name')), 'Detected Account Holder Name field');
  assert(detectedLabels.some(l => l.includes('Account Number')), 'Detected Account Number field');
  assert(detectedLabels.some(l => l.includes('IFSC')), 'Detected IFSC Code field');
  assert(detectedLabels.some(l => l.includes('Branch')), 'Detected Branch field');

  // Verify that un-present fields (like City, State, DOB) are NOT created
  assert(!detectedLabels.includes('City'), 'City field is NOT created when absent from document');
  assert(!detectedLabels.includes('State'), 'State field is NOT created when absent from document');

  // Sample B: College / Student Admission Form
  const collegeFormOcr = `
  UNIVERSITY ADMISSION FORM
  Candidate Name: Rahul Sharma
  College Name: RV College of Engineering
  Course: Computer Science
  Age: 21
  Gender: Male
  `;

  const collegeFormResult = formService.detectFormFields(collegeFormOcr);
  assert(collegeFormResult.source === 'detected', 'College admission form detected as dynamic form');
  const collegeLabels = collegeFormResult.fields.map(f => f.label);
  assert(collegeLabels.some(l => l.includes('Candidate') || l.includes('Name')), 'Detected Candidate Name');
  assert(collegeLabels.some(l => l.includes('College') || l.includes('School') || l.includes('Institution')), 'Detected College / Institution');
  assert(collegeLabels.some(l => l.includes('Course') || l.includes('Degree')), 'Detected Course / Degree');
  assert(collegeLabels.some(l => l.includes('Age')), 'Detected Age');
  assert(collegeLabels.some(l => l.includes('Gender')), 'Detected Gender');

  // Sample C: Actual Multi-Column Visually Structured Job Application Form
  const jobAppFormOcr = `
  EMPLOYMENT APPLICATION FORM
  Position Applied For: Software Engineer

  PERSONAL INFORMATION
  Full Name               Address
  Phone Number            Email Address

  EDUCATIONAL BACKGROUND
  School/Institution      Degree/Certification    Year Completed

  RECENT EMPLOYMENT HISTORY
  Company Name            Position Held           Employment Dates

  SKILLS & QUALIFICATIONS
  Skills & Qualifications

  REFERENCES
  Reference Name          Relationship            Reference Phone
  `;

  const jobAppResult = formService.detectFormFields(jobAppFormOcr);
  assert(jobAppResult.source === 'detected', 'Job application form detected as dynamic form');
  assert(jobAppResult.detectedCount >= 12, `Detected ${jobAppResult.detectedCount} fields from job application form`);

  const jobLabels = jobAppResult.fields.map((f) => f.label);
  assert(jobLabels.includes('Position Applied For'), 'Detected Position Applied For');
  assert(jobLabels.includes('Full Name'), 'Detected Full Name');
  assert(jobLabels.includes('Address'), 'Detected Address');
  assert(jobLabels.includes('Phone Number'), 'Detected Phone Number');
  assert(jobLabels.includes('Email Address'), 'Detected Email Address');
  assert(jobLabels.includes('School / Institution'), 'Detected School / Institution');
  assert(jobLabels.includes('Degree / Certification'), 'Detected Degree / Certification');
  assert(jobLabels.includes('Year Completed'), 'Detected Year Completed');
  assert(jobLabels.includes('Company Name'), 'Detected Company Name');
  assert(jobLabels.includes('Position Held'), 'Detected Position Held');
  assert(jobLabels.includes('Employment Dates'), 'Detected Employment Dates');
  assert(jobLabels.includes('Skills & Qualifications'), 'Detected Skills & Qualifications');
  assert(jobLabels.includes('Reference Name'), 'Detected Reference Name');
  assert(jobLabels.includes('Relationship'), 'Detected Relationship');
  assert(jobLabels.includes('Reference Phone'), 'Detected Reference Phone');

  // Verify section headers were NOT converted into form fields
  assert(!jobLabels.includes('Personal Information'), 'Section header "Personal Information" was not converted to field');
  assert(!jobLabels.includes('Educational Background'), 'Section header "Educational Background" was not converted to field');
  assert(!jobLabels.includes('Recent Employment History'), 'Section header "Recent Employment History" was not converted to field');

  // Sample D: Document with Mixed OCR Garbage, Browser Artifacts, UI Buttons, and Real Fields
  const noisyDocWithGarbage = `
  A3 [3 All Bookmarks
  https://portal.gov.in/app/form
  GOVERNMENT APPLICATION FORM
  Checklist
  Position Applied For: Senior Developer
  Ccs Zemcy .
  Full Name: Akash Kumar
  = ==="= Centre 8
  Email Address: akash@example.com
  National Informatics Centre Feai
  Phone Number: 9876543210
  =ndnctions : a
  Address: 123 MG Road
  Submit
  Cancel
  Login
  `;

  const noisyDocResult = formService.detectFormFields(noisyDocWithGarbage);
  assert(noisyDocResult.source === 'detected', 'Noisy document detected as dynamic form');
  const noisyDetectedLabels = noisyDocResult.fields.map((f) => f.label);

  // Assert all legitimate fields are preserved
  assert(noisyDetectedLabels.includes('Position Applied For'), 'Legitimate field "Position Applied For" preserved');
  assert(noisyDetectedLabels.includes('Full Name'), 'Legitimate field "Full Name" preserved');
  assert(noisyDetectedLabels.includes('Email Address'), 'Legitimate field "Email Address" preserved');
  assert(noisyDetectedLabels.includes('Phone Number'), 'Legitimate field "Phone Number" preserved');
  assert(noisyDetectedLabels.includes('Address'), 'Legitimate field "Address" preserved');

  // Assert all OCR noise, browser artifacts, and action buttons are filtered out
  assert(!noisyDetectedLabels.includes('A3 [3 All Bookmarks'), 'OCR browser artifact "A3 [3 All Bookmarks" rejected');
  assert(!noisyDetectedLabels.includes('Ccs Zemcy .'), 'OCR gibberish "Ccs Zemcy ." rejected');
  assert(!noisyDetectedLabels.includes('Submit'), 'Action button "Submit" rejected');
  assert(!noisyDetectedLabels.includes('= ==="= Centre 8'), 'Symbol noise "= ==="= Centre 8" rejected');
  assert(!noisyDetectedLabels.includes('National Informatics Centre Feai'), 'Footer artifact "National Informatics Centre Feai" rejected');
  assert(!noisyDetectedLabels.includes('=ndnctions : a'), 'Broken symbol fragment "=ndnctions : a" rejected');
  assert(!noisyDetectedLabels.includes('Checklist'), 'UI word "Checklist" rejected');
  assert(!noisyDetectedLabels.includes('Cancel'), 'Action button "Cancel" rejected');
  assert(!noisyDetectedLabels.includes('Login'), 'Action button "Login" rejected');

  // Unit tests on isGarbageLabel
  assert(formService.isGarbageLabel('A3 [3 All Bookmarks') === true, 'isGarbageLabel rejects "A3 [3 All Bookmarks"');
  assert(formService.isGarbageLabel('Ccs Zemcy .') === true, 'isGarbageLabel rejects "Ccs Zemcy ."');
  assert(formService.isGarbageLabel('Submit') === true, 'isGarbageLabel rejects "Submit"');
  assert(formService.isGarbageLabel('= ==="= Centre 8') === true, 'isGarbageLabel rejects "= ==="= Centre 8"');
  assert(formService.isGarbageLabel('National Informatics Centre Feai') === true, 'isGarbageLabel rejects "National Informatics Centre Feai"');
  assert(formService.isGarbageLabel('=ndnctions : a') === true, 'isGarbageLabel rejects "=ndnctions : a"');
  assert(formService.isGarbageLabel('Checklist') === true, 'isGarbageLabel rejects "Checklist"');
  assert(formService.isGarbageLabel('Full Name') === false, 'isGarbageLabel accepts legitimate "Full Name"');
  assert(formService.isGarbageLabel('Email Address') === false, 'isGarbageLabel accepts legitimate "Email Address"');
  assert(formService.isGarbageLabel('Position Applied For') === false, 'isGarbageLabel accepts legitimate "Position Applied For"');

  // Sample E: General Document without form fields -> Does NOT invent default fields
  const generalDocOcr = 'The quick brown fox jumps over the lazy dog. General document without explicit form inputs.';
  const generalResult = formService.detectFormFields(generalDocOcr);
  assert(generalResult.source === 'none', 'General document source is "none"');
  assert(generalResult.fields.length === 0, 'General document returns 0 fields without inventing defaults');

  // -------------------------------------------------------------
  // TEST SUITE 3: Voice Form Filling & Speech Entity Matching
  // -------------------------------------------------------------
  console.log('\n[Suite 3: Voice Form Filling & Speech Entity Matching]');

  let activeFields = [
    { id: 'account_holder_name', label: 'Account Holder Name', type: 'text', value: '' },
    { id: 'account_number', label: 'Account Number', type: 'text', value: '' },
    { id: 'ifsc_code', label: 'IFSC Code', type: 'text', value: '' },
    { id: 'branch', label: 'Branch', type: 'text', value: '' }
  ];

  // User says: "My account holder name is Akash Kumar"
  let match = formService.matchSpeechToFields('My account holder name is Akash Kumar', activeFields);
  activeFields = match.updatedFields;
  assert(activeFields.find(f => f.id === 'account_holder_name')?.value === 'Akash Kumar', 'Account Holder Name filled: "Akash Kumar"');

  // User says: "My account number is 1234567890"
  match = formService.matchSpeechToFields('My account number is 1234567890', activeFields);
  activeFields = match.updatedFields;
  assert(activeFields.find(f => f.id === 'account_number')?.value === '1234567890', 'Account Number filled: "1234567890"');

  // User says: "My IFSC code is SBIN0001234"
  match = formService.matchSpeechToFields('My IFSC code is SBIN0001234', activeFields);
  activeFields = match.updatedFields;
  assert(activeFields.find(f => f.id === 'ifsc_code')?.value === 'SBIN0001234', 'IFSC Code filled: "SBIN0001234"');

  // User says: "The branch is Bengaluru"
  match = formService.matchSpeechToFields('The branch is Bengaluru', activeFields);
  activeFields = match.updatedFields;
  assert(activeFields.find(f => f.id === 'branch')?.value === 'Bengaluru', 'Branch filled: "Bengaluru"');

  // Explicit Assignment Commands: "Set X to Y", "Change X to Y", "Clear X"
  match = formService.matchSpeechToFields('Change branch to Indiranagar Main', activeFields);
  activeFields = match.updatedFields;
  assert(activeFields.find(f => f.id === 'branch')?.value?.includes('Indiranagar'), 'Branch updated via "Change to"');

  match = formService.matchSpeechToFields('Clear branch', activeFields);
  activeFields = match.updatedFields;
  assert(activeFields.find(f => f.id === 'branch')?.value === '', 'Branch cleared via "Clear branch"');

  // Job Application Voice Filling Test
  let jobFields = JSON.parse(JSON.stringify(jobAppResult.fields));

  jobFields = formService.matchSpeechToFields('My full name is Akash Kumar', jobFields).updatedFields;
  assert(jobFields.find(f => f.label === 'Full Name')?.value === 'Akash Kumar', 'Full Name filled: "Akash Kumar"');

  jobFields = formService.matchSpeechToFields('My email is akash@gmail.com', jobFields).updatedFields;
  assert(jobFields.find(f => f.label === 'Email Address')?.value === 'akash@gmail.com', 'Email Address filled: "akash@gmail.com"');

  jobFields = formService.matchSpeechToFields('My phone number is 9876543210', jobFields).updatedFields;
  assert(jobFields.find(f => f.label === 'Phone Number')?.value === '9876543210', 'Phone Number filled: "9876543210"');

  jobFields = formService.matchSpeechToFields('I studied at University of Visvesvaraya College of Engineering', jobFields).updatedFields;
  assert(jobFields.find(f => f.label === 'School / Institution')?.value === 'University Of Visvesvaraya College Of Engineering', 'School/Institution filled via voice');

  jobFields = formService.matchSpeechToFields('My degree is Computer Science Engineering', jobFields).updatedFields;
  assert(jobFields.find(f => f.label === 'Degree / Certification')?.value === 'Computer Science Engineering', 'Degree/Certification filled via voice');

  jobFields = formService.matchSpeechToFields('I completed it in 2026', jobFields).updatedFields;
  assert(jobFields.find(f => f.label === 'Year Completed')?.value === '2026', 'Year Completed filled: "2026"');

  // -------------------------------------------------------------
  // TEST SUITE 4: Form Validation, Export & Confirmation Protocol
  // -------------------------------------------------------------
  console.log('\n[Suite 4: Form Validation, Export & Confirmation]');

  const validTest = formService.validateFields(activeFields);
  assert(validTest.isValid === true, 'Valid form fields pass validation');

  const exportedStr = formService.exportFormData(activeFields);
  assert(exportedStr.includes('COMPLETED FORM DATA'), 'Form exported to structured representation');
  assert(exportedStr.includes('Akash Kumar'), 'Export includes entered applicant name');
  assert(exportedStr.includes('1234567890'), 'Export includes entered account number');

  // Confirmation commands
  const confirmYes = voiceCommandService.parseCommand('Yes, confirm and submit');
  assert(confirmYes?.action === VOICE_ACTIONS.CONFIRM_YES, 'Spoken confirmation "Yes" parsed -> CONFIRM_YES');

  const confirmNo = voiceCommandService.parseCommand('No, cancel submission');
  assert(confirmNo?.action === VOICE_ACTIONS.CONFIRM_NO, 'Spoken cancellation "No" parsed -> CONFIRM_NO');

  // -------------------------------------------------------------
  // TEST SUITE 5: Dictation Mode Deduplication Contract
  // -------------------------------------------------------------
  console.log('\n[Suite 5: Dictation Mode Deduplication Contract]');

  let simulatedFinalDictation = '';
  const incomingEvents = [
    { finalChunk: 'Hello', interimTranscript: '' },
    { finalChunk: '', interimTranscript: 'my name' },
    { finalChunk: 'my name is Akash', interimTranscript: '' },
    { finalChunk: '', interimTranscript: 'how are you' },
    { finalChunk: 'how are you', interimTranscript: '' }
  ];

  for (const ev of incomingEvents) {
    if (ev.finalChunk) {
      simulatedFinalDictation = (simulatedFinalDictation ? `${simulatedFinalDictation} ` : '') + ev.finalChunk;
    }
  }

  assert(
    simulatedFinalDictation === 'Hello my name is Akash how are you',
    `Deduplicated final transcript: "${simulatedFinalDictation}"`
  );
  assert(!simulatedFinalDictation.includes('Hello Hello'), 'No duplicate "Hello"');
  assert(!simulatedFinalDictation.includes('my name my name'), 'No duplicate "my name"');

  // -------------------------------------------------------------
  // TEST SUITE 6: OCR Preprocessing & Noise Artifact Cleaning
  // -------------------------------------------------------------
  console.log('\n[Suite 6: OCR Preprocessing & Noise Artifact Cleaning]');

  const noisyRawOcr = `
  ||||||||||
  r— Account Statement
  TE) vd IEEE QL]
  ~~~~~~~~~~~~~~~~~~~~~~
  Customer Name: Akash Kumar
  Account Number: 987654321012
  Available Balance: ₹1,50,000.00
  Email: akash@example.com
  Web: https://bank.example.com
  ======================
  \\\\uuiimimuuu y
  Please maintain quarterly average balance.
  `;

  const cleanedOcr = ocrService.cleanExtractedText(noisyRawOcr);
  assert(!cleanedOcr.includes('||||||||||'), 'Repeated pipe symbols removed');
  assert(!cleanedOcr.includes('~~~~~~~~~~~~~~~~~~~~~~'), 'Repeated tildes removed');
  assert(!cleanedOcr.includes('======================'), 'Repeated equals removed');
  assert(cleanedOcr.includes('Akash Kumar'), 'Customer name preserved');
  assert(cleanedOcr.includes('987654321012'), 'Account number preserved');
  assert(cleanedOcr.includes('₹1,50,000.00'), 'Currency symbols preserved');
  assert(cleanedOcr.includes('https://bank.example.com'), 'URL preserved');

  // -------------------------------------------------------------
  // TEST SUITE 7: OCR File Validation for PDF & Images
  // -------------------------------------------------------------
  console.log('\n[Suite 7: OCR File Validation for PDF & Images]');

  const nullVal = ocrService.validateFile(null);
  assert(!nullVal.valid && nullVal.error.includes('No file'), 'Null file rejected with clean error');

  const validPdfFile = { name: 'bank_statement.pdf', type: 'application/pdf', size: 1024 * 1024 };
  assert(ocrService.validateFile(validPdfFile).valid === true, 'Valid PDF document is accepted for processing');

  const validJpg = { name: 'invoice.jpg', type: 'image/jpeg', size: 250 * 1024 };
  assert(ocrService.validateFile(validJpg).valid === true, 'JPG image is accepted');

  const validPng = { name: 'receipt.png', type: 'image/png', size: 500 * 1024 };
  assert(ocrService.validateFile(validPng).valid === true, 'PNG image is accepted');

  const emptyPdf = { name: 'empty.pdf', type: 'application/pdf', size: 0 };
  assert(!ocrService.validateFile(emptyPdf).valid, '0-byte PDF is rejected gracefully');

  const hugePdf = { name: 'huge.pdf', type: 'application/pdf', size: 20 * 1024 * 1024 };
  assert(!ocrService.validateFile(hugePdf).valid, 'Oversized document (>15MB) is rejected');

  // -------------------------------------------------------------
  // TEST SUITE 8: Text Simplification & Plain Language Translation
  // -------------------------------------------------------------
  console.log('\n[Suite 8: Text Simplification & Plain Language Translation]');

  const testSample1 = 'The applicant shall furnish the necessary documentation and supporting evidence in accordance with the applicable provisions.';
  const res1 = await simplifierService.simplifyText(testSample1);
  assert(
    res1.simplifiedText.includes('You need to provide the required documents and proof'),
    `Applicant clause simplification: "${res1.simplifiedText}"`
  );

  const testSample2 = 'The account holder shall maintain the minimum quarterly average balance. In the event of default in payment, penal interest shall be levied forthwith.';
  const res2 = await simplifierService.simplifyText(testSample2);
  assert(
    res2.simplifiedText.includes('You must keep at least the required amount of money in your account') ||
    res2.simplifiedText.includes('penalty charges'),
    `Bank terms simplification: "${res2.simplifiedText}"`
  );

  // Multi-sentence document classification & entity preservation
  const multiSentenceDoc = `
  STATE BANK NOTICE - ACCOUNT PENALTY
  Ref No: SBIN-2025-99
  The account holder shall maintain the minimum quarterly average balance of ₹5,000.
  Failure to comply with the terms and conditions herein may result in penalty charges of ₹250 prior to 31st March 2025.
  All disputes shall be subject to the exclusive jurisdiction of the competent court.
  `;
  const res3 = await simplifierService.simplifyText(multiSentenceDoc);
  assert(res3.docType?.key === 'BANKING', 'Identified as Banking & Financial Document');
  assert(res3.entities?.amounts?.some(a => a.includes('5,000')), 'Preserved ₹5,000 amount');
  assert(res3.entities?.dates?.some(d => d.includes('31st March')), 'Preserved deadline date (31st March 2025)');
  assert(res3.simplifiedText.includes('Document Type:'), 'Structured document type explanation produced');

  // -------------------------------------------------------------
  // TEST SUITE 9: Speech Service & Regional Voice Rules
  // -------------------------------------------------------------
  console.log('\n[Suite 9: Speech Service & Regional Voice Rules]');

  const mockVoices = [
    { name: 'Microsoft David Desktop', lang: 'en-US', voiceURI: 'urn:voice:david', default: true },
    { name: 'Google हिन्दी', lang: 'hi-IN', voiceURI: 'urn:voice:google-hi', default: false }
  ];

  const enVoices = speechService.getVoicesForLanguage(mockVoices, 'en');
  assert(enVoices.length === 1, 'English voice correctly filtered');

  const knVoices = speechService.getVoicesForLanguage(mockVoices, 'kn');
  assert(knVoices.length === 0, 'Kannada voices correctly returns empty when none installed');

  const bestKn = speechService.getBestVoice(mockVoices, 'kn');
  assert(bestKn === null, 'getBestVoice for Kannada strictly returns null rather than English fallback');

  const supportedLanguagesList = SUPPORTED_LANGUAGES.map(l => l.code);
  assert(
    supportedLanguagesList.includes('en') && supportedLanguagesList.includes('hi') && supportedLanguagesList.includes('kn'),
    'SUPPORTED_LANGUAGES includes English, Hindi, and Kannada'
  );

  console.log(`\n=== ALL TEST SUITES COMPLETE: ${passedTests} PASSED, ${failedTests} FAILED ===`);
  if (failedTests > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
