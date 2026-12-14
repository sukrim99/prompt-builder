/**
 * Comprehensive Node.js Verification Suite (v4.0):
 * Prompt Catalog (20 Domains), 8 Curated Popular Prompt Architectures,
 * Full Legacy Alias Compatibility, Dynamic Context-Aware Chips,
 * Safe Zero-Dep Markdown Reader (Anti-XSS + O(N) ReDoS Safety),
 * Event Delegation, v4.0 UI Hygiene, & Python/JS Parity.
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
console.log('FRONTEND PROMPT CATALOG, 8 ARCHITECTURES & MD READER SUITE (v4.0)');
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
// 2. 8 CURATED POPULAR PROMPT ARCHITECTURES & RENDERERS
// ----------------------------------------------------------------
console.log('\n--- 2. 8 Curated Prompt Architectures, Legacy Aliases & Multi-Format Rendering ---');

const sampleBlocks = {
  role: 'Principal Systems Architect with 15 years experience. <thinking>internal role thought</thinking>',
  context: 'Building a deterministic multi-tenant API for retail analytics --ar 4:5. Think step-by-step here.',
  instructions: '1. Analyze schema.\n2. Think step-by-step (Chain-of-Thought) before designing.\n<thinking>secret draft</thinking>\n3. Implement clean modular code.',
  constraints: '- Do NOT include conversational filler.\n- Chain-of-Thought must not appear.\n- Validate every boundary input.',
  outputSchema: '- Complete code artifacts and verification checklist. <thinking>output check</thinking>',
};

test('Exactly 8 curated popular architectures across 2 groups (6 popular_ai + 2 specialized)', () => {
  const all = Object.values(app.PROMPT_ARCHITECTURES);
  assert.strictEqual(all.length, 8, `Expected 8 architectures, got ${all.length}`);
  const counts = { popular_ai: 0, specialized: 0 };
  for (const a of all) {
    assert(counts[a.group] !== undefined, `Unexpected group ${a.group} on ${a.id}`);
    counts[a.group] += 1;
    assert(a.label && a.shortLabel && a.badge && a.hint && a.llmGuidance, `Missing fields on ${a.id}`);
  }
  assert.deepStrictEqual(counts, { popular_ai: 6, specialized: 2 });
});

test('LEGACY_ARCHITECTURE_ALIASES and resolveArchitectureId map all legacy IDs cleanly', () => {
  assert(catalog.LEGACY_ARCHITECTURE_ALIASES && typeof catalog.LEGACY_ARCHITECTURE_ALIASES === 'object');
  const expectedAliases = {
    claude: 'claude_anthropic',
    claude_4: 'claude_anthropic',
    claude_sonnet: 'claude_anthropic',
    sonnet_4_6: 'claude_anthropic',
    claude_sonnet_4_6: 'claude_anthropic',
    claude_opus: 'claude_anthropic',
    opus_4_6: 'claude_anthropic',
    claude_opus_4_6: 'claude_anthropic',
    claude_fable: 'claude_anthropic',
    fable_5: 'claude_anthropic',
    fable_5_2: 'claude_anthropic',
    claude_fable_5_2: 'claude_anthropic',
    red_team_audit: 'claude_anthropic',
    gemini: 'gemini_structured',
    google_gemini: 'gemini_structured',
    gemini_4: 'gemini_structured',
    gemini_neon: 'gemini_structured',
    neon: 'gemini_structured',
    gemini_2_5: 'gemini_structured',
    gemini_3: 'gemini_structured',
    gemini_4_neon: 'gemini_structured',
    gemini_carbon: 'gemini_structured',
    carbon: 'gemini_structured',
    gemini_4_carbon: 'gemini_structured',
    gemini_argon: 'gemini_structured',
    argon: 'gemini_structured',
    gemini_4_argon: 'gemini_structured',
    gemini_hydrogen: 'gemini_structured',
    hydrogen: 'gemini_structured',
    gemini_4_hydrogen: 'gemini_structured',
    chatgpt: 'openai_gpt',
    gpt: 'openai_gpt',
    gpt_4o: 'openai_gpt',
    gpt4o: 'openai_gpt',
    gpt_5: 'openai_gpt',
    gpt5: 'openai_gpt',
    gpt_4_1: 'openai_gpt',
    openai_gpt5: 'openai_gpt',
    structured_json_api: 'openai_gpt',
    data_sql_analytics: 'openai_gpt',
    o1: 'openai_reasoning',
    o3: 'openai_reasoning',
    o4_mini: 'openai_reasoning',
    openai_o3: 'openai_reasoning',
    tot_research: 'openai_reasoning',
    cove_audit: 'openai_reasoning',
    deepseek: 'deepseek_r1',
    r1: 'deepseek_r1',
    cursor: 'coding_agent',
    claude_code: 'coding_agent',
    copilot: 'coding_agent',
    antigravity_agent: 'coding_agent',
    react_mcp: 'coding_agent',
    midjourney: 'visual_gen',
    flux: 'visual_gen',
    imagen: 'visual_gen',
    image_ai: 'visual_gen',
    universal: 'standard_5pillar',
    costar: 'standard_5pillar',
    risen: 'standard_5pillar',
    crispe: 'standard_5pillar',
    care_framework: 'standard_5pillar',
    rtf_compact: 'standard_5pillar',
    socratic_tutor: 'standard_5pillar',
    local_small_llm: 'standard_5pillar',
  };
  for (const [alias, canonical] of Object.entries(expectedAliases)) {
    assert.strictEqual(catalog.LEGACY_ARCHITECTURE_ALIASES[alias], canonical, `Alias map mismatch for ${alias}`);
    assert.strictEqual(catalog.resolveArchitectureId(alias), canonical, `resolveArchitectureId(${alias}) mismatch`);
  }
  assert.strictEqual(catalog.resolveArchitectureId('unknown_arch_xyz'), 'standard_5pillar');
  assert.strictEqual(catalog.resolveArchitectureId(null), 'standard_5pillar');
});

test('All 8 architectures render distinct non-empty human-clear outputs in markdown, xml, and plain (zero internal codenames)', () => {
  const forbiddenJargon = /1m cache prefix|thinking_level\s*=|fable\s*5\.2|gemini\s*4\s*(?:neon|carbon|argon|hydrogen)/i;
  for (const fmt of ['markdown', 'xml', 'plain']) {
    for (const lang of ['en', 'id']) {
      const seen = new Set();
      for (const archId of Object.keys(app.PROMPT_ARCHITECTURES)) {
        const rendered = app.renderArchitecturePrompt(archId, sampleBlocks, fmt, {
          lang,
          reasoningDirective: 'Think step-by-step (Chain-of-Thought) to validate all assumptions.',
        });
        assert(typeof rendered === 'string' && rendered.trim().length > 40, `Empty output for ${archId}/${fmt}/${lang}`);
        assert(!forbiddenJargon.test(rendered), `Cryptic internal jargon leaked in ${archId}/${fmt}/${lang}`);
        assert(!seen.has(rendered), `Duplicate rendered structure detected for ${archId} in ${fmt}/${lang}`);
        seen.add(rendered);
      }
      assert.strictEqual(seen.size, 8, `Expected 8 unique outputs in ${fmt}/${lang}`);
    }
  }
});

test('All 8 architectures safely handle null, undefined, and empty blocks without throwing', () => {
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

test('Context-first ordering enforced on claude_anthropic & gemini_structured, instructions-first on openai_gpt', () => {
  for (const archId of ['claude_anthropic', 'gemini_structured']) {
    for (const fmt of ['markdown', 'xml', 'plain']) {
      const out = app.renderArchitecturePrompt(archId, sampleBlocks, fmt, { lang: 'en' }).toLowerCase();
      const idxCtx = out.indexOf('context');
      const idxRole = out.indexOf('role');
      assert(idxCtx !== -1 && idxRole !== -1 && idxCtx < idxRole, `Context must precede role in ${archId}/${fmt}`);
    }
  }
  const gptMd = app.renderArchitecturePrompt('openai_gpt', sampleBlocks, 'markdown', { lang: 'en' });
  assert(gptMd.indexOf('# Instructions') < gptMd.indexOf('# Reference Context'), 'openai_gpt must put Instructions before Reference Context');
  assert(gptMd.includes('# Final Reminder'), 'openai_gpt must close with Final Reminder');
});

test('Localized Indonesian headings & explicit audience/tone propagation work cleanly', () => {
  const idStd = app.renderArchitecturePrompt('standard_5pillar', sampleBlocks, 'markdown', {
    lang: 'id',
    audience: 'Tim Produk UMKM',
    tone: 'Lugas dan Hangat',
  });
  assert(idStd.includes('## 1. Peran & Keahlian'));
  assert(idStd.includes('## 2. Konteks & Tujuan'));
  assert(idStd.includes('Audiens Target: Tim Produk UMKM'));
  assert(idStd.includes('Gaya Bahasa: Lugas dan Hangat'));

  // Exact EN legacy standard_5pillar output preserved when no extra options
  const enStd = app.renderArchitecturePrompt('standard_5pillar', sampleBlocks, 'markdown', { lang: 'en' });
  assert(enStd.includes('## 1. Role & Expertise'));
  assert(enStd.includes('## 4. Negative Constraints & Guardrails'));
});

test('visual_gen outputs ready-to-paste PROMPT, NEGATIVE PROMPT / --no, detected --ar, and visual brief', () => {
  const plain = app.renderArchitecturePrompt('visual_gen', sampleBlocks, 'plain', { lang: 'id' });
  assert(plain.includes('PROMPT:'));
  assert(plain.includes('NEGATIVE PROMPT / --no:'));
  assert(plain.includes('PARAMETERS:'));
  assert(plain.includes('--ar 4:5'), 'Should detect --ar 4:5 from context');

  const md = app.renderArchitecturePrompt('visual_gen', sampleBlocks, 'markdown', { lang: 'id' });
  assert(md.includes('## RINGKASAN VISUAL'), 'Indonesian visual_gen markdown must include RINGKASAN VISUAL');
});

// ----------------------------------------------------------------
// 3. SAFE ZERO-DEP MARKDOWN READER (RENDERING, ANTI-XSS & REDOS)
// ----------------------------------------------------------------
console.log('\n--- 3. Safe Zero-Dep Markdown Reader (Formatting, Anti-XSS & O(N) ReDoS) ---');

test('renderMarkdownToSafeHtml renders headings, bold, italic, lists, inline code, fenced code, blockquote, table & safe links cleanly', () => {
  const md = [
    '# Judul Utama',
    '## 1. Peran & Keahlian',
    'Bertindaklah sebagai **Arsitek Frontend** dengan gaya *modern* dan ~~kaku~~ menggunakan `transform`.',
    '',
    '- Poin pertama dengan **tebal**',
    '- Poin kedua dengan [Dokumentasi](https://example.com/docs)',
    '',
    '1. Langkah satu',
    '2. Langkah dua',
    '',
    '> Catatan penting untuk pembaca.',
    '',
    '| Aspek | Target |',
    '| --- | --- |',
    '| FPS | `60fps` |',
    '',
    '```js',
    'const ok = "<safe>";',
    '```',
  ].join('\n');

  const html = app.renderMarkdownToSafeHtml(md);
  assert(html.includes('<h1 class="md-h1">Judul Utama</h1>'));
  assert(html.includes('<h2 class="md-h2">1. Peran &amp; Keahlian</h2>'));
  assert(html.includes('<strong>Arsitek Frontend</strong>'));
  assert(html.includes('<em>modern</em>'));
  assert(html.includes('<del>kaku</del>'));
  assert(html.includes('<code class="md-inline-code">transform</code>'));
  assert(html.includes('<ul class="md-list md-ul">'));
  assert(html.includes('<ol class="md-list md-ol">'));
  assert(html.includes('<blockquote class="md-blockquote">'));
  assert(html.includes('<table class="md-table">'));
  assert(html.includes('href="https://example.com/docs"'));
  assert(html.includes('rel="noopener noreferrer"'));
  assert(html.includes('<span class="md-code-lang">js</span>'));
  assert(html.includes('const ok = &quot;&lt;safe&gt;&quot;;'));
  assert(!html.includes('## 1. Peran'), 'Raw Markdown heading markers must not leak into rendered HTML');
  assert(!html.includes('**Arsitek'), 'Raw Markdown bold markers must not leak into rendered HTML');
});

test('renderMarkdownToSafeHtml & sanitizeSafeUrl neutralize XSS vectors (<script>, onerror, javascript:, data:, vbscript:)', () => {
  assert.strictEqual(app.sanitizeSafeUrl('javascript:alert(1)'), null);
  assert.strictEqual(app.sanitizeSafeUrl('java\nscript:alert(1)'), null);
  assert.strictEqual(app.sanitizeSafeUrl('data:text/html,<script>alert(1)</script>'), null);
  assert.strictEqual(app.sanitizeSafeUrl('vbscript:msgbox(1)'), null);
  assert.strictEqual(app.sanitizeSafeUrl('https://openai.com/docs'), 'https://openai.com/docs');

  const hostile = [
    '<script>alert("xss")</script>',
    '<img src=x onerror=alert(1)>',
    '[Klik](javascript:alert(1))',
    '[Data](data:text/html;base64,PHNjcmlwdD4=)',
    '**<svg onload=alert(1)>**',
    '`<b>*not_em*</b>`',
  ].join('\n\n');

  const out = app.renderMarkdownToSafeHtml(hostile);
  assert(!/<script\b/i.test(out), 'Raw <script> tag must never appear');
  assert(!/<img\b/i.test(out), 'Raw <img> tag must never appear');
  assert(!/<svg\b/i.test(out), 'Raw <svg> tag must never appear');
  assert(!/javascript:/i.test(out), 'javascript: URI must be stripped');
  assert(!/data:text\/html/i.test(out), 'data: URI must be stripped');
  assert(out.includes('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;'), 'Escaped literal must remain readable');
  assert(out.includes('<code class="md-inline-code">&lt;b&gt;*not_em*&lt;/b&gt;</code>'), 'Inline code must not parse nested *');
});

test('renderMarkdownToSafeHtml O(N) ReDoS resilience on 100,000-char pathological delimiters (<50ms)', () => {
  const hostile = `${'*'.repeat(35000)} ${'['.repeat(35000)} ${'`'.repeat(30000)}`;
  const t0 = process.hrtime.bigint();
  const out = app.renderMarkdownToSafeHtml(hostile);
  const elapsedMs = Number(process.hrtime.bigint() - t0) / 1e6;
  assert(typeof out === 'string' && out.length > 0);
  assert(elapsedMs < 50, `renderMarkdownToSafeHtml took ${elapsedMs.toFixed(2)}ms (must be <50ms)`);
});

// ----------------------------------------------------------------
// 4. DYNAMIC CONTEXT-AWARE SUGGESTIONS & FALSE-POSITIVE IMMUNITY
// ----------------------------------------------------------------
console.log('\n--- 4. Dynamic Context-Aware Chips & Word-Boundary Immunity ---');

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

test('Visual Midjourney prompt gets visual chips + Target: Image AI chip with ZERO coding chips', () => {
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

test('1-click architecture suggestion chips detect all curated popular targets', () => {
  const chipCases = [
    ['buat prompt review kode untuk Claude', 'claude_anthropic'],
    ['buat sintesis mendalam untuk Claude Opus', 'claude_anthropic'],
    ['buat prompt riset konteks panjang untuk Google Gemini', 'gemini_structured'],
    ['buat spesifikasi instruksi untuk ChatGPT GPT-4o', 'openai_gpt'],
    ['buat spesifikasi penalaran untuk OpenAI o3', 'openai_reasoning'],
    ['buat prompt analisis untuk DeepSeek R1', 'deepseek_r1'],
    ['buat workflow refactor untuk Cursor dan Claude Code', 'coding_agent'],
    ['buat foto produk estetik di Midjourney dan Flux', 'visual_gen'],
  ];

  for (const [text, expectedArch] of chipCases) {
    const res = app.analyzePromptContext(text, 'general', 'standard_5pillar');
    const archChip = res.chips.find((c) => c.kind === 'architecture');
    assert(archChip && archChip.archId === expectedArch, `Input "${text}" should suggest ${expectedArch}, got ${archChip && archChip.archId}`);
    assert(archChip.label.startsWith('Target: '), `Label must start with Target:, got ${archChip.label}`);
  }

  // When already active, chip must be hidden
  const claudeAlready = app.analyzePromptContext('buat prompt review kode untuk Claude', 'general', 'claude_anthropic');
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
  const researchText = 'Analisis secara mendalam dampak penerapan arsitektur Retrieval-Augmented Generation (RAG) hibrida (Dense Vector + BM25 Keyword Search + Cross-Encoder Reranking) terhadap penurunan tingkat halusinasi pada sistem tanya-jawab dokumen hukum dan medis di Indonesia. Sertakan metodologi evaluasi menggunakan metrik Faithfulness, Answer Relevance, dan Context Recall.';
  const researchRes = app.analyzePromptContext(researchText, 'academic', 'standard_5pillar');
  assert.strictEqual(researchRes.detectedDomain, 'academic');

  const agentText = 'Rancang sistem multi-agent otonom untuk melakukan code review otomatis pada Pull Request GitHub. Terdiri dari 3 sub-agent spesialis: (1) Security & Vulnerability Auditor, (2) Performance & Complexity Analyzer, dan (3) Test Coverage & Edge-Case Verifier, yang dikoordinasikan oleh Lead Synthesizer Agent untuk menghasilkan satu laporan review yang bebas duplikasi dan memiliki tingkat false-positive rendah.';
  const agentRes = app.analyzePromptContext(agentText, 'agentic', 'standard_5pillar');
  assert.strictEqual(agentRes.detectedDomain, 'agentic');

  const mktRes = app.analyzePromptContext(app.DOMAIN_CATALOG.marketing_copywriting.rawIdea, 'marketing_copywriting', 'openai_gpt');
  assert.strictEqual(mktRes.detectedDomain, 'marketing_copywriting');

  const savedAgentRes = app.analyzePromptContext('Buat agen riset harian otomatis untuk merangkum tren kompetitor', 'agentic', 'coding_agent');
  assert.strictEqual(savedAgentRes.detectedDomain, 'agentic');

  const bizText = 'Susun strategi Go-To-Market (GTM) dan model penetapan harga (pricing tiers) untuk produk SaaS B2B otomatisasi pembukuan & pajak UMKM di Indonesia. Target kita adalah mencapai 1.000 pelanggan berbayar pertama dalam 6 bulan dengan budget pemasaran terbatas. Sertakan analisis CAC/LTV, strategi akuisisi organik/kemitraan, dan matriks penanganan keberatan calon klien.';
  const bizRes = app.analyzePromptContext(bizText, 'business', 'openai_gpt');
  assert.strictEqual(bizRes.detectedDomain, 'business');

  const claudeApiRes = app.analyzePromptContext('buat prompt untuk Claude bikin API FastAPI login', 'general', 'standard_5pillar');
  assert.strictEqual(claudeApiRes.detectedDomain, 'code_architecture');
  assert.strictEqual(claudeApiRes.subtopic, 'auth_security');
  assert(claudeApiRes.chips.some((c) => c.kind === 'architecture' && c.archId === 'claude_anthropic'));
});

// ----------------------------------------------------------------
// 5. EVENT DELEGATION, ARCHITECTURE SWITCHING & HISTORY PERSISTENCE
// ----------------------------------------------------------------
console.log('\n--- 5. Event Delegation, Architecture State & History Restore ---');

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

  assert(!mockEls.ambiguityChipsContainer.innerHTML.includes('onclick='), 'Chips must NOT contain inline onclick handlers');
  assert(mockEls.ambiguityChipsContainer.innerHTML.includes('data-chip-action="set_arch"'));
  assert(mockEls.ambiguityChipsContainer.innerHTML.includes('data-chip-arch="claude_anthropic"'));
  assert(typeof clickHandler === 'function', 'Delegated click listener must be attached');

  const fakeBtn = {
    getAttribute: (k) => (k === 'data-chip-action' ? 'set_arch' : (k === 'data-chip-arch' ? 'claude_anthropic' : null)),
  };
  clickHandler({ target: { closest: () => fakeBtn } });
  assert.strictEqual(app.state.targetArch, 'claude_anthropic', 'Clicking arch chip must switch state.targetArch');
  assert.strictEqual(mockEls.targetArchSelect.value, 'claude_anthropic', 'Select must sync to claude_anthropic');
  assert.strictEqual(mockEls.activeArchBadge.textContent, 'Claude', 'Active badge must update');
  assert(mockEls.finalPromptOutput.value.includes('<claude_prompt'), 'Compiled prompt must render Claude XML');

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

test('History normalizer preserves targetArch & upgrades legacy IDs seamlessly', () => {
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
  assert.strictEqual(saved.targetArch, 'openai_gpt');

  const legacy = app.normalizeHistoryItem({
    id: 999,
    persona: 'Legacy Role',
    task: 'Do work',
  });
  assert.strictEqual(legacy.targetArch, 'standard_5pillar');
  assert.strictEqual(legacy.preset, 'general');
});

test('History round-trip restore resolves legacy red_team_audit -> claude_anthropic XML', () => {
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

  app.setTargetArchitecture(savedItem.targetArch, { silent: true, syncFormat: false, skipSave: true, skipCompile: true });
  assert.strictEqual(app.state.targetArch, 'claude_anthropic');
  assert.strictEqual(mockEls.targetArchSelect.value, 'claude_anthropic');
  assert.strictEqual(mockEls.activeArchBadge.textContent, 'Claude');

  mockEls.blockRole.value = savedItem.role;
  mockEls.blockContext.value = savedItem.context;
  mockEls.blockInstructions.value = savedItem.instructions;
  mockEls.blockConstraints.value = savedItem.constraints;
  mockEls.blockOutput.value = savedItem.outputSchema;
  mockEls.outputFormatMode.value = savedItem.formatMode;
  app.compileFinalPrompt();
  assert(mockEls.finalPromptOutput.value.includes('<claude_prompt'), 'Restored claude_anthropic must render <claude_prompt>');

  app.setTargetArchitecture('standard_5pillar', { silent: true, skipSave: true, skipCompile: true });
  delete global.document;
});

// ----------------------------------------------------------------
// 6. EXPORTS & STATIC ASSET HYGIENE (51 Exports, Zero CDN, Icons, v4.0 DOM)
// ----------------------------------------------------------------
console.log('\n--- 6. CommonJS Exports (51 Total), Zero-CDN Hygiene & Asset Parity ---');

test('app.js exports all 51 CommonJS symbols (37 legacy + 14 v3.3/v4.0)', () => {
  const legacyExports = [
    'state', 'DOMAIN_PRESETS', 'DOMAIN_CATALOG', 'PROMPT_ARCHITECTURES',
    'getAllDomainPresets', 'analyzePromptContext', 'renderArchitecturePrompt', 'setTargetArchitecture',
    'ANTI_SLOP_PATTERNS', 'sanitizeAntiSlop', 'normalizeHistoryItem', 'parseAIJsonResponse',
    'renderMarkdownFormat', 'renderXmlFormat', 'renderPlainFormat', 'getFormattedMasterPrompt',
    'applyDomainPreset', 'generateWithLocalHeuristics', 'generateWithAntigravity', 'checkAntigravityStatus',
    'compileFinalPrompt', 'scheduleCompileFinalPrompt', 'autoResizeTextarea', 'autoResizeAllTextareas',
    'addConstraintRule', 'addOutputChecklist', 'extractContextEntities', 'togglePillarLock',
    'regenerateSinglePillar', 'updateAmbiguityChips', 'appendAmbiguityChip', 'autoRepairPromptFromTestResult',
    'openInPlatform', 'toggleHistoryDrawer', 'stripTag', 'ensureTag', 'ensurePunctuation',
  ];
  const newExports = [
    'VALID_AGY_MODELS', 'isCloudOnlyModelName', 'normalizeAgyModelName', 'getCliFallbackToastMessage',
    'toggleOutputExpand', 'getPersonalizationConfig', 'handlePersonalizationChange', 'resetPersonalization',
    'sanitizeSafeUrl', 'renderMarkdownToSafeHtml', 'setOutputPreviewMode', 'toggleAdvancedSettings',
    'openStudioDrawer', 'switchDrawerTab',
  ];
  const expectedExports = [...legacyExports, ...newExports];
  assert.strictEqual(legacyExports.length, 37, 'Legacy export list must stay at 37');
  assert.strictEqual(Object.keys(app).length, 51, `Expected 51 exports (37 legacy + 14 new), got ${Object.keys(app).length}`);
  for (const sym of expectedExports) {
    assert(Object.prototype.hasOwnProperty.call(app, sym), `Missing CommonJS export: ${sym}`);
  }
});

test('VALID_AGY_MODELS has 23 canonical models and normalizeAgyModelName normalizes aliases & clears invalid/cloud models', () => {
  assert(Array.isArray(app.VALID_AGY_MODELS));
  assert.strictEqual(app.VALID_AGY_MODELS.length, 23);
  assert.strictEqual(app.normalizeAgyModelName('gemini.neon'), 'gemini-4-neon-low');
  assert.strictEqual(app.normalizeAgyModelName('neon-high'), 'gemini-4-neon-high');
  assert.strictEqual(app.normalizeAgyModelName('sonnet'), 'claude-sonnet-5-5-medium');
  assert.strictEqual(app.normalizeAgyModelName('gemini-2.5-flash'), '');
  assert.strictEqual(app.normalizeAgyModelName(''), '');
});

test('isCloudOnlyModelName detects cloud-only models and preserves valid Antigravity CLI models', () => {
  assert.strictEqual(app.isCloudOnlyModelName('anthropic/claude-3.5-sonnet'), true);
  assert.strictEqual(app.isCloudOnlyModelName('gpt-4o-mini'), true);
  assert.strictEqual(app.isCloudOnlyModelName('gemini-4-neon-high'), false);
  assert.strictEqual(app.isCloudOnlyModelName(''), false);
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
    app.getCliFallbackToastMessage({}),
    'Antigravity CLI tidak tersedia — diracik via Local Heuristic Engine.'
  );
});

test('QA Regression: app.js removes hardcoded CLI sibuk/offline toast and guards double-submit', () => {
  const appCode = fs.readFileSync(path.join(ROOT_DIR, 'app.js'), 'utf8');
  assert(!appCode.includes('CLI sibuk/offline, diracik dengan Local Heuristic Engine.'));
  assert(appCode.includes('showToast(getCliFallbackToastMessage(data))'));
  assert(appCode.includes('Default Model (Kosongkan = Auto CLI)'));
  assert(appCode.includes('Antigravity CLI sedang memproses prompt sebelumnya, mohon tunggu sebentar...'));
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

test('icons.js contains all required SVG stroke icons for v4.0 Studio', () => {
  const iconsCode = fs.readFileSync(path.join(ROOT_DIR, 'icons.js'), 'utf8');
  const required = [
    'layout', 'layout-grid', 'database', 'bar-chart-3', 'cloud', 'shield-check', 'bug',
    'megaphone', 'kanban', 'trending-up', 'scale', 'users', 'pen-tool',
    'book-open', 'book-open-text', 'image', 'film', 'palette', 'target', 'zap',
    'maximize-2', 'minimize-2', 'more-vertical', 'clock', 'edit-3',
  ];
  for (const name of required) {
    assert(iconsCode.includes(`'${name}':`), `Missing icon '${name}' in icons.js`);
  }
  for (const preset of app.getAllDomainPresets()) {
    assert(iconsCode.includes(`'${preset.icon}':`), `Preset ${preset.id} icon '${preset.icon}' missing in icons.js`);
  }
});

test('index.html v4.0 loads prompt_catalog.js before app.js, includes 20 presets, 8 curated archs, Markdown Reader, & zero duplicate controls', () => {
  const html = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
  const catIdx = html.search(/<script src="prompt_catalog\.js(?:\?v=4\.0)?"><\/script>/);
  const appIdx = html.search(/<script src="app\.js(?:\?v=4\.0)?"><\/script>/);
  assert(catIdx !== -1 && appIdx !== -1 && catIdx < appIdx, 'prompt_catalog.js must load before app.js');

  for (const asset of ['tokens.css?v=4.0', 'styles.css?v=4.0', 'icons.js?v=4.0', 'prompt_catalog.js?v=4.0', 'app.js?v=4.0']) {
    assert(html.includes(asset), `Missing cache-busted asset reference ${asset} in index.html`);
  }
  assert(html.includes('Model AI Populer (6)'), 'Missing Model AI Populer (6) optgroup in index.html');
  assert(html.includes('Spesialis &amp; Kreatif (2)'), 'Missing Spesialis & Kreatif (2) optgroup in index.html');
  assert(html.includes('<input type="hidden" id="outputFormatMode"'), 'Format mode must have zero duplicate select dropdown in left panel');

  for (const id of [
    'btnHistoryDrawer', 'btnPresetsDrawer', 'enginePopover', 'tabDrawerHistory', 'tabDrawerPresets',
    'presetSearchInput', 'presetCategoryList', 'targetArchSelect', 'archHintBar', 'activeArchBadge',
    'btnToggleAdvanced', 'advancedSettingsPanel', 'agyModelsList', 'btnExpandOutput',
    'iconExpandOutput', 'labelExpandOutput', 'btnOutputMoreMenu', 'outputMoreMenu',
    'finalPromptPreview', 'btnPreviewMode', 'btnRawEditMode', 'finalPromptOutput',
  ]) {
    assert(html.includes(`id="${id}"`), `Missing DOM ID #${id} in index.html`);
  }
  for (const preset of app.getAllDomainPresets()) {
    assert(html.includes(`data-preset="${preset.id}"`), `Missing drawer chip for preset ${preset.id}`);
    assert(html.includes(`value="${preset.id}"`), `Missing select option for preset ${preset.id}`);
  }
  for (const archId of Object.keys(app.PROMPT_ARCHITECTURES)) {
    assert(html.includes(`value="${archId}"`), `Missing targetArchSelect option for ${archId}`);
  }

  // Verify ALL DOM IDs are unique, zero missing lucide icons, and zero emoji UI icons
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.strictEqual(ids.length, new Set(ids).size, 'Duplicate DOM ID detected in index.html');

  const iconsCode = fs.readFileSync(path.join(ROOT_DIR, 'icons.js'), 'utf8');
  const lucideIcons = [...html.matchAll(/data-lucide="([^"]+)"/g)].map((m) => m[1]);
  for (const iconName of lucideIcons) {
    assert(iconsCode.includes(`'${iconName}':`), `data-lucide="${iconName}" in index.html missing from icons.js`);
  }

  const emojiMatches = html.match(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu) || [];
  assert.strictEqual(emojiMatches.length, 0, `Emoji icon(s) found in index.html: ${emojiMatches.join(', ')}`);
  assert(html.includes('Studio v4.0'), 'Version badge in index.html must display Studio v4.0');
});

test('QA Regression: loadExample syncs state.preset and drawer .preset-chip.active-preset', () => {
  const appCode = fs.readFileSync(path.join(ROOT_DIR, 'app.js'), 'utf8');
  const fnMatch = appCode.match(/function loadExample\([\s\S]*?\n\}/);
  assert(fnMatch && fnMatch[0], 'loadExample function must exist in app.js');
  const body = fnMatch[0];
  assert(body.includes('state.preset'), 'loadExample must update state.preset');
  assert(body.includes('active-preset'), 'loadExample must sync .preset-chip .active-preset state');
  assert(body.includes('updateAmbiguityChips'), 'loadExample must refresh ambiguity chips with updated preset');
});

test('Browser UMD load exposes window.PromptCatalog with 8 curated architectures and LEGACY_ARCHITECTURE_ALIASES', () => {
  const vm = require('vm');
  const code = fs.readFileSync(path.join(ROOT_DIR, 'prompt_catalog.js'), 'utf8');
  const sandbox = { window: {}, globalThis: null };
  sandbox.globalThis = sandbox.window;
  vm.runInNewContext(code, sandbox);
  assert(sandbox.window.PromptCatalog, 'window.PromptCatalog must be exposed in browser mode');
  assert.strictEqual(Object.keys(sandbox.window.PromptCatalog.DOMAIN_CATALOG).length, 20);
  assert.strictEqual(Object.keys(sandbox.window.PromptCatalog.PROMPT_ARCHITECTURES).length, 8);
  assert(sandbox.window.PromptCatalog.LEGACY_ARCHITECTURE_ALIASES, 'LEGACY_ARCHITECTURE_ALIASES must be exposed in browser mode');
  assert.strictEqual(sandbox.window.PromptCatalog.resolveArchitectureId('claude_sonnet_4_6'), 'claude_anthropic');
  assert.strictEqual(sandbox.window.PromptCatalog.resolveArchitectureId('gemini_4_neon'), 'gemini_structured');
});

test('Canonical ID parity with prompt_catalog.py (4 categories, 20 presets, 8 architectures)', () => {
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

test('Click-Path & Parity Regressions: CoT orphan cleanup, snake_case blocks, preset reset, popover & field-sizing', () => {
  // 1. stripCotDirectives removes numbered/bullet CoT lines cleanly without leaving orphan "2." or "-"
  const stripped = catalog.stripCotDirectives(
    '1. Validate inputs.\n2. Think step by step and show your reasoning.\n- Chain-of-Thought analysis.\n3. Run tests.'
  );
  assert(!/^\s*2\.\s*$/m.test(stripped), `Orphan list index remained: ${stripped}`);
  assert(!/^\s*-\s*$/m.test(stripped), `Orphan bullet remained: ${stripped}`);
  assert(stripped.includes('1. Validate inputs.') && stripped.includes('3. Run tests.'));

  // 2. renderArchitecturePrompt accepts snake_case output_schema / output_format from backend payloads
  const snakeRendered = catalog.renderArchitecturePrompt('openai_gpt', {
    role: 'Security Engineer',
    context: 'API hardening',
    instructions: '1. Audit headers.',
    constraints: '- No breaking changes.',
    output_schema: 'JSON risk table.',
  }, 'markdown', { lang: 'en' });
  assert(snakeRendered.includes('JSON risk table.'), 'Snake-case output_schema must not be dropped');

  // 3. Static checks for CLICK-PATH-001/002/003/006/UI-A11Y-001 fixes
  const appCode = fs.readFileSync(path.join(ROOT_DIR, 'app.js'), 'utf8');
  const cssCode = fs.readFileSync(path.join(ROOT_DIR, 'styles.css'), 'utf8');
  const htmlCode = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');

  const clearMatch = appCode.match(/function clearRawInput\([\s\S]*?\n\}/);
  assert(clearMatch && clearMatch[0].includes("state.preset = 'general'"), 'clearRawInput must reset state.preset to general');
  const resetMatch = appCode.match(/function resetPersonalization\([\s\S]*?\n\}/);
  assert(resetMatch && resetMatch[0].includes("presetEl.value = 'general'"), 'resetPersonalization must reset #presetSelect to general');
  assert(cssCode.includes('pointer-events: none;'), '.icon must disable pointer-events to avoid popover SVG-detach closes');
  assert(cssCode.includes('@supports (field-sizing: content)'), 'styles.css must preserve @supports (field-sizing: content) for .pillar-textarea');
  assert(htmlCode.includes('onclick="toggleApiKeyVisibility(event)"'), 'Eye button must pass event to toggleApiKeyVisibility');
  assert(htmlCode.includes('oninput="scheduleCompileFinalPrompt(event)"'), 'Pillar textareas must forward event to scheduleCompileFinalPrompt');
  assert(appCode.includes('btn.dataset.originalLabel'), 'copyMasterPrompt must preserve canonical label across rapid clicks');
});

console.log('\n================================================================');
console.log(`TOTAL: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
console.log('================================================================');
if (failed > 0) {
  process.exit(1);
}
console.log('\n>>> ALL FRONTEND CATALOG, ARCHITECTURE & MARKDOWN READER TESTS PASSED 100%! <<<');
