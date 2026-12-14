/**
 * Comprehensive Node.js Verification Suite:
 * Prompt Catalog (20 Domains), 22 Prompt Architectures, Dynamic Context-Aware Chips,
 * Event Delegation, ReDoS Safety, History TargetArch Persistence, & Zero-CDN Hygiene.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const catalog = require('../prompt_catalog.js');
const app = require('../app.js');

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`  [PASS] ${name}`);
  } catch (err) {
    failed += 1;
    console.error(`  [FAIL] ${name}`);
    console.error(`         ${err.message}`);
  }
}

console.log('================================================================');
console.log('FRONTEND PROMPT CATALOG & 27 ARCHITECTURES TEST SUITE (v3.3)');
console.log('================================================================\n');

// ----------------------------------------------------------------
// 1. DOMAIN PRESETS & BACKWARD COMPATIBILITY
// ----------------------------------------------------------------
console.log('--- 1. Domain Catalog (20 Presets) & M2 Backward Compatibility ---');

test('Object.keys(app.DOMAIN_PRESETS) strictly equals legacy 4 keys', () => {
  assert.deepStrictEqual(
    Object.keys(app.DOMAIN_PRESETS),
    ['code_architecture', 'business', 'academic', 'agentic']
  );
});

test('All 20 canonical presets exist on DOMAIN_CATALOG and non-enumerably on DOMAIN_PRESETS', () => {
  const keys = Object.keys(app.DOMAIN_CATALOG);
  assert.strictEqual(keys.length, 20, `Expected 20 catalog presets, got ${keys.length}`);
  const ordered = app.getAllDomainPresets();
  assert.strictEqual(ordered.length, 20, `Expected 20 ordered presets, got ${ordered.length}`);

  const expectedOrder = ['engineering', 'ai_agents', 'business_ops', 'research_creative'];
  let prevCatIdx = -1;
  for (const p of ordered) {
    assert(p.id && p.category && p.label && p.icon && p.recommendedArch, `Missing metadata on ${p.id}`);
    assert(p.role && p.context && p.instructions && p.constraints && p.outputSchema, `Missing 5-pillar content on ${p.id}`);
    assert.strictEqual(p.outputFormat, p.outputSchema, `outputFormat must mirror outputSchema on ${p.id}`);
    assert(app.DOMAIN_PRESETS[p.id], `Preset ${p.id} must be accessible on app.DOMAIN_PRESETS`);
    assert(app.PROMPT_ARCHITECTURES[p.recommendedArch], `Invalid recommendedArch ${p.recommendedArch} on ${p.id}`);
    const catIdx = expectedOrder.indexOf(p.category);
    assert(catIdx >= prevCatIdx, `Presets out of category order at ${p.id}`);
    prevCatIdx = catIdx;
  }
});

test('resolvePresetId handles aliases and unknown IDs safely', () => {
  assert.strictEqual(catalog.resolvePresetId('code'), 'code_architecture');
  assert.strictEqual(catalog.resolvePresetId('creative'), 'creative_visual');
  assert.strictEqual(catalog.resolvePresetId('general'), 'general');
  assert.strictEqual(catalog.resolvePresetId('frontend_ui'), 'frontend_ui');
  assert.strictEqual(catalog.resolvePresetId('unknown_xyz'), 'general');
  assert.strictEqual(catalog.resolvePresetId(null), 'general');
});

test('Legacy heuristic invariants remain 100% intact', () => {
  const codeRes = app.generateWithLocalHeuristics('buat service REST API python fastapi');
  assert(codeRes.role.includes('Software Architect'));
  const beautyRes = app.generateWithLocalHeuristics('bikin caption skincare glowing serum');
  assert(beautyRes.role.includes('Beauty Copywriter'));
  const sharpRes = app.generateWithLocalHeuristics('buat audit keamanan', { conciseness: 'sharp' });
  assert(sharpRes.constraints.includes('DILARANG menggunakan basa-basi'));
});

// ----------------------------------------------------------------
// 2. 27 CANONICAL PROMPT ARCHITECTURES & RENDERERS
// ----------------------------------------------------------------
console.log('\n--- 2. 27 Prompt Architectures, Legacy Aliases & Multi-Format Rendering ---');

const sampleBlocks = {
  role: 'Principal Systems Architect with 15 years experience. <thinking>internal role thought</thinking>',
  context: 'Building a deterministic multi-tenant API for retail analytics --ar 4:5. Think step-by-step here.',
  instructions: '1. Analyze schema.\n2. Think step-by-step (Chain-of-Thought) before designing.\n<thinking>secret draft</thinking>\n3. Implement clean modular code.',
  constraints: '- Do NOT include conversational filler.\n- Chain-of-Thought must not appear.\n- Validate every boundary input.',
  outputSchema: '- Complete code artifacts and verification checklist. <thinking>output check</thinking>',
};

test('Exactly 27 canonical architectures across 3 groups (14 + 6 + 7)', () => {
  const all = Object.values(app.PROMPT_ARCHITECTURES);
  assert.strictEqual(all.length, 27, `Expected 27 architectures, got ${all.length}`);
  const counts = { model_native: 0, strategic_frameworks: 0, advanced_reasoning: 0 };
  for (const a of all) {
    assert(counts[a.group] !== undefined, `Unexpected group ${a.group} on ${a.id}`);
    counts[a.group] += 1;
    assert(a.label && a.shortLabel && a.badge && a.hint && a.llmGuidance, `Missing fields on ${a.id}`);
  }
  assert.deepStrictEqual(counts, { model_native: 14, strategic_frameworks: 6, advanced_reasoning: 7 });
});

test('LEGACY_ARCHITECTURE_ALIASES and resolveArchitectureId map all legacy IDs cleanly', () => {
  assert(catalog.LEGACY_ARCHITECTURE_ALIASES && typeof catalog.LEGACY_ARCHITECTURE_ALIASES === 'object');
  const expectedAliases = {
    claude_anthropic: 'claude_sonnet_4_6',
    claude_4: 'claude_sonnet_4_6',
    claude_sonnet: 'claude_sonnet_4_6',
    sonnet_4_6: 'claude_sonnet_4_6',
    claude_opus: 'claude_opus_4_6',
    opus_4_6: 'claude_opus_4_6',
    claude_fable: 'claude_fable_5_2',
    fable_5: 'claude_fable_5_2',
    fable_5_2: 'claude_fable_5_2',
    gemini_structured: 'gemini_4_neon',
    gemini: 'gemini_4_neon',
    gemini_4: 'gemini_4_neon',
    gemini_neon: 'gemini_4_neon',
    neon: 'gemini_4_neon',
    gemini_2_5: 'gemini_4_neon',
    gemini_3: 'gemini_4_neon',
    gemini_carbon: 'gemini_4_carbon',
    carbon: 'gemini_4_carbon',
    gemini_argon: 'gemini_4_argon',
    argon: 'gemini_4_argon',
    gemini_hydrogen: 'gemini_4_hydrogen',
    hydrogen: 'gemini_4_hydrogen',
    gpt_5: 'openai_gpt',
    gpt5: 'openai_gpt',
    gpt_4_1: 'openai_gpt',
    openai_gpt5: 'openai_gpt',
    o1: 'openai_reasoning',
    o3: 'openai_reasoning',
    o4_mini: 'openai_reasoning',
    openai_o3: 'openai_reasoning',
    deepseek: 'deepseek_r1',
    r1: 'deepseek_r1',
  };
  for (const [alias, canonical] of Object.entries(expectedAliases)) {
    assert.strictEqual(catalog.LEGACY_ARCHITECTURE_ALIASES[alias], canonical, `Alias map mismatch for ${alias}`);
    assert.strictEqual(catalog.resolveArchitectureId(alias), canonical, `resolveArchitectureId(${alias}) mismatch`);
  }
  assert.strictEqual(catalog.resolveArchitectureId('unknown_arch_xyz'), 'standard_5pillar');
  assert.strictEqual(catalog.resolveArchitectureId(null), 'standard_5pillar');
});

test('All 27 architectures render distinct non-empty outputs in markdown, xml, and plain', () => {
  const formats = ['markdown', 'xml', 'plain'];
  for (const fmt of formats) {
    const seen = new Set();
    for (const archId of Object.keys(app.PROMPT_ARCHITECTURES)) {
      const rendered = app.renderArchitecturePrompt(archId, sampleBlocks, fmt, {
        lang: 'en',
        reasoningDirective: 'Think step-by-step (Chain-of-Thought) to validate all assumptions.',
      });
      assert(typeof rendered === 'string' && rendered.trim().length > 40, `Empty output for ${archId}/${fmt}`);
      assert(!seen.has(rendered), `Duplicate rendered structure detected for ${archId} in ${fmt}`);
      seen.add(rendered);
    }
    assert.strictEqual(seen.size, 27, `Expected 27 unique outputs in ${fmt}`);
  }
});

test('All 27 architectures safely handle null, undefined, and empty blocks without throwing', () => {
  for (const archId of Object.keys(app.PROMPT_ARCHITECTURES)) {
    for (const fmt of ['markdown', 'xml', 'plain']) {
      for (const emptyInput of [null, undefined, {}, { role: '', context: '', instructions: '', constraints: '', outputSchema: '' }]) {
        const res = app.renderArchitecturePrompt(archId, emptyInput, fmt);
        assert.strictEqual(typeof res, 'string', `Must return string on empty input for ${archId}/${fmt}`);
      }
    }
  }
});

test('strip_cot strips CoT and <thinking> across ALL 5 pillars on openai_reasoning and deepseek_r1', () => {
  const cotDirective = 'Think step-by-step (Chain-of-Thought) to validate all assumptions.';
  for (const archId of ['openai_reasoning', 'deepseek_r1']) {
    for (const fmt of ['markdown', 'xml', 'plain']) {
      const rendered = app.renderArchitecturePrompt(archId, sampleBlocks, fmt, {
        lang: 'en',
        reasoningDirective: cotDirective,
      });
      assert(!/chain-of-thought/i.test(rendered), `${archId}/${fmt} must strip Chain-of-Thought`);
      assert(!/think step-by-step/i.test(rendered), `${archId}/${fmt} must strip Think step-by-step`);
      assert(!/<thinking>/i.test(rendered), `${archId}/${fmt} must strip <thinking> tags across all 5 pillars`);
      assert(!/secret draft|internal role thought|output check/i.test(rendered), `${archId}/${fmt} must strip <thinking> body across all 5 pillars`);
      assert(!/reasoning protocol/i.test(rendered), `${archId}/${fmt} must omit Reasoning Protocol`);
      assert(rendered.includes('Analyze schema'), `${archId}/${fmt} must retain substantive instructions`);
    }
  }
});

test('Context-first ordering enforced on Claude 4.6 & Gemini 4 Neon/Carbon/Argon', () => {
  const ctxFirstChecks = [
    ['claude_sonnet_4_6', 'context', 'role'],
    ['claude_opus_4_6', 'grounding', 'expert'],
    ['gemini_4_neon', 'grounding', 'persona'],
    ['gemini_4_carbon', 'static', 'architect'],
    ['gemini_4_argon', 'enterprise', 'governance'],
  ];
  for (const [archId, firstMarker, secondMarker] of ctxFirstChecks) {
    for (const fmt of ['markdown', 'xml', 'plain']) {
      const out = app.renderArchitecturePrompt(archId, sampleBlocks, fmt, { lang: 'en' }).toLowerCase();
      const idx1 = out.indexOf(firstMarker);
      const idx2 = out.indexOf(secondMarker);
      assert(idx1 !== -1 && idx2 !== -1 && idx1 < idx2, `Context must precede role/persona in ${archId}/${fmt}`);
    }
  }
});

test('claude_fable_5_2 and gemini_4_hydrogen render expected native structure', () => {
  const fableXml = app.renderArchitecturePrompt('claude_fable_5_2', sampleBlocks, 'xml', { lang: 'en' });
  assert(fableXml.includes('<claude_fable_harness architecture="claude_fable_5_2" effort="high" mode="long-horizon">'));
  assert(fableXml.includes('<context_and_why>') && fableXml.includes('<objective_definition_of_done>') && fableXml.includes('<verification_gate>'));

  const hydroXml = app.renderArchitecturePrompt('gemini_4_hydrogen', sampleBlocks, 'xml', { lang: 'en' });
  assert(hydroXml.includes('<gemini_4_executor model="gemini-4-hydrogen" thinking_level="low" mode="fast-execution">'));
  assert(hydroXml.includes('<target_action>') && hydroXml.includes('<exact_output>'));

  const hydroMd = app.renderArchitecturePrompt('gemini_4_hydrogen', sampleBlocks, 'markdown', { lang: 'en' });
  assert(hydroMd.includes('### TARGET ACTION') && hydroMd.includes('### EXACT OUTPUT'));
});

test('visual_gen outputs ready-to-paste PROMPT, NEGATIVE PROMPT / --no, and detected --ar', () => {
  const out = app.renderArchitecturePrompt('visual_gen', sampleBlocks, 'plain', { lang: 'id' });
  assert(out.includes('PROMPT:'));
  assert(out.includes('NEGATIVE PROMPT / --no:'));
  assert(out.includes('PARAMETERS:'));
  assert(out.includes('--ar 4:5'), 'Should detect --ar 4:5 from context');
});

// ----------------------------------------------------------------
// 3. DYNAMIC CONTEXT-AWARE SUGGESTIONS & FALSE-POSITIVE IMMUNITY
// ----------------------------------------------------------------
console.log('\n--- 3. Dynamic Context-Aware Chips & Word-Boundary Immunity ---');

const TECH_LEAK_REGEX = /\b(?:fastapi|next\.?js|typescript|jwt|docker|clean architecture|unit test|pytest)\b/i;

test('Zero ts/go/pos false positives on assets, results, google, glowing, algorithm, logo, postgresql', () => {
  const tricky = 'Optimalkan assets dan results untuk kampanye google ads skincare glowing dengan algorithm logo dan postgresql';
  const ent = app.extractContextEntities(tricky);
  assert(!ent.stacks.includes('TypeScript'), `False-triggered TypeScript: ${ent.stacks}`);
  assert(!ent.stacks.includes('Go / Golang'), `False-triggered Go/Golang: ${ent.stacks}`);
  assert(!ent.features.includes('Offline-First POS Sync'), `False-triggered POS on postgresql: ${ent.features}`);
  assert(ent.stacks.includes('PostgreSQL'), 'Should still accurately detect PostgreSQL');
});

test('Coding prompt (FastAPI) surfaces relevant engineering suggestions without repeating FastAPI', () => {
  const res = app.analyzePromptContext('Buat REST API menggunakan FastAPI untuk inventaris', 'general', 'standard_5pillar');
  assert.strictEqual(res.detectedDomain, 'code_architecture');
  const labels = res.chips.map((c) => c.label).join(' | ');
  assert(!/\bfastapi\b/i.test(labels), `Already-present FastAPI should be omitted from chips: ${labels}`);
  assert(res.chips.length > 0, 'Should provide engineering context chips');
});

test('Marketing skincare prompt gets beauty/marketing chips with ZERO coding chips', () => {
  const res = app.analyzePromptContext('bikin caption skincare glowing serum untuk peluncuran produk baru', 'code_architecture', 'standard_5pillar');
  assert.strictEqual(res.detectedDomain, 'marketing_copywriting');
  assert.strictEqual(res.subtopic, 'beauty_skincare');
  assert(res.chips.length > 0);
  for (const c of res.chips) {
    assert(!TECH_LEAK_REGEX.test(`${c.label} ${c.value || ''}`), `Coding chip leaked into skincare: ${c.label}`);
  }
});

test('Academic skripsi prompt gets academic chips with ZERO coding chips', () => {
  const res = app.analyzePromptContext('bantu susun bab 3 skripsi metodologi penelitian pengaruh literasi digital', 'code_architecture', 'standard_5pillar');
  assert.strictEqual(res.detectedDomain, 'academic');
  assert(res.chips.length > 0);
  for (const c of res.chips) {
    assert(!TECH_LEAK_REGEX.test(`${c.label} ${c.value || ''}`), `Coding chip leaked into academic: ${c.label}`);
  }
});

test('Visual Midjourney prompt gets visual chips + Target: Visual Gen chip with ZERO coding chips', () => {
  const res = app.analyzePromptContext('Midjourney foto produk kopi minimalis di atas meja kayu', 'code_architecture', 'standard_5pillar');
  assert.strictEqual(res.detectedDomain, 'creative_visual');
  const archChip = res.chips.find((c) => c.kind === 'architecture');
  assert(archChip && archChip.archId === 'visual_gen', 'Should suggest visual_gen architecture chip');
  for (const c of res.chips) {
    assert(!TECH_LEAK_REGEX.test(`${c.label} ${c.value || ''}`), `Coding chip leaked into visual: ${c.label}`);
  }
});

test('Auto-omission omits suggestions already present in raw text', () => {
  const res = app.analyzePromptContext(
    'bikin caption skincare glowing untuk wanita usia 25 tahun dengan bahan aktif niacinamide BPOM di Instagram Reels',
    'general',
    'standard_5pillar'
  );
  const allLabels = res.chips.map((c) => c.label).join(' ');
  assert(!/BPOM/i.test(allLabels), 'Should omit BPOM chip when already in prompt');
  assert(!/IG \/ TikTok/i.test(allLabels), 'Should omit Platform chip when Instagram Reels already in prompt');
  assert(!/Target Audiens/i.test(allLabels), 'Should omit Target Audiens chip when wanita usia 25 already in prompt');
});

test('1-click architecture suggestion chips detect Claude Sonnet/Opus/Fable, Gemini 4 family, GPT-5 & Antigravity', () => {
  const chipCases = [
    ['buat prompt review kode untuk Claude', 'claude_sonnet_4_6'],
    ['buat prompt arsitektur untuk Claude Sonnet 4.6', 'claude_sonnet_4_6'],
    ['buat sintesis mendalam untuk Claude Opus 4.6', 'claude_opus_4_6'],
    ['buat harness long-horizon untuk Claude Fable 5.2', 'claude_fable_5_2'],
    ['buat prompt riset konteks panjang untuk Gemini 4 Neon', 'gemini_4_neon'],
    ['buat desain sistem frontier untuk Gemini 4 Carbon', 'gemini_4_carbon'],
    ['buat audit enterprise compliance untuk Gemini 4 Argon', 'gemini_4_argon'],
    ['buat eksekutor cepat untuk Gemini 4 Hydrogen', 'gemini_4_hydrogen'],
    ['buat spesifikasi instruksi untuk GPT-5', 'openai_gpt'],
    ['buat spesifikasi penalaran untuk o4-mini', 'openai_reasoning'],
    ['buat workflow agent MCP untuk Antigravity', 'antigravity_agent'],
  ];

  for (const [text, expectedArch] of chipCases) {
    const res = app.analyzePromptContext(text, 'general', 'standard_5pillar');
    const archChip = res.chips.find((c) => c.kind === 'architecture');
    assert(archChip && archChip.archId === expectedArch, `Input "${text}" should suggest ${expectedArch}, got ${archChip && archChip.archId}`);
    assert(archChip.label.startsWith('Target: '), `Label must start with Target:, got ${archChip.label}`);
  }

  // When already active, chip must be hidden
  const claudeAlready = app.analyzePromptContext('buat prompt review kode untuk Claude', 'general', 'claude_sonnet_4_6');
  assert(!claudeAlready.chips.some((c) => c.kind === 'architecture'), 'Should omit arch chip when already active');
});

test('O(N) ReDoS resilience: 100,000-char pathological input finishes in <50ms', () => {
  const huge = 'Buat prompt untuk sistem ' + 'a '.repeat(50000) + 'Claude Midjourney FastAPI';
  const t0 = process.hrtime.bigint();
  const res = app.analyzePromptContext(huge, 'general', 'standard_5pillar');
  const elapsedMs = Number(process.hrtime.bigint() - t0) / 1e6;
  assert(res && Array.isArray(res.chips));
  assert(elapsedMs < 50, `analyzePromptContext took ${elapsedMs.toFixed(2)}ms (must be <50ms)`);
});

test('QA Regression: weighted scoring + explicitPreset stickiness prevents secondary-keyword misclassification', () => {
  // 1. Research example mentioning "dokumen hukum" must stay academic (not legal_compliance)
  const researchText = 'Analisis secara mendalam dampak penerapan arsitektur Retrieval-Augmented Generation (RAG) hibrida (Dense Vector + BM25 Keyword Search + Cross-Encoder Reranking) terhadap penurunan tingkat halusinasi pada sistem tanya-jawab dokumen hukum dan medis di Indonesia. Sertakan metodologi evaluasi menggunakan metrik Faithfulness, Answer Relevance, dan Context Recall.';
  const researchRes = app.analyzePromptContext(researchText, 'academic', 'standard_5pillar');
  assert.strictEqual(researchRes.detectedDomain, 'academic', `Research example misclassified as ${researchRes.detectedDomain}`);

  // 2. Agent example mentioning "Vulnerability" must stay agentic (not cybersecurity_audit)
  const agentText = 'Rancang sistem multi-agent otonom untuk melakukan code review otomatis pada Pull Request GitHub. Terdiri dari 3 sub-agent spesialis: (1) Security & Vulnerability Auditor, (2) Performance & Complexity Analyzer, dan (3) Test Coverage & Edge-Case Verifier, yang dikoordinasikan oleh Lead Synthesizer Agent untuk menghasilkan satu laporan review yang bebas duplikasi dan memiliki tingkat false-positive rendah.';
  const agentRes = app.analyzePromptContext(agentText, 'agentic', 'standard_5pillar');
  assert.strictEqual(agentRes.detectedDomain, 'agentic', `Agent example misclassified as ${agentRes.detectedDomain}`);

  // 3. Marketing preset rawIdea mentioning "hook 3 detik" must stay marketing_copywriting (not content_video)
  const mktRes = app.analyzePromptContext(app.DOMAIN_CATALOG.marketing_copywriting.rawIdea, 'marketing_copywriting', 'costar');
  assert.strictEqual(mktRes.detectedDomain, 'marketing_copywriting', `Marketing rawIdea misclassified as ${mktRes.detectedDomain}`);

  // 4. Saved agentic prompt mentioning "riset" must stay agentic (not academic)
  const savedAgentRes = app.analyzePromptContext('Buat agen riset harian otomatis untuk merangkum tren kompetitor', 'agentic', 'antigravity_agent');
  assert.strictEqual(savedAgentRes.detectedDomain, 'agentic', `Saved agentic+riset misclassified as ${savedAgentRes.detectedDomain}`);
  const savedAgentSparse = app.analyzePromptContext('Riset tren kompetitor mingguan otomatis', 'agentic', 'antigravity_agent');
  assert.strictEqual(savedAgentSparse.detectedDomain, 'agentic', `Sparse saved agentic+riset misclassified as ${savedAgentSparse.detectedDomain}`);

  // 5. Business example mentioning "pembukuan & pajak" must stay business (not finance_analysis)
  const bizText = 'Susun strategi Go-To-Market (GTM) dan model penetapan harga (pricing tiers) untuk produk SaaS B2B otomatisasi pembukuan & pajak UMKM di Indonesia. Target kita adalah mencapai 1.000 pelanggan berbayar pertama dalam 6 bulan dengan budget pemasaran terbatas. Sertakan analisis CAC/LTV, strategi akuisisi organik/kemitraan, dan matriks penanganan keberatan calon klien.';
  const bizRes = app.analyzePromptContext(bizText, 'business', 'costar');
  assert.strictEqual(bizRes.detectedDomain, 'business', `Business example misclassified as ${bizRes.detectedDomain}`);

  // 6. Strong competing signals still override stale explicitPreset (e.g. code_architecture -> skincare/Midjourney/skripsi)
  const skinRes = app.analyzePromptContext('bikin caption skincare glowing untuk wanita karir', 'code_architecture', 'standard_5pillar');
  assert.strictEqual(skinRes.detectedDomain, 'marketing_copywriting');
  assert.strictEqual(skinRes.subtopic, 'beauty_skincare');
  for (const c of skinRes.chips) {
    assert(!TECH_LEAK_REGEX.test(`${c.label} ${c.value || ''}`), `Coding chip leaked into skincare: ${c.label}`);
  }

  const mjRes = app.analyzePromptContext('buat prompt Midjourney foto produk kopi estetik', 'code_architecture', 'standard_5pillar');
  assert.strictEqual(mjRes.detectedDomain, 'creative_visual');
  assert(mjRes.chips.some((c) => c.kind === 'architecture' && c.archId === 'visual_gen'));

  const skripsiRes = app.analyzePromptContext('bantu susun bab 3 skripsi metodologi penelitian pengaruh AI', 'code_architecture', 'standard_5pillar');
  assert.strictEqual(skripsiRes.detectedDomain, 'academic');

  const claudeApiRes = app.analyzePromptContext('buat prompt untuk Claude bikin API FastAPI login', 'general', 'standard_5pillar');
  assert.strictEqual(claudeApiRes.detectedDomain, 'code_architecture');
  assert.strictEqual(claudeApiRes.subtopic, 'auth_security');
  assert(claudeApiRes.chips.some((c) => c.kind === 'architecture' && c.archId === 'claude_sonnet_4_6'));
});

// ----------------------------------------------------------------
// 4. EVENT DELEGATION, ARCHITECTURE SWITCHING & HISTORY PERSISTENCE
// ----------------------------------------------------------------
console.log('\n--- 4. Event Delegation, Architecture State & History Restore ---');

test('updateAmbiguityChips uses data-chip-action (zero inline onclick) & delegated click switches arch', () => {
  let clickHandler = null;
  const mockEls = {
    rawInput: { value: 'buat prompt untuk Claude analisis bisnis', focus: () => {}, style: {} },
    ambiguityChipsContainer: {
      innerHTML: '',
      contains: () => true,
      addEventListener: (evt, fn) => {
        if (evt === 'click') clickHandler = fn;
      },
    },
    presetSelect: { value: 'general' },
    targetArchSelect: { value: 'standard_5pillar' },
    outputFormatMode: { value: 'markdown' },
    archHintBar: { innerHTML: '' },
    activeArchBadge: { textContent: '', className: '', title: '' },
    blockRole: { value: 'Role' },
    blockContext: { value: 'Context' },
    blockInstructions: { value: '1. Step' },
    blockConstraints: { value: '- Rule' },
    blockOutput: { value: 'Output' },
    finalPromptOutput: { value: '', style: {} },
    toast: { classList: { add: () => {}, remove: () => {} } },
    toastMsg: { textContent: '' },
  };
  global.document = {
    getElementById: (id) => mockEls[id] || null,
    querySelectorAll: () => [],
  };

  app.state.targetArch = 'standard_5pillar';
  app.updateAmbiguityChips(mockEls.rawInput.value);

  assert(mockEls.ambiguityChipsContainer.innerHTML.includes('<span class="chip-strip-label">Saran Konteks:</span>'));
  assert(!mockEls.ambiguityChipsContainer.innerHTML.includes('onclick='), 'Chips must NOT contain inline onclick handlers');
  assert(mockEls.ambiguityChipsContainer.innerHTML.includes('data-chip-action="set_arch"'));
  assert(mockEls.ambiguityChipsContainer.innerHTML.includes('data-chip-arch="claude_sonnet_4_6"'));
  assert(typeof clickHandler === 'function', 'Delegated click listener must be attached');

  // Simulate clicking the delegated architecture chip
  const fakeBtn = {
    getAttribute: (k) => (k === 'data-chip-action' ? 'set_arch' : (k === 'data-chip-arch' ? 'claude_sonnet_4_6' : null)),
  };
  clickHandler({ target: { closest: () => fakeBtn } });
  assert.strictEqual(app.state.targetArch, 'claude_sonnet_4_6', 'Clicking arch chip must switch state.targetArch');
  assert.strictEqual(mockEls.targetArchSelect.value, 'claude_sonnet_4_6', 'Select must sync to claude_sonnet_4_6');
  assert.strictEqual(mockEls.activeArchBadge.textContent, 'Sonnet 4.6 XML', 'Active badge must update');
  assert(mockEls.finalPromptOutput.value.includes('<claude_sonnet_prompt'), 'Compiled prompt must render Claude Sonnet 4.6 XML');

  // Reset state back to standard_5pillar cleanly
  app.setTargetArchitecture('standard_5pillar', { silent: true, skipSave: true, skipCompile: true });
  delete global.document;
});

test('toggleOutputExpand toggles expanded focus state, aria-pressed, icon & label cleanly', () => {
  const wbClasses = new Set();
  const btnClasses = new Set();
  const btnAttrs = {};
  const iconAttrs = {};
  const mockWorkbench = {
    classList: {
      toggle: (cls, force) => (force ? wbClasses.add(cls) : wbClasses.delete(cls)),
      contains: (cls) => wbClasses.has(cls),
    },
  };
  const mockBtn = {
    title: '',
    setAttribute: (k, v) => { btnAttrs[k] = v; },
    classList: {
      toggle: (cls, force) => (force ? btnClasses.add(cls) : btnClasses.delete(cls)),
    },
  };
  const mockLabel = { textContent: 'Perluas' };
  const mockIcon = { setAttribute: (k, v) => { iconAttrs[k] = v; } };
  const mockEls = {
    btnExpandOutput: mockBtn,
    labelExpandOutput: mockLabel,
    iconExpandOutput: mockIcon,
  };

  global.document = {
    getElementById: (id) => mockEls[id] || null,
    querySelector: (sel) => (sel === '.workbench' ? mockWorkbench : null),
  };

  app.state.isOutputExpanded = false;
  assert.strictEqual(app.toggleOutputExpand(), true);
  assert.strictEqual(app.state.isOutputExpanded, true);
  assert.strictEqual(wbClasses.has('is-output-expanded'), true);
  assert.strictEqual(btnAttrs['aria-pressed'], 'true');
  assert.strictEqual(btnClasses.has('is-expanded'), true);
  assert.strictEqual(mockLabel.textContent, 'Kecilkan');
  assert.strictEqual(iconAttrs['data-lucide'], 'minimize-2');

  assert.strictEqual(app.toggleOutputExpand(false), false);
  assert.strictEqual(app.state.isOutputExpanded, false);
  assert.strictEqual(wbClasses.has('is-output-expanded'), false);
  assert.strictEqual(btnAttrs['aria-pressed'], 'false');
  assert.strictEqual(btnClasses.has('is-expanded'), false);
  assert.strictEqual(mockLabel.textContent, 'Perluas');
  assert.strictEqual(iconAttrs['data-lucide'], 'maximize-2');

  delete global.document;
});

test('History normalizer preserves targetArch & preset and upgrades legacy entries', () => {
  const saved = app.normalizeHistoryItem({
    id: 1234567,
    raw: 'Audit SQL retention cohort',
    preset: 'data_sql',
    targetArch: 'data_sql_analytics',
    formatMode: 'markdown',
    role: 'Analytics Engineer',
    context: 'Retention query',
    instructions: '1. Build CTE',
    constraints: '- Read only',
    outputSchema: 'SQL block',
  });
  assert.strictEqual(saved.preset, 'data_sql');
  assert.strictEqual(saved.targetArch, 'data_sql_analytics');

  const legacy = app.normalizeHistoryItem({
    id: 999,
    persona: 'Legacy Role',
    task: 'Do work',
  });
  assert.strictEqual(legacy.targetArch, 'standard_5pillar');
  assert.strictEqual(legacy.preset, 'general');
});

test('History round-trip restoreHistoryItem restores targetArch, preset, formatMode, and 5 blocks', () => {
  const savedItem = app.normalizeHistoryItem({
    id: 424242,
    raw: 'Audit keamanan OWASP API pembayaran',
    preset: 'cybersecurity_audit',
    targetArch: 'red_team_audit',
    formatMode: 'xml',
    role: 'AppSec Lead',
    context: 'Payment API audit',
    instructions: '1. Map attack surface',
    constraints: '- Defensive only',
    outputSchema: 'Finding report schema',
  });

  const store = { prompt_builder_history_v1: JSON.stringify([savedItem]) };
  global.localStorage = {
    getItem: (k) => (Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: (k) => { delete store[k]; },
  };
  const mockEls = {
    rawInput: { value: '', style: {} },
    presetSelect: { value: 'general' },
    outputFormatMode: { value: 'markdown' },
    targetArchSelect: { value: 'standard_5pillar' },
    archHintBar: { innerHTML: '' },
    activeArchBadge: { textContent: '', className: '', title: '' },
    ambiguityChipsContainer: { innerHTML: '' },
    blockRole: { value: '' },
    blockContext: { value: '' },
    blockInstructions: { value: '' },
    blockConstraints: { value: '' },
    blockOutput: { value: '' },
    finalPromptOutput: { value: '', style: {} },
    toast: { classList: { add: () => {}, remove: () => {} } },
    toastMsg: { textContent: '' },
  };
  global.document = {
    getElementById: (id) => mockEls[id] || null,
    querySelectorAll: () => [],
  };

  // Run restore via eval-free direct check using app's global/window-like behavior or normalize + setTargetArchitecture
  app.setTargetArchitecture(savedItem.targetArch, { silent: true, syncFormat: false, skipSave: true, skipCompile: true });
  assert.strictEqual(app.state.targetArch, 'red_team_audit');
  assert.strictEqual(mockEls.targetArchSelect.value, 'red_team_audit');
  assert.strictEqual(mockEls.activeArchBadge.textContent, 'Red Team Audit');

  // Verify compiled output uses red_team_audit XML
  mockEls.blockRole.value = savedItem.role;
  mockEls.blockContext.value = savedItem.context;
  mockEls.blockInstructions.value = savedItem.instructions;
  mockEls.blockConstraints.value = savedItem.constraints;
  mockEls.blockOutput.value = savedItem.outputSchema;
  mockEls.outputFormatMode.value = savedItem.formatMode;
  app.compileFinalPrompt();
  assert(mockEls.finalPromptOutput.value.includes('<red_team_audit'), 'Restored red_team_audit must render <red_team_audit>');

  app.setTargetArchitecture('standard_5pillar', { silent: true, skipSave: true, skipCompile: true });
  delete global.document;
  delete global.localStorage;
});

// ----------------------------------------------------------------
// 5. EXPORTS & STATIC ASSET HYGIENE (42 Exports, Zero CDN, Icons, DOM IDs)
// ----------------------------------------------------------------
console.log('\n--- 5. CommonJS Exports (42 Total), Zero-CDN Hygiene & Asset Parity ---');

test('app.js exports all 41 existing CommonJS symbols + toggleOutputExpand (42 total)', () => {
  const legacyExports = [
    'state',
    'DOMAIN_PRESETS',
    'DOMAIN_CATALOG',
    'PROMPT_ARCHITECTURES',
    'getAllDomainPresets',
    'analyzePromptContext',
    'renderArchitecturePrompt',
    'setTargetArchitecture',
    'ANTI_SLOP_PATTERNS',
    'sanitizeAntiSlop',
    'normalizeHistoryItem',
    'parseAIJsonResponse',
    'renderMarkdownFormat',
    'renderXmlFormat',
    'renderPlainFormat',
    'getFormattedMasterPrompt',
    'applyDomainPreset',
    'generateWithLocalHeuristics',
    'generateWithAntigravity',
    'checkAntigravityStatus',
    'compileFinalPrompt',
    'scheduleCompileFinalPrompt',
    'autoResizeTextarea',
    'autoResizeAllTextareas',
    'addConstraintRule',
    'addOutputChecklist',
    'extractContextEntities',
    'togglePillarLock',
    'regenerateSinglePillar',
    'updateAmbiguityChips',
    'appendAmbiguityChip',
    'autoRepairPromptFromTestResult',
    'openInPlatform',
    'toggleHistoryDrawer',
    'stripTag',
    'ensureTag',
    'ensurePunctuation',
  ];
  const newExports = [
    'VALID_AGY_MODELS',
    'isCloudOnlyModelName',
    'normalizeAgyModelName',
    'getCliFallbackToastMessage',
    'toggleOutputExpand',
    'getPersonalizationConfig',
    'handlePersonalizationChange',
    'resetPersonalization',
  ];
  const expectedExports = [...legacyExports, ...newExports];
  assert.strictEqual(legacyExports.length, 37, 'Legacy export list must stay at 37');
  assert.strictEqual(Object.keys(app).length, 45, `Expected 45 exports (37 legacy + 8 new), got ${Object.keys(app).length}`);
  for (const sym of expectedExports) {
    assert(Object.prototype.hasOwnProperty.call(app, sym), `Missing CommonJS export: ${sym}`);
  }
});

test('VALID_AGY_MODELS has 23 canonical models and normalizeAgyModelName normalizes aliases & clears invalid/cloud models', () => {
  assert(Array.isArray(app.VALID_AGY_MODELS), 'VALID_AGY_MODELS must be an array');
  assert.strictEqual(app.VALID_AGY_MODELS.length, 23, `Expected 23 VALID_AGY_MODELS, got ${app.VALID_AGY_MODELS.length}`);

  assert.strictEqual(app.normalizeAgyModelName('gemini.neon'), 'gemini-4-neon-low');
  assert.strictEqual(app.normalizeAgyModelName('gemini-neon'), 'gemini-4-neon-low');
  assert.strictEqual(app.normalizeAgyModelName('neon-high'), 'gemini-4-neon-high');
  assert.strictEqual(app.normalizeAgyModelName('argon'), 'gemini-4-argon-medium');
  assert.strictEqual(app.normalizeAgyModelName('gemini_argon_low'), 'gemini-4-argon-low');
  assert.strictEqual(app.normalizeAgyModelName('hydrogen'), 'gemini-4-hydrogen-medium');
  assert.strictEqual(app.normalizeAgyModelName('flash'), 'gemini-3.8-flash-low');
  assert.strictEqual(app.normalizeAgyModelName('gemini-3-8-flash'), 'gemini-3.8-flash-low');
  assert.strictEqual(app.normalizeAgyModelName('sonnet'), 'claude-sonnet-5-5-medium');
  assert.strictEqual(app.normalizeAgyModelName('opus-high'), 'claude-opus-5-5-high');
  assert.strictEqual(app.normalizeAgyModelName('gpt-oss'), 'gpt-oss-120b-medium');
  assert.strictEqual(app.normalizeAgyModelName('gemini-4-neon-high'), 'gemini-4-neon-high');
  assert.strictEqual(app.normalizeAgyModelName('GEMINI-4-NEON-HIGH'), 'gemini-4-neon-high');

  assert.strictEqual(app.normalizeAgyModelName('gemini-2.5-flash'), '');
  assert.strictEqual(app.normalizeAgyModelName('anthropic/claude-3.5-sonnet'), '');
  assert.strictEqual(app.normalizeAgyModelName('unknown-random-model'), '');
  assert.strictEqual(app.normalizeAgyModelName(''), '');
  assert.strictEqual(app.normalizeAgyModelName(null), '');
});

test('isCloudOnlyModelName detects cloud-only models and preserves valid Antigravity CLI models', () => {
  const cloudModels = [
    'anthropic/claude-3.5-sonnet',
    'openai/gpt-4o',
    'meta-llama/llama-3.3-70b',
    'gemini-2.5-flash',
    'gemini-2.0-flash',
    'gemini-1.5-pro',
    'gpt-4o-mini',
    'gpt-3.5-turbo',
    'claude-3.5-sonnet',
    'GPT-4O-MINI',
  ];
  for (const m of cloudModels) {
    assert.strictEqual(app.isCloudOnlyModelName(m), true, `Expected cloud-only model to return true: ${m}`);
  }

  const cliSafeModels = [
    'gemini-3.8-flash-low',
    'gemini-4-neon-high',
    '',
    '   ',
    null,
    undefined,
  ];
  for (const m of cliSafeModels) {
    assert.strictEqual(app.isCloudOnlyModelName(m), false, `Expected CLI-safe/empty model to return false: ${String(m)}`);
  }
});

test('getCliFallbackToastMessage maps all fallback_code values and fallback_reason cleanly', () => {
  assert.strictEqual(
    app.getCliFallbackToastMessage({ fallback_code: 'cli_invalid_model' }),
    'Model CLI tidak valid — kosongkan kotak Model untuk default agy. Diracik via Local Heuristic.'
  );
  assert.strictEqual(
    app.getCliFallbackToastMessage({ fallback_code: 'cli_timeout' }),
    'Antigravity CLI timeout — diracik via Local Heuristic Engine.'
  );
  assert.strictEqual(
    app.getCliFallbackToastMessage({ fallback_code: 'cli_busy' }),
    'Antigravity CLI sedang memproses antrean lain — diracik via Local Heuristic.'
  );
  assert.strictEqual(
    app.getCliFallbackToastMessage({ fallback_code: 'cli_not_found' }),
    'Antigravity CLI (agy.exe) tidak ditemukan — diracik via Local Heuristic.'
  );
  assert.strictEqual(
    app.getCliFallbackToastMessage({ fallback_code: 'cli_parse_error' }),
    'Format respons CLI tidak valid — diracik via Local Heuristic Engine.'
  );

  // Fallback reason string (custom / unknown code + 90-char truncation)
  assert.strictEqual(
    app.getCliFallbackToastMessage({ fallback_reason: 'Kendala eksekusi CLI: exit code 2' }),
    'Fallback Local Heuristic: Kendala eksekusi CLI: exit code 2'
  );
  const longReason = 'R'.repeat(120);
  assert.strictEqual(
    app.getCliFallbackToastMessage({ fallback_code: 'cli_unknown', fallback_reason: longReason }),
    `Fallback Local Heuristic: ${'R'.repeat(90)}`
  );

  // Fallback reason parsing when fallback_code is absent (backward compat with older server)
  assert.strictEqual(
    app.getCliFallbackToastMessage({ fallback_reason: 'Waktu tunggu Antigravity CLI habis (melebihi 90 detik).' }),
    'Antigravity CLI timeout — diracik via Local Heuristic Engine.'
  );

  // Empty / null input default
  assert.strictEqual(
    app.getCliFallbackToastMessage({}),
    'Antigravity CLI tidak tersedia — diracik via Local Heuristic Engine.'
  );
  assert.strictEqual(
    app.getCliFallbackToastMessage(null),
    'Antigravity CLI tidak tersedia — diracik via Local Heuristic Engine.'
  );
});

test('QA Regression: app.js removes hardcoded CLI sibuk/offline toast and guards double-submit', () => {
  const appCode = fs.readFileSync(path.join(ROOT_DIR, 'app.js'), 'utf8');
  assert(!appCode.includes('CLI sibuk/offline, diracik dengan Local Heuristic Engine.'), 'Hardcoded misleading CLI sibuk/offline toast must be removed');
  assert(appCode.includes('showToast(getCliFallbackToastMessage(data))'), 'Fallback toast must use getCliFallbackToastMessage(data)');
  assert(appCode.includes('Default Model (Kosongkan = Auto CLI)'), 'antigravity_cli placeholder must guide leaving Model empty for auto CLI');
  assert(
    appCode.includes("Antigravity CLI sedang memproses prompt sebelumnya, mohon tunggu sebentar..."),
    'Rapid double-submit guard must warn instead of aborting in-flight CLI request'
  );
});

test('Zero external CDN URLs in index.html, styles.css, tokens.css, icons.js, prompt_catalog.js', () => {
  const files = ['index.html', 'styles.css', 'tokens.css', 'icons.js', 'prompt_catalog.js'];
  const cdnRegex = /https?:\/\/[^\s"'<>)]+/gi;
  for (const rel of files) {
    const content = fs.readFileSync(path.join(ROOT_DIR, rel), 'utf8');
    const matches = (content.match(cdnRegex) || []).filter((u) => !u.startsWith('http://www.w3.org/2000/svg'));
    assert.strictEqual(matches.length, 0, `External URL found in ${rel}: ${matches.join(', ')}`);
  }
});

test('icons.js contains all required SVG stroke icons including maximize-2 and minimize-2', () => {
  const iconsCode = fs.readFileSync(path.join(ROOT_DIR, 'icons.js'), 'utf8');
  const requiredNew = [
    'layout', 'database', 'bar-chart-3', 'cloud', 'shield-check', 'bug',
    'megaphone', 'kanban', 'trending-up', 'scale', 'users', 'pen-tool',
    'book-open', 'image', 'film', 'palette', 'target', 'zap',
    'maximize-2', 'minimize-2',
  ];
  for (const name of requiredNew) {
    assert(iconsCode.includes(`'${name}':`), `Missing icon '${name}' in icons.js`);
  }
  for (const preset of app.getAllDomainPresets()) {
    assert(iconsCode.includes(`'${preset.icon}':`), `Preset ${preset.id} icon '${preset.icon}' missing in icons.js`);
  }
});

test('index.html loads prompt_catalog.js before app.js and includes 20 presets + 27 archs + #btnExpandOutput + ?v=3.3 + Studio v3.3', () => {
  const html = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
  const catIdx = html.search(/<script src="prompt_catalog\.js(?:\?v=3\.3)?"><\/script>/);
  const appIdx = html.search(/<script src="app\.js(?:\?v=3\.3)?"><\/script>/);
  assert(catIdx !== -1 && appIdx !== -1 && catIdx < appIdx, 'prompt_catalog.js must load before app.js');

  for (const asset of ['tokens.css?v=3.3', 'styles.css?v=3.3', 'icons.js?v=3.3', 'prompt_catalog.js?v=3.3', 'app.js?v=3.3']) {
    assert(html.includes(asset), `Missing cache-busted asset reference ${asset} in index.html`);
  }
  assert(html.includes('id="agyModelsList"'), 'Missing <datalist id="agyModelsList"> in index.html');
  assert(html.includes('list="agyModelsList"'), 'Missing list="agyModelsList" on #modelNameInput in index.html');
  assert(html.includes('Target Architecture (27)'), 'Missing Target Architecture (27) label in index.html');
  assert(html.includes('Model-Native Architectures (14)'), 'Missing Model-Native Architectures (14) optgroup in index.html');

  for (const id of ['presetSearchInput', 'presetCategoryList', 'targetArchSelect', 'archHintBar', 'activeArchBadge', 'agyModelsList', 'btnExpandOutput', 'iconExpandOutput', 'labelExpandOutput']) {
    assert(html.includes(`id="${id}"`), `Missing DOM ID #${id} in index.html`);
  }
  for (const preset of app.getAllDomainPresets()) {
    assert(html.includes(`data-preset="${preset.id}"`), `Missing sidebar chip for preset ${preset.id}`);
    assert(html.includes(`value="${preset.id}"`), `Missing select option for preset ${preset.id}`);
  }
  for (const archId of Object.keys(app.PROMPT_ARCHITECTURES)) {
    assert(html.includes(`value="${archId}"`), `Missing targetArchSelect option for ${archId}`);
  }

  // Verify ALL DOM IDs are unique, zero missing lucide icons, and zero emoji UI icons
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.strictEqual(ids.length, new Set(ids).size, 'Duplicate DOM ID detected in index.html');
  assert(ids.length >= 104, `Expected >=104 DOM IDs, got ${ids.length}`);

  const iconsCode = fs.readFileSync(path.join(ROOT_DIR, 'icons.js'), 'utf8');
  const lucideIcons = [...html.matchAll(/data-lucide="([^"]+)"/g)].map((m) => m[1]);
  for (const iconName of lucideIcons) {
    assert(iconsCode.includes(`'${iconName}':`), `data-lucide="${iconName}" in index.html missing from icons.js`);
  }

  const emojiMatches = html.match(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu) || [];
  assert.strictEqual(emojiMatches.length, 0, `Emoji icon(s) found in index.html: ${emojiMatches.join(', ')}`);
  assert(html.includes('Studio v3.3'), 'Version badge in index.html must display Studio v3.3');
});

test('QA Regression: loadExample syncs state.preset and sidebar .preset-chip.active-preset', () => {
  const appCode = fs.readFileSync(path.join(ROOT_DIR, 'app.js'), 'utf8');
  const fnMatch = appCode.match(/function loadExample\([\s\S]*?\n\}/);
  assert(fnMatch && fnMatch[0], 'loadExample function must exist in app.js');
  const body = fnMatch[0];
  assert(body.includes('state.preset'), 'loadExample must update state.preset');
  assert(body.includes('active-preset'), 'loadExample must sync sidebar .preset-chip .active-preset state');
  assert(body.includes('updateAmbiguityChips'), 'loadExample must refresh ambiguity chips with updated preset');
});

test('Browser UMD load exposes window.PromptCatalog with 27 architectures and LEGACY_ARCHITECTURE_ALIASES', () => {
  const vm = require('vm');
  const code = fs.readFileSync(path.join(ROOT_DIR, 'prompt_catalog.js'), 'utf8');
  const sandbox = { window: {}, globalThis: null };
  sandbox.globalThis = sandbox.window;
  vm.runInNewContext(code, sandbox);
  assert(sandbox.window.PromptCatalog, 'window.PromptCatalog must be exposed in browser mode');
  assert.strictEqual(Object.keys(sandbox.window.PromptCatalog.DOMAIN_CATALOG).length, 20);
  assert.strictEqual(Object.keys(sandbox.window.PromptCatalog.PROMPT_ARCHITECTURES).length, 27);
  assert(sandbox.window.PromptCatalog.LEGACY_ARCHITECTURE_ALIASES, 'LEGACY_ARCHITECTURE_ALIASES must be exposed in browser mode');
  assert.strictEqual(sandbox.window.PromptCatalog.resolveArchitectureId('claude_anthropic'), 'claude_sonnet_4_6');
  assert.strictEqual(sandbox.window.PromptCatalog.resolveArchitectureId('gemini_structured'), 'gemini_4_neon');
});

test('Canonical ID parity with prompt_catalog.py (4 categories, 20 presets, 27 architectures)', () => {
  const pyPath = path.join(ROOT_DIR, 'prompt_catalog.py');
  if (!fs.existsSync(pyPath)) return;
  const pyCode = fs.readFileSync(pyPath, 'utf8');
  for (const catId of Object.keys(catalog.DOMAIN_CATEGORIES)) {
    assert(pyCode.includes(`"${catId}"`), `Category ${catId} missing in prompt_catalog.py`);
  }
  for (const presetId of Object.keys(catalog.DOMAIN_CATALOG)) {
    assert(pyCode.includes(`"${presetId}"`), `Preset ${presetId} missing in prompt_catalog.py`);
  }
  for (const archId of Object.keys(catalog.PROMPT_ARCHITECTURES)) {
    assert(pyCode.includes(`"${archId}"`), `Architecture ${archId} missing in prompt_catalog.py`);
  }
});

console.log('\n================================================================');
console.log(`TOTAL: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
console.log('================================================================');
if (failed > 0) {
  process.exit(1);
}
console.log('\n>>> ALL FRONTEND CATALOG & ARCHITECTURE TESTS PASSED 100%! <<<');
