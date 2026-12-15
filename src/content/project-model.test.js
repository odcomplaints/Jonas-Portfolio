import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultRecord, mergeRecords, resolveProjects } from './project-model.js';
import { validateProjectRecords } from './validate-project-settings.js';

const component = () => null;
const base = [
  { title: 'Erstes', image: '/original.png', component, story: [{ title: 'Story' }], gallery: [{ src: '/gallery.png', caption: 'Original' }] },
  { title: 'Zweites', image: '/second.png' }
];

test('ordering and hiding keep special content and original media intact', () => {
  const first = { ...defaultRecord(base[0]), title: 'Umbenannt', visible: false, gallery: [{ baseIndex: 0, caption: 'Neu', device: 'mobile' }] };
  const second = defaultRecord(base[1]);
  const records = mergeRecords(base, [second, first]);
  assert.deepEqual(resolveProjects(base, records).map((p) => p.title), ['Zweites']);
  const hidden = resolveProjects(base, records, true)[1];
  assert.equal(hidden.layoutKey, 'Erstes');
  assert.equal(hidden.component, component);
  assert.deepEqual(hidden.story, base[0].story);
  assert.deepEqual(hidden.gallery, [{ src: '/gallery.png', caption: 'Neu', device: 'mobile' }]);
});

test('deleted originals stay deleted, new originals are appended', () => {
  const deleted = { ...defaultRecord(base[0]), deleted: true };
  const records = mergeRecords(base, [deleted]);
  assert.deepEqual(resolveProjects(base, records).map((p) => p.title), ['Zweites']);
});

test('missing original assets are reported instead of silently discarded', () => {
  assert.throws(() => mergeRecords([], [defaultRecord(base[0])]), /Ursprungsprojekt/);
  const record = { ...defaultRecord(base[0]), gallery: [{ baseIndex: 5, caption: '', device: 'desktop' }] };
  assert.throws(() => mergeRecords(base, [record]), /Galeriebild/);
});

test('rejects invalid URLs, missing new thumbnails, duplicate titles and more than 42 visible projects', () => {
  const valid = defaultRecord(base[0]);
  assert.match(validateProjectRecords([{ ...valid, link: 'javascript:alert(1)' }]), /ungültige/);
  assert.equal(validateProjectRecords([{ ...valid, link: '/projects/cipher-craft/' }]), '');
  assert.match(validateProjectRecords([{ ...valid, link: '//example.com' }]), /ungültige/);
  assert.match(validateProjectRecords([{ ...valid, link: '/\\\\example.com' }]), /ungültige/);
  assert.match(validateProjectRecords([{ ...valid, id: 'new', base: '' }]), /Thumbnail/);
  assert.match(validateProjectRecords([valid, { ...valid, id: 'other' }]), /eindeutig/);
  const many = Array.from({ length: 43 }, (_, i) => ({ ...valid, id: `${i}`, title: `Projekt ${i}` }));
  assert.match(validateProjectRecords(many), /42/);
  many[42].visible = false;
  assert.equal(validateProjectRecords(many), '');
});
