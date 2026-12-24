// Exporta la tarjeta a MP4, cuadro por cuadro y con música.
// Uso: npm i playwright-core && node tools/video.mjs salida.mp4 1080 1920
// Necesita Google Chrome y ffmpeg instalados.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { writeFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM || import.meta.url)('playwright-core');
const [, , out = 'tarjeta.mp4', w = 1080, h = 1920, fps = 30] = process.argv;
const HOLD = 1.4, TAIL = 4;
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=gl-egl', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: +w, height: +h } });
page.on('pageerror', e => { console.error(e); process.exit(1); });
await page.goto('file://' + fileURLToPath(new URL('../index.html', import.meta.url)) + '#capture');
await page.waitForFunction(() => window.card, null, { timeout: 60000 });
const { OPEN, T_END } = await page.evaluate(() => ({ OPEN: card.OPEN, T_END: card.T_END }));
const total = HOLD + T_END - OPEN + TAIL, wav = out + '.wav';
const b64 = await page.evaluate(async ({ total, HOLD, OPEN }) => {
  const sr = 44100, ac = new OfflineAudioContext(2, Math.ceil(total * sr), sr); card.score(ac, card.chain(ac), HOLD, OPEN);
  const b = await ac.startRendering(), L = b.getChannelData(0), R = b.getChannelData(1), a = new Int16Array(L.length * 2);
  for (let i = 0; i < L.length; i++) { a[i * 2] = Math.max(-1, Math.min(1, L[i])) * 32767; a[i * 2 + 1] = Math.max(-1, Math.min(1, R[i])) * 32767; }
  const u = new Uint8Array(a.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s);
}, { total, HOLD, OPEN });
writeFileSync(wav, Buffer.from(b64, 'base64'));
const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', fps, '-i', '-', '-f', 's16le', '-ar', '44100', '-ac', '2', '-i', wav,
  '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-maxrate', '4500k', '-bufsize', '9M', '-af', 'loudnorm=I=-15:TP=-1.5', '-ar', '44100', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', '-shortest', out], { stdio: ['pipe', 'inherit', 'inherit'] });
const n = Math.floor(total * fps);
for (let i = 0; i < n; i++) {
  const s = i / fps;
  const d = await page.evaluate(([T, idle]) => { card.frame(T, idle); return document.getElementById('c').toDataURL('image/jpeg', .95); }, [Math.max(OPEN, OPEN + s - HOLD), Math.min(s, HOLD) + .25]);
  if (!ff.stdin.write(Buffer.from(d.slice(d.indexOf(',') + 1), 'base64'))) await once(ff.stdin, 'drain');
  if (i % 300 === 0) console.log(`${i}/${n}`);
}
ff.stdin.end(); const [code] = await once(ff, 'close'); rmSync(wav); await browser.close(); console.log(code ? 'ffmpeg falló' : 'Listo: ' + out); process.exit(code);
