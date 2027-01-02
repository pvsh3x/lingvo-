// Рабочий процесс: держит модель в памяти и озвучивает по одной фразе
import path from 'node:path';
import sherpa from 'sherpa-onnx-node';
import { Mp3Encoder } from '@breezystack/lamejs';

const D = process.env.MODEL_DIR || '/model', f = x => path.join(D, x);
const tts = new sherpa.OfflineTts({ model: { supertonic: {
  durationPredictor: f('duration_predictor.int8.onnx'), textEncoder: f('text_encoder.int8.onnx'), vectorEstimator: f('vector_estimator.int8.onnx'), vocoder: f('vocoder.int8.onnx'),
  ttsJson: f('tts.json'), unicodeIndexer: f('unicode_indexer.bin'), voiceStyle: f('voice.bin') }, numThreads: +(process.env.THREADS || 1), provider: 'cpu' } });
const STEPS = +(process.env.STEPS || 8); // на коротких словах с 8 шагами иногда терялся артикль, им даём вдвое больше

// одинаковая громкость у всех фраз и без тишины по краям: иначе слово звучит с заметной задержкой
function tidy(x, rate) {
  let a = 0, b = x.length, max = 0, sum = 0, k = 0;
  while (a < b && Math.abs(x[a]) < 0.01) a++;
  while (b > a && Math.abs(x[b - 1]) < 0.01) b--;
  a = Math.max(0, a - Math.round(rate * 0.08)); b = Math.min(x.length, b + Math.round(rate * 0.12));
  for (let i = a; i < b; i++) { const v = Math.abs(x[i]); if (v > max) max = v; if (v > 0.02) { sum += v * v; k++; } }
  const g = k ? Math.min(0.14 / Math.sqrt(sum / k), 0.95 / max, 6) : 1, o = new Int16Array(b - a);
  for (let i = a; i < b; i++) o[i - a] = Math.round(x[i] * g * 32767);
  return o;
}
function mp3(pcm, rate) {
  const e = new Mp3Encoder(1, rate, +(process.env.KBPS || 64)), out = [];
  for (let i = 0; i < pcm.length; i += 1152) out.push(Buffer.from(e.encodeBuffer(pcm.subarray(i, i + 1152))));
  out.push(Buffer.from(e.flush())); return Buffer.concat(out);
}
// знаки из словаря, которые не читаются вслух: «〜わけではない», «la casa / el piso», «to get (something) done»
// и русские пометки: «to be about to + глагол»
const spoken = t => t.replace(/\s*\+?\s*[а-яё]+[а-яё ./]*/gi, ' ').replace(/\b0(\d:\d\d)/g, '$1').replace(/[〜~*_]/g, '').replace(/[()（）[\]]/g, '').replace(/\s*\/\s*/g, ', ').trim() || t;
process.on('message', m => {
  try {
    const r = tts.generate({ text: spoken(m.text), enableExternalBuffer: false, generationConfig: new sherpa.GenerationConfig({ sid: m.voice, numSteps: m.steps || (m.text.length < 30 ? STEPS * 2 : STEPS), speed: 1, extra: { lang: m.lang } }) });
    if (!r.samples?.length) throw new Error('empty audio');
    process.send({ id: m.id, mp3: mp3(tidy(r.samples, r.sampleRate), r.sampleRate) });
  } catch (e) { process.send({ id: m.id, error: e.message }); }
});
process.on('disconnect', () => process.exit(0));
