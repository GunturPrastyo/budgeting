# AlokasiPos — Aplikasi Keuangan Pribadi (Envelope Budgeting)

Aplikasi web keuangan pribadi berbasis metode **Alokasi Pos (Envelope Budgeting)** dengan pendekatan *mobile-first*. Catat pemasukan bulanan, bagikan ke amplop pos (seperti `Uang Makan`, `Transport`, `Nabung`), catat pengeluaran harian secara rinci, dan pantau **Batas Aman Belanja Harian** secara real-time.

## Tech Stack

- **Framework:** Next.js 16 (App Router, TypeScript, `src/` directory)
- **Styling & UI:** Tailwind CSS v4 + `shadcn/ui` (Radix UI) + `lucide-react`
- **Database:** PostgreSQL (Neon / Supabase)
- **ORM:** Prisma ORM v6
- **Validasi:** Zod
- **Autentikasi:** Auth.js (NextAuth v5) dengan Credentials (`bcryptjs`) + Prisma Adapter
- **Deployment:** Vercel (Hobby / Free Plan)

## Prinsip Arsitektur

- `src/app/` — Halaman Server Components, layout, loading, error boundary, dan route handler Auth.js.
- `src/actions/` — Next.js Server Actions (verifikasi sesi -> validasi Zod -> panggil service -> `revalidatePath`).
- `src/services/` — Logika bisnis murni & query Prisma yang selalu membatasi akses berdasarkan `session.user.id`.
- `src/lib/` — Utilitas bersama (`prisma.ts`, `auth.ts`, `format.ts`, `budget-math.ts`, `validations/`).
- `src/components/` — Komponen UI (`ui/` dari shadcn dan `features/` per domain).
- **Integritas Saldo Dinamis:** Saldo sisa (`remainingBalance`) tidak pernah disimpan sebagai kolom mutable di database, melainkan selalu dihitung dinamis dari `allocatedAmount - SUM(expenses.amount)`.
- **Presisi Rupiah:** Seluruh nominal IDR disimpan sebagai `Int` (bilangan bulat, tanpa `Float`) dan diformat dengan `Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })`.

---

## Panduan Setup Lokal

### 1. Konfigurasi Database PostgreSQL (Neon atau Supabase)

Salin `.env.example` menjadi `.env` (jika belum ada), lalu isi `DATABASE_URL` dan `DIRECT_URL`:

#### Opsi A: Neon (Direkomendasikan)
1. Buat project baru di [neon.tech](https://neon.tech).
2. Di dashboard Neon, salin **Pooled connection string** (`-pooler`) ke `DATABASE_URL`.
3. Salin **Direct connection string** (tanpa `-pooler`) ke `DIRECT_URL`.

#### Opsi B: Supabase
1. Buat project baru di [supabase.com](https://supabase.com).
2. Buka **Project Settings → Database → Connection string**.
3. Salin **Transaction pooler** (port `6543`, tambahkan `?pgbouncer=true`) ke `DATABASE_URL`.
4. Salin **Direct connection** (port `5432`) ke `DIRECT_URL`.

Pastikan `AUTH_SECRET` berisi string acak 32-byte (bisa dibuat dengan `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`).

### 2. Push Schema ke PostgreSQL

```bash
npm run db:push
```

*(Atau gunakan `npm run db:migrate` jika ingin membuat file migrasi Prisma.)*

### 3. Jalankan Development Server

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000), daftar akun baru di `/register`, lalu buat periode anggaran pertama Anda.

---

## Perintah Penting

| Perintah | Keterangan |
| --- | --- |
| `npm run dev` | Menjalankan server pengembangan Next.js |
| `npm run build` | Build produksi Next.js |
| `npm run typecheck` | Pemeriksaan tipe TypeScript (`tsc --noEmit`) |
| `npm run lint` | Pemeriksaan ESLint |
| `npm test` | Menjalankan unit test kalkulasi anggaran & skema Zod |
| `npm run db:push` | Sinkronisasi schema Prisma ke PostgreSQL |
| `npm run db:studio` | Membuka Prisma Studio |

---

## Deployment ke Vercel (Hobby Plan)

1. Push repository ini ke GitHub.
2. Import project di [vercel.com](https://vercel.com).
3. Tambahkan Environment Variables di Vercel Project Settings:
   - `DATABASE_URL` (pooled PostgreSQL URL dari Neon/Supabase)
   - `DIRECT_URL` (direct PostgreSQL URL dari Neon/Supabase)
   - `AUTH_SECRET` (string acak 32-byte base64)
   - `AUTH_TRUST_HOST=true`
4. Deploy! Script `"postinstall": "prisma generate"` di `package.json` otomatis menghasilkan Prisma Client saat proses build di Vercel.
