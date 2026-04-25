import fs from "node:fs";
import path from "node:path";
import { synthesizeToBuffer } from "../lib/synthesize";
import { VOICES } from "../lib/voices";
import { SAMPLE_TEXTS } from "../lib/samples";

const OUT_ROOT = path.join(process.cwd(), "public", "pre-generated");

async function generateForSample(sampleId: string, text: string) {
  const dir = path.join(OUT_ROOT, sampleId);
  fs.mkdirSync(dir, { recursive: true });

  const tasks = VOICES.flatMap((v) => {
    const variants = v.voiceMale
      ? [
          { suffix: "f", voice: v.voice },
          { suffix: "m", voice: v.voiceMale },
        ]
      : [{ suffix: "f", voice: v.voice }];
    return variants.map(({ suffix, voice }) => async () => {
      const out = path.join(dir, `${v.id}-${suffix}.mp3`);
      if (fs.existsSync(out)) {
        process.stdout.write(`  skip ${path.basename(out)} (exists)\n`);
        return;
      }
      try {
        const buf = await synthesizeToBuffer(voice, text);
        fs.writeFileSync(out, buf);
        process.stdout.write(`  ✓ ${path.basename(out)} (${buf.length} bytes)\n`);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        process.stdout.write(`  ✗ ${path.basename(out)}: ${msg}\n`);
      }
    });
  });

  // Run sequentially to be gentle on edge-tts endpoint
  for (const task of tasks) {
    await task();
  }
}

async function main() {
  const arg = process.argv[2];
  const targets = arg
    ? SAMPLE_TEXTS.filter((s) => s.id === arg)
    : SAMPLE_TEXTS;

  if (targets.length === 0) {
    console.error(`No sample found for id: ${arg}`);
    process.exit(1);
  }

  console.log(`Generating ${targets.length} sample(s) × ${VOICES.length} voices`);

  for (const s of targets) {
    console.log(`\n[${s.id}] ${s.label}: "${s.text}"`);
    await generateForSample(s.id, s.text);
  }

  console.log("\nDone.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
