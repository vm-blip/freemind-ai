# FreeMind AI · local beta

Check a copied value in its original line. Try the difference between AX72 and 0x72.

1. [Download the beta ZIP](https://github.com/vm-blip/freemind-ai/archive/refs/heads/main.zip) and extract it. Open `index.html` in a browser.
2. Run the sample. Change an ID or amount and check again.
3. Compare the highlighted text with its context. The checker uses case-sensitive text boundaries, shows four excerpts per value and cannot prove correctness. Check units, signs, dates and formatting yourself.

**Try the one-minute challenge.** Which ID appears twice? Use [Beta feedback](https://github.com/vm-blip/freemind-ai/issues/new?template=feedback.md) to share your result, device and any setup problems. Use fictional examples only.

## Optional local chat on Linux x64

Install Node 24, npm, Bash and curl. Run `npm start` from the extracted folder. First use requires internet for dependencies and the [Qwen 2.5 0.5B Instruct Q4_K_M](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF) model (469 MiB, SHA-256 checked). Allow about 2 GB of free disk space. Weights and dependencies have their own licenses.

Open http://127.0.0.1:8787 on the same computer. Ask a short question or attach a small UTF-8 text file (4000 bytes maximum). Use Check source lines to open the checker separately. Copy values manually. The model can make mistakes and long inputs may fail. Stop with Ctrl+C.

The launcher uses local CPU inference only. No hosted models, training or paid services are required. Keep both ports private. Use a trusted single-user machine. Conversations and projects persist unencrypted in data/relay.sqlite. To erase all local records stop the app and remove the data folder. Use only fictional material in the beta. Run only your own trusted code in previews.

[Give feedback on GitHub](https://github.com/vm-blip/freemind-ai/issues/new/choose). Issues are public. Do not share real documents or private conversations.

## Developer checks

Run `npm test`. With Playwright and Chromium installed, run `node evaluation/source.cjs` and, with the local app running, `node evaluation/live.cjs`. Set CHROMIUM_PATH for a custom executable. Live checks create a test chat. Use DB_PATH=:memory: when starting a disposable instance.

MIT license for the application. Experimental server configurations outside the launcher are unsupported. Do not expose this beta as a public server.
