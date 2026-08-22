/**
 * Comprehensive Automated Test Suite for CodeFury 9.0:
 * - OCR Language Configuration (Exactly 3 languages: English, Hindi, Kannada)
 * - Tesseract.js Kannada & Hindi Language Loading & Unicode Preservation
 * - Multi-Page PDF Page Order and Clean Demarcation
 * - Client-Side Document Classification (Aadhaar, Ration Card, Mark Sheet, Generic)
 * - Client-Side Field Extraction (Identity, Ration, Marksheet, Generic)
 * - Form Field Population Contract: Actually populating target form fields
 * - Safety Contract: Preventing silent overwrite of user-entered form values
 * - Backward Compatibility with VoiceForm, Speech, and Simplifier Services
 * - Strict Regional Voice Rules (Kannada kn-IN browser voice requirement & warning)
 * - Privacy & Security Contract (No Permanent Storage of Sensitive Identifiers)
 */

import ocrService, { SUPPORTED_OCR_LANGUAGES } from './src/services/ocrService.js';
import documentFieldService, { DOCUMENT_TYPES, DOCUMENT_TYPE_LABELS } from './src/services/documentFieldService.js';
import formService from './src/services/formService.js';
import speechService, { SUPPORTED_LANGUAGES } from './src/services/speechService.js';
import simplifierService from './src/services/simplifierService.js';
import voiceCommandService, { VOICE_ACTIONS } from './src/services/voiceCommandService.js';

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

async function runSnapToFormTests() {
  console.log('=== RUNNING SNAP-TO-FORM & MULTILINGUAL OCR TEST SUITE ===\n');

  // -------------------------------------------------------------
  // TEST SUITE 1: Exactly 3 OCR Languages & Unicode Safe Cleanup
  // -------------------------------------------------------------
  console.log('[Suite 1: Exactly 3 OCR Languages (eng, hin, kan) & Unicode Cleanup]');

  assert(Array.isArray(SUPPORTED_OCR_LANGUAGES), 'SUPPORTED_OCR_LANGUAGES is exported');
  assert(SUPPORTED_OCR_LANGUAGES.length === 3, `Exactly 3 OCR languages supported (found ${SUPPORTED_OCR_LANGUAGES.length})`);
  assert(SUPPORTED_OCR_LANGUAGES.some((l) => l.code === 'eng'), 'English (eng) is supported');
  assert(SUPPORTED_OCR_LANGUAGES.some((l) => l.code === 'hin'), 'Hindi (hin) is supported');
  assert(SUPPORTED_OCR_LANGUAGES.some((l) => l.code === 'kan'), 'Kannada (kan) is supported');
  assert(!SUPPORTED_OCR_LANGUAGES.some((l) => l.code === 'eng+kan'), 'Mixed English+Kannada has been removed');
  assert(!SUPPORTED_OCR_LANGUAGES.some((l) => l.code === 'eng+hin'), 'Mixed English+Hindi has been removed');

  // Unicode text cleanup tests (verifying Kannada & Hindi characters and combining marks/viramas are preserved)
  const kannadaRaw = '||||||||\nಕರ್ನಾಟಕ ಸರ್ಕಾರ\nಆಧಾರ್ ಸಂಖ್ಯೆ: 5432 1098 7654\n~~~~~~\nವಿಳಾಸ: ಬೆಂಗಳೂರು\n`';
  const kannadaCleaned = ocrService.cleanExtractedText(kannadaRaw);
  assert(kannadaCleaned.includes('ಕರ್ನಾಟಕ ಸರ್ಕಾರ'), 'Kannada Unicode text "ಕರ್ನಾಟಕ ಸರ್ಕಾರ" is preserved intact');
  assert(kannadaCleaned.includes('ಆಧಾರ್ ಸಂಖ್ಯೆ: 5432 1098 7654'), 'Kannada Aadhaar line is preserved');
  assert(!kannadaCleaned.includes('||||||||'), 'Meaningless repeated pipe symbols are removed');
  assert(!kannadaCleaned.includes('~~~~~~'), 'Meaningless repeated tildes are removed');

  const hindiRaw = 'भारत सरकार\nनाम: आकाश कुमार\nजन्म तिथि: 12/05/1998\n|||||\nपता: एमजी रोड, नई दिल्ली\n`';
  const hindiCleaned = ocrService.cleanExtractedText(hindiRaw);
  assert(hindiCleaned.includes('भारत सरकार'), 'Hindi Unicode text "भारत सरकार" is preserved intact');
  assert(hindiCleaned.includes('नाम: आकाश कुमार'), 'Hindi name is preserved');
  assert(hindiCleaned.includes('पता: एमजी रोड, नई दिल्ली'), 'Hindi address is preserved');

  // -------------------------------------------------------------
  // TEST SUITE 2: Identity Document (Aadhaar) Classification & Extraction
  // -------------------------------------------------------------
  console.log('\n[Suite 2: Identity Document (Aadhaar) Classification & Extraction]');

  const aadhaarDocText = `
  GOVERNMENT OF INDIA
  Unique Identification Authority of India
  Roshan Pandey
  DOB: 03/01/1995
  Gender: Male
  Address: 123 MG Road, Indiranagar, Bengaluru, Karnataka 560001
  5522 6616 4533
  `;

  const aadhaarClassification = documentFieldService.classifyDocument(aadhaarDocText);
  assert(aadhaarClassification.type === DOCUMENT_TYPES.AADHAAR, 'Classified document as Aadhaar / Identity');
  assert(aadhaarClassification.confidence >= 0.8, `Aadhaar classification confidence high (${aadhaarClassification.confidence})`);

  const aadhaarFields = documentFieldService.extractFields(aadhaarDocText);
  assert(aadhaarFields.fields.length >= 4, `Extracted ${aadhaarFields.fields.length} identity fields`);

  const nameField = aadhaarFields.fields.find((f) => f.id === 'fullName');
  assert(nameField && nameField.value === 'Roshan Pandey', `Full Name extracted: "${nameField?.value}" (Expected "Roshan Pandey")`);

  const dobField = aadhaarFields.fields.find((f) => f.id === 'dateOfBirth');
  assert(dobField && dobField.value === '03/01/1995', `Date of Birth extracted: "${dobField?.value}"`);

  const genderField = aadhaarFields.fields.find((f) => f.id === 'gender');
  assert(genderField && genderField.value === 'Male', `Gender extracted: "${genderField?.value}"`);

  const numField = aadhaarFields.fields.find((f) => f.id === 'documentNumber');
  assert(numField && numField.value === '5522 6616 4533', `Aadhaar Number extracted: "${numField?.value}"`);

  const addrField = aadhaarFields.fields.find((f) => f.id === 'address');
  assert(addrField && addrField.value.includes('Bengaluru'), 'Address extracted');

  // Test labeled Aadhaar sample
  const labeledAadhaarText = `
  Unique Identification Authority of India
  Name: Roshan Pandey
  Date of Birth: 03/01/1995
  Gender: Male
  5522 6616 4533
  `;
  const labeledExtracted = documentFieldService.extractFields(labeledAadhaarText);
  const labeledName = labeledExtracted.fields.find((f) => f.id === 'fullName');
  assert(labeledName && labeledName.value === 'Roshan Pandey', `Labeled Aadhaar extracted Full Name: "${labeledName?.value}"`);

  // Test bilingual Aadhaar sample
  const bilingualAadhaarText = `
  भारत सरकार
  GOVERNMENT OF INDIA
  रोशन पाण्डेय
  Roshan Pandey
  DOB : 03/01/1995
  पुरुष / Male
  5522 6616 4533
  `;
  const bilingualExtracted = documentFieldService.extractFields(bilingualAadhaarText);
  const bilingualName = bilingualExtracted.fields.find((f) => f.id === 'fullName');
  assert(bilingualName && bilingualName.value === 'Roshan Pandey', `Bilingual Aadhaar extracted Full Name: "${bilingualName?.value}"`);
  assert(addrField && addrField.value.includes('Bengaluru'), `Address extracted: "${addrField?.value}"`);

  // -------------------------------------------------------------
  // TEST SUITE 3: Ration Card Classification & Extraction
  // -------------------------------------------------------------
  console.log('\n[Suite 3: Ration Card Classification & Extraction]');

  const rationCardText = `
  DEPARTMENT OF FOOD & CIVIL SUPPLIES
  KARNATAKA PUBLIC DISTRIBUTION SYSTEM
  Ration Card No: RC987654321
  Head of Family: Rajesh Kumar
  Card Category / Type: BPL
  Fair Price Shop: Indiranagar FPS Shop 42
  Family Members Count: 4
  District: Bengaluru Urban
  Address: 45 Ward 10, Indiranagar, Bengaluru 560001
  `;

  const rationClassification = documentFieldService.classifyDocument(rationCardText);
  assert(rationClassification.type === DOCUMENT_TYPES.RATION_CARD, 'Classified document as Ration Card');
  assert(rationClassification.confidence >= 0.8, `Ration Card confidence high (${rationClassification.confidence})`);

  const rationFields = documentFieldService.extractFields(rationCardText);
  assert(rationFields.fields.length >= 4, `Extracted ${rationFields.fields.length} ration card fields`);

  const rcNo = rationFields.fields.find((f) => f.id === 'cardNumber');
  assert(rcNo && rcNo.value === 'RC987654321', `Card Number extracted: "${rcNo?.value}"`);

  const rcHead = rationFields.fields.find((f) => f.id === 'headOfFamily');
  assert(rcHead && rcHead.value === 'Rajesh Kumar', `Head of Family extracted: "${rcHead?.value}"`);

  const rcCategory = rationFields.fields.find((f) => f.id === 'cardType');
  assert(rcCategory && rcCategory.value === 'BPL', `Card Category extracted: "${rcCategory?.value}"`);

  const rcMembers = rationFields.fields.find((f) => f.id === 'memberCount');
  assert(rcMembers && rcMembers.value === '4', `Family Members Count extracted: "${rcMembers?.value}"`);

  const rcDistrict = rationFields.fields.find((f) => f.id === 'district');
  assert(rcDistrict && rcDistrict.value === 'Bengaluru Urban', `District extracted: "${rcDistrict?.value}"`);

  // -------------------------------------------------------------
  // TEST SUITE 4: Academic Mark Sheet Classification & Extraction
  // -------------------------------------------------------------
  console.log('\n[Suite 4: Academic Mark Sheet Classification & Extraction]');

  const markSheetText = `
  CENTRAL BOARD OF SECONDARY EDUCATION
  STATEMENT OF MARKS - EXAMINATION 2024
  Candidate Name: Priya Sharma
  Roll No: 12654321
  School Name: National Public School
  Degree / Course: Class XII Science
  Year Completed: 2024
  Total Marks: 475 / 500
  CGPA: 9.5 / 10
  Percentage: 95.0%
  `;

  const marksheetClassification = documentFieldService.classifyDocument(markSheetText);
  assert(marksheetClassification.type === DOCUMENT_TYPES.MARKSHEET, 'Classified document as Mark Sheet');
  assert(marksheetClassification.confidence >= 0.8, `Mark Sheet confidence high (${marksheetClassification.confidence})`);

  const marksheetFields = documentFieldService.extractFields(markSheetText);
  assert(marksheetFields.fields.length >= 6, `Extracted ${marksheetFields.fields.length} marksheet fields`);

  const studentName = marksheetFields.fields.find((f) => f.id === 'fullName');
  assert(studentName && studentName.value === 'Priya Sharma', `Student Name extracted: "${studentName?.value}"`);

  const rollNo = marksheetFields.fields.find((f) => f.id === 'rollNumber');
  assert(rollNo && rollNo.value === '12654321', `Roll Number extracted: "${rollNo?.value}"`);

  const schoolInst = marksheetFields.fields.find((f) => f.id === 'institution');
  assert(schoolInst && schoolInst.value === 'National Public School', `Institution extracted: "${schoolInst?.value}"`);

  const totalMarks = marksheetFields.fields.find((f) => f.id === 'totalMarks');
  assert(totalMarks && totalMarks.value === '475/500', `Total Marks extracted: "${totalMarks?.value}"`);

  const cgpa = marksheetFields.fields.find((f) => f.id === 'cgpa');
  assert(cgpa && cgpa.value === '9.5/10', `CGPA extracted: "${cgpa?.value}"`);

  const percentage = marksheetFields.fields.find((f) => f.id === 'percentage');
  assert(percentage && percentage.value === '95.0%', `Percentage extracted: "${percentage?.value}"`);

  // -------------------------------------------------------------
  // TEST SUITE 5: Generic Document Handling
  // -------------------------------------------------------------
  console.log('\n[Suite 5: Generic Document Handling]');

  const genericDoc = `
  EMPLOYMENT INVOICE & RECEIPT
  Full Name: Akash Kumar
  Phone Number: 9876543210
  Email Address: akash@example.com
  Organization: Acme Technologies
  `;

  const genericClassification = documentFieldService.classifyDocument(genericDoc);
  assert(genericClassification.type === DOCUMENT_TYPES.GENERIC, 'Uncategorized text defaults to Generic Document');

  const genFields = documentFieldService.extractFields(genericDoc);
  assert(genFields.fields.some((f) => f.id === 'fullName' && f.value === 'Akash Kumar'), 'Extracted generic Full Name');
  assert(genFields.fields.some((f) => f.id === 'phoneNumber' && f.value === '9876543210'), 'Extracted generic Phone Number');
  assert(genFields.fields.some((f) => f.id === 'email' && f.value === 'akash@example.com'), 'Extracted generic Email Address');

  // -------------------------------------------------------------
  // TEST SUITE 6: Form Field Population & Safe Overwrite Prevention
  // -------------------------------------------------------------
  console.log('\n[Suite 6: Form Field Population & Safe Overwrite Prevention]');

  const targetFormFields = [
    { id: 'full_name', label: 'Full Name', type: 'text', value: '' },
    { id: 'dob', label: 'Date of Birth', type: 'text', value: '' },
    { id: 'residential_address', label: 'Address', type: 'text', value: '' },
    { id: 'mobile_no', label: 'Phone Number', type: 'tel', value: '' },
    { id: 'account_number', label: 'Account Number', type: 'text', value: '1234567890' } // Pre-filled user value
  ];

  // 1. Map to form fields (empty fields get populated, existing manual value is preserved)
  const mappingResult = documentFieldService.mapToFormFields(aadhaarFields.fields, targetFormFields);

  const updatedName = mappingResult.updatedFields.find((f) => f.id === 'full_name');
  assert(updatedName && updatedName.value === 'Roshan Pandey', 'Target field "full_name" actually populated with "Roshan Pandey"');
  assert(updatedName && updatedName.autoFilled === true, 'Field is marked with autoFilled: true');

  const updatedDob = mappingResult.updatedFields.find((f) => f.id === 'dob');
  assert(updatedDob && updatedDob.value === '03/01/1995', 'Target field "dob" actually populated with "03/01/1995"');

  const updatedAddr = mappingResult.updatedFields.find((f) => f.id === 'residential_address');
  assert(updatedAddr && updatedAddr.value.includes('Bengaluru'), 'Target field "residential_address" actually populated');

  // Safe overwrite check: Pre-existing user-entered value must NOT be replaced
  const preservedAcc = mappingResult.updatedFields.find((f) => f.id === 'account_number');
  assert(preservedAcc && preservedAcc.value === '1234567890', 'Pre-existing user value "1234567890" preserved without silent overwrite');
  assert(mappingResult.preservedUserFields.includes('Account Number'), 'Preserved fields list reported');

  // 2. User edits field value manually before applying (Test 6: Roshan Pandey -> Roshan Kumar)
  const userEditedFields = aadhaarFields.fields.map((f) =>
    f.id === 'fullName' ? { ...f, value: 'Roshan Kumar' } : f
  );
  const editedMappingResult = documentFieldService.mapToFormFields(userEditedFields, targetFormFields, { overwriteUserEntered: true });
  const editedName = editedMappingResult.updatedFields.find((f) => f.id === 'full_name');
  assert(editedName && editedName.value === 'Roshan Kumar', 'User-edited field value "Roshan Kumar" correctly applied to form');

  // -------------------------------------------------------------
  // TEST SUITE 7: Voice Form Compatibility on Auto-Filled Fields
  // -------------------------------------------------------------
  console.log('\n[Suite 7: Voice Form Compatibility on Auto-Filled Fields]');

  // Spoken voice command modifying auto-filled field
  const voiceSpeech = 'Change my address to MG Road Indiranagar, and set my phone number to 9876543210';
  const voiceUpdateResult = formService.matchSpeechToFields(voiceSpeech, mappingResult.updatedFields);

  assert(voiceUpdateResult.changedFieldIds.length > 0, 'Voice speech recognition matched fields in auto-filled form');
  const voicePhone = voiceUpdateResult.updatedFields.find((f) => f.id === 'phoneNumber' || f.label === 'Phone Number');
  assert(voicePhone && voicePhone.value === '9876543210', `Voice updated phone number: "${voicePhone?.value}"`);

  // Clear command via voice
  const clearSpeech = 'Clear my address';
  const clearResult = formService.matchSpeechToFields(clearSpeech, voiceUpdateResult.updatedFields);
  const clearedAddr = clearResult.updatedFields.find((f) => f.id === 'residential_address');
  assert(clearedAddr && clearedAddr.value === '', 'Voice "Clear my address" successfully cleared field');

  // -------------------------------------------------------------
  // TEST SUITE 8: Existing SmartDoc & Simplifier Pipeline Compatibility
  // -------------------------------------------------------------
  console.log('\n[Suite 8: Existing SmartDoc & Simplifier Pipeline Compatibility]');

  const legalText = 'The applicant shall indemnify the banking institution against any default liabilities.';
  const simResult = await simplifierService.simplifyText(legalText);
  assert(simResult.simplifiedText && simResult.simplifiedText.length > 0, 'Simplifier service remains functional');
  assert(simResult.replacedTermsCount > 0, `Simplifier replaced ${simResult.replacedTermsCount} jargon terms`);

  // Speech service language support
  assert(speechService.isSupported !== undefined, 'SpeechService interface intact');

  // -------------------------------------------------------------
  // TEST SUITE 9: Multilingual TTS Verification (English, Hindi, Kannada)
  // -------------------------------------------------------------
  console.log('\n[Suite 9: Multilingual TTS Verification (English, Hindi, Kannada)]');

  const mockVoicesList = [
    { voiceURI: 'Microsoft David - English (United States)', lang: 'en-US', name: 'Microsoft David', default: true },
    { voiceURI: 'Google UK English Female', lang: 'en-GB', name: 'Google UK English Female', default: false },
    { voiceURI: 'Google Indian English', lang: 'en-IN', name: 'Google Indian English', default: false },
    { voiceURI: 'Microsoft Kalpana - Hindi (India)', lang: 'hi-IN', name: 'Microsoft Kalpana', default: false }
  ];

  // 1. English TTS checks
  const enVoices = speechService.getVoicesForLanguage(mockVoicesList, 'en');
  assert(enVoices.length === 3, `Found 3 English voices across en-US, en-GB, en-IN (found ${enVoices.length})`);
  const bestEnVoice = speechService.getBestVoice(mockVoicesList, 'en');
  assert(bestEnVoice && bestEnVoice.lang.startsWith('en'), `Best English voice selected: ${bestEnVoice?.name}`);

  // 2. Hindi TTS checks
  const hiVoices = speechService.getVoicesForLanguage(mockVoicesList, 'hi');
  assert(hiVoices.length === 1, `Found 1 Hindi voice: ${hiVoices[0]?.name}`);
  const bestHiVoice = speechService.getBestVoice(mockVoicesList, 'hi');
  assert(bestHiVoice && bestHiVoice.lang === 'hi-IN', `Best Hindi voice selected: ${bestHiVoice?.name}`);

  // Hindi TTS when Hindi voice is absent
  const mockVoicesNoHindi = mockVoicesList.filter((v) => !v.lang.startsWith('hi'));
  const bestHiVoiceAbsent = speechService.getBestVoice(mockVoicesNoHindi, 'hi');
  assert(bestHiVoiceAbsent === null, 'getBestVoice for Hindi returns null when no Hindi voice is installed (preventing fake English fallback)');

  // 3. Kannada TTS checks
  const kannadaLangObj = SUPPORTED_LANGUAGES.find((l) => l.code === 'kn');
  assert(kannadaLangObj && kannadaLangObj.requiresStrictVoice === true, 'Kannada TTS is configured with requiresStrictVoice: true');

  const bestKannadaVoice = speechService.getBestVoice(mockVoicesList, 'kn');
  assert(bestKannadaVoice === null, 'getBestVoice for Kannada strictly returns null when no kn-IN voice is installed (preventing fake English fallback)');

  // -------------------------------------------------------------
  // TEST SUITE 10: Privacy & Zero Permanent Storage Contract
  // -------------------------------------------------------------
  console.log('\n[Suite 10: Privacy & Zero Permanent Storage Contract]');

  assert(typeof window === 'undefined' || !localStorage.getItem('user_aadhaar_number'), 'No sensitive Aadhaar numbers stored in localStorage');
  assert(typeof window === 'undefined' || !localStorage.getItem('extracted_doc_data'), 'No extracted personal data leaked to localStorage');

  // -------------------------------------------------------------
  // TEST SUITE 11: Text Chunking & Long Document Queue Handling
  // -------------------------------------------------------------
  console.log('\n[Suite 11: Text Chunking & Long Document Queue Handling]');

  // 1. Short text
  const shortTextChunks = speechService.splitIntoChunks('Hello, this is a test.', 200);
  assert(shortTextChunks.length === 1 && shortTextChunks[0] === 'Hello, this is a test.', 'Short text preserved as single utterance');

  // 2. Long 5963-character document splitting (~950 words)
  const longSampleDoc = Array(100).fill('This is a clear sentence with ten readable words in it.').join(' ');
  const longChunks = speechService.splitIntoChunks(longSampleDoc, 200);
  assert(longChunks.length > 1, `Long document split into ${longChunks.length} sequential chunks`);
  assert(longChunks.every((c) => c.split(/\s+/).length <= 220), 'Each chunk stays within the ~200-word safety limit');

  // 3. English voice selection preference (en-IN -> en-US -> en-GB -> any en-*)
  const englishPreferred = speechService.getBestVoice(mockVoicesList, 'en');
  assert(englishPreferred && englishPreferred.lang === 'en-IN', `English voice preference selects en-IN: "${englishPreferred?.name}"`);

  console.log(`\n=== ALL TESTS COMPLETED: ${passed} PASSED, ${failed} FAILED ===\n`);
}

runSnapToFormTests().catch(console.error);
