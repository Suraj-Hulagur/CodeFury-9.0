import React, { useState, useMemo } from 'react';
import { STATE_NAMES } from '../india-inclusion-data';
import {
  getAllSchemes,
  filterSchemes,
  filterOrganizations,
  checkSchemeEligibility,
  SUPPORT_ORGANIZATIONS
} from '../services/communityService';
import './Community.css';

export default function Community({ t, lang = 'en', speakFeedback }) {
  // Support Finder Form State
  const [hasCertificate, setHasCertificate] = useState('Yes');
  const [selectedState, setSelectedState] = useState('');
  const [selectedSupportType, setSelectedSupportType] = useState('All');
  const [eligibleSchemes, setEligibleSchemes] = useState([]);
  const [showEligibilityResults, setShowEligibilityResults] = useState(false);

  // Search & Filter State
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'schemes' | 'organizations' | 'finder'
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategoryFilter, setActiveCategoryFilter] = useState('All');
  const [activeStateFilter, setActiveStateFilter] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  // All Indian States from india-inclusion-data
  const stateOptions = useMemo(() => {
    return Object.keys(STATE_NAMES).map((stateKey) => {
      const stateObj = STATE_NAMES[stateKey];
      const localizedName = (stateObj && stateObj[lang]) ? stateObj[lang] : stateKey;
      return { key: stateKey, label: localizedName };
    }).sort((a, b) => a.label.localeCompare(b.label));
  }, [lang]);

  // Combined schemes list from shared service
  const allSchemes = useMemo(() => {
    return getAllSchemes();
  }, []);

  // Handle Eligibility Check using shared service logic
  const handleCheckEligibility = (e) => {
    if (e && e.preventDefault) e.preventDefault();

    const results = checkSchemeEligibility({
      hasCertificate,
      state: selectedState,
      supportType: selectedSupportType
    });

    setEligibleSchemes(results);
    setShowEligibilityResults(true);

    if (speakFeedback) {
      if (hasCertificate === 'No') {
        speakFeedback('A disability certificate is required for welfare benefits. Please register for a UDID card first.');
      } else {
        speakFeedback(`Found ${results.length} eligible government schemes for you.`);
      }
    }
  };

  // Reset Finder
  const handleResetFinder = () => {
    setHasCertificate('Yes');
    setSelectedState('');
    setSelectedSupportType('All');
    setEligibleSchemes([]);
    setShowEligibilityResults(false);
  };

  // Copy phone number or info to clipboard
  const handleCopy = (text, id) => {
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }).catch(console.error);
  };

  // Speech narration helper
  const handleReadAloud = (text) => {
    if (speakFeedback && text) {
      speakFeedback(text);
    }
  };

  // Filtered Schemes for the main directory using shared filtering logic
  const filteredSchemes = useMemo(() => {
    return filterSchemes(allSchemes, {
      searchQuery,
      category: activeCategoryFilter,
      state: activeStateFilter
    });
  }, [allSchemes, searchQuery, activeCategoryFilter, activeStateFilter]);

  // Filtered NGOs and Support Organizations using shared filtering logic
  const filteredOrganizations = useMemo(() => {
    return filterOrganizations(SUPPORT_ORGANIZATIONS, {
      searchQuery,
      category: activeCategoryFilter,
      state: activeStateFilter
    });
  }, [searchQuery, activeCategoryFilter, activeStateFilter]);

  // Category Tag Helper
  const getCategoryClass = (type) => {
    switch (type) {
      case 'Financial': return 'tag-financial';
      case 'Assistive': return 'tag-assistive';
      case 'Education': return 'tag-education';
      case 'Employment': return 'tag-employment';
      default: return 'tag-general';
    }
  };

  return (
    <div className="community-hub-container" role="main" aria-label="Community Resource Hub">
      
      {/* 1. COMPACT COMMUNITY HEADER */}
      <section className="community-header-card">
        <div className="header-badge-row">
          <span className="community-badge">
            <i className="fa-solid fa-handshake-angle" aria-hidden="true"></i>
            <span>Community Hub</span>
          </span>
        </div>
        <h1 className="community-title">Government Schemes & Support Directory</h1>
        <p className="community-subtitle">
          Discover verified welfare assistance, disability pensions, accessible appliances, national helplines, and support networks across India.
        </p>
      </section>

      {/* 2. QUICK ACCESS NAVIGATION */}
      <nav className="quick-access-bar" aria-label="Quick Navigation">
        <span className="quick-label">View:</span>
        <button
          type="button"
          className={`quick-chip ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          <i className="fa-solid fa-border-all" aria-hidden="true"></i>
          <span>All Resources ({allSchemes.length + SUPPORT_ORGANIZATIONS.length})</span>
        </button>

        <button
          type="button"
          className={`quick-chip ${activeTab === 'schemes' ? 'active' : ''}`}
          onClick={() => setActiveTab('schemes')}
        >
          <i className="fa-solid fa-file-shield" aria-hidden="true"></i>
          <span>Government Schemes ({allSchemes.length})</span>
        </button>

        <button
          type="button"
          className={`quick-chip ${activeTab === 'organizations' ? 'active' : ''}`}
          onClick={() => setActiveTab('organizations')}
        >
          <i className="fa-solid fa-users" aria-hidden="true"></i>
          <span>NGOs & Helplines ({SUPPORT_ORGANIZATIONS.length})</span>
        </button>

        <button
          type="button"
          className={`quick-chip ${activeTab === 'finder' ? 'active' : ''}`}
          onClick={() => setActiveTab('finder')}
        >
          <i className="fa-solid fa-compass" aria-hidden="true"></i>
          <span>Eligibility Finder</span>
        </button>
      </nav>

      {/* 3. GUIDED SUPPORT FINDER (ELIGIBILITY FORM) */}
      {(activeTab === 'all' || activeTab === 'finder') && (
        <section className="finder-card" aria-labelledby="finder-heading">
          <div className="section-header-row">
            <div className="section-title-wrap">
              <i className="fa-solid fa-filter-circle-dollar section-icon" aria-hidden="true"></i>
              <h2 id="finder-heading" className="section-title">Guided Scheme & Support Finder</h2>
            </div>
            <span className="badge badge-neutral" style={{ fontSize: '0.75rem' }}>Instant Check</span>
          </div>

          <form onSubmit={handleCheckEligibility} className="finder-form-grid">
            {/* Question 1: Disability Certificate */}
            <div className="form-field-group">
              <label className="field-label">
                <i className="fa-solid fa-id-card-clip" aria-hidden="true"></i>
                <span>1. Do you have a disability certificate or UDID?</span>
              </label>
              <div className="toggle-pill-group" role="radiogroup" aria-label="Disability Certificate Status">
                <button
                  type="button"
                  className={`toggle-pill-btn ${hasCertificate === 'Yes' ? 'selected' : ''}`}
                  onClick={() => setHasCertificate('Yes')}
                  role="radio"
                  aria-checked={hasCertificate === 'Yes'}
                >
                  <i className="fa-solid fa-check" aria-hidden="true"></i>
                  <span>Yes, I have one</span>
                </button>
                <button
                  type="button"
                  className={`toggle-pill-btn ${hasCertificate === 'No' ? 'selected' : ''}`}
                  onClick={() => setHasCertificate('No')}
                  role="radio"
                  aria-checked={hasCertificate === 'No'}
                >
                  <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                  <span>No / Not Yet</span>
                </button>
              </div>
            </div>

            {/* Question 2: State Selection */}
            <div className="form-field-group">
              <label htmlFor="finder-state-select" className="field-label">
                <i className="fa-solid fa-location-dot" aria-hidden="true"></i>
                <span>2. Which State or UT do you reside in?</span>
              </label>
              <select
                id="finder-state-select"
                className="hub-select"
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                aria-label="Select your state"
              >
                <option value="">All India (National Schemes)</option>
                {stateOptions.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Question 3: Support Category */}
            <div className="form-field-group">
              <label className="field-label">
                <i className="fa-solid fa-layer-group" aria-hidden="true"></i>
                <span>3. Primary Type of Support Needed</span>
              </label>
              <div className="category-chips-row">
                {['All', 'Financial', 'Assistive', 'Education', 'Employment'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`category-chip-label ${selectedSupportType === cat ? 'active' : ''}`}
                    onClick={() => setSelectedSupportType(cat)}
                  >
                    <span>{cat === 'All' ? 'All Types' : cat}</span>
                  </button>
                ))}
              </div>
            </div>
          </form>

          <div className="finder-actions-row">
            <button
              type="button"
              className="btn-finder-submit"
              onClick={handleCheckEligibility}
            >
              <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
              <span>Find Eligible Schemes</span>
            </button>

            {showEligibilityResults && (
              <button
                type="button"
                className="btn-finder-reset"
                onClick={handleResetFinder}
              >
                <i className="fa-solid fa-rotate-left" aria-hidden="true"></i>
                <span>Clear Results</span>
              </button>
            )}
          </div>

          {/* Eligibility Results Display */}
          {showEligibilityResults && (
            <div style={{ marginTop: '16px', borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: '800', color: 'var(--neon-cyan, #00f0ff)', margin: 0 }}>
                  <i className="fa-solid fa-circle-check" style={{ marginRight: '6px' }} aria-hidden="true"></i>
                  Matching Schemes ({eligibleSchemes.length})
                </h3>
                <span className="results-counter-badge">Verified by DEPwD</span>
              </div>

              <div className="resources-grid">
                {eligibleSchemes.map((scheme, idx) => (
                  <article key={scheme.id || idx} className="resource-card">
                    <div className="resource-card-top">
                      <div className="card-meta-row">
                        <span className={`tag-category ${getCategoryClass(scheme.type)}`}>
                          {scheme.type}
                        </span>
                        <span className="tag-location">
                          <i className="fa-solid fa-location-pin" aria-hidden="true"></i>
                          <span>{scheme.state}</span>
                        </span>
                      </div>

                      <h4 className="resource-card-title">{scheme.name}</h4>
                      <p className="resource-agency">{scheme.agency}</p>
                      <p className="resource-desc">{scheme.desc}</p>
                    </div>

                    <div className="card-actions-bar">
                      <button
                        type="button"
                        className="btn-listen-action"
                        onClick={() => handleReadAloud(`${scheme.name}. ${scheme.desc}`)}
                        aria-label={`Read aloud details for ${scheme.name}`}
                      >
                        <i className="fa-solid fa-volume-high" aria-hidden="true"></i>
                        <span>Read Aloud</span>
                      </button>

                      {scheme.portal && (
                        <a
                          href={scheme.portal}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-listen-action"
                          aria-label={`Open official portal for ${scheme.name}`}
                        >
                          <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
                          <span>Portal</span>
                        </a>
                      )}

                      <button
                        type="button"
                        className="btn-listen-action"
                        onClick={() => handleCopy(`${scheme.name} - ${scheme.agency}: ${scheme.desc}`, scheme.id || idx)}
                        aria-label="Copy scheme summary"
                      >
                        <i className={copiedId === (scheme.id || idx) ? 'fa-solid fa-check' : 'fa-solid fa-copy'} aria-hidden="true"></i>
                        <span>{copiedId === (scheme.id || idx) ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* 4. SEARCH & FILTER TOOLBAR */}
      {activeTab !== 'finder' && (
        <section className="filter-toolbar-card" aria-label="Directory Filters">
          <div className="search-input-wrapper">
            <i className="fa-solid fa-magnifying-glass search-icon-inside" aria-hidden="true"></i>
            <input
              type="text"
              className="hub-search-input"
              placeholder="Search schemes, organizations, helplines, or keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search schemes and organizations"
            />
          </div>

          <div className="filter-pills-row">
            <div className="filter-chips-left">
              {['All', 'Financial', 'Assistive', 'Education', 'Employment'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`filter-pill ${activeCategoryFilter === cat ? 'active' : ''}`}
                  onClick={() => setActiveCategoryFilter(cat)}
                >
                  {cat === 'All' ? 'All Categories' : cat}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <select
                className="hub-select"
                style={{ minWidth: '180px', minHeight: '36px', fontSize: '0.85rem' }}
                value={activeStateFilter}
                onChange={(e) => setActiveStateFilter(e.target.value)}
                aria-label="Filter by state"
              >
                <option value="">All States</option>
                {stateOptions.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>
      )}

      {/* 5. GOVERNMENT SCHEMES SECTION */}
      {(activeTab === 'all' || activeTab === 'schemes') && (
        <section aria-labelledby="schemes-section-heading">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <i className="fa-solid fa-file-shield" style={{ color: 'var(--neon-cyan, #00f0ff)' }} aria-hidden="true"></i>
              <h2 id="schemes-section-heading" style={{ fontSize: '1.25rem', fontWeight: '800', color: '#fff', margin: 0 }}>
                Government Welfare Schemes
              </h2>
            </div>
            <span className="results-counter-badge">{filteredSchemes.length} Available</span>
          </div>

          <div className="resources-grid">
            {filteredSchemes.map((scheme) => (
              <article key={scheme.id} className="resource-card">
                <div className="resource-card-top">
                  <div className="card-meta-row">
                    <span className={`tag-category ${getCategoryClass(scheme.type)}`}>
                      {scheme.type}
                    </span>
                    <span className="tag-location">
                      <i className="fa-solid fa-location-pin" aria-hidden="true"></i>
                      <span>{scheme.state}</span>
                    </span>
                  </div>

                  <h3 className="resource-card-title">{scheme.name}</h3>
                  <p className="resource-agency">{scheme.agency}</p>
                  <p className="resource-desc">{scheme.desc}</p>
                </div>

                <div className="card-actions-bar">
                  <button
                    type="button"
                    className="btn-listen-action"
                    onClick={() => handleReadAloud(`${scheme.name}. ${scheme.desc}`)}
                    aria-label={`Read aloud details for ${scheme.name}`}
                  >
                    <i className="fa-solid fa-volume-high" aria-hidden="true"></i>
                    <span>Read Aloud</span>
                  </button>

                  {scheme.portal && (
                    <a
                      href={scheme.portal}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-listen-action"
                      aria-label={`Open official portal for ${scheme.name}`}
                    >
                      <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
                      <span>Portal</span>
                    </a>
                  )}

                  <button
                    type="button"
                    className="btn-listen-action"
                    onClick={() => handleCopy(`${scheme.name} (${scheme.agency}): ${scheme.desc}`, scheme.id)}
                    aria-label="Copy scheme text"
                  >
                    <i className={copiedId === scheme.id ? 'fa-solid fa-check' : 'fa-solid fa-copy'} aria-hidden="true"></i>
                    <span>{copiedId === scheme.id ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </article>
            ))}

            {filteredSchemes.length === 0 && (
              <div className="empty-state-card">
                <i className="fa-solid fa-magnifying-glass" style={{ fontSize: '1.5rem', marginBottom: '8px' }} aria-hidden="true"></i>
                <p style={{ margin: 0 }}>No government schemes match your filter criteria.</p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 6. SUPPORT ORGANIZATIONS & HELPLINES SECTION */}
      {(activeTab === 'all' || activeTab === 'organizations') && (
        <section aria-labelledby="ngo-section-heading">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', marginTop: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <i className="fa-solid fa-hand-holding-heart" style={{ color: 'var(--neon-magenta, #ff007f)' }} aria-hidden="true"></i>
              <h2 id="ngo-section-heading" style={{ fontSize: '1.25rem', fontWeight: '800', color: '#fff', margin: 0 }}>
                Verified Helplines &amp; Support Organizations
              </h2>
            </div>
            <span className="results-counter-badge">{filteredOrganizations.length} Listed</span>
          </div>

          <div className="resources-grid">
            {filteredOrganizations.map((org, idx) => (
              <article key={idx} className="resource-card">
                <div className="resource-card-top">
                  <div className="card-meta-row">
                    <span className={`tag-category ${getCategoryClass(org.type)}`}>
                      {org.type}
                    </span>
                    <span className="tag-location">
                      <i className="fa-solid fa-location-pin" aria-hidden="true"></i>
                      <span>{org.state}</span>
                    </span>
                  </div>

                  <h3 className="resource-card-title">{org.name}</h3>
                  <div className="resource-focus-badge">
                    <i className="fa-solid fa-circle-info" style={{ marginRight: '6px' }} aria-hidden="true"></i>
                    <span>{org.focus}</span>
                  </div>
                </div>

                <div className="card-actions-bar">
                  <a
                    href={`tel:${org.phone}`}
                    className="btn-phone-call"
                    aria-label={`Call ${org.name} at ${org.phone}`}
                  >
                    <i className="fa-solid fa-phone" aria-hidden="true"></i>
                    <span>{org.phone}</span>
                  </a>

                  {org.portal && (
                    <a
                      href={org.portal}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-listen-action"
                      aria-label={`Open official website for ${org.name}`}
                    >
                      <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
                      <span>Website</span>
                    </a>
                  )}

                  <button
                    type="button"
                    className="btn-listen-action"
                    onClick={() => handleCopy(org.alternatePhone ? `${org.phone} / ${org.alternatePhone}` : org.phone, `phone-${idx}`)}
                    aria-label={`Copy phone number for ${org.name}`}
                  >
                    <i className={copiedId === `phone-${idx}` ? 'fa-solid fa-check' : 'fa-solid fa-copy'} aria-hidden="true"></i>
                    <span>{copiedId === `phone-${idx}` ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </article>
            ))}

            {filteredOrganizations.length === 0 && (
              <div className="empty-state-card">
                <i className="fa-solid fa-magnifying-glass" style={{ fontSize: '1.5rem', marginBottom: '8px' }} aria-hidden="true"></i>
                <p style={{ margin: 0 }}>No support organizations match your search query.</p>
              </div>
            )}
          </div>
        </section>
      )}

    </div>
  );
}
