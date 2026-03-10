# GigiCare – Deploy rápido

Comandos para colocar o app em produção.

## 1. Build

```bash
npm run build
npx cap sync
```

## 2. Supabase – Migrations e Edge Functions

```bash
# Aplicar migrations
npx supabase db push

# Configurar OpenAI (obrigatório para relatório com IA)
# Ver docs/OPENAI_SETUP.md para criar a chave
npx supabase secrets set OPENAI_API_KEY=sk-sua-chave-aqui

# Deploy das Edge Functions
npx supabase functions deploy generate-visit-report
npx supabase functions deploy generate-pet-story
npx supabase functions deploy send-notification-email
npx supabase functions deploy payment-webhook
```

## 3. Variáveis de ambiente (.env)

O frontend usa:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Copie de `.env.example` e preencha. O build injeta essas variáveis em tempo de compilação.

## 4. Android (opcional)

```bash
npx cap open android
```

No Android Studio: **Build** → **Generate Signed Bundle / APK** → seguir o assistente.
