import test from 'node:test';
import assert from 'node:assert/strict';
import { sniffSampleRate, estimatePcmBytes, needsConfirm } from '../src/audio.js';

const ab = (bytes) => new Uint8Array(bytes).buffer;
const str = (s) => [...s].map((c) => c.charCodeAt(0));
const le32 = (n) => [n & 255, (n >> 8) & 255, (n >> 16) & 255, (n >> 24) & 255];

test('WAV', () => {
  const b = [...str('RIFF'), ...le32(36), ...str('WAVE'), ...str('fmt '), ...le32(16), 1, 0, 2, 0, ...le32(48000), ...le32(0), 0, 0, 0, 0];
  assert.equal(sniffSampleRate(ab(b)), 48000);
});

test('FLAC 44100', () => {
  const b = [...str('fLaC'), 0, 0, 0, 34, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0x0a, 0xc4, 0x42, 0xf0, 0, 0, 0];
  assert.equal(sniffSampleRate(ab(b)), 44100);
});

test('MP3 44100', () => {
  const b = [0xff, 0xfb, 0x90, 0x00, ...new Array(20).fill(0)];
  assert.equal(sniffSampleRate(ab(b)), 44100);
});

test('неизвестный формат — null', () => {
  assert.equal(sniffSampleRate(ab(new Array(32).fill(7))), null);
});

test('оценка памяти и порог подтверждения', () => {
  assert.equal(estimatePcmBytes('a.wav', 100), 200);
  assert.equal(estimatePcmBytes('a.FLAC', 100), 400);
  assert.equal(estimatePcmBytes('a.mp3', 100), 1500);
  const mb = 1048576;
  assert.equal(needsConfirm(100 * mb, true), false);
  assert.equal(needsConfirm(300 * mb, true), true);
  assert.equal(needsConfirm(300 * mb, false), false);
});
