# Nông Dược HAI — MiniApp

Ứng dụng web hội viên, tra cứu sản phẩm nông nghiệp và trợ lý AI cho **Nông Dược HAI**.

- **Stack:** Vue 3.5 · Vue Router 4.5 · Vite 6 · Vitest 5 · Cloudflare Workers (`worker/index.js`)
- **Live:** https://miniapp.nongduochai.workers.dev

## Yêu cầu

- Node.js `>= 20`
- `pnpm`

## Cài đặt & Chạy

```bash
pnpm install
cp .env.example .env
pnpm run dev
```

Mở trình duyệt tại `http://localhost:5173`.

## Các lệnh thường dùng

```bash
pnpm run lint        # Kiểm tra ESLint
pnpm run test        # Chạy unit test (Vitest)
pnpm run build       # Build production vào dist/
pnpm run preview     # Xem trước bản build
```

## Deploy Cloudflare Workers

```bash
npx wrangler login
npx wrangler deploy
```

> Cấu hình secret `GEMINI_API_KEY` trên Cloudflare Workers (`npx wrangler secret put GEMINI_API_KEY`) nếu dùng AI Chatbot proxy `/api/chat`.
