import { environment } from "@raycast/api";

export const ADMIN_BASE_URL = environment.isDevelopment
  ? "http://localhost:3000"
  : "https://admin.letraz.app";