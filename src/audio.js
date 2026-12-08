// Определение частоты дискретизации по заголовку файла.
// Нужно, потому что decodeAudioData пересэмплирует звук под частоту контекста,
// а мы хотим видеть настоящий спектр файла.

const MP3_RATES = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] };

const ascii = (u8, off, len) => String.fromCharCode(...u8.subarray(off, off + len));

export function sniffSampleRate(buffer) {
  const u8 = new Uint8Array(buffer);
  const dv = new DataView(buffer);
  if (u8.length < 16) return null;

  if (ascii(u8, 0, 4) === 'RIFF' && ascii(u8, 8, 4) === 'WAVE') {
    let off = 12;
    while (off + 8 <= u8.length) {
      const id = ascii(u8, off, 4);
      const size = dv.getUint32(off + 4, true);
      if (id === 'fmt ' && off + 16 <= u8.length) return dv.getUint32(off + 12, true);
      off += 8 + size + (size & 1);
    }
    return null;
  }

  if (ascii(u8, 0, 4) === 'fLaC' && u8.length >= 21) {
    return (u8[18] << 12) | (u8[19] << 4) | (u8[20] >> 4);
  }

  if (ascii(u8, 0, 4) === 'OggS') {
    const head = u8.subarray(0, Math.min(u8.length, 256));
    for (let i = 0; i < head.length - 16; i++) {
      if (head[i] === 1 && ascii(head, i + 1, 6) === 'vorbis') return dv.getUint32(i + 12, true);
      if (ascii(head, i, 8) === 'OpusHead') return 48000;
    }
    return null;
  }

  if (ascii(u8, 0, 3) === 'ID3' || (u8[0] === 0xff && (u8[1] & 0xe0) === 0xe0)) {
    let off = 0;
    if (ascii(u8, 0, 3) === 'ID3') {
      off = 10 + ((u8[6] & 0x7f) << 21 | (u8[7] & 0x7f) << 14 | (u8[8] & 0x7f) << 7 | (u8[9] & 0x7f));
    }
    const end = Math.min(u8.length - 4, off + 65536);
    for (let i = off; i < end; i++) {
      if (u8[i] === 0xff && (u8[i + 1] & 0xe0) === 0xe0) {
        const ver = (u8[i + 1] >> 3) & 3;
        const layer = (u8[i + 1] >> 1) & 3;
        const idx = (u8[i + 2] >> 2) & 3;
        if (ver !== 1 && layer !== 0 && idx !== 3) return MP3_RATES[ver][idx];
      }
    }
  }
  return null;
}

// Декодирует файл в исходной частоте дискретизации (если удалось её определить).
export async function decodeFile(file) {
  const buf = await file.arrayBuffer();
  const sniffed = sniffSampleRate(buf);
  const rate = sniffed || 48000;
  const ctx = new OfflineAudioContext(1, 1, rate);
  const audio = await ctx.decodeAudioData(buf);
  const channels = [];
  for (let c = 0; c < audio.numberOfChannels; c++) channels.push(audio.getChannelData(c));
  return {
    name: file.name,
    size: file.size,
    sampleRate: audio.sampleRate,
    rateKnown: !!sniffed,
    channels,
    duration: audio.duration,
  };
}

// 'mix' | 0 | 1 ... -> Float32Array
export function pickChannel(channels, which) {
  if (which !== 'mix' && channels[which]) return channels[which];
  if (channels.length === 1) return channels[0];
  const n = channels[0].length;
  const out = new Float32Array(n);
  for (const ch of channels) for (let i = 0; i < n; i++) out[i] += ch[i];
  for (let i = 0; i < n; i++) out[i] /= channels.length;
  return out;
}

// Грубая оценка памяти после декодирования (float32, с запасом на микс).
const PCM_FACTOR = { wav: 2, aif: 2, aiff: 2, flac: 4 };
export function estimatePcmBytes(name, size) {
  const ext = (name.split('.').pop() || '').toLowerCase();
  return size * (PCM_FACTOR[ext] ?? 15);
}

// На телефоне порог ниже: там памяти меньше и вкладку проще «убить».
export function needsConfirm(pcmBytes, mobile) {
  return pcmBytes > (mobile ? 200 : 1200) * 1048576;
}
