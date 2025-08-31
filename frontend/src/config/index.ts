const ENVIRONMENT: "development" | "production" = "production";

const protocol = window.location.protocol;
const host = window.location.host;
export const API_URL =
  ENVIRONMENT === "production" ? `${protocol}//${host}` : "http://localhost:8080";
export const WS_URL =
  ENVIRONMENT === "production"
    ? `${protocol === "https:" ? "wss:" : "ws:"}//${host}/ws`
    : "http://localhost:8080/ws";
