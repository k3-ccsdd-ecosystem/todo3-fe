import createClient from "openapi-fetch";
import { apiBaseUrl } from "../config.ts";
import type { paths } from "./schema.d.ts";

/** API クライアント。要求のたびに globalThis.fetch を呼ぶ（CLAUDE.md の「API の接続」） */
export const client = createClient<paths>({
  baseUrl: apiBaseUrl,
  fetch: (request) => globalThis.fetch(request),
});
