let db = MilkSpaceStore.getState();
let FARMERS = db.farmers;
let PRODUCTS = db.products;

function syncFromStore() {
  db = MilkSpaceStore.getState();
  FARMERS = db.farmers;
  PRODUCTS = db.products;
  updateAdminBadges();
}

function updateAdminBadges() {
  const pendingProducts = PRODUCTS.filter((p) => p.status === "pending").length;
  const pendingB2B = (db.b2bRequests || []).filter((b) => b.status === "pending").length;
  const totalPending = pendingProducts + pendingB2B;

  ["adminPendingBadge", "adminPendingBadgeMobile"].forEach((id) => {
    const badge = document.getElementById(id);
    if (!badge) return;
    badge.textContent = String(totalPending);
    badge.hidden = totalPending === 0;
  });
}

const state = {
  search: "",
  category: "all",
  location: "all",
  sort: "nearest",
  view: "products"
};

const el = {
  productGrid: document.getElementById("productGrid"),
  farmerDirectoryGrid: document.getElementById("farmerDirectoryGrid"),
  featuredFarmersGrid: document.getElementById("featuredFarmersGrid"),
  resultsCount: document.getElementById("resultsCount"),
  categoryFilter: document.getElementById("categoryFilter"),
  locationFilter: document.getElementById("locationFilter"),
  sortFilter: document.getElementById("sortFilter"),
  resetFiltersBtn: document.getElementById("resetFiltersBtn"),
  heroSearchForm: document.getElementById("heroSearchForm"),
  heroSearchInput: document.getElementById("heroSearchInput"),
  detailModal: document.getElementById("detailModal"),
  detailModalBody: document.getElementById("detailModalBody"),
  closeDetailModal: document.getElementById("closeDetailModal"),
  actionModal: document.getElementById("actionModal"),
  actionModalBody: document.getElementById("actionModalBody"),
  closeActionModal: document.getElementById("closeActionModal"),
  toast: document.getElementById("toast"),
  mobileMenuBtn: document.getElementById("mobileMenuBtn"),
  mobileNav: document.getElementById("mobileNav")
};

function getFarmerById(id) {
  return FARMERS.find((f) => f.id === id);
}

function formatRupiah(amount) {
  return MilkSpaceStore.formatRupiah(amount);
}

function getProductIllustration(type, labelText) {
  return MilkSpaceStore.getProductIllustration(type, labelText);
}

function getFilteredProducts() {
  const query = state.search.trim().toLowerCase();

  let list = PRODUCTS.filter((item) => {
    if (item.status !== "approved") return false;
    const farmer = getFarmerById(item.farmerId);
    if (!farmer) return false;
    const matchesCategory = state.category === "all" || item.category === state.category;
    const matchesLocation = state.location === "all" || farmer.city === state.location;
    const matchesQuery =
      !query ||
      item.name.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query) ||
      farmer.name.toLowerCase().includes(query) ||
      farmer.city.toLowerCase().includes(query) ||
      item.wholesalePrice.toLowerCase().includes(query);

    return matchesCategory && matchesLocation && matchesQuery;
  });

  if (state.sort === "nearest") {
    list.sort((a, b) => getFarmerById(a.farmerId).distanceKm - getFarmerById(b.farmerId).distanceKm);
  } else if (state.sort === "price-asc") {
    list.sort((a, b) => a.price - b.price);
  } else if (state.sort === "rating-desc") {
    list.sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating));
  }

  return list;
}

function getFilteredFarmers() {
  const query = state.search.trim().toLowerCase();
  let list = FARMERS.filter((farmer) => {
    if (farmer.status !== "approved") return false;
    const matchesLocation = state.location === "all" || farmer.city === state.location;
    const matchesQuery =
      !query ||
      farmer.name.toLowerCase().includes(query) ||
      farmer.city.toLowerCase().includes(query) ||
      farmer.description.toLowerCase().includes(query);
    return matchesLocation && matchesQuery;
  });

  if (state.sort === "nearest") {
    list.sort((a, b) => a.distanceKm - b.distanceKm);
  }

  return list;
}

function updateResetVisibility() {
  const hasFilter =
    state.search.trim() !== "" || state.category !== "all" || state.location !== "all";
  el.resetFiltersBtn.hidden = !hasFilter;
}

function renderCatalog() {
  updateResetVisibility();

  if (state.view === "products") {
    el.productGrid.hidden = false;
    el.farmerDirectoryGrid.hidden = true;
    el.categoryFilter.parentElement.style.display = "";

    const items = getFilteredProducts();
    el.resultsCount.textContent = `${items.length} produk ditemukan`;

    if (items.length === 0) {
      el.productGrid.innerHTML = `
        <div class="empty-state">
          <h3>Produk tidak ditemukan</h3>
          <p>Coba ubah kata kunci pencarian atau pilih "Lokasi: Semua" untuk melihat produk lokal lainnya.</p>
          <button type="button" class="btn btn-primary btn-sm" id="inlineResetBtn">Tampilkan Semua Produk</button>
        </div>
      `;
      const btn = document.getElementById("inlineResetBtn");
      if (btn) btn.addEventListener("click", resetFilters);
      return;
    }

    el.productGrid.innerHTML = items
      .map((item) => {
        const farmer = getFarmerById(item.farmerId);
        const badgeHtml = item.badge
          ? `<span class="product-badge ${item.badge.includes("B2B") ? "badge-b2b" : ""}">${item.badge}</span>`
          : "";
        return `
          <article class="product-card" tabindex="0" data-product-id="${item.id}" aria-label="${item.name} dari ${farmer.name}">
            <div class="product-thumb thumb-${item.theme}">
              ${badgeHtml}
              ${getProductIllustration(item.iconType, item.labelText)}
              <span class="product-distance">${farmer.distanceKm} km</span>
            </div>
            <h3 class="product-title">${item.name}</h3>
            <p class="product-seller">${farmer.name} · ${farmer.city}</p>
            <div class="product-tags">
              <span class="mini-tag">${item.category}</span>
              <span class="mini-tag">Sumber Terverifikasi</span>
            </div>
            <div class="product-bottom">
              <div>
                <span class="product-price">${formatRupiah(item.price)}</span>
                <span class="product-unit">${item.unit}</span>
              </div>
              <span class="product-rating">★ ${item.rating}</span>
            </div>
          </article>
        `;
      })
      .join("");

    el.productGrid.querySelectorAll(".product-card").forEach((card) => {
      const open = () => openProductModal(Number(card.dataset.productId));
      card.addEventListener("click", open);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  } else {
    el.productGrid.hidden = true;
    el.farmerDirectoryGrid.hidden = false;
    el.categoryFilter.parentElement.style.display = "none";

    const farmers = getFilteredFarmers();
    el.resultsCount.textContent = `${farmers.length} peternak & produsen ditemukan`;
    el.farmerDirectoryGrid.innerHTML = farmers.map(renderFarmerCard).join("");
    bindFarmerButtons(el.farmerDirectoryGrid);
  }
}

function renderFarmerCard(farmer) {
  const productCount = PRODUCTS.filter((p) => p.farmerId === farmer.id && p.status === "approved").length;
  return `
    <article class="farmer-card">
      <div class="farmer-top">
        <div class="farmer-avatar">${farmer.initials}</div>
        <div>
          <h3>${farmer.name}</h3>
          <div class="farmer-loc">${farmer.area} · ${farmer.distanceKm} km</div>
        </div>
      </div>
      <div class="verified-badge">✓ ${farmer.verified}</div>
      <p class="farmer-desc">${farmer.description}</p>
      <div class="farmer-specs">
        <div>
          <span>Kapasitas Pasokan</span>
          <strong>${farmer.capacity}</strong>
        </div>
        <div>
          <span>Produk Aktif</span>
          <strong>${productCount} varian tersedia</strong>
        </div>
      </div>
      <button type="button" class="btn btn-outline btn-sm btn-full open-farmer-btn" data-farmer-id="${farmer.id}">
        Lihat Profil &amp; Produk
      </button>
    </article>
  `;
}

function renderFeaturedFarmers() {
  const approved = FARMERS.filter((f) => f.status === "approved");
  const preferredIds = ["peternakan-gunungpati", "koperasi-sejahtera", "susu-lestari-farm"];
  const featured = preferredIds
    .map((id) => approved.find((f) => f.id === id))
    .filter(Boolean);
  const displayList = featured.length ? featured : approved.slice(0, 3);
  el.featuredFarmersGrid.innerHTML = displayList.map(renderFarmerCard).join("");
  bindFarmerButtons(el.featuredFarmersGrid);
}

function bindFarmerButtons(container) {
  container.querySelectorAll(".open-farmer-btn").forEach((btn) => {
    btn.addEventListener("click", () => openFarmerModal(btn.dataset.farmerId));
  });
}

function openProductModal(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;
  const farmer = getFarmerById(product.farmerId);
  const waText = encodeURIComponent(
    `Halo ${farmer.name}, saya menemukan "${product.name}" di MilkSpace dan ingin menanyakan ketersediaan stok serta pengiriman.`
  );

  el.detailModalBody.innerHTML = `
    <div class="detail-header">
      <div class="detail-thumb thumb-${product.theme}">
        ${getProductIllustration(product.iconType, product.labelText)}
      </div>
      <div>
        <span class="pill-tag">${product.category}</span>
        <h3 class="detail-title" id="modalTitle">${product.name}</h3>
        <p class="product-seller">${farmer.name} · ${farmer.area} (${farmer.distanceKm} km)</p>
        <div class="detail-price-row">
          <span class="product-price">${formatRupiah(product.price)} <small class="product-unit">${product.unit}</small></span>
          <span class="product-rating">★ ${product.rating}</span>
        </div>
        <p style="margin:8px 0 0;font-size:0.84rem;color:#164a2c;font-weight:600;">Grosir / B2B: ${product.wholesalePrice}</p>
      </div>
    </div>

    <div class="detail-section-box">
      <h4>Informasi Kualitas &amp; Distribusi</h4>
      <div class="info-grid">
        <div><span>Pengolahan</span><strong>${product.processing}</strong></div>
        <div><span>Penyimpanan</span><strong>${product.storage}</strong></div>
        <div><span>Tanggal Produksi</span><strong>${product.productionDate}</strong></div>
        <div><span>Pengiriman</span><strong>${product.shipping}</strong></div>
      </div>
    </div>

    <div class="detail-section-box">
      <h4>Profil Sumber Peternak &amp; Verifikasi</h4>
      <div class="info-grid">
        <div><span>Status Verifikasi</span><strong>${farmer.verified}</strong></div>
        <div><span>Kapasitas Pasokan</span><strong>${farmer.capacity}</strong></div>
        <div><span>Target Pembeli</span><strong>${farmer.targetBuyers}</strong></div>
        <div><span>Dokumen Usaha</span><strong>${farmer.documents}</strong></div>
      </div>
    </div>

    <div class="modal-actions">
      <a class="btn btn-primary" href="https://wa.me/${farmer.whatsapp}?text=${waText}" target="_blank" rel="noopener noreferrer">
        Hubungi &amp; Pesan via WhatsApp
      </a>
      <button type="button" class="btn btn-outline" id="switchToFarmerModal" data-farmer-id="${farmer.id}">
        Lihat Profil Lengkap ${farmer.name}
      </button>
    </div>
  `;

  document.getElementById("switchToFarmerModal").addEventListener("click", (e) => {
    openFarmerModal(e.currentTarget.dataset.farmerId);
  });

  openModal(el.detailModal);
}

function openFarmerModal(farmerId) {
  const farmer = getFarmerById(farmerId);
  if (!farmer) return;
  const farmerProducts = PRODUCTS.filter((p) => p.farmerId === farmer.id && p.status === "approved");
  const waText = encodeURIComponent(
    `Halo ${farmer.name}, saya tertarik menjalin pemesanan / pasokan rutin melalui MilkSpace.`
  );

  el.detailModalBody.innerHTML = `
    <div style="margin-bottom:16px;">
      <span class="pill-tag">PROFIL USAHA PETERNAK</span>
      <h3 class="detail-title" id="modalTitle">${farmer.name}</h3>
      <p class="product-seller">${farmer.area} · Jarak estimasi ${farmer.distanceKm} km</p>
      <p style="margin:10px 0 0;color:var(--text-main);font-size:0.94rem;">${farmer.description}</p>
    </div>

    <div class="detail-section-box">
      <h4>Kapasitas &amp; Dokumen Verifikasi</h4>
      <div class="info-grid">
        <div><span>Kapasitas Harian</span><strong>${farmer.capacity}</strong></div>
        <div><span>Verifikasi</span><strong>${farmer.verified}</strong></div>
        <div><span>Melayani</span><strong>${farmer.targetBuyers}</strong></div>
        <div><span>Kelengkapan Dokumen</span><strong>${farmer.documents}</strong></div>
      </div>
    </div>

    <div class="detail-section-box">
      <h4>Produk yang Tersedia (${farmerProducts.length})</h4>
      <div style="display:grid;gap:8px;">
        ${farmerProducts
          .map(
            (p) => `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;background:#fff;padding:10px 12px;border-radius:10px;border:1px solid var(--border);">
            <div>
              <strong style="display:block;font-size:0.9rem;">${p.name}</strong>
              <span style="font-size:0.78rem;color:var(--text-muted);">${p.category} · ${p.productionDate}</span>
            </div>
            <div style="text-align:right;">
              <strong style="color:var(--green-800);font-size:0.9rem;">${formatRupiah(p.price)} ${p.unit}</strong>
              <button type="button" class="btn-reset modal-product-link" data-product-id="${p.id}" style="display:block;margin-left:auto;">Detail →</button>
            </div>
          </div>
        `
          )
          .join("")}
      </div>
    </div>

    <div class="modal-actions">
      <a class="btn btn-primary" href="https://wa.me/${farmer.whatsapp}?text=${waText}" target="_blank" rel="noopener noreferrer">
        Chat Penjual (WhatsApp)
      </a>
      <button type="button" class="btn btn-outline" id="filterByFarmerCityBtn">
        Lihat Semua Penjual di ${farmer.city}
      </button>
    </div>
  `;

  el.detailModalBody.querySelectorAll(".modal-product-link").forEach((btn) => {
    btn.addEventListener("click", () => openProductModal(Number(btn.dataset.productId)));
  });

  document.getElementById("filterByFarmerCityBtn").addEventListener("click", () => {
    closeModal(el.detailModal);
    state.location = farmer.city;
    el.locationFilter.value = farmer.city;
    renderCatalog();
    document.getElementById("jelajahi").scrollIntoView({ behavior: "smooth" });
  });

  openModal(el.detailModal);
}

function openSellerRegistrationModal() {
  el.actionModalBody.innerHTML = `
    <span class="pill-tag">PENDAFTARAN TAHAP AWAL GRATIS</span>
    <h3 class="detail-title" id="actionModalTitle">Daftarkan Peternakan &amp; Produk Baru</h3>
    <p style="margin:0 0 16px;font-size:0.88rem;color:var(--text-muted);">
      Data usaha dan produk yang didaftarkan akan masuk ke antrean <strong>Verifikasi Admin</strong> sebelum tayang di katalog publik.
    </p>
    <form id="sellerRegisterForm">
      <div class="form-row">
        <div class="form-group">
          <label for="regFarmName">Nama Peternakan / UMKM</label>
          <input type="text" id="regFarmName" required placeholder="Contoh: Sumber Susu Ungaran" />
        </div>
        <div class="form-group">
          <label for="regCity">Kota / Kabupaten</label>
          <select id="regCity">
            <option value="Semarang">Semarang</option>
            <option value="Bogor">Bogor</option>
            <option value="Depok">Depok</option>
            <option value="Bandung">Bandung</option>
            <option value="Boyolali">Boyolali</option>
            <option value="Malang">Malang</option>
          </select>
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="regCapacity">Kapasitas Pasokan / Hari</label>
          <input type="text" id="regCapacity" required placeholder="Mis. 200 liter / hari" />
        </div>
        <div class="form-group">
          <label for="regPhone">Nomor WhatsApp Aktif</label>
          <input type="text" id="regPhone" required placeholder="0812xxxxxxxx" />
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="regProductName">Nama Produk yang Didaftarkan</label>
          <input type="text" id="regProductName" required placeholder="Contoh: Susu Sapi Segar Pagi" />
        </div>
        <div class="form-group">
          <label for="regCategory">Kategori Produk</label>
          <select id="regCategory">
            <option value="Susu Segar">Susu Segar</option>
            <option value="Susu Pasteurisasi">Susu Pasteurisasi</option>
            <option value="Yoghurt">Yoghurt</option>
            <option value="Keju">Keju Artisan</option>
            <option value="Kefir & Olahan">Kefir &amp; Olahan</option>
          </select>
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="regPrice">Harga Eceran (Rp)</label>
          <input type="number" id="regPrice" min="1000" step="500" required placeholder="18000" />
        </div>
        <div class="form-group">
          <label for="regUnit">Satuan Kemasan</label>
          <select id="regUnit">
            <option value="/ liter">/ liter</option>
            <option value="/ botol">/ botol</option>
            <option value="/ 500 ml">/ 500 ml</option>
            <option value="/ 250 g">/ 250 g</option>
          </select>
        </div>
      </div>

      <div class="form-group">
        <label for="regProcessing">Info Pengolahan &amp; Penyimpanan</label>
        <input type="text" id="regProcessing" required placeholder="Mis. Perah pagi higienis, simpan di chiller 4°C" />
      </div>

      <div class="form-group">
        <label for="regDocuments">Dokumen / Izin Usaha (opsional)</label>
        <input type="text" id="regDocuments" placeholder="Mis. NIB, P-IRT, NKV, atau Surat Sehat Ternak" />
      </div>

      <button type="submit" class="btn btn-primary btn-full">Kirim Pendaftaran untuk Verifikasi</button>
    </form>
  `;

  document.getElementById("sellerRegisterForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const farmName = document.getElementById("regFarmName").value.trim();
    const city = document.getElementById("regCity").value;
    const capacity = document.getElementById("regCapacity").value.trim();
    const phone = document.getElementById("regPhone").value.trim();
    const productName = document.getElementById("regProductName").value.trim();
    const category = document.getElementById("regCategory").value;
    const price = Number(document.getElementById("regPrice").value);
    const unit = document.getElementById("regUnit").value;
    const processing = document.getElementById("regProcessing").value.trim();
    const documents = document.getElementById("regDocuments").value.trim();

    MilkSpaceStore.addRegistration({
      farmName,
      city,
      capacity,
      phone,
      productName,
      category,
      price,
      unit,
      processing,
      documents
    });

    syncFromStore();
    renderCatalog();

    el.actionModalBody.innerHTML = `
      <span class="pill-tag">MENUNGGU VERIFIKASI ADMIN</span>
      <h3 class="detail-title" id="actionModalTitle">Pendaftaran Berhasil Dikirim!</h3>
      <p style="margin:0 0 14px;font-size:0.92rem;color:var(--text-muted);">
        Usaha <strong>${farmName}</strong> (${city}) beserta produk <strong>${productName}</strong> telah masuk ke antrean verifikasi Admin MilkSpace.
      </p>
      <div class="detail-section-box">
        <h4>Langkah Berikutnya</h4>
        <p style="margin:0;font-size:0.86rem;color:var(--text-main);">
          Produk baru akan tampil di katalog publik setelah Admin menyetujuinya. Anda dapat langsung meninjau &amp; memverifikasinya melalui Halaman Admin.
        </p>
      </div>
      <div class="modal-actions">
        <a href="admin.html" class="btn btn-primary">Buka Halaman Admin Verifikasi →</a>
        <button type="button" class="btn btn-outline" id="closeSubmittedBtn">Tutup</button>
      </div>
    `;

    document.getElementById("closeSubmittedBtn").addEventListener("click", () => {
      closeModal(el.actionModal);
    });
    showToast(`"${productName}" berhasil didaftarkan & menunggu verifikasi Admin.`);
  });

  openModal(el.actionModal);
}

function openBusinessModelModal() {
  el.actionModalBody.innerHTML = `
    <span class="pill-tag">KEMITRAAN &amp; PENDAFTARAN B2B</span>
    <h3 class="detail-title" id="actionModalTitle">Daftar Pasokan B2B (Kafe, Resto &amp; UMKM)</h3>
    <p style="margin:0 0 14px;font-size:0.88rem;color:var(--text-muted);">
      Ajukan kebutuhan pasokan susu atau olahan rutin untuk bisnis Anda. Data pendaftar B2B akan langsung diproses oleh Admin MilkSpace.
    </p>
    <div class="detail-section-box" style="margin-bottom:14px;">
      <h4>Model Bisnis MilkSpace</h4>
      <ul style="margin:0;padding-left:18px;display:grid;gap:4px;font-size:0.82rem;color:var(--text-muted);">
        <li><strong>Kemitraan B2B:</strong> Pasokan rutin koperasi/peternak ke kafe, restoran &amp; bakery.</li>
        <li><strong>Langganan &amp; Promosi Unggulan:</strong> Fitur visibilitas tambahan bagi penjual terverifikasi.</li>
      </ul>
    </div>
    <form id="b2bRegisterForm">
      <div class="form-row">
        <div class="form-group">
          <label for="b2bBizName">Nama Usaha / Kafe / Resto</label>
          <input type="text" id="b2bBizName" required placeholder="Contoh: Kopi Nusantara Semarang" />
        </div>
        <div class="form-group">
          <label for="b2bPicName">Nama Penanggung Jawab</label>
          <input type="text" id="b2bPicName" required placeholder="Contoh: Andi" />
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label for="b2bType">Jenis Usaha</label>
          <select id="b2bType">
            <option value="Kafe / Coffee Shop">Kafe / Coffee Shop</option>
            <option value="Restoran / Hotel">Restoran / Hotel</option>
            <option value="Bakery / UMKM Kuliner">Bakery / UMKM Kuliner</option>
            <option value="Distributor / Reseller">Distributor / Reseller</option>
          </select>
        </div>
        <div class="form-group">
          <label for="b2bCity">Kota</label>
          <select id="b2bCity">
            <option value="Semarang">Semarang</option>
            <option value="Bogor">Bogor</option>
            <option value="Depok">Depok</option>
            <option value="Bandung">Bandung</option>
            <option value="Boyolali">Boyolali</option>
            <option value="Malang">Malang</option>
          </select>
        </div>
      </div>
      <div class="form-group">
        <label for="b2bPhone">Nomor WhatsApp</label>
        <input type="text" id="b2bPhone" required placeholder="0812xxxxxxxx" />
      </div>
      <div class="form-group">
        <label for="b2bNeed">Kebutuhan Produk &amp; Volume Rutin</label>
        <textarea id="b2bNeed" rows="2" required placeholder="Mis. 40 liter susu segar/minggu untuk espresso & latte"></textarea>
      </div>
      <div class="modal-actions" style="margin-top:10px;">
        <button type="submit" class="btn btn-primary" style="flex:1;">Daftar Mitra B2B</button>
        <button type="button" class="btn btn-outline" id="closeBizModalBtn">Batal</button>
      </div>
    </form>
  `;

  document.getElementById("b2bRegisterForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const businessName = document.getElementById("b2bBizName").value.trim();
    const picName = document.getElementById("b2bPicName").value.trim();
    const businessType = document.getElementById("b2bType").value;
    const city = document.getElementById("b2bCity").value;
    const phone = document.getElementById("b2bPhone").value.trim();
    const needSummary = document.getElementById("b2bNeed").value.trim();

    MilkSpaceStore.addB2BRequest({
      businessName,
      picName,
      businessType,
      city,
      phone,
      needSummary
    });

    syncFromStore();

    el.actionModalBody.innerHTML = `
      <span class="pill-tag">PENDAFTARAN B2B TERCATAT</span>
      <h3 class="detail-title" id="actionModalTitle">Permintaan B2B Berhasil Dikirim!</h3>
      <p style="margin:0 0 14px;font-size:0.9rem;color:var(--text-muted);">
        Pendaftaran B2B atas nama <strong>${businessName}</strong> (${city}) telah dicatat dan dapat ditinjau oleh Admin pada daftar pendaftar B2B.
      </p>
      <div class="modal-actions">
        <a href="admin.html#b2b" class="btn btn-primary">Lihat di Halaman Admin →</a>
        <button type="button" class="btn btn-outline" id="closeB2bSuccessBtn">Tutup</button>
      </div>
    `;

    document.getElementById("closeB2bSuccessBtn").addEventListener("click", () => {
      closeModal(el.actionModal);
    });
    showToast(`Pendaftaran B2B "${businessName}" berhasil dikirim ke Admin!`);
  });

  document.getElementById("closeBizModalBtn").addEventListener("click", () => {
    closeModal(el.actionModal);
  });

  openModal(el.actionModal);
}

function openModal(modal) {
  modal.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeModal(modal) {
  modal.hidden = true;
  document.body.style.overflow = "";
}

function showToast(message) {
  el.toast.textContent = message;
  el.toast.hidden = false;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    el.toast.hidden = true;
  }, 4000);
}

function setView(viewName) {
  state.view = viewName;
  document.querySelectorAll(".switch-btn").forEach((btn) => {
    const active = btn.dataset.view === viewName;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", String(active));
  });
  renderCatalog();
}

function resetFilters() {
  state.search = "";
  state.category = "all";
  state.location = "all";
  state.sort = "nearest";
  el.heroSearchInput.value = "";
  el.categoryFilter.value = "all";
  el.locationFilter.value = "all";
  el.sortFilter.value = "nearest";
  renderCatalog();
}

function initEvents() {
  el.heroSearchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    state.search = el.heroSearchInput.value;
    setView("products");
    document.getElementById("jelajahi").scrollIntoView({ behavior: "smooth" });
  });

  el.heroSearchInput.addEventListener("input", () => {
    state.search = el.heroSearchInput.value;
    renderCatalog();
  });

  el.categoryFilter.addEventListener("change", () => {
    state.category = el.categoryFilter.value;
    renderCatalog();
  });

  el.locationFilter.addEventListener("change", () => {
    state.location = el.locationFilter.value;
    renderCatalog();
  });

  el.sortFilter.addEventListener("change", () => {
    state.sort = el.sortFilter.value;
    renderCatalog();
  });

  el.resetFiltersBtn.addEventListener("click", resetFilters);

  document.querySelectorAll(".switch-btn").forEach((btn) => {
    btn.addEventListener("click", () => setView(btn.dataset.view));
  });

  document.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      resetFilters();
      if (chip.dataset.filterLocation) {
        state.location = chip.dataset.filterLocation;
        el.locationFilter.value = chip.dataset.filterLocation;
      }
      if (chip.dataset.filterCategory) {
        state.category = chip.dataset.filterCategory;
        el.categoryFilter.value = chip.dataset.filterCategory;
      }
      if (chip.dataset.filterSearch) {
        state.search = chip.dataset.filterSearch;
        el.heroSearchInput.value = chip.dataset.filterSearch;
      }
      setView("products");
      document.getElementById("jelajahi").scrollIntoView({ behavior: "smooth" });
    });
  });

  document.getElementById("openFarmersTabBtn").addEventListener("click", () => {
    setView("farmers");
  });

  ["btnRegisterSeller", "btnRegisterSellerMobile", "btnRegisterSellerBanner"].forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener("click", openSellerRegistrationModal);
  });

  ["btnDemoModal", "btnDemoModalMobile", "btnBusinessModel"].forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener("click", openBusinessModelModal);
  });

  el.closeDetailModal.addEventListener("click", () => closeModal(el.detailModal));
  el.closeActionModal.addEventListener("click", () => closeModal(el.actionModal));

  [el.detailModal, el.actionModal].forEach((modal) => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal(modal);
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!el.detailModal.hidden) closeModal(el.detailModal);
      if (!el.actionModal.hidden) closeModal(el.actionModal);
    }
  });

  el.mobileMenuBtn.addEventListener("click", () => {
    const isHidden = el.mobileNav.hidden;
    el.mobileNav.hidden = !isHidden;
    el.mobileMenuBtn.setAttribute("aria-expanded", String(isHidden));
  });

  el.mobileNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      el.mobileNav.hidden = true;
      el.mobileMenuBtn.setAttribute("aria-expanded", "false");
    });
  });

  document.getElementById("contactForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("contactName").value.trim();
    const role = document.getElementById("contactRole").value;
    const city = document.getElementById("contactCity").value.trim();
    const phone = document.getElementById("contactWhatsApp").value.trim();
    const needSummary = document.getElementById("contactMessage").value.trim();

    if (role.includes("Kafe") || role.includes("Restoran")) {
      MilkSpaceStore.addB2BRequest({
        businessName: name,
        picName: name,
        businessType: role,
        city,
        phone,
        needSummary
      });
      syncFromStore();
    }

    e.target.reset();
    showToast(`Terima kasih ${name}! Permintaan Anda telah diterima tim MilkSpace.`);
  });

  window.addEventListener("storage", (e) => {
    if (e.key === MilkSpaceStore.STORAGE_KEY) {
      syncFromStore();
      renderFeaturedFarmers();
      renderCatalog();
    }
  });
}

updateAdminBadges();
renderFeaturedFarmers();
renderCatalog();
initEvents();

