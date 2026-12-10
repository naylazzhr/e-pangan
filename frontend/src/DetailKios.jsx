import React, { useState, useEffect } from "react";
import {
  ArrowLeft,
  Package,
  FileText,
  Search,
  MapPin,
  User,
  Clock,
  Store,
  ShieldCheck,
  Calendar,
  Sparkles,
  Tag,
  Phone,
} from "lucide-react";

export default function DetailKios({ kios, onBack }) {
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");

  // Data lengkap kios (termasuk katalog) dari backend
  const [detail, setDetail] = useState(null);
  const [loadingKatalog, setLoadingKatalog] = useState(false);

  useEffect(() => {
    const idKios = kios?.id || kios?.id_kios || kios?.kios_id;
    if (!idKios) return;

    const ambilDetail = async () => {
      setLoadingKatalog(true);
      try {
        const baseUrl = import.meta.env?.VITE_API_URL || "/api";
        let response;
        try {
          response = await fetch(`${baseUrl}/kios/${idKios}`);
        } catch {
          response = await fetch(`/api/kios/${idKios}`);
        }
        if (!response.ok) throw new Error("Gagal mengambil detail kios");
        const result = await response.json();
        setDetail(result.data || result);
      } catch (err) {
        console.warn("Gagal load detail kios dari API:", err.message);
      } finally {
        setLoadingKatalog(false);
      }
    };

    ambilDetail();
  }, [kios]);

  // Pakai data dari detail kalau sudah ada, kalau belum pakai data dari daftar
  const sumber = detail || kios || {};
  const rawKatalog =
    detail && Array.isArray(detail.katalog) && detail.katalog.length > 0
      ? detail.katalog
      : Array.isArray(sumber.katalog) && sumber.katalog.length > 0
      ? sumber.katalog
      : [];

  const getEmojiForProduct = (nama) => {
    const n = (nama || "").toLowerCase();
    if (n.includes("beras")) return "🌾";
    if (n.includes("minyak")) return "🛢️";
    if (n.includes("gula") || n.includes("tepung")) return "🧂";
    if (n.includes("ayam")) return "🍗";
    if (n.includes("daging") || n.includes("sapi")) return "🥩";
    if (n.includes("telur")) return "🥚";
    if (n.includes("cabai") || n.includes("cabe")) return "🌶️";
    if (n.includes("bawang")) return "🧅";
    if (n.includes("ikan")) return "🐟";
    return "📦";
  };

  const getStokBadgeColor = (stok) => {
    const s = (stok || "").toLowerCase();
    if (s.includes("habis") || s.includes("kosong")) {
      return { bg: "#fef2f2", color: "#dc2626", border: "#fecaca" };
    }
    if (s.includes("terbatas") || s.includes("sedikit")) {
      return { bg: "#fffbeb", color: "#d97706", border: "#fde68a" };
    }
    return { bg: "#ecfdf5", color: "#166534", border: "#bbf7d0" };
  };

  const katalog = rawKatalog.map((item, idx) => ({
    id_komoditas: item.id_komoditas || item.id || idx + 1,
    nama_bahan: item.nama_bahan || item.nama || item.name || "Komoditas Pangan",
    varian_keterangan: item.varian_keterangan || item.kualitas_mutu || item.keterangan || "Standar Pasar",
    harga: Number(item.harga || item.price || item.hargaKios || 0),
    satuan: item.satuan || item.unit || "kg",
    stok_fisik: item.stok_fisik || (item.stok ? `${item.stok} ${item.satuan || "kg"}` : "Tersedia"),
    status_label: item.status_label || item.badgeHET || "Sesuai HET",
    kategori: item.kategori || item.category || "Kebutuhan Pokok",
    image: item.image || getEmojiForProduct(item.nama_bahan || item.nama),
    updated_at: item.updated_at || "Hari ini, 08:30 WIB",
  }));

  const dataKios = {
    id: sumber.id || sumber.id_kios || 1,
    nama: sumber.nama_kios || sumber.nama || sumber.name || "Kios Pangan Rakyat",
    pemilik: sumber.pemilik || "Pedagang Binaan",
    pasar: sumber.lokasi_pasar || sumber.pasar || "Pasar Babat",
    lokasi: sumber.alamat_lengkap || sumber.lokasi || sumber.alamat || "Stan Pasar Rakyat",
    jamBuka: sumber.jam_buka || "06:00 - 16:30 WIB",
    blok: sumber.blok_stan || sumber.blok || "Stan Pasar",
    telepon: sumber.no_telepon || sumber.telepon || "-",
    statusIzin: sumber.status_izin || "100% Berizin Pemkab",
    terakhirDiupdate: sumber.waktu_update_terakhir || "Hari ini, 08:30 WIB",
    totalKomoditas: katalog.length,
  };

  const infoRows = [
    { icon: MapPin, label: "Alamat & Pasar", value: dataKios.lokasi },
    { icon: User, label: "Nama Pemilik", value: dataKios.pemilik },
    { icon: Clock, label: "Jam Operasional", value: dataKios.jamBuka },
    { icon: Store, label: "Blok / Nomor Stan", value: dataKios.blok },
    ...(dataKios.telepon && dataKios.telepon !== "-" ? [{ icon: Phone, label: "Kontak Kios", value: dataKios.telepon }] : []),
    { icon: ShieldCheck, label: "Legalitas Izin", value: dataKios.statusIzin },
  ];

  const categories = ["Semua", ...new Set(katalog.map((item) => item.kategori).filter(Boolean))];

  const formatCategory = (cat) => {
    if (!cat) return "";
    if (cat === "Semua") return "Semua";
    return cat
      .toLowerCase()
      .split(" ")
      .map((w) => (w === "&" ? "&" : w.charAt(0).toUpperCase() + w.slice(1)))
      .join(" ");
  };

  const filteredProducts = katalog.filter((item) => {
    const itemName = item.nama_bahan || "";
    const itemKat = item.kategori || "";
    const matchCategory = selectedCategory === "Semua" || itemKat === selectedCategory;
    const matchSearch = itemName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  return (
    <div
      className="dk-page-wrapper"
      style={{
        backgroundColor: "#f4f7f5",
        minHeight: "100vh",
        paddingBottom: "85px",
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        color: "#112216",
      }}
    >
      <style>{`
        .dk-container {
          width: 100%;
          max-width: 1240px;
          margin: 0 auto;
          padding: 0 1.5rem 2rem;
          box-sizing: border-box;
        }
        .dk-hero {
          background: linear-gradient(180deg, #d8eedf 0%, #e8f5ec 100%);
          padding: 24px 0 32px;
          margin-bottom: 24px;
          border-bottom: 1px solid #cfe3d6;
        }
        .dk-topbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 18px;
          flex-wrap: wrap;
        }
        .dk-hero-grid {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 20px;
        }
        .dk-main-grid {
          display: grid;
          grid-template-columns: 1fr 340px;
          gap: 24px;
          align-items: start;
        }
        .dk-katalog-box {
          background-color: #ffffff;
          border-radius: 28px;
          padding: 26px 28px;
          border: 1px solid #d8e6dc;
          box-shadow: 0 4px 20px rgba(27,67,50,0.04);
        }
        .dk-katalog-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
          flex-wrap: wrap;
          gap: 14px;
        }
        .dk-katalog-title {
          margin: 0 0 4px 0;
          color: #0a2116;
          font-size: 1.3rem;
          font-weight: 800;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .dk-katalog-subtitle {
          margin: 0;
          font-size: 13px;
          color: #4e6754;
          font-weight: 600;
        }
        .dk-search-wrapper {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
          width: 100%;
          max-width: 360px;
        }
        .dk-search-box {
          position: relative;
          width: 100%;
        }
        .dk-search-input {
          padding: 9px 14px 9px 38px;
          border-radius: 999px;
          border: 1px solid #d2ded7;
          font-size: 13px;
          width: 100%;
          box-sizing: border-box;
          outline: none;
          background-color: #f9fcfb;
          font-weight: 600;
          color: #112216;
          font-family: inherit;
        }
        .dk-cat-wrapper {
          display: flex;
          gap: 8px;
          overflow-x: auto;
          padding-bottom: 8px;
          margin-bottom: 16px;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: thin;
          scrollbar-color: #b7efc5 transparent;
        }
        .dk-cat-wrapper::-webkit-scrollbar {
          height: 4px;
        }
        .dk-cat-wrapper::-webkit-scrollbar-thumb {
          background: #b7efc5;
          border-radius: 4px;
        }
        .dk-cat-btn {
          padding: 6px 14px;
          border-radius: 999px;
          border: 1px solid #d2ded7;
          font-size: 12px;
          font-weight: 700;
          font-family: inherit;
          cursor: pointer;
          background-color: #ffffff;
          color: #4a6550;
          transition: all 0.15s;
          white-space: nowrap;
          flex-shrink: 0;
        }
        .dk-cat-btn.active {
          border: 1.5px solid #1b4332;
          background-color: #1b4332;
          color: #ffffff;
        }
        .dk-product-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 14px;
        }
        .dk-product-card {
          border: 1px solid #e1ebe4;
          border-radius: 20px;
          padding: 16px;
          background-color: #ffffff;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          transition: transform 0.15s ease, box-shadow 0.15s ease;
        }
        .dk-product-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(27,67,50,0.06);
          border-color: #b7efc5;
        }
        .dk-title {
          font-size: clamp(1.2rem, 2.6vw, 1.75rem);
          font-weight: 800;
          margin: 0;
          letter-spacing: -0.02em;
          line-height: 1.2;
          color: #0f2419;
        }
        .dk-btn-back {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background-color: #ffffff;
          border: 1px solid #cfe3d6;
          padding: 7px 14px;
          border-radius: 999px;
          font-weight: 700;
          font-size: 12px;
          font-family: inherit;
          cursor: pointer;
          color: #1b4332;
          white-space: nowrap;
          transition: background 0.15s;
        }
        .dk-product-title {
          margin: 0 0 3px 0;
          color: #0f1d14;
          font-size: 14px;
          font-weight: 800;
          line-height: 1.3;
        }
        .dk-product-price {
          font-size: 1.15rem;
          font-weight: 900;
          color: #16402b;
        }
        .dk-aside-title {
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 800;
          font-size: 14px;
          padding-bottom: 12px;
          border-bottom: 1.5px solid #d8e2dc;
          margin-bottom: 6px;
          color: #0f2419;
        }
        .dk-info-label {
          font-size: 10px;
          font-weight: 800;
          color: #4a6550;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          margin-bottom: 2px;
        }
        .dk-info-value {
          font-size: 12.5px;
          font-weight: 700;
          color: #112216;
          line-height: 1.4;
          word-break: break-word;
        }
        .dk-btn-back:hover {
          background-color: #f2f7f4;
        }
        .dk-stat-card {
          background-color: #1b4332;
          color: #ffffff;
          border-radius: 18px;
          padding: 14px 20px;
          min-width: 150px;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }
        .dk-stat-label {
          display: block;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.05em;
          color: #74c69d;
          margin-bottom: 3px;
        }
        .dk-stat-sublabel {
          display: none;
        }
        .dk-stat-value {
          font-size: 1.75rem;
          font-weight: 800;
          line-height: 1;
        }
        .dk-info-aside {
          background-color: #ffffff;
          border-radius: 24px;
          border: 1px solid #d8e2dc;
          padding: 22px;
          box-shadow: 0 4px 20px rgba(27,67,50,0.04);
        }

        /* Responsive Breakpoint Khusus Mode HP / Smartphone */
        @media (max-width: 900px) {
          .dk-container { padding: 0 16px 2rem !important; }
          .dk-hero { padding: 16px 0 20px !important; margin-bottom: 18px !important; }
          .dk-hero-grid { flex-direction: column !important; align-items: stretch !important; gap: 12px !important; }
          .dk-main-grid { grid-template-columns: 1fr !important; gap: 16px !important; }
        }
        @media (max-width: 600px) {
          .dk-container { padding: 0 12px 1.5rem !important; }
          .dk-hero { padding: 12px 0 16px !important; margin-bottom: 14px !important; }
          .dk-topbar {
            flex-direction: row !important;
            justify-content: space-between !important;
            align-items: center !important;
            flex-wrap: nowrap !important;
            gap: 8px !important;
            margin-bottom: 10px !important;
          }
          .dk-btn-back {
            padding: 5px 10px !important;
            font-size: 10.5px !important;
            gap: 4px !important;
          }
          .dk-update-badge {
            font-size: 9.5px !important;
            white-space: nowrap !important;
            gap: 4px !important;
          }
          .dk-title {
            font-size: 1.05rem !important;
            line-height: 1.25 !important;
          }
          .dk-stat-card {
            flex-direction: row !important;
            align-items: center !important;
            justify-content: space-between !important;
            padding: 8px 12px !important;
            border-radius: 12px !important;
            min-width: unset !important;
            width: 100% !important;
            box-sizing: border-box !important;
          }
          .dk-stat-label {
            font-size: 9.5px !important;
            margin-bottom: 1px !important;
          }
          .dk-stat-sublabel {
            display: block !important;
            font-size: 9px !important;
            color: #a7d7be !important;
            font-weight: 500 !important;
          }
          .dk-stat-value {
            font-size: 1.05rem !important;
          }
          .dk-katalog-box {
            padding: 12px 12px !important;
            border-radius: 16px !important;
          }
          .dk-katalog-header {
            margin-bottom: 10px !important;
            gap: 8px !important;
          }
          .dk-katalog-title {
            font-size: 0.95rem !important;
            gap: 6px !important;
          }
          .dk-katalog-subtitle {
            font-size: 10.5px !important;
          }
          .dk-search-wrapper {
            max-width: 100% !important;
          }
          .dk-search-input {
            padding: 7px 12px 7px 34px !important;
            font-size: 11.5px !important;
          }
          .dk-cat-wrapper {
            gap: 5px !important;
            padding-bottom: 6px !important;
            margin-bottom: 10px !important;
          }
          .dk-cat-btn {
            padding: 4px 10px !important;
            font-size: 10.5px !important;
          }
          .dk-product-grid {
            grid-template-columns: 1fr !important;
            gap: 8px !important;
          }
          .dk-product-card {
            padding: 11px 12px !important;
            border-radius: 14px !important;
          }
          .dk-product-title {
            font-size: 12.5px !important;
          }
          .dk-product-price {
            font-size: 1rem !important;
          }
          .dk-info-aside {
            padding: 14px 12px !important;
            border-radius: 16px !important;
          }
          .dk-aside-title {
            font-size: 13px !important;
          }
          .dk-info-label {
            font-size: 9.5px !important;
          }
          .dk-info-value {
            font-size: 11.5px !important;
          }
        }
      `}</style>

      {/* HERO SECTION */}
      <div className="dk-hero">
        <div className="dk-container">
          <div className="dk-topbar">
            <button onClick={onBack} className="dk-btn-back">
              <ArrowLeft size={14} /> Kembali ke Direktori
            </button>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", minWidth: 0 }}>
              <span className="dk-update-badge" style={{ fontSize: "11px", color: "#4a6550", fontWeight: "600", display: "inline-flex", alignItems: "center", gap: "4px", whiteSpace: "nowrap" }}>
                <Clock size={11} color="#2d6a4f" style={{ flexShrink: 0 }} />
                <span>Update: <strong style={{ color: "#112216" }}>{dataKios.terakhirDiupdate}</strong></span>
              </span>
            </div>
          </div>

          <div className="dk-hero-grid">
            <div>
              <div style={{ display: "flex", gap: "8px", marginBottom: "8px", flexWrap: "wrap" }}>
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    backgroundColor: "#e2f5ea",
                    padding: "4px 10px",
                    borderRadius: "999px",
                    border: "1px solid #b7efc5",
                  }}
                >
                  <span style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: "#2d6a4f" }}></span>
                  <span style={{ fontSize: "10.5px", fontWeight: "800", color: "#1b4332", letterSpacing: "0.04em", textTransform: "uppercase" }}>
                    {dataKios.statusIzin}
                  </span>
                </div>
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    backgroundColor: "#ffffff",
                    padding: "4px 10px",
                    borderRadius: "999px",
                    border: "1px solid #cfe3d6",
                  }}
                >
                  <MapPin size={11} color="#2d6a4f" />
                  <span style={{ fontSize: "10.5px", fontWeight: "800", color: "#1b4332", letterSpacing: "0.04em", textTransform: "uppercase" }}>
                    {dataKios.pasar}
                  </span>
                </div>
              </div>
              <h1 className="dk-title">{dataKios.nama}</h1>
              <p style={{ margin: "4px 0 0 0", fontSize: "12.5px", color: "#4a6550", fontWeight: "600" }}>
                Pedagang resmi binaan DKPP Kabupaten Lamongan · {dataKios.blok && (dataKios.blok.toLowerCase().startsWith("blok") ? dataKios.blok : `Blok ${dataKios.blok}`)}
              </p>
            </div>

            <div className="dk-stat-card">
              <div>
                <span className="dk-stat-label">KOMODITAS TERPANTAU</span>
                <span className="dk-stat-sublabel">Data resmi enumerator DKPP</span>
              </div>
              <div className="dk-stat-value">{dataKios.totalKomoditas} Item</div>
            </div>
          </div>
        </div>
      </div>

      {/* LAYOUT UTAMA */}
      <div className="dk-container">
        <div className="dk-main-grid">

          {/* KATALOG INVENTARIS */}
          <div className="dk-katalog-box">
            <div className="dk-katalog-header">
              <div>
                <h3 className="dk-katalog-title">
                  <Package size={20} color="#2d6a4f" /> Katalog Bahan Pangan Kios
                </h3>
                <p className="dk-katalog-subtitle">
                  Daftar komoditas pangan yang tersedia dan dijual di kios ini
                </p>
              </div>

              <div className="dk-search-wrapper">
                <div className="dk-search-box">
                  <Search size={14} color="#4e6754" style={{ position: "absolute", left: "13px", top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
                  <input
                    type="text"
                    placeholder="Cari komoditas di kios ini..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="dk-search-input"
                  />
                </div>
              </div>
            </div>

            {/* Filter Kategori */}
            <div className="dk-cat-wrapper">
              {categories.map((cat) => {
                const isSelected = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`dk-cat-btn ${isSelected ? "active" : ""}`}
                  >
                    {formatCategory(cat)}
                  </button>
                );
              })}
            </div>

            {/* Grid Komoditas */}
            <div className="dk-product-grid">
              {loadingKatalog && (
                <div style={{ padding: "30px", textAlign: "center", color: "#4e6754", fontWeight: "600", gridColumn: "1/-1" }}>
                  Memuat katalog komoditas kios...
                </div>
              )}

              {!loadingKatalog && filteredProducts.length === 0 && (
                <div style={{ padding: "40px 20px", textAlign: "center", backgroundColor: "#f9fcfb", borderRadius: "20px", border: "1.5px dashed #b7efc5", gridColumn: "1/-1" }}>
                  <Package size={36} color="#2d6a4f" style={{ margin: "0 auto 10px auto" }} />
                  <h4 style={{ margin: "0 0 6px 0", color: "#0f1d14", fontSize: "15px", fontWeight: "800" }}>
                    Belum Ada Komoditas yang Cocok
                  </h4>
                  <p style={{ margin: "0", fontSize: "13px", color: "#4e6754" }}>
                    {searchQuery ? `Tidak ada komoditas dengan kata kunci "${searchQuery}".` : "Kios ini belum memiliki daftar komoditas pada kategori ini."}
                  </p>
                </div>
              )}

              {filteredProducts.map((item, idx) => {
                const stokBadge = getStokBadgeColor(item.stok_fisik);
                return (
                  <div key={item.id_komoditas || idx} className="dk-product-card">
                    <div>
                      {/* Baris Atas: Nama Komoditas & Badge Stok (Tanpa Icon Komoditas) */}
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "6px", gap: "8px" }}>
                        <h4 className="dk-product-title">
                          {item.nama_bahan}
                        </h4>
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "3px", flexShrink: 0 }}>
                          <span
                            style={{
                              fontSize: "10px",
                              fontWeight: "800",
                              padding: "2px 8px",
                              borderRadius: "999px",
                              backgroundColor: stokBadge.bg,
                              color: stokBadge.color,
                              border: `1px solid ${stokBadge.border}`,
                              whiteSpace: "nowrap",
                            }}
                          >
                            ● {item.stok_fisik || "Tersedia"}
                          </span>
                          {item.status_label && (
                            <span style={{ fontSize: "9.5px", color: "#2d6a4f", fontWeight: "700" }}>
                              {item.status_label}
                            </span>
                          )}
                        </div>
                      </div>

                      <div style={{ fontSize: "11px", color: "#4e6754", fontWeight: "600", marginBottom: "3px" }}>
                        {item.varian_keterangan}
                      </div>
                      <div style={{ fontSize: "10.5px", color: "#6b7280", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                        <Tag size={10} color="#2d6a4f" /> {item.kategori}
                      </div>
                    </div>

                    {/* Baris Harga & Satuan yang Jelas */}
                    <div style={{ marginTop: "10px", paddingTop: "9px", borderTop: "1px dashed #e1ebe4", display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                      <div>
                        <span className="dk-product-price">
                          Rp {Number(item.harga || 0).toLocaleString("id-ID")}
                        </span>
                        <span style={{ fontSize: "11px", fontWeight: "700", color: "#4a6550", marginLeft: "3px" }}>
                          /{item.satuan}
                        </span>
                      </div>
                      <span style={{ fontSize: "10px", color: "#6b7280", fontWeight: "600" }}>
                        Update {item.updated_at ? item.updated_at.split(",")[0] : "harian"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* INFORMASI KIOS */}
          <aside className="dk-info-aside">
            <div className="dk-aside-title">
              <FileText size={16} color="#2d6a4f" />
              <span>Profil Lengkap Kios</span>
            </div>

            {infoRows.map((row, i) => {
              const Icon = row.icon;
              return (
                <div
                  key={row.label}
                  style={{
                    display: "flex",
                    gap: "10px",
                    alignItems: "flex-start",
                    padding: "10px 0",
                    borderBottom: i === infoRows.length - 1 ? "none" : "1px solid #eef2ef",
                  }}
                >
                  <div
                    style={{
                      width: "28px",
                      height: "28px",
                      borderRadius: "50%",
                      backgroundColor: "#e2f5ea",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Icon size={13} color="#2d6a4f" />
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="dk-info-label">
                      {row.label}
                    </div>
                    <div className="dk-info-value">
                      {row.value}
                    </div>
                  </div>
                </div>
              );
            })}

          </aside>
        </div>
      </div>

    </div>
  );
}
