/**
 * Document Field Service
 * Client-side document classification, key field extraction, and form field mapping
 * for Identity documents (Aadhaar), Ration Cards, Mark Sheets, and Generic Documents.
 *
 * Uses conservative client-side heuristics, label parsing, and regex patterns
 * with zero external dependencies, zero LLMs, and complete privacy preservation.
 */

export const DOCUMENT_TYPES = {
  AADHAAR: 'aadhaar',
  RATION_CARD: 'ration_card',
  MARKSHEET: 'marksheet',
  GENERIC: 'generic'
};

export const DOCUMENT_TYPE_LABELS = {
  [DOCUMENT_TYPES.AADHAAR]: 'Identity Document (Aadhaar)',
  [DOCUMENT_TYPES.RATION_CARD]: 'Ration Card / PDS Document',
  [DOCUMENT_TYPES.MARKSHEET]: 'Academic Mark Sheet / Grade Card',
  [DOCUMENT_TYPES.GENERIC]: 'General Document'
};

// Keyword indicators with weights for classification
const CLASSIFICATION_RULES = [
  {
    type: DOCUMENT_TYPES.AADHAAR,
    label: DOCUMENT_TYPE_LABELS[DOCUMENT_TYPES.AADHAAR],
    strongKeywords: [
      /\b(?:aadhaar|aadhar|uidai|unique\s+identification|mera\s+aadhaar)\b/i,
      /\b(?:government\s+of\s+india|govt\s+of\s+india|bharat\s+sarkar)\b/i,
      /(?:ಭಾರತ\s*ಸರ್ಕಾರ|ಆಧಾರ್|ಯುಐಡಿಎಐ|भारत\s*सरकार|आधार)/i
    ],
    weakKeywords: [
      /\b(?:enrolment\s+no|vid\s*:\s*\d|help@uidai|www\.uidai\.gov\.in)\b/i,
      /\b(?:date\s+of\s+birth|dob|year\s+of\s+birth|yob)\b/i,
      /\b(?:male|female|transgender)\b/i,
      /(?:ಪುರುಷ|ಮಹಿಳೆ|पुरुष|महिला|ಹುಟ್ಟಿದ\s*ದಿನಾಂಕ|जन्म\s*तिथि)/i
    ],
    // 12-digit grouped pattern typical of Aadhaar (e.g. 1234 5678 9012)
    numberPattern: /\b\d{4}\s\d{4}\s\d{4}\b/
  },
  {
    type: DOCUMENT_TYPES.RATION_CARD,
    label: DOCUMENT_TYPE_LABELS[DOCUMENT_TYPES.RATION_CARD],
    strongKeywords: [
      /\b(?:ration\s*card|rationcard|ahara|food\s*&\s*civil\s*supplies|food\s*and\s*civil\s*supplies)\b/i,
      /\b(?:public\s+distribution\s+system|pds|fair\s+price\s+shop|fps(?:\s+no|\s+name)?)\b/i,
      /(?:ಪಡಿತರ\s*ಚೀಟಿ|ಆಹಾರ\s*ಮತ್ತು\s*ನಾಗರಿಕ|राशन\s*कार्ड|खाद्य\s*एवं\s*नागरिक)/i
    ],
    weakKeywords: [
      /\b(?:card\s*type|card\s*no|head\s+of\s+family|family\s+head|bpl|apl|antyodaya|ay)\b/i,
      /\b(?:household|family\s+members?|gas\s+connection|consumer\s+no)\b/i,
      /(?:ಕುಟುಂಬದ\s*ಮುಖ್ಯಸ್ಥ|ಅಂತ್ಯೋದಯ|परिवार\s*के\s*मुखिया|बीपीएल)/i
    ]
  },
  {
    type: DOCUMENT_TYPES.MARKSHEET,
    label: DOCUMENT_TYPE_LABELS[DOCUMENT_TYPES.MARKSHEET],
    strongKeywords: [
      /\b(?:mark\s*sheet|marksheet|statement\s+of\s+marks|marks\s+card|grade\s+card|grade\s+sheet)\b/i,
      /\b(?:board\s+of\s+secondary|higher\s+secondary|university|council\s+of\s+examination)\b/i,
      /(?:ಅಂಕಪಟ್ಟಿ|ಗ್ರೇಡ್\s*ಕಾರ್ಡ್|ಅಂಕಗಳು|अंकतालिका|ग्रेड\s*कार्ड|प्राप्तांक)/i
    ],
    weakKeywords: [
      /\b(?:examination|semester|sem\s*\d|roll\s*no|reg\s*no|registration\s*no|register\s*no|usn)\b/i,
      /\b(?:total\s+marks|marks\s+obtained|maximum\s+marks|max\s+marks|cgpa|sgpa|percentage|gpa)\b/i,
      /\b(?:subjects?|theory|practical|credits?|passed|distinction|first\s+class)\b/i,
      /(?:ಪರೀಕ್ಷೆ|ಫಲಿತಾಂಶ|ವಿಷಯ|ಉತ್ತೀರ್ಣ|परीक्षा|परिणाम|विषय|उत्तीर्ण)/i
    ]
  }
];

class DocumentFieldService {
  /**
   * Classifies document type using conservative multi-keyword heuristics.
   * Returns document type and confidence (0 to 1).
   *
   * @param {string} ocrText
   * @returns {{ type: string, confidence: number, label: string, detectedMatches: string[] }}
   */
  classifyDocument(ocrText) {
    if (!ocrText || typeof ocrText !== 'string' || ocrText.trim().length === 0) {
      return {
        type: DOCUMENT_TYPES.GENERIC,
        confidence: 0,
        label: DOCUMENT_TYPE_LABELS[DOCUMENT_TYPES.GENERIC],
        detectedMatches: []
      };
    }

    const text = ocrText;
    let bestType = DOCUMENT_TYPES.GENERIC;
    let highestScore = 0;
    let bestMatches = [];

    for (const rule of CLASSIFICATION_RULES) {
      let score = 0;
      const matched = [];

      // Check strong keywords (high weight)
      for (const kw of rule.strongKeywords) {
        if (kw.test(text)) {
          score += 0.45;
          matched.push(kw.source.replace(/\\b|\(\?:|\)/g, ''));
        }
      }

      // Check weak keywords (moderate weight)
      for (const kw of rule.weakKeywords) {
        if (kw.test(text)) {
          score += 0.18;
          matched.push(kw.source.replace(/\\b|\(\?:|\)/g, ''));
        }
      }

      // Check pattern if available
      if (rule.numberPattern && rule.numberPattern.test(text)) {
        score += 0.25;
        matched.push('12-digit-pattern');
      }

      const normalizedScore = Math.min(0.98, parseFloat(score.toFixed(2)));

      if (normalizedScore > highestScore && normalizedScore >= 0.35) {
        highestScore = normalizedScore;
        bestType = rule.type;
        bestMatches = matched;
      }
    }

    return {
      type: bestType,
      confidence: highestScore,
      label: DOCUMENT_TYPE_LABELS[bestType] || DOCUMENT_TYPE_LABELS[DOCUMENT_TYPES.GENERIC],
      detectedMatches: bestMatches
    };
  }

  /**
   * Extracts structured key-value fields from OCR text based on document type.
   * Does NOT invent or hallucinate data; extracts only reasonably identifiable values.
   *
   * @param {string} ocrText Extracted raw document text
   * @param {string} [forcedDocType] Optional override for document type
   * @returns {{ docType: string, docTypeLabel: string, docTypeConfidence: number, fields: Array<{ id: string, label: string, value: string, fieldType: string, confidence: number, placeholder: string }> }}
   */
  extractFields(ocrText, forcedDocType = null) {
    if (!ocrText || typeof ocrText !== 'string' || ocrText.trim().length === 0) {
      return {
        docType: DOCUMENT_TYPES.GENERIC,
        docTypeLabel: DOCUMENT_TYPE_LABELS[DOCUMENT_TYPES.GENERIC],
        docTypeConfidence: 0,
        fields: []
      };
    }

    const classification = forcedDocType && forcedDocType !== 'auto'
      ? { type: forcedDocType, confidence: 1.0, label: DOCUMENT_TYPE_LABELS[forcedDocType] || 'Custom Document' }
      : this.classifyDocument(ocrText);

    const docType = classification.type;
    let extracted = [];

    switch (docType) {
      case DOCUMENT_TYPES.AADHAAR:
        extracted = this.extractIdentityFields(ocrText);
        break;
      case DOCUMENT_TYPES.RATION_CARD:
        extracted = this.extractRationCardFields(ocrText);
        break;
      case DOCUMENT_TYPES.MARKSHEET:
        extracted = this.extractMarksheetFields(ocrText);
        break;
      case DOCUMENT_TYPES.GENERIC:
      default:
        extracted = this.extractGenericFields(ocrText);
        break;
    }

    // Filter out completely empty or blank fields
    const validFields = extracted.filter((f) => f.value && f.value.trim().length > 0);

    return {
      docType,
      docTypeLabel: classification.label,
      docTypeConfidence: classification.confidence,
      fields: validFields
    };
  }

  /**
   * Extracts fields from an Identity Document (Aadhaar / National ID)
   */
  extractIdentityFields(text) {
    const fields = [];
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

    const excludeKeywords = /government|bharat|sarkar|india|uidai|unique|identification|authority|enrolment|enrollment|help@|www\.|download|aadhaar|aadhar|mera\s*aadhaar|card|republic|state|department|ministry|vid\s*:/i;
    const metaKeywords = /^(?:dob|date\s+of\s+birth|year\s+of\s+birth|yob|gender|\bmale\b|\bfemale\b|transgender|ಪುರುಷ|ಮಹಿಳೆ|पुरुष|महिला|address|s\/o|d\/o|w\/o|c\/o|father|mother|husband|wife|\d{4}\s\d{4}\s\d{4})/i;

    // 1. Full Name Extraction
    let name = '';

    // Strategy A: Explicit Label Match on a single line
    const nameLabelMatch = text.match(/(?:(?:full\s+)?name(?:\s+of\s+holder)?|applicant\s+name|holder\s+name|candidate\s+name|student\s+name|ಹೆಸರು|नाम)\s*[:=\-]\s*([^\r\n,;]+)/i);
    if (nameLabelMatch && nameLabelMatch[1]) {
      const candidate = nameLabelMatch[1].replace(/^[^\p{L}\p{M}]+|[^\p{L}\p{M}.'\s]+$/gu, '').trim();
      if (candidate.length >= 2 && candidate.length <= 50 && !excludeKeywords.test(candidate) && !metaKeywords.test(candidate)) {
        name = candidate;
      }
    }

    // Strategy B: "To: [Name]" line format in letter/slip
    if (!name) {
      const toMatch = text.match(/(?:^|\n)\s*To\s*[:,-]?\s*(?:\r?\n)?\s*([^\r\n,;]{3,45})/i);
      if (toMatch && toMatch[1]) {
        const candidate = toMatch[1].replace(/^[^\p{L}\p{M}]+|[^\p{L}\p{M}.'\s]+$/gu, '').trim();
        if (candidate.length >= 3 && candidate.length <= 45 && !excludeKeywords.test(candidate) && !metaKeywords.test(candidate)) {
          name = candidate;
        }
      }
    }

    // Strategy C: Positional scanning before DOB / Gender / S/O line
    if (!name) {
      let dobOrGenderIndex = -1;
      for (let i = 0; i < lines.length; i++) {
        if (/(?:dob|date\s+of\s+birth|year\s+of\s+birth|yob|gender|\bmale\b|\bfemale\b|ಪುರುಷ|ಮಹಿಳೆ|पुरुष|महिला|s\/o|d\/o|w\/o|c\/o)/i.test(lines[i])) {
          dobOrGenderIndex = i;
          break;
        }
      }

      if (dobOrGenderIndex > 0) {
        for (let i = dobOrGenderIndex - 1; i >= Math.max(0, dobOrGenderIndex - 4); i--) {
          const line = lines[i].replace(/^[^\p{L}\p{M}]+|[^\p{L}\p{M}.'\s]+$/gu, '').trim();
          if (
            line.length >= 3 &&
            line.length <= 45 &&
            !excludeKeywords.test(line) &&
            !metaKeywords.test(line) &&
            /^[A-Za-z\s.'\u0C80-\u0CFF\u0900-\u097F]+$/u.test(line)
          ) {
            const wordCount = line.split(/\s+/).length;
            if (wordCount >= 1 && wordCount <= 5) {
              name = line;
              break;
            }
          }
        }
      }
    }

    // Strategy D: Positional scanning after Header lines
    if (!name) {
      for (const line of lines) {
        if (excludeKeywords.test(line)) {
          continue;
        }
        if (metaKeywords.test(line)) {
          break;
        }
        const clean = line.replace(/^[^\p{L}\p{M}]+|[^\p{L}\p{M}.'\s]+$/gu, '').trim();
        if (
          clean.length >= 3 &&
          clean.length <= 45 &&
          !excludeKeywords.test(clean) &&
          !metaKeywords.test(clean) &&
          /^[A-Za-z\s.'\u0C80-\u0CFF\u0900-\u097F]+$/u.test(clean)
        ) {
          const wordCount = clean.split(/\s+/).length;
          if (wordCount >= 1 && wordCount <= 5) {
            name = clean;
            break;
          }
        }
      }
    }

    if (name) {
      fields.push({
        id: 'fullName',
        label: 'Full Name',
        value: this.toTitleCase(this.cleanFieldValue(name)),
        fieldType: 'text',
        confidence: 0.92,
        placeholder: 'e.g. Roshan Pandey'
      });
    }

    // 2. Date of Birth / DOB
    let dob = '';
    const dobMatch = text.match(/(?:dob|date\s+of\s+birth|birth\s+date|ಹುಟ್ಟಿದ\s*ದಿನಾಂಕ|जन्म\s*तिथि)\s*[:=]?\s*([0-9]{1,2}[\/\-.][0-9]{1,2}[\/\-.][0-9]{2,4})/i);
    if (dobMatch && dobMatch[1]) {
      dob = dobMatch[1].replace(/[-.]/g, '/').trim();
    } else {
      // Year of Birth fallback: e.g. "Year of Birth : 1998"
      const yobMatch = text.match(/(?:year\s+of\s+birth|yob)\s*[:=]?\s*([12][0-9]{3})/i);
      if (yobMatch && yobMatch[1]) {
        dob = yobMatch[1].trim();
      } else {
        // Standalone date pattern search in document
        const dateMatch = text.match(/\b([0-3]?[0-9][\/\-.][0-1]?[0-9][\/\-.](?:19|20)\d{2})\b/);
        if (dateMatch && dateMatch[1]) {
          dob = dateMatch[1].replace(/[-.]/g, '/');
        }
      }
    }

    if (dob) {
      fields.push({
        id: 'dateOfBirth',
        label: 'Date of Birth',
        value: dob,
        fieldType: 'text',
        confidence: 0.92,
        placeholder: 'e.g. 15/08/1998'
      });
    }

    // 3. Gender
    let gender = '';
    const genderMatch = text.match(/(?:^|\s|[.,\n:])(male|female|transgender|ಪುರುಷ|ಮಹಿಳೆ|पुरुष|महिला)(?:$|\s|[.,\n:])/iu);
    if (genderMatch) {
      const g = genderMatch[1].toLowerCase();
      if (g === 'male' || g === 'ಪುರುಷ' || g === 'पुरुष') gender = 'Male';
      else if (g === 'female' || g === 'ಮಹಿಳೆ' || g === 'महिला') gender = 'Female';
      else if (g === 'transgender') gender = 'Transgender';
      else gender = this.toTitleCase(genderMatch[1]);
    }

    if (gender) {
      fields.push({
        id: 'gender',
        label: 'Gender',
        value: gender,
        fieldType: 'text',
        confidence: 0.95,
        placeholder: 'e.g. Male / Female / Other'
      });
    }

    // 4. Document / Aadhaar Number
    // Use surrounding OCR context before classifying as an identity/document number
    let docNumber = '';
    // Look for explicit 12-digit grouped pattern "XXXX XXXX XXXX" or labelled "Aadhaar No: ..."
    const groupedMatch = text.match(/\b([2-9]\d{3}\s\d{4}\s\d{4})\b/);
    const labeledNumMatch = text.match(/(?:aadhaar(?:\s*no|\s*number)?|aadhar|uid)\s*[:=]?\s*([0-9\s]{12,16})/i);

    if (groupedMatch && (/(?:aadhaar|uidai|government|dob|male|female|address|india)/i.test(text) || labeledNumMatch)) {
      docNumber = groupedMatch[1].trim();
    } else if (labeledNumMatch && labeledNumMatch[1]) {
      const digits = labeledNumMatch[1].replace(/\D/g, '');
      if (digits.length === 12) {
        docNumber = `${digits.slice(0, 4)} ${digits.slice(4, 8)} ${digits.slice(8, 12)}`;
      }
    }

    if (docNumber) {
      fields.push({
        id: 'documentNumber',
        label: 'Aadhaar / ID Number',
        value: docNumber,
        fieldType: 'text',
        confidence: 0.93,
        placeholder: 'e.g. 1234 5678 9012'
      });
    }

    // 5. Address
    let address = '';
    const addrMatch = text.match(/(?:address|residential\s+address|permanent\s+address|ವಿಳಾಸ|पता)\s*[:=]\s*([^\n\r]+(?:\n[^\n\r]+){0,2})/i);
    if (addrMatch && addrMatch[1]) {
      let rawAddr = addrMatch[1];
      // Strip trailing 12-digit Aadhaar number from address if captured
      rawAddr = rawAddr.replace(/\b[2-9]\d{3}\s\d{4}\s\d{4}\b.*$/g, '');
      address = this.cleanFieldValue(rawAddr).replace(/\n+/g, ', ');
    } else {
      // Find lines preceding a 6-digit PIN code
      const pinMatch = text.match(/([A-Za-z0-9\s,/\-.'\u0C80-\u0CFF\u0900-\u097F]{10,80}\b\d{6}\b)/i);
      if (pinMatch && pinMatch[1]) {
        let rawAddr = pinMatch[1].replace(/\b[2-9]\d{3}\s\d{4}\s\d{4}\b.*$/g, '');
        address = this.cleanFieldValue(rawAddr);
      }
    }

    if (address && address.length > 5) {
      fields.push({
        id: 'address',
        label: 'Address',
        value: address,
        fieldType: 'text',
        confidence: 0.82,
        placeholder: 'e.g. 123 MG Road, Indiranagar, Bengaluru 560001'
      });
    }

    // 6. Phone Number (if clearly present)
    const phoneMatch = text.match(/(?:phone|mobile|contact|tel|mob)\s*(?:no|number)?\s*[:=]?\s*(\+?91[\s-]?)?([6-9]\d{9})\b/i);
    if (phoneMatch && phoneMatch[2]) {
      fields.push({
        id: 'phoneNumber',
        label: 'Phone Number',
        value: phoneMatch[2],
        fieldType: 'tel',
        confidence: 0.88,
        placeholder: 'e.g. 9876543210'
      });
    }

    return fields;
  }

  /**
   * Extracts fields from a Ration Card / PDS Document
   */
  extractRationCardFields(text) {
    const fields = [];

    // 1. Ration Card Number
    const cardNoMatch = text.match(/(?:ration\s*card\s*(?:no|number)|card\s*(?:no|number)|rc\s*no|ಪಡಿತರ\s*ಚೀಟಿ\s*ಸಂಖ್ಯೆ|राशन\s*कार्ड\s*संख्या)\s*[:=]?\s*([^\r\n,]+)/i);
    if (cardNoMatch && cardNoMatch[1]) {
      fields.push({
        id: 'cardNumber',
        label: 'Ration Card Number',
        value: this.cleanFieldValue(cardNoMatch[1]).replace(/\s+/g, ''),
        fieldType: 'text',
        confidence: 0.92,
        placeholder: 'e.g. RC123456789'
      });
    }

    // 2. Head of Family / Card Holder Name
    const headMatch = text.match(/(?:head\s+of\s+family|card\s*holder(?:\s+name)?|name\s+of\s+head|ಕುಟುಂಬದ\s*ಮುಖ್ಯಸ್ಥ|परिवार\s*के\s*मुखिया|मुखिया\s*का\s*नाम)\s*[:=]?\s*([^\r\n,]+)/i);
    if (headMatch && headMatch[1]) {
      fields.push({
        id: 'headOfFamily',
        label: 'Head of Family',
        value: this.toTitleCase(this.cleanFieldValue(headMatch[1])),
        fieldType: 'text',
        confidence: 0.90,
        placeholder: 'e.g. Rajesh Kumar'
      });
    } else {
      // Fallback: Check general "Name:" label in ration card
      const nameMatch = text.match(/(?:name|applicant\s+name|ಹೆಸರು|नाम)\s*[:=]\s*([^\r\n,]+)/i);
      if (nameMatch && nameMatch[1]) {
        fields.push({
          id: 'headOfFamily',
          label: 'Card Holder Name',
          value: this.toTitleCase(this.cleanFieldValue(nameMatch[1])),
          fieldType: 'text',
          confidence: 0.85,
          placeholder: 'e.g. Rajesh Kumar'
        });
      }
    }

    // 3. Card Type / Category (BPL / APL / Antyodaya)
    const typeMatch = text.match(/(?:card\s*(?:category|type)(?:\s*[\/&|]\s*(?:category|type))?|scheme|ವರ್ಗ|कार्ड\s*का\s*प्रकार)\s*[:=]?\s*(bpl|apl|aay|antyodaya|priority|nphh|phh|white|yellow|green)/i);
    if (typeMatch && typeMatch[1]) {
      fields.push({
        id: 'cardType',
        label: 'Card Category',
        value: typeMatch[1].toUpperCase(),
        fieldType: 'text',
        confidence: 0.88,
        placeholder: 'e.g. BPL / APL / Antyodaya'
      });
    }

    // 4. Fair Price Shop (FPS) Name / Number
    const fpsMatch = text.match(/(?:fps\s*(?:name|no|number)?|fair\s+price\s+shop|ನ್ಯಾಯಬೆಲೆ\s*ಅಂಗಡಿ|उचित\s*मूल्य\s*दुकान)\s*[:=]?\s*([^\r\n,]+)/i);
    if (fpsMatch && fpsMatch[1]) {
      fields.push({
        id: 'fpsName',
        label: 'Fair Price Shop (FPS)',
        value: this.cleanFieldValue(fpsMatch[1]),
        fieldType: 'text',
        confidence: 0.85,
        placeholder: 'e.g. FPS Shop No 102'
      });
    }

    // 5. Total Family Members Count
    const memberCountMatch = text.match(/(?:total\s+members?|no\s+of\s+members?|family\s+members?(?:\s+count)?|ಸದಸ್ಯರ\s*ಸಂಖ್ಯೆ|सदस्य\s*संख्या)\s*[:=]?\s*([0-9]{1,2})/i);
    if (memberCountMatch && memberCountMatch[1]) {
      fields.push({
        id: 'memberCount',
        label: 'Family Members Count',
        value: memberCountMatch[1].trim(),
        fieldType: 'number',
        confidence: 0.86,
        placeholder: 'e.g. 4'
      });
    }

    // 6. District / State / Address (using word boundary so 'DISTRIBUTION' doesn't match 'dist')
    const distMatch = text.match(/(?:\bdistrict\b|\bdist\b|ಜಿಲ್ಲೆ|ज़िला)\s*[:=]\s*([^\r\n,]+)/i);
    if (distMatch && distMatch[1]) {
      fields.push({
        id: 'district',
        label: 'District',
        value: this.toTitleCase(this.cleanFieldValue(distMatch[1])),
        fieldType: 'text',
        confidence: 0.88,
        placeholder: 'e.g. Bengaluru Urban'
      });
    }

    const addrMatch = text.match(/(?:address|ವಿಳಾಸ|पता)\s*[:=]\s*([^\n\r]+(?:\n[^\n\r]+){0,2})/i);
    if (addrMatch && addrMatch[1]) {
      fields.push({
        id: 'address',
        label: 'Address',
        value: this.cleanFieldValue(addrMatch[1]).replace(/\n+/g, ', '),
        fieldType: 'text',
        confidence: 0.82,
        placeholder: 'e.g. 45 Ward 10, Bengaluru 560001'
      });
    }

    return fields;
  }

  /**
   * Extracts fields from an Academic Mark Sheet / Grade Card
   */
  extractMarksheetFields(text) {
    const fields = [];

    // 1. Student / Candidate Name
    const studentMatch = text.match(/(?:student(?:\s+name)?|candidate(?:\s+name)?|name\s+of\s+candidate|name\s+of\s+student|ವಿದ್ಯಾರ್ಥಿಯ\s*ಹೆಸರು|परीक्षार्थी\s*का\s*नाम)\s*[:=]\s*([^\r\n,]+)/i);
    if (studentMatch && studentMatch[1]) {
      fields.push({
        id: 'fullName',
        label: 'Student Name',
        value: this.toTitleCase(this.cleanFieldValue(studentMatch[1])),
        fieldType: 'text',
        confidence: 0.92,
        placeholder: 'e.g. Akash Kumar'
      });
    } else {
      const nameMatch = text.match(/(?:^|\n)\s*Name\s*[:=]\s*([^\r\n,]+)/i);
      if (nameMatch && nameMatch[1]) {
        fields.push({
          id: 'fullName',
          label: 'Student Name',
          value: this.toTitleCase(this.cleanFieldValue(nameMatch[1])),
          fieldType: 'text',
          confidence: 0.88,
          placeholder: 'e.g. Akash Kumar'
        });
      }
    }

    // 2. Roll Number / Register Number / Registration Number / USN
    const rollMatch = text.match(/(?:roll\s*(?:no|number)|reg(?:istration)?\s*(?:no|number)|register\s*(?:no|number)|usn|hall\s*ticket\s*no|ರೋಲ್\s*ನಂ|अनुक्रमांक|पंजीकरण\s*संख्या)\s*[:=]?\s*([A-Za-z0-9\-/]{4,25})/i);
    if (rollMatch && rollMatch[1]) {
      fields.push({
        id: 'rollNumber',
        label: 'Roll / Registration Number',
        value: rollMatch[1].replace(/\s+/g, '').toUpperCase(),
        fieldType: 'text',
        confidence: 0.94,
        placeholder: 'e.g. 1UV22CS045'
      });
    }

    // 3. Institution / College / School Name
    const instMatch = text.match(/(?:school(?:\s+name)?|college(?:\s+name)?|institution(?:\s+name)?|institute(?:\s+name)?|ಶಾಲೆ|ಕಾಲೇಜು|विद्यालय|महाविद्यालय)\s*[:=]\s*([^\r\n]+)/i);
    if (instMatch && instMatch[1]) {
      fields.push({
        id: 'institution',
        label: 'School / Institution',
        value: this.toTitleCase(this.cleanFieldValue(instMatch[1])),
        fieldType: 'text',
        confidence: 0.88,
        placeholder: 'e.g. UVCE College of Engineering'
      });
    }

    // 4. University / Board Name
    const boardMatch = text.match(/(?:university|board\s+of\s+examination|education\s+board|board)\s*[:=]\s*([^\r\n]+)/i);
    if (boardMatch && boardMatch[1]) {
      fields.push({
        id: 'university',
        label: 'University / Board',
        value: this.toTitleCase(this.cleanFieldValue(boardMatch[1])),
        fieldType: 'text',
        confidence: 0.85,
        placeholder: 'e.g. Bangalore University'
      });
    } else {
      // Check top line header for board / university name
      const headerMatch = text.match(/(?:^|\n)\s*([A-Za-z\s.'&]{4,50}(?:BOARD|UNIVERSITY|COUNCIL|VIDYALAYA)[A-Za-z\s.'&]*)/i);
      if (headerMatch && headerMatch[1]) {
        fields.push({
          id: 'university',
          label: 'University / Board',
          value: this.toTitleCase(this.cleanFieldValue(headerMatch[1])),
          fieldType: 'text',
          confidence: 0.82,
          placeholder: 'e.g. Central Board of Secondary Education'
        });
      }
    }

    // 5. Course / Degree / Class / Branch
    const courseMatch = text.match(/(?:degree|course|class|branch|programme|program)\s*[:=]\s*([^\r\n]+)/i);
    if (courseMatch && courseMatch[1]) {
      fields.push({
        id: 'course',
        label: 'Degree / Course',
        value: this.toTitleCase(this.cleanFieldValue(courseMatch[1])),
        fieldType: 'text',
        confidence: 0.87,
        placeholder: 'e.g. B.E. Computer Science'
      });
    }

    // 6. Examination / Semester / Year of Passing
    const semMatch = text.match(/(?:semester|sem|examination|exam)\s*[:=]\s*([^\r\n]+)/i);
    if (semMatch && semMatch[1]) {
      fields.push({
        id: 'examination',
        label: 'Semester / Examination',
        value: this.toTitleCase(this.cleanFieldValue(semMatch[1])),
        fieldType: 'text',
        confidence: 0.85,
        placeholder: 'e.g. 6th Semester'
      });
    }

    const yearMatch = text.match(/(?:year\s+of\s+passing|passing\s+year|academic\s+year|year\s+completed|year)\s*[:=]?\s*([12][0-9]{3}(?:\s*-\s*[0-9]{2,4})?)/i);
    if (yearMatch && yearMatch[1]) {
      fields.push({
        id: 'yearCompleted',
        label: 'Year Completed',
        value: yearMatch[1].replace(/\s+/g, ''),
        fieldType: 'text',
        confidence: 0.90,
        placeholder: 'e.g. 2026'
      });
    }

    // 7. Total Marks / Marks Obtained / Max Marks
    const marksMatch = text.match(/(?:total\s+marks|marks\s+obtained|grand\s+total|ಒಟ್ಟು\s*ಅಂಕಗಳು|कुल\s*प्राप्तांक)\s*[:=]?\s*([0-9]+(?:\s*\/\s*[0-9]+)?)/i);
    if (marksMatch && marksMatch[1]) {
      fields.push({
        id: 'totalMarks',
        label: 'Total Marks Obtained',
        value: marksMatch[1].replace(/\s+/g, ''),
        fieldType: 'text',
        confidence: 0.88,
        placeholder: 'e.g. 850 / 1000'
      });
    }

    // 8. Percentage / CGPA / Grade
    const cgpaMatch = text.match(/\b(?:cgpa|sgpa|gpa)\s*[:=]?\s*([0-9]+(?:\.[0-9]{1,2})?(?:\s*\/\s*10(?:\.0)?)?)/i);
    if (cgpaMatch && cgpaMatch[1]) {
      fields.push({
        id: 'cgpa',
        label: 'CGPA',
        value: cgpaMatch[1].replace(/\s+/g, ''),
        fieldType: 'text',
        confidence: 0.92,
        placeholder: 'e.g. 8.75 / 10'
      });
    }

    const percentMatch = text.match(/(?:percentage|percent|ಶೇಕಡಾ|प्रतिशत)\s*[:=]?\s*([0-9]{1,3}(?:\.[0-9]{1,2})?\s*%?)/i);
    if (percentMatch && percentMatch[1]) {
      let pVal = percentMatch[1].trim();
      if (!pVal.endsWith('%')) pVal += '%';
      fields.push({
        id: 'percentage',
        label: 'Percentage',
        value: pVal,
        fieldType: 'text',
        confidence: 0.90,
        placeholder: 'e.g. 85.5%'
      });
    }

    return fields;
  }

  /**
   * Extracts generic fields from any document using standard label heuristics
   */
  extractGenericFields(text) {
    const fields = [];

    // 1. Name (excluding newlines so label text from next line is not captured)
    const nameMatch = text.match(/(?:full\s+name|applicant\s+name|candidate\s+name|name|ಹೆಸರು|नाम)\s*[:=]\s*([A-Za-z\t .'\u0C80-\u0CFF\u0900-\u097F]{2,45})/i);
    if (nameMatch && nameMatch[1]) {
      fields.push({
        id: 'fullName',
        label: 'Full Name',
        value: this.toTitleCase(this.cleanFieldValue(nameMatch[1])),
        fieldType: 'text',
        confidence: 0.85,
        placeholder: 'e.g. Akash Kumar'
      });
    }

    // 2. Date of Birth
    const dobMatch = text.match(/(?:date\s+of\s+birth|dob|birth\s+date|ಹುಟ್ಟಿದ\s*ದಿನಾಂಕ|जन्म\s*तिथि)\s*[:=]?\s*([0-9]{1,2}[\/\-.][0-9]{1,2}[\/\-.][0-9]{2,4})/i);
    if (dobMatch && dobMatch[1]) {
      fields.push({
        id: 'dateOfBirth',
        label: 'Date of Birth',
        value: dobMatch[1].replace(/[-.]/g, '/').trim(),
        fieldType: 'text',
        confidence: 0.90,
        placeholder: 'e.g. 15/08/1998'
      });
    }

    // 3. Email Address
    const emailMatch = text.match(/\b([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})\b/);
    if (emailMatch && emailMatch[1]) {
      fields.push({
        id: 'email',
        label: 'Email Address',
        value: emailMatch[1].toLowerCase().trim(),
        fieldType: 'email',
        confidence: 0.95,
        placeholder: 'e.g. akash@example.com'
      });
    }

    // 4. Phone Number
    const phoneMatch = text.match(/(?:phone|mobile|contact|tel|mob)\s*(?:no|number)?\s*[:=]?\s*(\+?91[\s-]?)?([6-9]\d{9})\b/i);
    if (phoneMatch && phoneMatch[2]) {
      fields.push({
        id: 'phoneNumber',
        label: 'Phone Number',
        value: phoneMatch[2],
        fieldType: 'tel',
        confidence: 0.90,
        placeholder: 'e.g. 9876543210'
      });
    }

    // 5. Address (excluding 'Email Address')
    const addrMatch = text.match(/(?:residential\s+address|permanent\s+address|current\s+address|postal\s+address|(?<!email\s+)address|ವಿಳಾಸ|पता)\s*[:=]\s*([^\r\n]+)/i);
    if (addrMatch && addrMatch[1] && !addrMatch[1].includes('@')) {
      fields.push({
        id: 'address',
        label: 'Address',
        value: this.cleanFieldValue(addrMatch[1]),
        fieldType: 'text',
        confidence: 0.80,
        placeholder: 'e.g. 123 MG Road, Indiranagar, Bengaluru 560001'
      });
    }

    // 6. Organization / Institution
    const orgMatch = text.match(/(?:organization|institution|company|college|school)\s*(?:name)?\s*[:=]\s*([A-Za-z0-9\t .,&'-]{3,50})/i);
    if (orgMatch && orgMatch[1]) {
      fields.push({
        id: 'institution',
        label: 'Organization / Institution',
        value: this.toTitleCase(this.cleanFieldValue(orgMatch[1])),
        fieldType: 'text',
        confidence: 0.82,
        placeholder: 'e.g. Acme Technologies'
      });
    }

    return fields;
  }

  /**
   * Maps extracted document fields to target VoiceForm fields.
   * Preserves unmapped existing fields, populates matching form fields,
   * and prevents silently overwriting user-entered form values.
   *
   * @param {Array<{ id: string, label: string, value: string, fieldType?: string }>} extractedFields List of reviewed extracted fields
   * @param {Array<{ id: string, label: string, value: string, fieldType?: string, autoFilled?: boolean }>} existingFormFields Active form fields
   * @param {Object} [options]
   * @param {boolean} [options.overwriteUserEntered=false]
   * @returns {{ updatedFields: Array, mappedCount: number, changedFieldIds: string[], preservedUserFields: string[] }}
   */
  mapToFormFields(extractedFields = [], existingFormFields = [], options = {}) {
    const { overwriteUserEntered = false } = options;

    if (!extractedFields || extractedFields.length === 0) {
      return { updatedFields: existingFormFields, mappedCount: 0, changedFieldIds: [], preservedUserFields: [] };
    }

    // If no existing form fields are present, generate them directly from extracted fields
    if (!existingFormFields || existingFormFields.length === 0) {
      const generated = extractedFields.map((ef) => ({
        id: ef.id,
        label: ef.label,
        type: ef.fieldType || 'text',
        placeholder: ef.placeholder || `Enter ${ef.label}`,
        value: ef.value || '',
        autoFilled: true
      }));
      return {
        updatedFields: generated,
        mappedCount: generated.length,
        changedFieldIds: generated.map((g) => g.id),
        preservedUserFields: []
      };
    }

    const updated = existingFormFields.map((f) => ({ ...f }));
    const changedFieldIds = [];
    const preservedUserFields = [];
    let mappedCount = 0;

    // Field Alias Matching Dictionary
    const aliasMap = {
      fullname: ['fullname', 'name', 'applicantname', 'accountholdername', 'candidatename', 'studentname', 'yourname', 'customername', 'holdername', 'firstandlastname', 'candidatename', 'studentname'],
      dateofbirth: ['dateofbirth', 'dob', 'birthdate', 'birth_date', 'date_of_birth'],
      gender: ['gender', 'sex'],
      address: ['address', 'residentialaddress', 'permanentaddress', 'currentaddress', 'postaladdress', 'streetaddress', 'residenceaddress'],
      phonenumber: ['phonenumber', 'phone', 'mobile', 'mobilenumber', 'contactnumber', 'telephone', 'mobileno', 'contactno'],
      email: ['email', 'emailaddress', 'emailid'],
      documentnumber: ['aadhaarnumber', 'aadhaar', 'aadhar', 'pannumber', 'pan', 'idnumber', 'accountnumber', 'cardnumber', 'uid', 'documentnumber', 'id_number', 'aadhaar_no', 'identitynumber'],
      institution: ['schoolinstitution', 'institution', 'collegename', 'schoolname', 'college', 'university', 'school'],
      course: ['degreecertification', 'degree', 'course', 'qualification', 'certification'],
      yearcompleted: ['yearcompleted', 'yearofpassing', 'graduationyear', 'completionyear', 'year'],
      percentage: ['percentagecgpa', 'percentage', 'cgpa', 'gpa', 'marks', 'totalmarks'],
      cgpa: ['percentagecgpa', 'cgpa', 'percentage', 'gpa'],
      totalmarks: ['percentagecgpa', 'totalmarks', 'marks', 'percentage'],
      rollnumber: ['rollnumber', 'registrationnumber', 'rollno', 'regno', 'usn'],
      cardnumber: ['cardnumber', 'rationcardnumber', 'accountnumber', 'documentnumber'],
      headoffamily: ['headoffamily', 'cardholdername', 'applicantname', 'fullname', 'name'],
      city: ['city', 'town', 'district'],
      district: ['district', 'city'],
      state: ['state', 'province'],
      pincode: ['pincode', 'postalcode', 'zipcode', 'pin', 'zip']
    };

    for (const ext of extractedFields) {
      if (!ext.value || ext.value.trim() === '') continue;

      const normExtId = ext.id.toLowerCase().replace(/[^a-z0-9]/g, '');
      const normExtLabel = ext.label.toLowerCase().replace(/[^a-z0-9]/g, '');
      const validAliases = aliasMap[normExtId] || [normExtId, normExtLabel];

      let matched = false;

      for (const field of updated) {
        const normFieldId = field.id.toLowerCase().replace(/[^a-z0-9]/g, '');
        const normFieldLabel = field.label.toLowerCase().replace(/[^a-z0-9]/g, '');

        // Check exact match, alias match, or inclusion
        const isMatch =
          normFieldId === normExtId ||
          normFieldLabel === normExtLabel ||
          validAliases.includes(normFieldId) ||
          validAliases.includes(normFieldLabel) ||
          (normFieldLabel.includes(normExtId) && normExtId.length > 3) ||
          (normExtLabel.includes(normFieldId) && normFieldId.length > 3);

        if (isMatch) {
          // Check if field was already populated manually by the user
          const hasManualUserValue = field.value && field.value.trim() !== '' && !field.autoFilled;

          if (hasManualUserValue && !overwriteUserEntered) {
            // Do not overwrite user-entered value silently
            if (!preservedUserFields.includes(field.label)) {
              preservedUserFields.push(field.label);
            }
          } else {
            // Safely populate target form field
            field.value = ext.value;
            field.autoFilled = true;
            if (!changedFieldIds.includes(field.id)) {
              changedFieldIds.push(field.id);
              mappedCount++;
            }
          }
          matched = true;
          break;
        }
      }

      // If extracted field didn't match any existing field, append as a new dynamic field
      if (!matched) {
        const newId = `${ext.id}_${updated.length + 1}`;
        updated.push({
          id: newId,
          label: ext.label,
          type: ext.fieldType || 'text',
          placeholder: ext.placeholder || `Enter ${ext.label}`,
          value: ext.value,
          autoFilled: true
        });
        changedFieldIds.push(newId);
        mappedCount++;
      }
    }

    return {
      updatedFields: updated,
      mappedCount,
      changedFieldIds,
      preservedUserFields
    };
  }

  /**
   * Helper to clean field text values
   */
  cleanFieldValue(str) {
    if (!str) return '';
    return str
      .replace(/^[:=_\-[\]|~`"'\s]+|[:=_\-[\]|~`"'\s]+$/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  /**
   * Title case formatting helper
   */
  toTitleCase(str) {
    if (!str) return '';
    return str
      .split(/\s+/)
      .map((w) => {
        if (/^(ifsc|pin|dob|pan|uid|url|ctc|cgpa|gpa|fps|bpl|apl|usn)$/i.test(w)) return w.toUpperCase();
        return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
      })
      .join(' ');
  }
}

export const documentFieldService = new DocumentFieldService();
export default documentFieldService;
