const adminState = {
  section: "products", // 'products' | 'farmers' | 'b2b'
  statusFilter: "pending", // depends on section
  search: "",
  city: "all"
};

const adminEl = {
  kpiGrid: document.getElementById("adminKpiGrid"),
  tabCountProducts: document.getElementById("tabCountProducts"),
  tabCountFarmers: document.getElementById("tabCountFarmers"),
  tabCountB2B: document.getElementById("tabCountB2B"),
  statusFilterGroup: document.getElementById("statusFilterGroup"),
  adminSearchInput: document.getElementById("adminSearchInput"),
  adminCityFilter: document.getElementById("adminCityFilter"),
  adminListContainer: document.getElementById("adminListContainer"),
  resetDemoBtn: document.getElementById("resetDemoBtn"),
  toast: document.getElementById("toast")
};

function showToast(message) {
  adminEl.toast.textContent = message;
  adminEl.toast.hidden = false;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    adminEl.toast.hidden = true;
  }, 4000);
}

function getStatusBadge(status) {
  if (status === "approved") {
    return `<span class="status-badge badge-approved">✓ Disetujui</span>`;
  }
  if (status === "rejected") {
    return `<span class="status-badge badge-rejected">✕ Ditolak</span>`;
  }
  if (status === "contacted") {
    return `<span class="status-badge badge-contacted">📞 Sudah Dihubungi</span>`;
  }
  return `<span class="status-badge badge-pending">⏳ Menunggu Verifikasi</span>`;
}

function renderKPIs(db) {
  const pendingProducts = db.products.filter((p) => p.status === "pending").length;
  const approvedProducts = db.products.filter((p) => p.status === "approved").length;
  const pendingFarmers = db.farmers.filter((f) => f.status === "pending").length;
  const totalFarmers = db.farmers.length;
  const pendingB2B = db.b2bRequests.filter((b) => b.status === "pending").length;
  const totalB2B = db.b2bRequests.length;

  adminEl.tabCountProducts.textContent = pendingProducts;
  adminEl.tabCountFarmers.textContent = totalFarmers;
  adminEl.tabCountB2B.textContent = totalB2B;

  adminEl.kpiGrid.innerHTML = `
    <div class="kpi-card kpi-amber">
      <span>Produk Perlu Verifikasi</span>
      <strong>${pendingProducts}</strong>
      <small>${approvedProducts} produk aktif di katalog</small>
    </div>
    <div class="kpi-card kpi-green">
      <span>Pendaftar Peternak</span>
      <strong>${totalFarmers}</strong>
      <small>${pendingFarmers} menunggu verifikasi profil</small>
    </div>
    <div class="kpi-card kpi-blue">
      <span>Pendaftar Mitra B2B</span>
      <strong>${totalB2B}</strong>
      <small>${pendingB2B} pengajuan baru</small>
    </div>
  `;
}

function renderStatusFilters(db) {
  let pills = [];

  if (adminState.section === "products") {
    const counts = {
      pending: db.products.filter((p) => p.status === "pending").length,
      approved: db.products.filter((p) => p.status === "approved").length,
      rejected: db.products.filter((p) => p.status === "rejected").length,
      all: db.products.length
    };
    pills = [
      { key: "pending", label: `Menunggu Verifikasi (${counts.pending})` },
      { key: "approved", label: `Disetujui (${counts.approved})` },
      { key: "rejected", label: `Ditolak (${counts.rejected})` },
      { key: "all", label: `Semua (${counts.all})` }
    ];
  } else if (adminState.section === "farmers") {
    const counts = {
      all: db.farmers.length,
      pending: db.farmers.filter((f) => f.status === "pending").length,
      approved: db.farmers.filter((f) => f.status === "approved").length,
      rejected: db.farmers.filter((f) => f.status === "rejected").length
    };
    pills = [
      { key: "all", label: `Semua Peternak (${counts.all})` },
      { key: "pending", label: `Menunggu Verifikasi (${counts.pending})` },
      { key: "approved", label: `Terverifikasi (${counts.approved})` },
      { key: "rejected", label: `Ditolak (${counts.rejected})` }
    ];
  } else {
    const counts = {
      all: db.b2bRequests.length,
      pending: db.b2bRequests.filter((b) => b.status === "pending").length,
      contacted: db.b2bRequests.filter((b) => b.status === "contacted").length,
      approved: db.b2bRequests.filter((b) => b.status === "approved").length,
      rejected: db.b2bRequests.filter((b) => b.status === "rejected").length
    };
    pills = [
      { key: "all", label: `Semua B2B (${counts.all})` },
      { key: "pending", label: `Pengajuan Baru (${counts.pending})` },
      { key: "contacted", label: `Sudah Dihubungi (${counts.contacted})` },
      { key: "approved", label: `Mitra Aktif (${counts.approved})` },
      { key: "rejected", label: `Ditolak (${counts.rejected})` }
    ];
  }

  if (!pills.some((p) => p.key === adminState.statusFilter)) {
    adminState.statusFilter = pills[0].key;
  }

  adminEl.statusFilterGroup.innerHTML = pills
    .map(
      (pill) => `
      <button type="button" class="status-pill-btn ${adminState.statusFilter === pill.key ? "active" : ""}" data-status="${pill.key}">
        ${pill.label}
      </button>
    `
    )
    .join("");

  adminEl.statusFilterGroup.querySelectorAll(".status-pill-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      adminState.statusFilter = btn.dataset.status;
      renderAll();
    });
  });
}

function renderProductsList(db) {
  const query = adminState.search.trim().toLowerCase();
  const list = db.products.filter((p) => {
    const farmer = db.farmers.find((f) => f.id === p.farmerId);
    const matchesStatus = adminState.statusFilter === "all" || p.status === adminState.statusFilter;
    const matchesCity = adminState.city === "all" || (farmer && farmer.city === adminState.city);
    const matchesQuery =
      !query ||
      p.name.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query) ||
      (farmer && farmer.name.toLowerCase().includes(query)) ||
      (farmer && farmer.city.toLowerCase().includes(query));
    return matchesStatus && matchesCity && matchesQuery;
  });

  if (list.length === 0) {
    adminEl.adminListContainer.innerHTML = `
      <div class="empty-state">
        <h3>Tidak ada produk pada filter ini</h3>
        <p>Produk baru yang didaftarkan melalui halaman publik akan muncul di tab <strong>Menunggu Verifikasi</strong>.</p>
        <a href="index.html" class="btn btn-outline btn-sm">Buka Halaman Publik</a>
      </div>
    `;
    return;
  }

  adminEl.adminListContainer.innerHTML = list
    .map((p) => {
      const farmer = db.farmers.find((f) => f.id === p.farmerId) || {
        name: "Penjual Lokal",
        city: "-",
        area: "-",
        capacity: "-",
        whatsapp: "6281234567890",
        documents: "-"
      };

      const actionButtons =
        p.status === "pending"
          ? `
            <button type="button" class="btn btn-primary btn-sm action-approve-product" data-id="${p.id}">✓ Setujui &amp; Tayangkan</button>
            <button type="button" class="btn btn-danger-outline btn-sm action-reject-product" data-id="${p.id}">✕ Tolak</button>
          `
          : p.status === "approved"
          ? `
            <a href="index.html#jelajahi" class="btn btn-outline btn-sm">Lihat di Katalog</a>
            <button type="button" class="btn btn-ghost btn-sm action-pending-product" data-id="${p.id}">↺ Kembalikan ke Pending</button>
            <button type="button" class="btn btn-danger-outline btn-sm action-delete-product" data-id="${p.id}">Hapus</button>
          `
          : `
            <button type="button" class="btn btn-primary btn-sm action-approve-product" data-id="${p.id}">✓ Setujui Sekarang</button>
            <button type="button" class="btn btn-ghost btn-sm action-pending-product" data-id="${p.id}">↺ Kembalikan ke Pending</button>
            <button type="button" class="btn btn-danger-outline btn-sm action-delete-product" data-id="${p.id}">Hapus</button>
          `;

      return `
        <article class="admin-item-card">
          <div class="admin-item-thumb thumb-${p.theme}">
            ${MilkSpaceStore.getProductIllustration(p.iconType, p.labelText)}
          </div>

          <div class="admin-item-body">
            <div class="admin-item-top">
              <div>
                <div class="admin-item-badges">
                  ${getStatusBadge(p.status)}
                  <span class="mini-tag">${p.category}</span>
                  <span class="admin-time">Diajukan: ${p.submittedAt || "-"}</span>
                </div>
                <h3>${p.name}</h3>
                <p class="admin-seller-line">
                  Peternak: <strong>${farmer.name}</strong> · ${farmer.area} · Kapasitas: ${farmer.capacity}
                </p>
              </div>
              <div class="admin-price-box">
                <strong>${MilkSpaceStore.formatRupiah(p.price)}</strong>
                <span>${p.unit}</span>
              </div>
            </div>

            <div class="admin-check-grid">
              <div><span>Pengolahan</span><strong>${p.processing}</strong></div>
              <div><span>Penyimpanan</span><strong>${p.storage}</strong></div>
              <div><span>Tanggal Produksi</span><strong>${p.productionDate}</strong></div>
              <div><span>Dokumen Penjual</span><strong>${farmer.documents}</strong></div>
            </div>

            <div class="admin-note-row">
              <input
                type="text"
                class="admin-note-input"
                id="note-product-${p.id}"
                value="${(p.adminNote || "").replace(/"/g, "&quot;")}"
                placeholder="Catatan verifikasi admin (mis. Dokumen NKV valid / Foto kemasan perlu diperjelas)..."
              />
              <div class="admin-action-buttons">
                ${actionButtons}
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  adminEl.adminListContainer.querySelectorAll(".action-approve-product").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      const note = document.getElementById(`note-product-${id}`).value;
      MilkSpaceStore.updateProductStatus(id, "approved", note);
      renderAll();
      showToast("Produk disetujui! Sekarang produk tampil di katalog publik MilkSpace.");
    });
  });

  adminEl.adminListContainer.querySelectorAll(".action-reject-product").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      const note = document.getElementById(`note-product-${id}`).value || "Perlu melengkapi informasi kualitas/dokumen.";
      MilkSpaceStore.updateProductStatus(id, "rejected", note);
      renderAll();
      showToast("Produk ditandai ditolak / perlu revisi.");
    });
  });

  adminEl.adminListContainer.querySelectorAll(".action-pending-product").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      const note = document.getElementById(`note-product-${id}`).value;
      MilkSpaceStore.updateProductStatus(id, "pending", note);
      renderAll();
      showToast("Status produk dikembalikan ke Menunggu Verifikasi.");
    });
  });

  adminEl.adminListContainer.querySelectorAll(".action-delete-product").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      MilkSpaceStore.deleteProduct(id);
      renderAll();
      showToast("Produk dihapus dari daftar.");
    });
  });
}

function renderFarmersList(db) {
  const query = adminState.search.trim().toLowerCase();
  const list = db.farmers.filter((f) => {
    const matchesStatus = adminState.statusFilter === "all" || f.status === adminState.statusFilter;
    const matchesCity = adminState.city === "all" || f.city === adminState.city;
    const matchesQuery =
      !query ||
      f.name.toLowerCase().includes(query) ||
      f.city.toLowerCase().includes(query) ||
      f.area.toLowerCase().includes(query) ||
      f.documents.toLowerCase().includes(query);
    return matchesStatus && matchesCity && matchesQuery;
  });

  if (list.length === 0) {
    adminEl.adminListContainer.innerHTML = `
      <div class="empty-state">
        <h3>Tidak ada pendaftar peternak pada filter ini</h3>
        <p>Peternak yang mendaftar melalui form "Daftar Peternak" akan muncul di sini.</p>
      </div>
    `;
    return;
  }

  adminEl.adminListContainer.innerHTML = list
    .map((f) => {
      const farmerProducts = db.products.filter((p) => p.farmerId === f.id);
      const pendingCount = farmerProducts.filter((p) => p.status === "pending").length;

      return `
        <article class="admin-item-card admin-item-simple">
          <div class="farmer-avatar" style="width:56px;height:56px;font-size:1.15rem;">${f.initials}</div>
          <div class="admin-item-body">
            <div class="admin-item-top">
              <div>
                <div class="admin-item-badges">
                  ${getStatusBadge(f.status)}
                  <span class="mini-tag">${f.city}</span>
                  ${pendingCount > 0 ? `<span class="mini-tag" style="background:#fef3c7;color:#92400e;">${pendingCount} produk pending</span>` : ""}
                </div>
                <h3>${f.name}</h3>
                <p class="admin-seller-line">${f.area} · WhatsApp: <strong>+${f.whatsapp}</strong></p>
              </div>
              <div class="admin-action-buttons">
                ${
                  f.status !== "approved"
                    ? `<button type="button" class="btn btn-primary btn-sm action-farmer-status" data-id="${f.id}" data-status="approved">✓ Verifikasi Peternak</button>`
                    : `<button type="button" class="btn btn-ghost btn-sm action-farmer-status" data-id="${f.id}" data-status="pending">↺ Set Pending</button>`
                }
                ${
                  f.status !== "rejected"
                    ? `<button type="button" class="btn btn-danger-outline btn-sm action-farmer-status" data-id="${f.id}" data-status="rejected">✕ Tolak</button>`
                    : ""
                }
              </div>
            </div>

            <div class="admin-check-grid">
              <div><span>Kapasitas Harian</span><strong>${f.capacity}</strong></div>
              <div><span>Target Pembeli</span><strong>${f.targetBuyers}</strong></div>
              <div><span>Dokumen Usaha</span><strong>${f.documents}</strong></div>
              <div><span>Total Produk Terdaftar</span><strong>${farmerProducts.length} produk</strong></div>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  adminEl.adminListContainer.querySelectorAll(".action-farmer-status").forEach((btn) => {
    btn.addEventListener("click", () => {
      MilkSpaceStore.updateFarmerStatus(btn.dataset.id, btn.dataset.status);
      renderAll();
      showToast("Status verifikasi peternak berhasil diperbarui.");
    });
  });
}

function renderB2BList(db) {
  const query = adminState.search.trim().toLowerCase();
  const list = db.b2bRequests.filter((b) => {
    const matchesStatus = adminState.statusFilter === "all" || b.status === adminState.statusFilter;
    const matchesCity = adminState.city === "all" || b.city === adminState.city;
    const matchesQuery =
      !query ||
      b.businessName.toLowerCase().includes(query) ||
      b.picName.toLowerCase().includes(query) ||
      b.businessType.toLowerCase().includes(query) ||
      b.city.toLowerCase().includes(query) ||
      b.needSummary.toLowerCase().includes(query);
    return matchesStatus && matchesCity && matchesQuery;
  });

  if (list.length === 0) {
    adminEl.adminListContainer.innerHTML = `
      <div class="empty-state">
        <h3>Belum ada pendaftar B2B pada filter ini</h3>
        <p>Pengajuan dari tombol "Demo B2B" atau form kontak Kafe/Restoran akan tercatat di sini.</p>
      </div>
    `;
    return;
  }

  adminEl.adminListContainer.innerHTML = list
    .map((b) => {
      const cleanWa = String(b.phone || "").replace(/[^0-9]/g, "");
      const waNumber = cleanWa.startsWith("0") ? "62" + cleanWa.slice(1) : cleanWa;
      return `
        <article class="admin-item-card admin-item-simple">
          <div class="farmer-avatar" style="width:56px;height:56px;background:#e4eef8;color:#1d4ed8;">B2B</div>
          <div class="admin-item-body">
            <div class="admin-item-top">
              <div>
                <div class="admin-item-badges">
                  ${getStatusBadge(b.status)}
                  <span class="mini-tag">${b.businessType}</span>
                  <span class="mini-tag">${b.city}</span>
                  <span class="admin-time">Masuk: ${b.submittedAt}</span>
                </div>
                <h3>${b.businessName}</h3>
                <p class="admin-seller-line">PIC: <strong>${b.picName}</strong> · Kontak: <strong>${b.phone}</strong></p>
              </div>
              <a class="btn btn-outline btn-sm" href="https://wa.me/${waNumber}" target="_blank" rel="noopener noreferrer">
                Chat WhatsApp
              </a>
            </div>

            <div class="admin-check-grid" style="grid-template-columns:1fr;">
              <div><span>Kebutuhan Pasokan B2B</span><strong>${b.needSummary}</strong></div>
            </div>

            <div class="admin-note-row">
              <input
                type="text"
                class="admin-note-input"
                id="note-b2b-${b.id}"
                value="${(b.adminNote || "").replace(/"/g, "&quot;")}"
                placeholder="Catatan tindak lanjut admin (mis. Dipasangkan dengan Koperasi Boyolali)..."
              />
              <div class="admin-action-buttons">
                <button type="button" class="btn btn-primary btn-sm action-b2b-status" data-id="${b.id}" data-status="approved">✓ Setujui Mitra</button>
                <button type="button" class="btn btn-outline btn-sm action-b2b-status" data-id="${b.id}" data-status="contacted">📞 Sudah Dihubungi</button>
                <button type="button" class="btn btn-danger-outline btn-sm action-b2b-status" data-id="${b.id}" data-status="rejected">✕ Tolak</button>
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  adminEl.adminListContainer.querySelectorAll(".action-b2b-status").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.id;
      const status = btn.dataset.status;
      const note = document.getElementById(`note-b2b-${id}`).value;
      MilkSpaceStore.updateB2BStatus(id, status, note);
      renderAll();
      showToast("Status pendaftar B2B berhasil diperbarui.");
    });
  });
}

function renderAll() {
  const db = MilkSpaceStore.getState();
  renderKPIs(db);
  renderStatusFilters(db);

  if (adminState.section === "products") {
    renderProductsList(db);
  } else if (adminState.section === "farmers") {
    renderFarmersList(db);
  } else {
    renderB2BList(db);
  }
}

function setSection(sectionName) {
  adminState.section = sectionName;
  adminState.statusFilter = sectionName === "products" ? "pending" : "all";

  document.querySelectorAll(".admin-tab").forEach((tab) => {
    const active = tab.dataset.section === sectionName;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });

  renderAll();
}

function initAdmin() {
  if (window.location.hash === "#b2b") {
    adminState.section = "b2b";
    adminState.statusFilter = "all";
  } else if (window.location.hash === "#farmers") {
    adminState.section = "farmers";
    adminState.statusFilter = "all";
  }

  document.querySelectorAll(".admin-tab").forEach((tab) => {
    const active = tab.dataset.section === adminState.section;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
    tab.addEventListener("click", () => setSection(tab.dataset.section));
  });

  adminEl.adminSearchInput.addEventListener("input", () => {
    adminState.search = adminEl.adminSearchInput.value;
    renderAll();
  });

  adminEl.adminCityFilter.addEventListener("change", () => {
    adminState.city = adminEl.adminCityFilter.value;
    renderAll();
  });

  adminEl.resetDemoBtn.addEventListener("click", () => {
    MilkSpaceStore.resetDemo();
    renderAll();
    showToast("Data demo dikembalikan ke kondisi awal.");
  });

  window.addEventListener("storage", (e) => {
    if (e.key === MilkSpaceStore.STORAGE_KEY) {
      renderAll();
    }
  });

  renderAll();
}

initAdmin();

