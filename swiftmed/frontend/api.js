/* ═══════════════════════════════════════════════
   SwiftMed — API Service
   ═══════════════════════════════════════════════ */

const API_BASE = "https://swiftmed-production-e100.up.railway.app/api";

const api = {
  token: null,

  setToken(t) {
    this.token = t;
    if (t) localStorage.setItem("swiftmed_token", t);
    else localStorage.removeItem("swiftmed_token");
  },

  loadToken() {
    this.token = localStorage.getItem("swiftmed_token");
  },

  headers(json = true) {
    const h = {};
    if (json) h["Content-Type"] = "application/json";
    if (this.token) h["Authorization"] = `Bearer ${this.token}`;
    return h;
  },

  async request(method, path, body, multipart = false) {
    const opts = {
      method,
      headers: this.headers(!multipart),
    };

    if (body) opts.body = multipart ? body : JSON.stringify(body);

    const res = await fetch(API_BASE + path, opts);
    const data = await res.json().catch(() => ({}));

    if (!res.ok) throw new Error(data.message || "Request failed");
    return data;
  },

  sendOTP: (phone, role) => api.request("POST", "/auth/send-otp", { phone, role }),
  verifyOTP: (phone, otp) => api.request("POST", "/auth/verify-otp", { phone, otp }),
  getMedicines: () => api.request("GET", "/medicines"),
};

api.loadToken();

window.SwiftMedAPI = api;
