const assert = require('assert');
const app = require('../app.js');

console.log('=== TEST SUITE: PROMPT BUILDER EVOLUTION FEATURES ===\n');

// 1. Entity Extraction
console.log('--- 1. Testing extractContextEntities ---');
const text1 = 'Buat sistem autentikasi JWT di FastAPI dengan refresh token rotation, proteksi replay attack, database PostgreSQL, dan automated test pytest';
const entities = app.extractContextEntities(text1);
console.log('Extracted entities:', entities);

assert(entities.stacks.includes('FastAPI (Python)'), 'Should detect FastAPI');
assert(entities.stacks.includes('PostgreSQL'), 'Should detect PostgreSQL');
assert(entities.features.includes('JWT Auth & Token Rotation'), 'Should detect JWT');
assert(entities.features.includes('Replay Attack Protection'), 'Should detect Replay Attack');
assert(entities.testing.includes('Pytest'), 'Should detect Pytest');
console.log('PASS: extractContextEntities successfully extracted all technical entities.\n');

// 2. Dynamic Heuristics with Context Absorption
console.log('--- 2. Testing Dynamic Heuristics Context Absorption ---');
const result1 = app.generateWithLocalHeuristics(text1);

assert(result1.role.includes('FastAPI') || result1.role.includes('Senior'), 'Role should incorporate technical domain');
assert(result1.instructions.includes('Pytest') || result1.instructions.includes('pytest'), 'Instructions should mention Pytest');
assert(result1.constraints.includes('HTTP-only') || result1.constraints.includes('parameterized queries'), 'Constraints should include entity-specific guardrails');
console.log('PASS: generateWithLocalHeuristics dynamically adapted to context entities.\n');

// 3. Pillar Locking
console.log('--- 3. Testing Pillar Locking ---');
assert.strictEqual(typeof app.togglePillarLock, 'function', 'togglePillarLock must be a function');
const isLocked = app.togglePillarLock('role');
assert.strictEqual(isLocked, true, 'First toggle should lock');
assert.strictEqual(app.state.lockedPillars.role, true, 'State should reflect locked role');

const isUnlocked = app.togglePillarLock('role');
assert.strictEqual(isUnlocked, false, 'Second toggle should unlock');
assert.strictEqual(app.state.lockedPillars.role, false, 'State should reflect unlocked role');
console.log('PASS: togglePillarLock operates deterministically.\n');

// 4. Mock DOM: Testing Pillar Locking & Auto-Repair in DOM Environment
console.log('--- 4. Testing DOM Environment with Pillar Locking & Auto-Repair ---');
const elements = {
  rawInput: { value: text1, style: {} },
  blockRole: { value: 'CUSTOM ROLE NEVER OVERWRITE ME', style: {} },
  blockContext: { value: 'OLD CONTEXT', style: {} },
  blockInstructions: { value: 'OLD INSTRUCTIONS', style: {} },
  blockConstraints: { value: '- Existing constraint rule', style: {} },
  blockOutput: { value: 'OLD OUTPUT', style: {} },
  finalPromptOutput: { value: '', style: {} },
  testResultOutput: { textContent: 'Tentu, ini kodenya:\n// TODO: implement logic here\ntry { something() } catch(e) {}', style: {} },
  ambiguityChipsContainer: { innerHTML: '' },
  presetSelect: { value: 'code_architecture' },
  outputLang: { value: 'id' },
  reasoningMode: { value: 'cot' },
  promptConciseness: { value: 'sharp' },
  outputFormatMode: { value: 'markdown' },
  scoreNumber: { textContent: '' },
  scoreBadge: { textContent: '', className: '' },
  wordCountBadge: { textContent: '' },
  tokenEstimateBadge: { textContent: '' },
  toast: { classList: { add: () => {}, remove: () => {} } },
  toastMsg: { textContent: '' },
};

global.document = {
  getElementById: (id) => elements[id] || null,
  querySelectorAll: () => [],
};

// Test generateWithLocalHeuristics with locked role
app.state.lockedPillars = { role: true };
app.generateWithLocalHeuristics(text1);

assert.strictEqual(
  elements.blockRole.value,
  'CUSTOM ROLE NEVER OVERWRITE ME',
  'Locked blockRole must NOT be overwritten by generator!'
);
assert.notStrictEqual(elements.blockContext.value, 'OLD CONTEXT', 'Unlocked blockContext should be updated');
console.log('PASS: Locked pillar was strictly protected from generator overwrite.\n');

// Test autoRepairPromptFromTestResult
console.log('--- 5. Testing autoRepairPromptFromTestResult with AI failure output ---');
app.autoRepairPromptFromTestResult();
console.log('Repaired constraints:\n' + elements.blockConstraints.value);

assert(elements.blockConstraints.value.includes('basa-basi'), 'Should inject Anti-Slop constraint for conversational filler');
assert(elements.blockConstraints.value.includes('TODO'), 'Should inject anti-placeholder constraint for // TODO');
console.log('PASS: autoRepairPromptFromTestResult successfully diagnosed failure and injected guardrails.\n');

// Test updateAmbiguityChips
console.log('--- 6. Testing updateAmbiguityChips ---');
app.updateAmbiguityChips('Buat sistem kasir');
assert(elements.ambiguityChipsContainer.innerHTML.includes('Saran Konteks:'), 'Should render context suggestions');
console.log('PASS: updateAmbiguityChips successfully populated clarification chips.\n');

console.log('>>> ALL 6 EVOLUTION FEATURE TESTS PASSED EMPIRICALLY! <<<');
