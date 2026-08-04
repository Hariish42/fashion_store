const API_URL = import.meta.env.VITE_API_URL || "https://lawn-henderson-interventions-mailman.trycloudflare.com/";

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: options.body instanceof FormData ? undefined : { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const data = await res.json();
      detail = data.detail || JSON.stringify(data);
    } catch {
      // ignore
    }
    throw new Error(detail || `Request failed: ${res.status}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  listProducts: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== "")
    ).toString();
    return request(`/api/products${qs ? `?${qs}` : ""}`);
  },
  getProduct: (id) => request(`/api/products/${id}`),
  createProduct: (payload) =>
    request(`/api/products`, { method: "POST", body: JSON.stringify(payload) }),
  updateProduct: (id, payload) =>
    request(`/api/products/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
  deleteProduct: (id) => request(`/api/products/${id}`, { method: "DELETE" }),
  uploadImage: (file) => {
    const form = new FormData();
    form.append("file", file);
    return request(`/api/upload-image`, { method: "POST", body: form });
  },
  categories: () => request(`/api/products/categories`),
};

export const API_BASE = API_URL;
