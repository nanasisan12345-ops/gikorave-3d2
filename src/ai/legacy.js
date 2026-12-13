// An older browser may still hold the retired model. Never clear a whole shared WebLLM cache.
export async function legacyEntries(storage) {
  const old = []
  for (const name of await storage.keys()) {
    if (!/^webllm\/(?:config|model|wasm)$/.test(name)) continue
    const cache = await storage.open(name)
    for (const request of await cache.keys()) {
      const { origin, pathname } = new URL(request.url)
      if (
        (origin === 'https://huggingface.co' && pathname.startsWith('/mlc-ai/Qwen3-0.6B-q4f16_1-MLC/')) ||
        (origin === 'https://raw.githubusercontent.com' &&
          pathname.startsWith('/mlc-ai/binary-mlc-llm-libs/') &&
          pathname.endsWith('/Qwen3-0.6B-q4f16_1_cs1k-webgpu.wasm'))
      )
        old.push(() => cache.delete(request))
    }
  }
  return old
}
