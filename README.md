# phetch frontend

The public frontend for [phetch](https://phetch.app), a simple interface for fetching privacy-focused coins with USDT.

This repository intentionally contains only the browser-facing React and Tailwind application. The settlement backend is private and remains responsible for provider API keys, routing, fee enforcement, order creation, deposit addresses, refunds, status synchronization, and administration.

## Run locally

```bash
pnpm install
pnpm dev
```

The frontend expects the public phetch API at `/api/trpc` when served from `phetch.app`. It can be pointed at another compatible API with `VITE_API_ORIGIN`.

```bash
pnpm build
pnpm check
```

## Scope

Included: UI components, responsive layouts, public asset catalog, address-format validation used by the interface, status presentation, and public API client wiring.

Not included: provider adapters, API keys, database code, admin tools, private routing and ranking decisions, order creation implementation, or operational secrets.

## License

MIT. See [LICENSE](./LICENSE).
