import test from 'node:test';
import assert from 'node:assert/strict';

const CARD_ASPECT = 2.1 / 1.32;

function computeCoverScale(mediaW: number, mediaH: number, cardAspect = CARD_ASPECT): {x: number; y: number} {
  if (mediaW <= 0 || mediaH <= 0) return {x: 1, y: 1};
  const va = mediaW / mediaH;
  return {
    x: va > cardAspect ? cardAspect / va : 1,
    y: va > cardAspect ? 1 : va / cardAspect,
  };
}

interface MediaFlags {
  hasVideo: boolean;
  previewLoaded: boolean;
  videoLoaded: boolean;
  videoError: boolean;
}

function resolveCardMediaState(flags: MediaFlags): {previewReady: number; videoTarget: number; mode: 'loading' | 'preview' | 'video'} {
  const previewReady = flags.previewLoaded ? 1 : 0;
  const videoTarget = flags.hasVideo && flags.videoLoaded && !flags.videoError ? 1 : 0;
  if (videoTarget === 1) return {previewReady, videoTarget, mode: 'video'};
  if (previewReady === 1) return {previewReady, videoTarget, mode: 'preview'};
  return {previewReady, videoTarget, mode: 'loading'};
}

test('computeCoverScale preserves aspect ratio without distortion for 16:9 and portrait media', () => {
  const wide = computeCoverScale(1920, 1080);
  assert.ok(wide.x < 1 && wide.y === 1, '16:9 preview crops horizontally for 2.1:1.32 card');
  assert.ok(Math.abs(wide.x - CARD_ASPECT / (16 / 9)) < 1e-6);

  const tall = computeCoverScale(800, 1200);
  assert.ok(tall.x === 1 && tall.y < 1, 'portrait preview crops vertically');
});

test('video projects display preview image before video finishes loading and on video error', () => {
  const buffering = resolveCardMediaState({hasVideo: true, previewLoaded: true, videoLoaded: false, videoError: false});
  assert.equal(buffering.mode, 'preview');
  assert.equal(buffering.previewReady, 1);
  assert.equal(buffering.videoTarget, 0);

  const loaded = resolveCardMediaState({hasVideo: true, previewLoaded: true, videoLoaded: true, videoError: false});
  assert.equal(loaded.mode, 'video');
  assert.equal(loaded.videoTarget, 1);

  const errored = resolveCardMediaState({hasVideo: true, previewLoaded: true, videoLoaded: true, videoError: true});
  assert.equal(errored.mode, 'preview');
  assert.equal(errored.videoTarget, 0);
});

test('non-video projects permanently stay in preview mode without targeting video playback', () => {
  const nonVideo = resolveCardMediaState({hasVideo: false, previewLoaded: true, videoLoaded: false, videoError: false});
  assert.equal(nonVideo.mode, 'preview');
  assert.equal(nonVideo.previewReady, 1);
  assert.equal(nonVideo.videoTarget, 0);
});
