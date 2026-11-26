"""
Milestone 2 Verification Test Suite for app.js
Verifies:
1. 5-Pillar Data Model
2. Anti-AI-Slop Regex Sanitizer
3. History Normalizer & Legacy Migration
4. 4 Domain Presets
5. Multi-Format Renderers (Markdown, XML, Plain)
6. Upgraded Local Heuristic 5-Pillar Engine
7. AI JSON Parser & Sanitizer
8. Defensive DOM / Function interfaces
"""

import json
import os
import subprocess
import sys

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP_JS_PATH = os.path.join(BASE_DIR, "app.js").replace("\\", "/")

JS_TEST = f"""
const assert = require('assert');
const app = require({json.dumps(APP_JS_PATH)});""" + r"""

console.log('--- TEST 1: DOMAIN_PRESETS ---');
const expected = ['code_architecture', 'business', 'academic', 'agentic'];
assert.deepStrictEqual(Object.keys(app.DOMAIN_PRESETS), expected);
for (const k of expected) {
  const p = app.DOMAIN_PRESETS[k];
  assert(p.role && p.context && p.instructions && p.constraints && p.outputSchema);
  assert(p.formatMode && p.conciseness);
}
console.log('PASS: All 4 domain presets verified.');

console.log('--- TEST 2: sanitizeAntiSlop ---');
const tests = [
  ['Tentu saja! Saya akan membantu Anda membuat prompt:\nBertindaklah sebagai Architect.', 'Bertindaklah sebagai Architect.'],
  ['Halo! Sebagai model AI, saya siap membuatkan prompt.\nBertindaklah sebagai Copywriter.\nSemoga prompt ini bermanfaat!', 'Bertindaklah sebagai Copywriter.'],
  ['  "Bertindaklah sebagai Data Scientist."  ', 'Bertindaklah sebagai Data Scientist.'],
  ['Berikut ini adalah prompt terstruktur:\nBertindaklah sebagai Agent.', 'Bertindaklah sebagai Agent.']
];
for (const [input, expectedOut] of tests) {
  const out = app.sanitizeAntiSlop(input);
  assert.strictEqual(out, expectedOut, `Failed on: ${input} => Got: ${out}`);
}
console.log('PASS: Anti-AI-Slop sanitizer verified on all edge cases.');

console.log('--- TEST 3: normalizeHistoryItem (4-Pillar Legacy Migration) ---');
const legacy = {
  id: 1730900000000,
  date: '17:40',
  rawInput: 'bikin caption skincare',
  persona: 'Bertindaklah sebagai beauty copywriter (Persona).',
  task: 'Tuliskan caption promosi produk skincare lokal baru (Task).',
  context: 'Target konsumen wanita 25-35 tahun (Context).',
  format: 'Berikan 3 variasi caption (Format).'
};
const norm = app.normalizeHistoryItem(legacy);
assert.strictEqual(norm.id, legacy.id);
assert.strictEqual(norm.role, legacy.persona);
assert.strictEqual(norm.persona, legacy.persona);
assert(norm.instructions.includes('1. Analisis Kebutuhan'));
assert(norm.constraints.includes('DILARANG'));
assert.strictEqual(norm.outputSchema, legacy.format);
assert.strictEqual(norm.format, legacy.format);
assert.strictEqual(norm.preset, 'general');
assert.strictEqual(norm.formatMode, 'markdown');
console.log('PASS: Legacy 4-pillar localStorage item seamlessly upgraded.');

console.log('--- TEST 4: Multi-Format Renderers ---');
const data = {
  role: 'Senior Architect',
  context: 'High-scale production',
  instructions: '1. Design\n2. Implement',
  constraints: '- No slop\n- No unhandled errors',
  outputSchema: 'Markdown with checklist'
};

const md = app.renderMarkdownFormat(data);
assert(md.includes('## 1. Role & Expertise\nSenior Architect'));
assert(md.includes('## 4. Negative Constraints & Guardrails\n- No slop'));

const xml = app.renderXmlFormat(data);
assert(xml.startsWith('<master_prompt>'));
assert(xml.includes('<role>\n    Senior Architect\n  </role>'));
assert(xml.includes('<constraints>\n    - No slop\n    - No unhandled errors\n  </constraints>'));
assert(xml.endsWith('</master_prompt>'));

const plain = app.renderPlainFormat(data);
assert(plain.includes('ROLE & EXPERTISE:\nSenior Architect'));
assert(plain.includes('CONSTRAINTS & GUARDRAILS:\n- No slop'));
console.log('PASS: Multi-Format Renderers (Markdown, XML, Plain Text) verified.');

console.log('--- TEST 5: generateWithLocalHeuristics ---');
const codeRes = app.generateWithLocalHeuristics('buat service REST API python fastapi');
assert(codeRes.role.includes('Software Architect'));
assert(codeRes.instructions.includes('1.'));
assert(codeRes.constraints.includes('DILARANG'));
assert.strictEqual(codeRes.persona, codeRes.role);
assert.strictEqual(codeRes.task, codeRes.instructions);
assert.strictEqual(codeRes.format, codeRes.outputSchema);

const beautyRes = app.generateWithLocalHeuristics('bikin caption skincare glowing serum');
assert(beautyRes.role.includes('Beauty Copywriter'));

const sharpRes = app.generateWithLocalHeuristics('buat audit keamanan', { conciseness: 'sharp' });
assert(sharpRes.constraints.includes('DILARANG menggunakan basa-basi'));
console.log('PASS: 5-Pillar Heuristic generation verified.');

console.log('--- TEST 6: parseAIJsonResponse ---');
const rawAiJson = '```json\n{\n  "role": "Lead Architect",\n  "context": "Cloud runtime",\n  "instructions": "1. Review AST",\n  "constraints": "- Zero hallucination",\n  "output_schema": "Structured JSON",\n  "explanation": "Production safety"\n}\n```';
const parsed = app.parseAIJsonResponse(rawAiJson);
assert.strictEqual(parsed.role, 'Lead Architect');
assert.strictEqual(parsed.instructions, '1. Review AST');
assert.strictEqual(parsed.constraints, '- Zero hallucination');
assert.strictEqual(parsed.outputSchema, 'Structured JSON');
console.log('PASS: AI JSON parser verified.');

console.log('--- TEST 7: Defensive DOM & Backward Compatibility ---');
assert.strictEqual(typeof app.checkAntigravityStatus, 'function');
assert.strictEqual(typeof app.generateWithAntigravity, 'function');
assert.strictEqual(typeof app.stripTag, 'function');
assert.strictEqual(typeof app.ensureTag, 'function');
assert.strictEqual(typeof app.ensurePunctuation, 'function');
assert.strictEqual(app.stripTag('Expert (Persona)', 'Persona'), 'Expert');
assert.strictEqual(app.ensureTag('Expert', 'Role'), 'Expert (Role).');
assert.strictEqual(app.ensurePunctuation('Valid'), 'Valid.');
assert.strictEqual(app.ensurePunctuation('Valid!'), 'Valid!');
console.log('PASS: Defensive methods and string helpers verified.');

console.log('\n>>> ALL 7 CORE ENGINE TEST SUITES PASSED! <<<');
"""

def main():
    res = subprocess.run(["node", "-e", JS_TEST], capture_output=True, text=True)
    print(res.stdout)
    if res.stderr:
        print("STDERR:\n", res.stderr)
    sys.exit(res.returncode)

if __name__ == "__main__":
    main()
