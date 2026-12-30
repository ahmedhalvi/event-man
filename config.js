/**
 * Halvi Events & Gatherings — Frontend Configuration (config.js)
 * Switch provider from "gas" (Google Apps Script) to "rest" (paid hosting API)
 * without rewriting UI components.
 */
window.HALVI_CONFIG = {
  brandName: "Halvi Events & Gatherings",
  areasCovered: [
    "Clifton",
    "DHA",
    "PECHS",
    "Saddar",
    "Shahrah-e-Faisal",
  ],
  currency: "PKR",
  provider: "gas", // "gas" | "rest"
  gasUrl: "https://script.google.com/macros/s/AKfycbz43xDF5UaLePQNjumGW8NtpUVzUzCyAOjsUk6Snb_hmVF6SjwGHoMnVMZOnVm-MO8A/exec",
  restBaseUrl: "", // e.g. "https://api.halvievents.pk/v1" when migrated
  sessionStorageKey: "halvi_events_session_v1",
  requestTimeoutMs: 20000,
};
