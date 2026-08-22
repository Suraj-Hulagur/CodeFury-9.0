import { useState, useRef, useEffect, useId } from 'react';
import ocrService, { SUPPORTED_OCR_LANGUAGES } from '../../services/ocrService';
import documentFieldService, { DOCUMENT_TYPES, DOCUMENT_TYPE_LABELS } from '../../services/documentFieldService';

export default function SnapToForm({
  onApplyFields,
  onClose,
  activeOcrLang = 'eng',
  onOcrLangChange
}) {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [selectedLang, setSelectedLang] = useState(activeOcrLang || 'eng');
  const [ocrStatus, setOcrStatus] = useState('idle'); // 'idle' | 'processing' | 'success' | 'error'
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrStatusText, setOcrStatusText] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Classification and Extraction State
  const [docType, setDocType] = useState(DOCUMENT_TYPES.GENERIC);
  const [docTypeLabel, setDocTypeLabel] = useState(DOCUMENT_TYPE_LABELS[DOCUMENT_TYPES.GENERIC]);
  const [docTypeConfidence, setDocTypeConfidence] = useState(0);
  const [extractedFields, setExtractedFields] = useState([]);
  const [rawOcrText, setRawOcrText] = useState('');
  const [showRawText, setShowRawText] = useState(false);
  const [appliedSuccess, setAppliedSuccess] = useState(false);

  // New field modal state
  const [showAddField, setShowAddField] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newVal, setNewVal] = useState('');
  const [newType, setNewType] = useState('text');

  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const isMountedRef = useRef(true);

  const dropzoneId = useId();
  const langSelectId = useId();
  const docTypeSelectId = useId();

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleLangSelect = (newLang) => {
    setSelectedLang(newLang);
    if (onOcrLangChange) {
      onOcrLangChange(newLang);
    }
  };

  const processFile = async (selectedFile) => {
    if (!selectedFile) return;

    setErrorMessage('');
    setAppliedSuccess(false);

    const validation = ocrService.validateFile(selectedFile);
    if (!validation.valid) {
      setErrorMessage(validation.error || 'Please select a valid image (PNG, JPG) or PDF file.');
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setFile(selectedFile);
    if (selectedFile.type.startsWith('image/')) {
      const url = URL.createObjectURL(selectedFile);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }

    // Run OCR and extraction
    setOcrStatus('processing');
    setOcrProgress(5);
    setOcrStatusText('Preprocessing document...');

    try {
      const result = await ocrService.extractText(selectedFile, {
        lang: selectedLang,
        onProgress: ({ progress, status }) => {
          if (!isMountedRef.current) return;
          setOcrProgress(progress);
          setOcrStatusText(status || 'Reading document...');
        }
      });

      if (!isMountedRef.current) return;

      const text = result.text || '';
      setRawOcrText(text);

      if (!text || text.trim().length === 0) {
        setOcrStatus('error');
        setErrorMessage('No readable text was detected in this document. Please try a clearer scan or image.');
        return;
      }

      // Step 3 & 4: Classify Document & Extract Fields
      setOcrStatusText('Analyzing document structure...');
      const extraction = documentFieldService.extractFields(text);

      setDocType(extraction.docType);
      setDocTypeLabel(extraction.docTypeLabel);
      setDocTypeConfidence(extraction.docTypeConfidence);
      setExtractedFields(extraction.fields);
      setOcrStatus('success');
      setOcrStatusText('Fields extracted successfully!');
    } catch (err) {
      if (!isMountedRef.current) return;
      console.error('SnapToForm OCR Error:', err);
      setOcrStatus('error');
      setErrorMessage(err?.message || 'Failed to process document. Please check if the file is clear and readable.');
    }
  };

  const handleDocTypeChange = (newType) => {
    setDocType(newType);
    setDocTypeLabel(DOCUMENT_TYPE_LABELS[newType] || 'Custom Document');
    if (rawOcrText) {
      const reExtracted = documentFieldService.extractFields(rawOcrText, newType);
      setExtractedFields(reExtracted.fields);
    }
  };

  const handleFieldValueChange = (fieldId, newValue) => {
    setExtractedFields((prev) =>
      prev.map((f) => (f.id === fieldId ? { ...f, value: newValue } : f))
    );
    setAppliedSuccess(false);
  };

  const handleRemoveField = (fieldId) => {
    setExtractedFields((prev) => prev.filter((f) => f.id !== fieldId));
    setAppliedSuccess(false);
  };

  const handleAddCustomField = (e) => {
    if (e) e.preventDefault();
    const cleanLabel = newLabel.trim();
    if (!cleanLabel) return;

    const newField = {
      id: cleanLabel.toLowerCase().replace(/[^a-z0-9]/g, '_') + '_' + (extractedFields.length + 1),
      label: documentFieldService.toTitleCase(cleanLabel),
      value: newVal.trim(),
      fieldType: newType,
      confidence: 1.0,
      placeholder: `Enter ${cleanLabel}`
    };

    setExtractedFields((prev) => [...prev, newField]);
    setNewLabel('');
    setNewVal('');
    setShowAddField(false);
  };

  const handleApplyToForm = () => {
    if (extractedFields.length === 0) {
      setErrorMessage('No fields to apply. Please extract or add at least one field.');
      return;
    }

    if (onApplyFields) {
      onApplyFields(extractedFields);
    }

    setAppliedSuccess(true);
    setTimeout(() => {
      if (isMountedRef.current) {
        setAppliedSuccess(false);
      }
    }, 4000);
  };

  const handleReset = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setFile(null);
    setPreviewUrl(null);
    setOcrStatus('idle');
    setOcrProgress(0);
    setOcrStatusText('');
    setErrorMessage('');
    setDocType(DOCUMENT_TYPES.GENERIC);
    setDocTypeLabel(DOCUMENT_TYPE_LABELS[DOCUMENT_TYPES.GENERIC]);
    setDocTypeConfidence(0);
    setExtractedFields([]);
    setRawOcrText('');
    setAppliedSuccess(false);

    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  const isProcessing = ocrStatus === 'processing';
  const hasFields = extractedFields.length > 0;
  const isPdf = file?.type === 'application/pdf' || file?.name?.toLowerCase().endsWith('.pdf');

  return (
    <div className="snap-to-form-card content-card" role="region" aria-labelledby="snap-to-form-title">
      <div className="card-header">
        <div className="header-left">
          <span className="card-icon" aria-hidden="true">📸</span>
          <div>
            <h3 id="snap-to-form-title" className="card-title">Snap-to-Form Auto-Fill</h3>
            <span className="card-hint">
              Upload or snap an ID, Ration Card, or Mark Sheet to automatically extract details and populate your form.
            </span>
          </div>
        </div>

        {onClose && (
          <div className="header-right">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onClose}
              aria-label="Close Snap-to-Form"
            >
              ✕ Close
            </button>
          </div>
        )}
      </div>

      {/* Language Selector Bar */}
      <div className="snap-controls-row">
        <div className="form-group-inline">
          <label htmlFor={langSelectId} className="control-label-sm">
            <span aria-hidden="true">🌐</span> Document Language:
          </label>
          <select
            id={langSelectId}
            className="app-select app-select-sm"
            value={selectedLang}
            onChange={(e) => handleLangSelect(e.target.value)}
            disabled={isProcessing}
            aria-label="Select OCR language for document"
          >
            {SUPPORTED_OCR_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Error Banner */}
      {errorMessage && (
        <div className="alert-box alert-error" role="alert">
          <span className="alert-icon" aria-hidden="true">⚠️</span>
          <span>{errorMessage}</span>
          <button
            type="button"
            className="alert-dismiss-btn"
            onClick={() => setErrorMessage('')}
            aria-label="Dismiss error"
          >
            ✕
          </button>
        </div>
      )}

      {/* Success Notification */}
      {appliedSuccess && (
        <div className="alert-box alert-success" role="status" aria-live="polite">
          <span className="alert-icon" aria-hidden="true">✓</span>
          <span>
            <strong>Success!</strong> Information applied to your form. You can now review or edit the fields with voice or keyboard below.
          </span>
        </div>
      )}

      {/* Hidden Native File and Camera Inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png, image/jpeg, image/jpg, image/webp, .pdf, application/pdf"
        style={{ display: 'none' }}
        onChange={(e) => e.target.files?.[0] && processFile(e.target.files[0])}
        aria-hidden="true"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        style={{ display: 'none' }}
        onChange={(e) => e.target.files?.[0] && processFile(e.target.files[0])}
        aria-hidden="true"
      />

      {/* 1. UPLOAD / CAMERA CAPTURE SECTION */}
      {!file ? (
        <div className="snap-upload-area">
          <div
            id={dropzoneId}
            tabIndex={0}
            role="region"
            aria-label="Upload document drop zone. Press Enter or Space to choose a file"
            className={`form-dropzone ${isDragging ? 'form-dropzone-active' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={(e) => {
              e.preventDefault();
              setIsDragging(false);
            }}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              if (e.dataTransfer.files?.[0]) processFile(e.dataTransfer.files[0]);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
          >
            <span className="form-dropzone-icon" aria-hidden="true">📄</span>
            <h4 className="form-dropzone-heading">Upload or Snap Your Document</h4>
            <span className="form-dropzone-or">Supported: Aadhaar, Ration Card, Mark Sheet, Identity IDs, PDF/Images</span>

            <div className="snap-button-group">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Choose a file from device"
              >
                <span aria-hidden="true">📁</span> Choose File
              </button>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => cameraInputRef.current?.click()}
                aria-label="Take a photo using camera"
              >
                <span aria-hidden="true">📷</span> Take Photo
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* 2. FILE PREVIEW & OCR PROGRESS CARD */
        <div className="snap-file-card">
          <div className="snap-file-header">
            <div className="snap-file-meta">
              <span className="snap-file-icon" aria-hidden="true">
                {isPdf ? '📕' : '🖼️'}
              </span>
              <div>
                <strong className="snap-file-title">{file.name}</strong>
                <span className="snap-file-sub">
                  {(file.size / 1024).toFixed(1)} KB • {selectedLang.toUpperCase()}
                </span>
              </div>
            </div>

            {!isProcessing && (
              <button
                type="button"
                className="btn btn-outline-danger btn-sm"
                onClick={handleReset}
                aria-label="Snap or upload another document"
              >
                🔄 Snap Another
              </button>
            )}
          </div>

          {/* Progress Bar during OCR */}
          {isProcessing && (
            <div className="form-ocr-progress-box" role="status" aria-live="polite">
              <div className="progress-header">
                <span className="progress-status-text">
                  <span className="spinner-dot" aria-hidden="true"></span>
                  <strong>{ocrStatusText}</strong>
                </span>
                <span className="progress-percent">{ocrProgress}%</span>
              </div>
              <div className="progress-bar-bg" aria-hidden="true">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${Math.max(8, ocrProgress)}%` }}
                ></div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. CLASSIFICATION & REVIEW GRID (WHEN OCR IS COMPLETE) */}
      {!isProcessing && ocrStatus === 'success' && (
        <div className="snap-review-section">
          {/* Document Type Badge & Selector */}
          <div className="snap-classification-banner">
            <div className="classification-info">
              <span className="classification-icon" aria-hidden="true">
                {docType === DOCUMENT_TYPES.AADHAAR ? '🆔' : docType === DOCUMENT_TYPES.RATION_CARD ? '🌾' : docType === DOCUMENT_TYPES.MARKSHEET ? '🎓' : '📄'}
              </span>
              <div>
                <div className="classification-title-row">
                  <strong>Detected Document:</strong>
                  <span className="badge badge-success">
                    {docTypeLabel} {docTypeConfidence > 0 ? `(~${Math.round(docTypeConfidence * 100)}%)` : ''}
                  </span>
                </div>
                <span className="card-hint">
                  Review the extracted information below before applying to your form. Every value is editable.
                </span>
              </div>
            </div>

            <div className="classification-override">
              <label htmlFor={docTypeSelectId} className="control-label-sm">
                Document Type:
              </label>
              <select
                id={docTypeSelectId}
                className="app-select app-select-sm"
                value={docType}
                onChange={(e) => handleDocTypeChange(e.target.value)}
                aria-label="Change detected document category"
              >
                <option value={DOCUMENT_TYPES.AADHAAR}>Identity Document (Aadhaar)</option>
                <option value={DOCUMENT_TYPES.RATION_CARD}>Ration Card / PDS</option>
                <option value={DOCUMENT_TYPES.MARKSHEET}>Mark Sheet / Academic</option>
                <option value={DOCUMENT_TYPES.GENERIC}>General Document</option>
              </select>
            </div>
          </div>

          {/* Extracted Fields Review List */}
          {hasFields ? (
            <div className="snap-fields-review-grid">
              {extractedFields.map((field) => (
                <div className="snap-field-item" key={field.id}>
                  <div className="snap-field-header">
                    <label htmlFor={`snap-input-${field.id}`} className="snap-field-label">
                      {field.label}
                    </label>
                    <button
                      type="button"
                      className="snap-field-remove-btn"
                      onClick={() => handleRemoveField(field.id)}
                      aria-label={`Remove field ${field.label}`}
                      title="Remove field"
                    >
                      ✕
                    </button>
                  </div>
                  <input
                    id={`snap-input-${field.id}`}
                    type={field.fieldType || 'text'}
                    className="app-input"
                    value={field.value}
                    onChange={(e) => handleFieldValueChange(field.id, e.target.value)}
                    placeholder={field.placeholder || `Enter ${field.label}`}
                    aria-label={`Editable value for ${field.label}`}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="no-fields-fallback-card">
              <span className="fallback-icon" aria-hidden="true">🔍</span>
              <p className="fallback-title">No labeled fields could be confidently extracted automatically.</p>
              <p className="fallback-desc">You can add fields manually or view the extracted raw text.</p>
            </div>
          )}

          {/* Action Bar */}
          <div className="snap-actions-bar">
            <div className="actions-left">
              <button
                type="button"
                className="btn btn-primary btn-large"
                onClick={handleApplyToForm}
                disabled={!hasFields}
                aria-label="Apply reviewed information to the active form"
              >
                <span aria-hidden="true">⚡</span> Apply to Form
              </button>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowAddField(!showAddField)}
                aria-label="Add a missing custom field"
              >
                <span aria-hidden="true">➕</span> Add Field
              </button>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setShowRawText(!showRawText)}
                aria-label="Toggle raw OCR text view"
              >
                <span aria-hidden="true">{showRawText ? '▲' : '👁️'}</span>
                <span>{showRawText ? 'Hide OCR Text' : 'View OCR Text'}</span>
              </button>
            </div>

            <div className="actions-right">
              <button
                type="button"
                className="btn btn-outline-danger btn-sm"
                onClick={handleReset}
                aria-label="Clear document and start over"
              >
                <span aria-hidden="true">🗑️</span> Start Over
              </button>
            </div>
          </div>

          {/* Inline Add Custom Field Form */}
          {showAddField && (
            <form onSubmit={handleAddCustomField} className="snap-add-field-inline">
              <h4>Add Custom Extracted Field</h4>
              <div className="snap-add-field-grid">
                <input
                  type="text"
                  className="app-input"
                  placeholder="Field Label (e.g. Guardian Name)"
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  autoFocus
                  required
                />
                <input
                  type="text"
                  className="app-input"
                  placeholder="Field Value"
                  value={newVal}
                  onChange={(e) => setNewVal(e.target.value)}
                  required
                />
                <select
                  className="app-select"
                  value={newType}
                  onChange={(e) => setNewType(e.target.value)}
                >
                  <option value="text">Text</option>
                  <option value="tel">Phone</option>
                  <option value="email">Email</option>
                  <option value="number">Number</option>
                </select>
                <button type="submit" className="btn btn-primary btn-sm">
                  Add
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowAddField(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Collapsible Raw OCR Text View */}
          {showRawText && rawOcrText && (
            <div className="extracted-text-preview" style={{ marginTop: '1rem' }}>
              <label htmlFor="snap-raw-ocr-text" className="control-label">
                Raw Extracted OCR Text:
              </label>
              <textarea
                id="snap-raw-ocr-text"
                className="app-textarea"
                rows={6}
                value={rawOcrText}
                readOnly
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
