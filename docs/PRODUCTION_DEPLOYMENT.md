# GigiCare – Production Deployment Checklist

## 1. Supabase

- [ ] Run migrations: `npx supabase db push`
- [ ] Verify buckets exist: `pet-photos`, `visit-photos`, `certificates` (or adjust storage policies)
- [ ] Enable Realtime for: `visits`, `messages`, `notifications`, `visit_reports`
- [ ] Set `OPENAI_API_KEY` secret – ver **[OPENAI_SETUP.md](./OPENAI_SETUP.md)** para passo a passo
- [ ] Deploy Edge Functions:
  - `npx supabase functions deploy generate-visit-report`
  - `npx supabase functions deploy generate-pet-story`
  - `npx supabase functions deploy payment-webhook`
  - `npx supabase functions deploy send-notification-email`

## 2. Environment Variables

- [ ] `VITE_SUPABASE_URL`
- [ ] `VITE_SUPABASE_PUBLISHABLE_KEY`
- [ ] `VITE_PAYMENT_PROVIDER` (optional: `stripe` | `mercadopago` | `pix`)

## 3. Android (Play Store)

- [ ] `appId`: `com.gigicare.petsitter` ✓
- [ ] Custom app icon in `android/app/src/main/res/`
- [ ] Custom splash screen
- [ ] Feature graphic: `assets/feature-graphic-1024x500.png`
- [ ] Screenshots: `assets/gigicare-dashboard-screenshot.png`, `assets/gigicare-walk-map-screenshot.png`
- [ ] Permissions declared: `INTERNET`, `ACCESS_FINE_LOCATION`, `CAMERA` ✓
- [ ] Permission explanations in app (PermissionExplanations component)
- [ ] Build release: `npm run build` → `npx cap sync android` → Android Studio → Build → Generate Signed Bundle

## 4. Payment Providers

- [ ] Stripe: Create product/price, set webhook URL, add `STRIPE_SECRET_KEY` to Edge Function secrets
- [ ] Mercado Pago: Create app, set webhook URL, add `MERCADOPAGO_ACCESS_TOKEN`
- [ ] PIX: Configure with bank/processor, add webhook endpoint

## 5. Firebase (Push Notifications)

- [ ] Create Firebase project
- [ ] Add Android app, download `google-services.json` to `android/app/`
- [ ] Install: `npm install firebase @capacitor/push-notifications`
- [ ] Configure FCM in `capacitor.config.ts`
- [ ] Register FCM tokens in `fcm_tokens` table when user logs in

## 6. Security

- [ ] Rate limiting: use `useRateLimit` hook for AI report, photo upload, messages
- [ ] RLS policies verified for: `visit_reports`, `visit_photos`, `walk_tracks`, `pet_stories`, `pet_walk_certificates`
- [ ] Tutors can only access own pets ✓

## 7. Pre-Launch

- [ ] Test full flow: onboarding → login → pet creation → visit → report → certificate
- [ ] Test payment flow (test mode)
- [ ] Test on physical Android device
- [ ] Verify no console errors in production build
