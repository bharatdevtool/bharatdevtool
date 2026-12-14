import { describe, it, expect } from 'vitest';
import { unzipSync, strFromU8 } from 'fflate';
import {
  addAudioToLottie,
  removeAudioFromLottie,
  listAudioTracks,
  externalAudioAssets,
  dataUriByteSize,
  createBrowserAudioFactory,
} from '@/lib/lottie/audio';
import { adtsHeader, soundMime } from '@/lib/lottie/audioBrowser';
import {
  listEmbeddedImages,
  imageDisplayScale,
  targetImageSize,
  outputCandidates,
  replaceImageData,
  summarizeImageReports,
  qualityFor,
} from '@/lib/lottie/images';
import { createDotLottie, extractDotLottie, packEmbeddedAssets } from '@/lib/lottie/dotLottie';
import type { LottieAnimation } from '@/lib/lottie/types';

const PNG_1PX =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const MP3 = 'data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4Ljc2LjEwMAAAAAAAAAAAAAAA';

const base = (): LottieAnimation => ({
  v: '5.7.0',
  fr: 30,
  ip: 0,
  op: 90,
  w: 200,
  h: 200,
  layers: [{ ind: 1, ty: 4, nm: 'Shape', ip: 0, op: 90, ks: {} }],
});

describe('adding sound to a Lottie', () => {
  it('adds an embedded audio asset and an audio layer that lottie-web can play', () => {
    const out = addAudioToLottie(base(), { dataUri: MP3, name: 'click', startFrame: 15, volume: 80 });
    const asset = out.assets?.find((a) => a.p === MP3);
    expect(asset).toMatchObject({ id: 'audio_0', u: '', e: 1 });
    const layer = out.layers?.find((l) => l.ty === 6);
    expect(layer).toMatchObject({ ty: 6, refId: 'audio_0', nm: 'click', ip: 15, st: 15, op: 90, ind: 2, sr: 1 });
    expect(layer?.au).toEqual({ lv: { a: 0, k: [80, 80], ix: 1 } });
    expect(listAudioTracks(out)).toEqual([
      { assetId: 'audio_0', layerName: 'click', embedded: true, mime: 'audio/mpeg', bytes: dataUriByteSize(MP3), startFrame: 15, volume: 80 },
    ]);
  });

  it('replaces existing sound instead of stacking tracks, and never mutates the input', () => {
    const input = base();
    const once = addAudioToLottie(input, { dataUri: MP3 });
    const twice = addAudioToLottie(once, { dataUri: MP3, volume: 50 });
    expect(twice.layers?.filter((l) => l.ty === 6)).toHaveLength(1);
    expect(twice.assets?.filter((a) => a.p === MP3)).toHaveLength(1);
    expect(input.assets).toBeUndefined();
    expect(input.layers).toHaveLength(1);
  });

  it('clamps the start frame and volume to the animation', () => {
    const out = addAudioToLottie(base(), { dataUri: MP3, startFrame: 500, volume: 250 });
    const layer = out.layers?.find((l) => l.ty === 6);
    expect(layer?.ip).toBe(89);
    expect(layer?.au).toEqual({ lv: { a: 0, k: [100, 100], ix: 1 } });
  });

  it('rejects anything that is not a base64 audio data URI', () => {
    expect(() => addAudioToLottie(base(), { dataUri: 'https://example.com/a.mp3' })).toThrow();
    expect(() => addAudioToLottie(base(), { dataUri: PNG_1PX })).toThrow();
  });

  it('removes audio layers and audio assets but keeps images', () => {
    const withImage: LottieAnimation = { ...base(), assets: [{ id: 'image_0', w: 1, h: 1, p: PNG_1PX, e: 1 }] };
    const out = removeAudioFromLottie(addAudioToLottie(withImage, { dataUri: MP3 }));
    expect(out.layers?.some((l) => l.ty === 6)).toBe(false);
    expect(out.assets?.map((a) => a.id)).toEqual(['image_0']);
  });

  it('flags sound files the JSON only names', () => {
    const anim: LottieAnimation = { ...base(), assets: [{ id: 'aud_0', u: 'audio/', p: 'aud_0.mp3', e: 0 }] };
    expect(externalAudioAssets(anim).map((a) => a.id)).toEqual(['aud_0']);
    expect(externalAudioAssets(addAudioToLottie(base(), { dataUri: MP3 }))).toEqual([]);
  });
});

describe('browser audio adapter', () => {
  it('returns the current time when lottie-web calls seek() without a time', () => {
    const player = createBrowserAudioFactory()('x.mp3');
    expect(player.seek()).toBe(0); // no Audio in the test environment: a safe 0, not undefined
  });
});

describe('AAC (ADTS) framing', () => {
  it('writes a valid 7-byte header for AAC-LC', () => {
    const h = adtsHeader(200, 44100, 1);
    expect(h).toHaveLength(7);
    expect(h[0]).toBe(0xff);
    expect(h[1]).toBe(0xf1);
    expect((h[2] >> 6) & 3).toBe(1); // LC profile
    expect((h[2] >> 2) & 0xf).toBe(4); // 44.1 kHz
    const ch = ((h[2] & 1) << 2) | (h[3] >> 6);
    expect(ch).toBe(1);
    const len = ((h[3] & 3) << 11) | (h[4] << 3) | (h[5] >> 5);
    expect(len).toBe(207);
  });

  it('refuses sample rates AAC cannot signal', () => {
    expect(() => adtsHeader(10, 44000, 2)).toThrow();
  });

  it('works out the MIME type from the file name when the browser gives none', () => {
    expect(soundMime({ name: 'Click.MP3', type: '' })).toBe('audio/mpeg');
    expect(soundMime({ name: 'a.m4a', type: '' })).toBe('audio/mp4');
    expect(soundMime({ name: 'a.bin', type: 'audio/wav' })).toBe('audio/wav');
  });
});

describe('image compression rules', () => {
  it('lists embedded raster images, not SVG or external files', () => {
    const anim: LottieAnimation = {
      ...base(),
      assets: [
        { id: 'a', p: PNG_1PX, e: 1 },
        { id: 'b', p: 'data:image/svg+xml;base64,PHN2Zy8+', e: 1 },
        { id: 'c', u: 'images/', p: 'c.png', e: 0 },
      ],
    };
    const list = listEmbeddedImages(anim);
    expect(list.map((i) => i.asset.id)).toEqual(['a']);
    expect(list[0].mime).toBe('image/png');
  });

  it('measures the largest scale an image is drawn at, through parents and keyframes', () => {
    const anim: LottieAnimation = {
      ...base(),
      layers: [
        { ind: 1, ty: 3, ip: 0, op: 90, ks: { s: { a: 0, k: [200, 200, 100] } } },
        {
          ind: 2,
          ty: 2,
          refId: 'img',
          parent: 1,
          ip: 0,
          op: 90,
          ks: { s: { a: 1, k: [{ t: 0, s: [50, 50, 100] }, { t: 30, s: [150, 150, 100] }] } },
        },
      ],
    };
    expect(imageDisplayScale(anim, 'img')).toBeCloseTo(3);
    expect(imageDisplayScale(anim, 'unused')).toBe(1);
  });

  it('keeps 2× the shown size and never shrinks below the declared size', () => {
    // 2000 px image declared 500 px, shown at 100 %: 1000 px is enough
    expect(targetImageSize(2000, 1000, 500, 250, 1)).toEqual({ width: 1000, height: 500 });
    // shown at 3×: 3000 px would be needed, so nothing to do
    expect(targetImageSize(2000, 1000, 500, 250, 3)).toBeNull();
    // shown tiny: still never below the declared 500 px (lottie-android scales to w × h)
    expect(targetImageSize(2000, 1000, 500, 250, 0.1)).toEqual({ width: 500, height: 250 });
    // already small
    expect(targetImageSize(500, 250, 500, 250, 1)).toBeNull();
  });

  it('never turns a transparent image into JPG', () => {
    expect(outputCandidates('jpeg', true)).toEqual([]);
    expect(outputCandidates('jpeg', false)).toEqual(['image/jpeg']);
    expect(outputCandidates('auto', true)).toEqual(['image/webp']);
    expect(outputCandidates('auto', false)).toEqual(['image/webp', 'image/jpeg']);
  });

  it('maps quality presets and clamps the custom value', () => {
    expect(qualityFor('excellent', 0)).toBe(0.8);
    expect(qualityFor('smallest', 0)).toBe(0.5);
    expect(qualityFor('custom', 5)).toBe(1);
    expect(qualityFor('custom', 0)).toBe(0.1);
  });

  it('swaps image data without touching other assets', () => {
    const anim: LottieAnimation = { ...base(), assets: [{ id: 'a', u: 'x/', p: PNG_1PX, e: 0 }, { id: 'b', p: PNG_1PX, e: 1 }] };
    const out = replaceImageData(anim, new Map([['a', 'data:image/webp;base64,AAAA']]));
    expect(out.assets?.[0]).toMatchObject({ p: 'data:image/webp;base64,AAAA', u: '', e: 1 });
    expect(out.assets?.[1].p).toBe(PNG_1PX);
    expect(anim.assets?.[0].p).toBe(PNG_1PX);
  });

  it('counts kept images at their original size in the totals', () => {
    const t = summarizeImageReports([
      { assetId: 'a', beforeBytes: 100, afterBytes: 40, beforeMime: 'image/png', afterMime: 'image/webp', width: 1, height: 1, newWidth: 1, newHeight: 1 },
      { assetId: 'b', beforeBytes: 50, afterBytes: 50, beforeMime: 'image/png', afterMime: 'image/png', width: 1, height: 1, newWidth: 1, newHeight: 1, skipped: 'transparent' },
    ]);
    expect(t).toEqual({ before: 150, after: 90, changed: 1 });
  });
});

describe('.lottie packing', () => {
  const withMedia = (): LottieAnimation =>
    addAudioToLottie({ ...base(), assets: [{ id: 'image 0', w: 1, h: 1, p: PNG_1PX, e: 1 }] }, { dataUri: MP3 });

  it('stores embedded images and sound as files in images/ and audio/', () => {
    const { animation, files } = packEmbeddedAssets(withMedia());
    expect(Object.keys(files).sort()).toEqual(['audio/audio_0.mp3', 'images/image_0.png']);
    expect(animation.assets?.find((a) => a.id === 'image 0')).toMatchObject({ u: '/images/', p: 'image_0.png', e: 0 });
    expect(animation.assets?.find((a) => a.id === 'audio_0')).toMatchObject({ u: '/audio/', p: 'audio_0.mp3', e: 0 });
  });

  it('round-trips: unpacking the .lottie gives the same embedded data back', () => {
    const original = withMedia();
    const zip = createDotLottie(original, { id: 'anim' });
    const entries = unzipSync(zip);
    expect(Object.keys(entries).sort()).toEqual(['animations/anim.json', 'audio/audio_0.mp3', 'images/image_0.png', 'manifest.json']);
    expect(strFromU8(entries['animations/anim.json'])).not.toContain('base64');

    const back = extractDotLottie(zip);
    expect(back.success).toBe(true);
    const img = back.animation?.assets?.find((a) => a.id === 'image 0');
    const snd = back.animation?.assets?.find((a) => a.id === 'audio_0');
    expect(img?.p).toBe(PNG_1PX);
    expect(snd?.p).toBe(MP3);
  });

  it('can still keep everything inline when asked', () => {
    const entries = unzipSync(createDotLottie(withMedia(), { id: 'anim', packAssets: false }));
    expect(Object.keys(entries).sort()).toEqual(['animations/anim.json', 'manifest.json']);
  });
});
