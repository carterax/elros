import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const read = (p) => {
  const u = new URL(`../${p}`, import.meta.url);
  return existsSync(u) ? readFileSync(u, 'utf8') : '';
};
const skill = read('skills/customer-care/SKILL.md');

test('the skill has its frontmatter and fires on customer messages', () => {
  assert.match(skill, /^---\nname: customer-care\ndescription: .+\n---\n/);
  const desc = skill.split('\n---\n')[0];
  for (const s of ['complaint', 'refund', 'draft']) assert.ok(desc.includes(s), s);
});

test('it takes the voice from DESIGN.md and the rules from SUPPORT.md', () => {
  for (const s of ['DESIGN.md', 'SUPPORT.md', 'Never invent a policy', 'No screens changed.', 'never send', 'the loop']) {
    assert.ok(skill.includes(s), s);
  }
});

test('customer details never go in SUPPORT.md', () => {
  assert.match(skill, /SUPPORT\.md[^\n]*never[^\n]*(names|messages)/i);
});

test('no em dashes, nothing from IJE', () => {
  assert.ok(!skill.includes('—'));
  assert.ok(!/\bIje\b|\bIJE\b/.test(skill));
  assert.ok(!/lagos|brunch|tablemate|\bVI\b|British English/i.test(skill));
});

test('the session rules route customer messages to it', () => {
  assert.ok(read('rules/more.md').includes('`customer-care`'));
});

test('the README lists it', () => {
  assert.ok(read('README.md').includes('customer-care'));
});
