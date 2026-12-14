/* =====================================================================
   config.js — Paramètres PUBLICS du frontend (visibles par tous, c'est normal).
   Les secrets (base Neon, clé de chiffrement, VAPID privée…) sont dans
   les variables Cloudflare et dans engine/.env, jamais ici.
   ===================================================================== */

export const CONFIG = {
  // Google Cloud Console > Identifiants > ID client OAuth (type "Application Web")
  GOOGLE_CLIENT_ID: "67641581687-df3c8qseggjikjtjdgtbqdpip3206082.apps.googleusercontent.com",

  // npx web-push generate-vapid-keys  →  "Public Key"
  VAPID_PUBLIC_KEY: "BO2s609SDH2WXoIpoQJn19JvJKKpgrhiGHhj5lXEZnRYgVcwwi14RxeGAurilGuVd6GOGGX_BpoqLqFYEYq6a_o",

  // Nom du bot créé avec @BotFather (sans @)
  TELEGRAM_BOT_USERNAME: "MarketBOSSM_bot",

  APP_NAME: "MarketBOSSM_bot",
};
