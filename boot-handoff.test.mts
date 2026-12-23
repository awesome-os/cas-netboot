import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOOT_ABI_VERSION,
  BOOT_HANDOFF_SIZE,
  decodeBootHandoff,
  encodeBootHandoff,
  type BootHandoff,
} from './boot-handoff.mts';

test('netboot BootHandoff round-trips canonical 128-byte AOSBOOT v1 struct', () => {
  const digest = new Uint8Array(32);
  for (let i = 0; i < 32; i++) digest[i] = i;

  const sample: BootHandoff = {
    version: BOOT_ABI_VERSION,
    source: 'netboot',
    flags: 0x3n,
    memMapPtr: 0x100000n,
    memMapCount: 4,
    memMapEntrySize: 24,
    fbBase: 0xe0000000n,
    fbWidth: 1280,
    fbHeight: 720,
    fbStrideBytes: 5120,
    fbPixelFormat: 1,
    casRootPtr: 0x200000n,
    casRootLen: 65536n,
    casRootSha256: digest,
    acpiRsdpPtr: 0xf0000n,
    dtbPtr: 0n,
  };

  const encoded = encodeBootHandoff(sample);
  assert.equal(encoded.byteLength, BOOT_HANDOFF_SIZE);
  assert.equal(encoded.byteLength, 128);
  assert.equal(new TextDecoder().decode(encoded.subarray(0, 8)), 'AOSBOOT\0');

  const dv = new DataView(encoded.buffer, encoded.byteOffset, encoded.byteLength);
  assert.equal(dv.getUint32(8, true), 1);
  assert.equal(dv.getUint32(12, true), 2); // netboot

  const decoded = decodeBootHandoff(encoded);
  assert.deepEqual(decoded, sample);
});
