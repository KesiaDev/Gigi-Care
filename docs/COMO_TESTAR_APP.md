# Como testar o app no Android

Depois de fazer alterações no código, siga estes passos para testar no dispositivo ou emulador:

## 1. Build do projeto web

```bash
npm run build
```

## 2. Sincronizar com o Android (Capacitor)

```bash
npx cap sync android
```

## 3. Abrir no Android Studio ou rodar direto

**Opção A – Via Android Studio**
- Abra a pasta `android` no Android Studio
- Conecte um dispositivo ou inicie um emulador
- Clique em Run (▶)

**Opção B – Via terminal**
```bash
npx cap run android
```

---

## Resumo rápido

```bash
npm run build && npx cap sync android && npx cap run android
```

---

## Onde escolher o idioma do app

O idioma pode ser alterado em:

1. **Tela de login** – Ícone de idioma (🌐) no canto superior direito, antes de entrar como Pet Sitter ou Tutor.
2. **Configurações (Pet Sitter)** – Perfil → Configurações → seção "Idioma".

Idiomas disponíveis: **Português**, **English**, **Español**. A escolha é salva e usada em todo o app.
