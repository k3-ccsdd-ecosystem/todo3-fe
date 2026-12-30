interface ImportMetaEnv {
  /** BE の URL（src/config.ts） */
  readonly VITE_API_BASE_URL?: string;
  /** New Relic ブラウザのアプリの ID（計装。src/config.ts、src/main.tsx） */
  readonly VITE_NEW_RELIC_APPLICATION_ID?: string;
  /** New Relic ブラウザ用のライセンスキー（計装。src/config.ts、src/main.tsx） */
  readonly VITE_NEW_RELIC_LICENSE_KEY?: string;
}
