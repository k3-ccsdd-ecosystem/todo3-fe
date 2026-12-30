/** BE の URL。設定値 VITE_API_BASE_URL で受け取り、無ければ手元で起動した BE */
export const apiBaseUrl: string = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

/** New Relic ブラウザのアプリの ID（計装。ビルド時の値。無いビルドでは計装しない） */
export const newRelicApplicationId: string | undefined = import.meta.env
  .VITE_NEW_RELIC_APPLICATION_ID;

/** New Relic ブラウザ用のライセンスキー（計装。ビルド時の値。配信物に入る公開の値） */
export const newRelicLicenseKey: string | undefined = import.meta.env.VITE_NEW_RELIC_LICENSE_KEY;
