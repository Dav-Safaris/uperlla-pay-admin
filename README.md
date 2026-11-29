# Uperlla Pay admin

The staff dashboard for Uperlla Pay: support customers, manage merchants and staff, and read the audit log. It talks to the gateway's admin API, documented in the gateway repo at `docs/ADMIN_API.md`.

Built like the other Uperlla dashboards: Vite, React, TypeScript, Tailwind, shadcn, Redux Toolkit Query and React Router.

## Run it locally

Start the gateway first (see the `uperlla-pay` repo), with `ADMIN_CORS_ORIGINS=http://localhost:5182` in its `.env`. Then:

```bash
cp .env.example .env   # point VITE_API_URL at your gateway
npm install
npm run dev            # http://localhost:5182
```

Create your first admin on the gateway with `gateway create-staff`, add the printed secret to an authenticator app, and sign in.

## Pages

| Page      | Who sees it                 | What it is for                                                        |
| --------- | --------------------------- | --------------------------------------------------------------------- |
| Overview  | Everyone                    | The last 24 hours, stuck payments, failed webhooks, merchants waiting |
| Payments  | Everyone                    | Search by phone, reference or id. Timeline, recheck, webhooks, notes. |
| Merchants | Everyone, changes by admins | Onboarding status, API keys, webhook endpoints, 30 day volume         |
| Staff     | Admins                      | Add staff with an authenticator QR code, change roles, disable access |
| Audit log | Admins and finance          | Every staff action, with who did it and from where                    |

Navigation and buttons follow the permissions the API returns at sign in. The API enforces them regardless.

## Checks

```bash
npm run typecheck && npm run lint && npm run format:check && npm run build
```

## Deploy

Vercel, like the other Uperlla dashboards, at `admin.pay.uperlla.com`. Set `VITE_API_URL=https://admin-api.pay.uperlla.com/admin/v1`, and add the dashboard's address to the gateway's `ADMIN_CORS_ORIGINS`.
