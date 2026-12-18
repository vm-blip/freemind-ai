# FreeMind AI

An open, self-hosted AI workspace. One interface for models you choose, with a local-first deployment, conversational history and writing, learning and coding modes.

**Status: v0.1 technical preview.** FreeMind AI source is free to run and modify. Model inference is not inherently free: use your own local models, provider free allowances where permitted, or a funded API account. The bundled offline preview is explicitly not AI.

## Start in under a minute

Requires Node.js 24+ (no npm dependencies).

```sh
npm start
```

Open http://127.0.0.1:8787. Try the offline preview and export a conversation.

## Connect real AI

Install a local OpenAI-compatible model server (for example Ollama), download an appropriate model, and configure it using the example file:

```sh
cp providers.example.json providers.json
# Edit providers.json: replace example model IDs, remove unused provider entries.
PROVIDERS_FILE=./providers.json npm start
```

Each provider defines a trusted server-side base URL ending in the API version path, an optional environment variable name for its API key, and explicit model IDs. No credentials are stored in Git or sent to the browser. Use official provider APIs or a gateway you administer (e.g. LiteLLM). Provider-specific support for streaming, context sizes, max_tokens and model IDs varies.

## Features

- Streaming chat with model switching, saved conversations, incremental response display, deletion and Markdown export.
- File context for text-based documents and source code up to 100 KB; browser speech input and read-aloud where supported.
- Chat, learning, writing and code-assistance modes.
- Server-side SQLite session isolation; default localhost binding; optional workspace access token; configurable request and context caps.
- Zero-dependency runtime and integration tests with a simulated streaming provider.

## Deployment

The source can be hosted on GitHub at no cost on a public repository. GitHub Pages only serves static files and cannot run this backend. Run it on a local computer or a Node-compatible host with persistent storage. For a private remote workspace, set a strong ACCESS_TOKEN, HOST=0.0.0.0, SECURE_COOKIE=1, put it behind HTTPS and enforce network-level rate limits. No public paid-model service should be launched without abuse controls, user identity, moderation, provider funding and independent cost caps.

```sh
npm test
```

Configuration: HOST (default 127.0.0.1), PORT (8787), DB_PATH, PROVIDERS_FILE, ACCESS_TOKEN, SECURE_COOKIE, DAILY_SESSION_LIMIT (40), DAILY_GLOBAL_LIMIT (200), MAX_CONCURRENT (8), MAX_OUTPUT_TOKENS (1024). Request quotas count attempts and reset on UTC days; they are not a billing cap.

## Roadmap

- Anonymous preview → verified user identities, richer quota ledger and sponsor-funded allocations.
- Model capability registry with image generation, full PDF parsing, transcription and web search through authorized APIs.
- Coding projects with isolated ephemeral sandboxes, explicit approvals for modifying files, GitHub integration and live previews.
- Production-grade monitoring, moderation, privacy controls, retention policies, attribution and account recovery.

See [architecture](docs/ARCHITECTURE.md) and [launch](docs/LAUNCH.md). Contributions welcome. Do not submit secrets or private prompts in issues.
