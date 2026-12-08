import { Wllama } from './vendor/wllama.js';

const asset = (name) => new URL(name, import.meta.url).href;

export async function loadBrowserModel(onProgress) {
  const response = await fetch(asset('./model/config.json'));
  if (!response.ok) throw new Error('Model configuration unavailable');
  const config = await response.json();
  const model = new Wllama({
    default: asset('./vendor/wllama.wasm'),
  }, { suppressNativeLog: true, allowOffline: true });

  try {
    await model.loadModelFromUrl(asset(`./model/${config.firstShard}`), {
      n_ctx: 768,
      n_parallel: 1,
      progressCallback: ({ loaded, total }) => {
        if (total > 0) onProgress(Math.floor(loaded / total * 100));
      },
    });
  } catch (error) {
    await model.exit().catch(() => {});
    throw error;
  }

  // Favor the eight trained choices, and accept only one of them.
  const choiceBias = Object.fromEntries(config.choiceIds.map((id) => [String(id), 100]));
  async function classify(prompt, message, abortSignal) {
    const content = message.replaceAll('<|', '‹|').replaceAll('|>', '|›');
    const formatted = config.template.replace('__SYSTEM__', () => prompt).replace('__MESSAGE__', () => content);
    const result = await model.createCompletion({
      prompt: formatted, max_tokens: 1, temperature: 0, logit_bias: choiceBias, abortSignal,
    });
    const choice = result.choices[0]?.text?.trim();
    if (!/^[A-H]$/.test(choice)) throw new Error('No model choice available');
    return 'ABCDEFGH'.indexOf(choice);
  }

  return {
    async reply(message, signal) {
      const route = config.routes[await classify(config.routePrompt, message, signal)];
      const support = route === 'wellbeing'
        ? config.supportStyles[await classify(config.supportPrompt, message, signal)]
        : null;
      return { route, support };
    },
  };
}
