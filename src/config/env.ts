// Off localhost the dashboard talks to the production admin API, so a deploy works even
// when VITE_API_URL was not set.
const onLocalhost = ["localhost", "127.0.0.1"].includes(
  window.location.hostname,
);

export const env = {
  apiUrl:
    import.meta.env.VITE_API_URL ||
    (onLocalhost
      ? "http://localhost:8080/admin/v1"
      : "https://admin-api.pay.uperlla.com/admin/v1"),
  timezone: "Africa/Kampala",
} as const;
