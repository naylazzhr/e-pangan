// ================================================================
// api.js — Konfigurasi Terpusat API E-Pangan
// Semua request ke backend melewati file ini.
// ================================================================

const BASE_URL = "/api"; // Proxy Vite ke http://localhost:8000

// Helper: ambil token dari localStorage
const getToken = () => localStorage.getItem("epangan_token");

// Helper: buat header dengan Authorization
const authHeaders = (extra = {}) => ({
  "Content-Type": "application/json",
  ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
  ...extra,
});

// Helper: tangani response & error
async function handleResponse(res) {
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Server error" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

// ----------------------------------------------------------------
// AUTH
// ----------------------------------------------------------------

/** Login petugas → simpan token ke localStorage */
export async function loginPetugas(identifier, password) {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identifier, password }),
  });
  const data = await handleResponse(res);
  localStorage.setItem("epangan_token", data.access_token);
  localStorage.setItem("epangan_user", JSON.stringify(data.user));
  return data;
}

/** Logout — hapus token */
export function logoutPetugas() {
  localStorage.removeItem("epangan_token");
  localStorage.removeItem("epangan_user");
}

/** Ambil data user dari localStorage */
export function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem("epangan_user"));
  } catch {
    return null;
  }
}

/** Cek apakah user sudah login */
export function isLoggedIn() {
  return !!getToken();
}

// ----------------------------------------------------------------
// DASHBOARD RINGKASAN
// ----------------------------------------------------------------

export async function getDashboardRingkasan() {
  const res = await fetch(`${BASE_URL}/admin/dashboard-ringkasan`, {
    headers: authHeaders(),
  });
  return handleResponse(res);
}

// ----------------------------------------------------------------
// SURVEI HARGA HARIAN
// ----------------------------------------------------------------

export async function getSurveiHarga({ search = "", status_verifikasi = "", page = 1, limit = 20 } = {}) {
  const params = new URLSearchParams();
  if (search) params.append("search", search);
  if (status_verifikasi) params.append("status_verifikasi", status_verifikasi);
  params.append("page", page);
  params.append("limit", limit);

  const res = await fetch(`${BASE_URL}/survei-harga?${params}`, {
    headers: authHeaders(),
  });
  return handleResponse(res);
}

export async function tambahSurveiHarga(data) {
  const res = await fetch(`${BASE_URL}/survei-harga`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  return handleResponse(res);
}

export async function updateSurveiHarga(id, data) {
  const res = await fetch(`${BASE_URL}/survei-harga/${id}`, {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  return handleResponse(res);
}

export async function validasiSurveiHarga(id) {
  const res = await fetch(`${BASE_URL}/survei-harga/${id}/validasi`, {
    method: "PUT",
    headers: authHeaders(),
  });
  return handleResponse(res);
}

export async function hapusSurveiHarga(id) {
  const res = await fetch(`${BASE_URL}/survei-harga/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  return handleResponse(res);
}

// ----------------------------------------------------------------
// KOMODITAS (Data Harga Publik)
// ----------------------------------------------------------------

export async function getKomoditas({ search = "", kategori = "" } = {}) {
  const params = new URLSearchParams();
  if (search) params.append("search", search);
  if (kategori) params.append("kategori", kategori);

  const res = await fetch(`${BASE_URL}/komoditas?${params}`);
  return handleResponse(res);
}

// ----------------------------------------------------------------
// NLP SUARA
// ----------------------------------------------------------------

export async function parseNLPSuara(transcript) {
  const res = await fetch(`${BASE_URL}/nlp/parse-suara`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ transcript }),
  });
  return handleResponse(res);
}

// Alias untuk kompatibilitas AdminDashboard
export const prosesSuaraNLP = parseNLPSuara;

export async function submitNLPSuara(transcript, simpan_langsung = true) {
  const res = await fetch(`${BASE_URL}/nlp/submit-suara`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ transcript, simpan_langsung }),
  });
  return handleResponse(res);
}

// ----------------------------------------------------------------
// KOMPARASI HARGA ANTAR PASAR
// ----------------------------------------------------------------

export async function getKomparasiPasar({ search = "", kategori = "" } = {}) {
  const params = new URLSearchParams();
  if (search) params.append("search", search);
  if (kategori && kategori !== "Semua") params.append("kategori", kategori);

  const res = await fetch(`${BASE_URL}/komparasi-pasar?${params}`);
  return handleResponse(res);
}

// ----------------------------------------------------------------
// MASTER PASAR & TREN HARGA
// ----------------------------------------------------------------

export async function getPasar() {
  const res = await fetch(`${BASE_URL}/pasar`);
  return handleResponse(res);
}

export async function getTrenHarga(komoditas, timeframe = "7 Hari") {
  const params = new URLSearchParams();
  if (komoditas) params.append("komoditas", komoditas);
  if (timeframe) params.append("timeframe", timeframe);
  const res = await fetch(`${BASE_URL}/tren-harga?${params}`);
  return handleResponse(res);
}

// ----------------------------------------------------------------
// CARI HARGA & PETA SEBARAN (PUBLIK)
// ----------------------------------------------------------------

export async function getCariHarga({
  komoditas = "",
  pasar = "",
  varietas = [],
  urutkan = "harga_termurah",
  radius_km = null,
  lat = null,
  lon = null,
  hanya_binaan_dkpp = false,
  hanya_buka = false,
  page = 1,
  limit = 20,
} = {}) {
  const params = new URLSearchParams();
  if (komoditas) params.append("komoditas", komoditas);
  if (pasar && pasar !== "Semua Pasar") params.append("pasar", pasar);
  if (varietas && varietas.length > 0) {
    varietas.forEach((v) => params.append("varietas", v));
  }
  if (urutkan) params.append("urutkan", urutkan);
  if (radius_km != null) params.append("radius_km", radius_km);
  if (lat != null) params.append("lat", lat);
  if (lon != null) params.append("lon", lon);
  if (hanya_binaan_dkpp) params.append("hanya_binaan_dkpp", "true");
  if (hanya_buka) params.append("hanya_buka", "true");
  params.append("page", page);
  params.append("limit", limit);

  const res = await fetch(`${BASE_URL}/cari-harga?${params}`);
  return handleResponse(res);
}

export async function getPetaSebaran({ komoditas = "", pasar = "", lat = null, lon = null } = {}) {
  const params = new URLSearchParams();
  if (komoditas) params.append("komoditas", komoditas);
  if (pasar && pasar !== "Semua Pasar") params.append("pasar", pasar);
  if (lat != null) params.append("lat", lat);
  if (lon != null) params.append("lon", lon);

  const res = await fetch(`${BASE_URL}/cari-harga/peta-sebaran?${params}`);
  return handleResponse(res);
}

// ----------------------------------------------------------------
// DIREKTORI & DETAIL KIOS
// ----------------------------------------------------------------

export async function getKiosList({ lokasi = "", search = "" } = {}) {
  const params = new URLSearchParams();
  if (lokasi) params.append("lokasi", lokasi);
  if (search) params.append("search", search);

  const res = await fetch(`${BASE_URL}/kios?${params}`);
  return handleResponse(res);
}

export async function getDetailKios(kiosId) {
  const res = await fetch(`${BASE_URL}/kios/${kiosId}`);
  return handleResponse(res);
}

export async function tambahKios(data) {
  const res = await fetch(`${BASE_URL}/kios`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
    },
    body: JSON.stringify(data),
  });
  return handleResponse(res);
}

export async function updateKios(kiosId, data) {
  const res = await fetch(`${BASE_URL}/kios/${kiosId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
    },
    body: JSON.stringify(data),
  });
  return handleResponse(res);
}

export async function hapusKios(kiosId) {
  const res = await fetch(`${BASE_URL}/kios/${kiosId}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  return handleResponse(res);
}

export async function tambahKomoditasKios(kiosId, data) {
  const res = await fetch(`${BASE_URL}/kios/${kiosId}/komoditas`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
    },
    body: JSON.stringify(data),
  });
  return handleResponse(res);
}

export async function updateKomoditasKios(kiosId, komoditasId, data) {
  const res = await fetch(`${BASE_URL}/kios/${kiosId}/komoditas/${komoditasId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
    },
    body: JSON.stringify(data),
  });
  return handleResponse(res);
}

export async function hapusKomoditasKios(kiosId, komoditasId) {
  const res = await fetch(`${BASE_URL}/kios/${kiosId}/komoditas/${komoditasId}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  return handleResponse(res);
}

// ----------------------------------------------------------------
// SMART BUDGETING
// ----------------------------------------------------------------

export async function kalkulasiSmartBudgeting({ budget, lokasi_pasar = "" }) {
  const res = await fetch(`${BASE_URL}/smart-budgeting`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ budget, lokasi_pasar: lokasi_pasar || null }),
  });
  return handleResponse(res);
}

// ----------------------------------------------------------------
// MANAJEMEN FOTO KATALOG KOMODITAS (ADMIN & PUBLIK)
// ----------------------------------------------------------------

export async function getCustomPhotos() {
  try {
    const res = await fetch(`${BASE_URL}/komoditas-foto`);
    return await handleResponse(res);
  } catch (err) {
    console.warn("Gagal memuat foto kustom dari server:", err);
    return { status: "fallback", data: {} };
  }
}

export async function uploadKomoditasFoto(namaKomoditas, file) {
  const token = localStorage.getItem("epangan_token");
  const formData = new FormData();
  formData.append("nama_komoditas", namaKomoditas);
  formData.append("file", file);

  const res = await fetch(`${BASE_URL}/admin/komoditas-foto/upload`, {
    method: "POST",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
  });
  return handleResponse(res);
}

export async function updateKomoditasFotoUrl(namaKomoditas, fotoUrl) {
  const res = await fetch(`${BASE_URL}/admin/komoditas-foto/url`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ nama_komoditas: namaKomoditas, foto_url: fotoUrl }),
  });
  return handleResponse(res);
}

export async function resetKomoditasFoto(namaKomoditas) {
  const res = await fetch(`${BASE_URL}/admin/komoditas-foto/${encodeURIComponent(namaKomoditas)}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  return handleResponse(res);
}

// ----------------------------------------------------------------
// MANAJEMEN KATALOG KOMODITAS (CRUD DATABASE LENGKAP)
// ----------------------------------------------------------------

export async function getMasterKatalog() {
  const res = await fetch(`${BASE_URL}/admin/manajemen-katalog`, {
    headers: authHeaders(),
  });
  return handleResponse(res);
}

export async function tambahMasterKatalog(data) {
  const res = await fetch(`${BASE_URL}/admin/manajemen-katalog`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  return handleResponse(res);
}

export async function updateMasterKatalog(oldName, data) {
  const res = await fetch(`${BASE_URL}/admin/manajemen-katalog/${encodeURIComponent(oldName)}`, {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  return handleResponse(res);
}

export async function deleteMasterKatalog(name) {
  const res = await fetch(`${BASE_URL}/admin/manajemen-katalog/${encodeURIComponent(name)}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  return handleResponse(res);
}

// ----------------------------------------------------------------
// KELOLA AKUN PETUGAS / ADMIN
// ----------------------------------------------------------------

export async function getDaftarAdmin() {
  const res = await fetch(`${BASE_URL}/admin/petugas`, {
    headers: authHeaders(),
  });
  return handleResponse(res);
}

export async function tambahAdminBaru(data) {
  const res = await fetch(`${BASE_URL}/admin/petugas`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  return handleResponse(res);
}

export async function hapusAdmin(adminId) {
  const res = await fetch(`${BASE_URL}/admin/petugas/${adminId}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  return handleResponse(res);
}



