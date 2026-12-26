import fs from 'fs';
import path from 'path';

const claudeOutputsDir = 'G:/My Drive/SeraFort/serafort_brand/brand-kit/Claude outputs';
const tokensDir = 'G:/My Drive/SeraFort/serafort_brand/brand-kit/tokens';
const webDir = 'G:/My Drive/SeraFort/serafort_brand/brand-kit/web';

console.log('Running Verification Suite on Remediated Design System...\n');

let failed = false;
function assert(desc, condition) {
  if (condition) {
    console.log(`  ✓ PASS: ${desc}`);
  } else {
    console.error(`  ✗ FAIL: ${desc}`);
    failed = true;
  }
}

// 1. Check tokens.css
console.log('--- 1. tokens.css Verification ---');
const tokensCss = fs.readFileSync(path.join(claudeOutputsDir, 'tokens.css'), 'utf8');
assert('Has version 1.1.0 header', tokensCss.includes('@version 1.1.0'));
assert('Border darkened to #8A9BB8 for WCAG 1.4.11', tokensCss.includes('--sf-border:         #8A9BB8;'));
assert('Focus ring token declared in root', tokensCss.includes('--sf-focus-ring:     var(--sf-royal-blue);'));
assert('Toast z-index set to 700 (above tooltips 600)', tokensCss.includes('--sf-z-toast:    700;'));
assert('Dark mode primary hover set to #05A8D2', tokensCss.includes('--btn-primary-bg-hover:#05A8D2;'));
assert('Dark mode accent differentiated from cyan CTA', tokensCss.includes('--btn-accent-bg:      var(--sf-blue);'));

// 2. Check tokens.json
console.log('\n--- 2. tokens.json Verification ---');
const tokensJson = JSON.parse(fs.readFileSync(path.join(claudeOutputsDir, 'tokens.json'), 'utf8'));
assert('Schema present', Boolean(tokensJson.$schema));
assert('Version 1.1.0 present', tokensJson.version === '1.1.0');
assert('Role tokens present for light mode', Boolean(tokensJson.role?.light?.border === '#8A9BB8' && tokensJson.role?.light?.ctaBg));
assert('Role tokens present for dark mode', Boolean(tokensJson.role?.dark?.border === '#1B2F5C' && tokensJson.role?.dark?.ctaBg === '#06CBFD'));
assert('Z-index toast is 700', tokensJson.zIndex?.toast === 700);
assert('Z-index tooltip is 600', tokensJson.zIndex?.tooltip === 600);

// 3. Check uikit.html
console.log('\n--- 3. uikit.html Verification ---');
const uikit = fs.readFileSync(path.join(claudeOutputsDir, 'uikit.html'), 'utf8');
assert('Preconnect links present', uikit.includes('rel="preconnect"'));
assert('Button focus-visible uses --focus-ring', uikit.includes('.btn:focus-visible { outline:2px solid var(--focus-ring);'));
assert('Button hover guarded by :not(:disabled)', uikit.includes('.btn-primary:not(:disabled):hover'));
assert('Disabled primary button uses theme token, not hardcoded mist-300', uikit.includes('.btn-primary:disabled { background:var(--surface-sunken);'));
assert('Toggle switch height increased to 26px (>= 24px)', uikit.includes('.toggle { position:relative; width:46px; height:26px;'));
assert('Toggle input has focus-visible rule', uikit.includes('.toggle input:focus-visible + .track'));
assert('Toggle switch specimen has role="switch"', uikit.includes('role="switch"'));
assert('Tooltip has pointer-events:auto', uikit.includes('.tooltip-bubble {') && uikit.includes('pointer-events:auto;'));
assert('Tooltip hover bridge present', uikit.includes('.tooltip-bubble::before { content:""; position:absolute; top:100%;'));
assert('Tooltip text wrap configured', uikit.includes('max-width:280px;'));
assert('Toast dismiss hit target >= 24px', uikit.includes('min-width:24px; min-height:24px;'));
assert('Toast live dismiss button is accessible button', uikit.includes('dismissBtn.setAttribute(\'aria-label\', \'Dismiss notification\')'));
assert('Toast focus recovery implemented', uikit.includes('triggerBtn.focus()'));
assert('iOS auto-zoom prevention rule present', uikit.includes('font-size: 16px !important;'));
assert('RTL logical properties present', uikit.includes('border-inline-end:') && uikit.includes('inset-inline-end: 24px;'));
assert('API key specimen uses masked input with copy affordance', uikit.includes('type="password"') && uikit.includes('Copy API key'));
assert('Modal focus trap and aria-hidden management present', uikit.includes('shell.setAttribute(\'aria-hidden\', \'true\')'));
assert('Esc tooltip dismissal script present', uikit.includes('hoveredOrFocused.forEach'));
assert('Footer has version 1.1.0', uikit.includes('Serafort UI Kit v1.1.0'));

// 4. Check standards.html
console.log('\n--- 4. standards.html Verification ---');
const standards = fs.readFileSync(path.join(claudeOutputsDir, 'standards.html'), 'utf8');
assert('Non-text contrast rows present in audit table', standards.includes('Non-Text Contrast (WCAG 2.2 AA SC 1.4.11'));
assert('What this caught details non-text contrast fixes', standards.includes('Non-text border contrast:'));
assert('ARIA pattern specifies role="switch"', standards.includes('role</span>="switch"'));
assert('Button note cites --sf-focus-ring', standards.includes('--sf-focus-ring'));
assert('Version 1.1.0 present', standards.includes('Standards &middot; v1.1.0'));

// 5. Check principles.html
console.log('\n--- 5. principles.html Verification ---');
const principles = fs.readFileSync(path.join(claudeOutputsDir, 'principles.html'), 'utf8');
assert('Von Restorff dark mode cyan CTA preservation documented', principles.includes('strictly upholding the Von Restorff Effect'));
assert('Version 1.1.0 present', principles.includes('Design Philosophy &middot; v1.1.0'));

// 6. Check foundations.html
console.log('\n--- 6. foundations.html Verification ---');
const foundations = fs.readFileSync(path.join(claudeOutputsDir, 'foundations.html'), 'utf8');
assert('Border #8A9BB8 documented in token table', foundations.includes('#8A9BB8'));
assert('Toast z-index 700 documented in table', foundations.includes('700') && foundations.includes('--sf-z-toast'));
assert('Version 1.1.0 present', foundations.includes('Serafort Foundations v1.1.0'));

// 7. Parity check between Claude outputs and web/tokens
console.log('\n--- 7. Mirror Parity Verification ---');
const pairs = [
  ['tokens.css', path.join(claudeOutputsDir, 'tokens.css'), path.join(tokensDir, 'tokens.css')],
  ['tokens.json', path.join(claudeOutputsDir, 'tokens.json'), path.join(tokensDir, 'tokens.json')],
  ['uikit.html', path.join(claudeOutputsDir, 'uikit.html'), path.join(webDir, 'uikit.html')],
  ['standards.html', path.join(claudeOutputsDir, 'standards.html'), path.join(webDir, 'standards.html')],
  ['principles.html', path.join(claudeOutputsDir, 'principles.html'), path.join(webDir, 'principles.html')],
  ['foundations.html', path.join(claudeOutputsDir, 'foundations.html'), path.join(webDir, 'foundations.html')]
];

for (const [name, p1, p2] of pairs) {
  const c1 = fs.readFileSync(p1, 'utf8');
  const c2 = fs.readFileSync(p2, 'utf8');
  assert(`${name} is 100% synchronized across directories`, c1 === c2);
}

if (failed) {
  console.error('\nVerification FAILED with defects!');
  process.exit(1);
} else {
  console.log('\n🎉 ALL AUDIT REMEDIATION VERIFICATIONS PASSED WITH 0 DEFECTS!');
}
