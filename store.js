(function (global) {
  const STORAGE_KEY = "milkspace_db_v1";

  const DEFAULT_FARMERS = [
    {
      id: "koperasi-sejahtera",
      name: "Koperasi Sejahtera",
      initials: "KS",
      city: "Bogor",
      area: "Cisarua, Kabupaten Bogor",
      distanceKm: 4.2,
      capacity: "420 liter / hari",
      verified: "Terverifikasi NKV & Dinas Peternakan",
      targetBuyers: "Rumah Tangga, Kafe & Reseller",
      whatsapp: "6281234560001",
      description: "Koperasi peternak sapi perah rakyat dataran tinggi Bogor dengan pemeriksaan kualitas harian sebelum distribusi.",
      documents: "Sertifikat NKV, Uji Berat Jenis Susu Harian, Izin Usaha Koperasi",
      status: "approved"
    },
    {
      id: "dapur-susu-nusa",
      name: "Dapur Susu Nusa",
      initials: "DN",
      city: "Depok",
      area: "Beji, Kota Depok",
      distanceKm: 6.5,
      capacity: "180 botol / hari",
      verified: "Terverifikasi P-IRT & Halal UMKM",
      targetBuyers: "Konsumen Rumah Tangga & Toko Sehat",
      whatsapp: "6281234560002",
      description: "UMKM olahan susu fermentasi menggunakan buah segar lokal tanpa pengawet buatan.",
      documents: "P-IRT Dinkes, Sertifikat Halal, Uji Kadaluarsa Produk",
      status: "approved"
    },
    {
      id: "susu-lestari-farm",
      name: "Susu Lestari Farm",
      initials: "SL",
      city: "Bandung",
      area: "Lembang, Bandung Barat",
      distanceKm: 8.1,
      capacity: "260 liter / hari",
      verified: "Terverifikasi NKV & BPOM MD",
      targetBuyers: "Restoran, Bakery & Pecinta Keju",
      whatsapp: "6281234560003",
      description: "Peternakan dan rumah produksi keju artisan serta cultured butter dari sapi perah Friesian Holstein.",
      documents: "NKV Level 2, Izin Edar Olahan Susu, Catatan Cold-Chain",
      status: "approved"
    },
    {
      id: "peternakan-gunungpati",
      name: "Peternakan Gunungpati",
      initials: "PG",
      city: "Semarang",
      area: "Gunungpati, Kota Semarang",
      distanceKm: 2.8,
      capacity: "350 liter / hari",
      verified: "Terverifikasi Dinas Pertanian Semarang",
      targetBuyers: "Rumah Tangga & Kafe di Semarang",
      whatsapp: "6281234560004",
      description: "Peternakan sapi perah pinggiran Semarang yang melayani pengiriman susu segar pagi dan sore langsung ke pembeli.",
      documents: "Surat Keterangan Kesehatan Hewan, Izin Usaha Mikro, Uji Kualitas Harian",
      status: "approved"
    },
    {
      id: "koperasi-boyolali",
      name: "Koperasi Susu Boyolali",
      initials: "KB",
      city: "Boyolali",
      area: "Cepogo, Boyolali",
      distanceKm: 11.4,
      capacity: "1.200 liter / hari",
      verified: "Terverifikasi NKV & Koperasi Prima",
      targetBuyers: "Kafe, Restoran, Pabrik Roti (B2B)",
      whatsapp: "6281234560005",
      description: "Pemasok susu segar dan susu pasteurisasi skala grosir dengan armada berpendingin untuk area Jawa Tengah.",
      documents: "NKV, Uji TPC/Mikrobiologi Berkala, Kontrak Pasokan B2B",
      status: "approved"
    },
    {
      id: "lembah-hijau-malang",
      name: "Peternakan Lembah Hijau",
      initials: "LH",
      city: "Malang",
      area: "Batu, Malang",
      distanceKm: 9.7,
      capacity: "300 liter / hari",
      verified: "Terverifikasi NKV & Halal",
      targetBuyers: "Restoran, Kafe & Rumah Tangga",
      whatsapp: "6281234560006",
      description: "Produsen susu segar dan keju mozzarella lokal berkualitas tinggi untuk kebutuhan kuliner.",
      documents: "Sertifikat NKV, Sertifikat Halal, Standar Higienis Pemerahan",
      status: "approved"
    },
    {
      id: "peternakan-sari-alam",
      name: "Peternakan Sari Alam",
      initials: "SA",
      city: "Semarang",
      area: "Ungaran Barat, Kab. Semarang",
      distanceKm: 5.1,
      capacity: "210 liter / hari",
      verified: "Menunggu Verifikasi Admin",
      targetBuyers: "Rumah Tangga & Kafe",
      whatsapp: "6281390001122",
      description: "Peternakan sapi perah lereng Ungaran yang baru mendaftarkan pasokan susu segar pagi.",
      documents: "NIB UMKM, Surat Keterangan Sehat Ternak",
      status: "pending"
    },
    {
      id: "umkm-segar-jaya",
      name: "UMKM Segar Jaya",
      initials: "SJ",
      city: "Boyolali",
      area: "Mojosongo, Boyolali",
      distanceKm: 7.4,
      capacity: "150 botol / hari",
      verified: "Menunggu Verifikasi Admin",
      targetBuyers: "Konsumen Rumah Tangga & Toko Oleh-oleh",
      whatsapp: "6281390003344",
      description: "Produsen olahan yoghurt buah lokal dan kefir susu sapi tanpa pemanis buatan.",
      documents: "Sertifikat P-IRT, Sertifikat Halal",
      status: "pending"
    }
  ];

  const DEFAULT_PRODUCTS = [
    {
      id: 1,
      name: "Susu sapi segar",
      category: "Susu Segar",
      farmerId: "koperasi-sejahtera",
      price: 18000,
      wholesalePrice: "Rp 15.000 / liter (min. 20 L)",
      unit: "/ liter",
      rating: "4.9",
      badge: "TERLARIS",
      theme: "cream",
      iconType: "bottle",
      labelText: "SUSU SEGAR",
      processing: "Pemerahan higienis & penyaringan bertingkat (belum dipanaskan)",
      storage: "Simpan suhu 2°C – 4°C, tahan 2–3 hari sebelum direbus",
      productionDate: "Diperah pagi ini (Fresh harian)",
      shipping: "Kurir berpendingin / ambil di lokasi (< 15 km)",
      status: "approved",
      submittedAt: "2026-12-01 07:30",
      adminNote: "Lolos cek kualitas & dokumen NKV."
    },
    {
      id: 2,
      name: "Yoghurt stroberi",
      category: "Yoghurt",
      farmerId: "dapur-susu-nusa",
      price: 25000,
      wholesalePrice: "Rp 21.500 / botol (min. 15 botol)",
      unit: "/ botol",
      rating: "4.8",
      badge: "",
      theme: "blush",
      iconType: "yoghurt",
      labelText: "YOGHURT",
      processing: "Fermentasi kultur probiotik hidup 12 jam + buah stroberi asli",
      storage: "Wajib kulkas 4°C, tahan hingga 10 hari",
      productionDate: "Produksi batch 1 hari lalu",
      shipping: "Ice gel pack instan dalam kota",
      status: "approved",
      submittedAt: "2026-12-01 09:15",
      adminNote: "Dokumen P-IRT & Halal terkonfirmasi."
    },
    {
      id: 3,
      name: "Keju artisan",
      category: "Keju",
      farmerId: "susu-lestari-farm",
      price: 42000,
      wholesalePrice: "Rp 37.000 / 250 g (min. 10 pack)",
      unit: "/ 250 g",
      rating: "5.0",
      badge: "",
      theme: "sage",
      iconType: "cheese",
      labelText: "KEJU",
      processing: "Aging alami 21 hari dari susu sapi murni tanpa pengawet",
      storage: "Chiller 2°C – 6°C, tahan 3 minggu dalam kemasan vakum",
      productionDate: "Dikemas vakum minggu ini",
      shipping: "Pengiriman berpendingin antar kota Jawa",
      status: "approved",
      submittedAt: "2026-12-01 10:00",
      adminNote: "BPOM MD & cold-chain valid."
    },
    {
      id: 4,
      name: "Susu sapi segar murni",
      category: "Susu Segar",
      farmerId: "peternakan-gunungpati",
      price: 17500,
      wholesalePrice: "Rp 14.500 / liter (langganan kafe)",
      unit: "/ liter",
      rating: "4.9",
      badge: "TERDEKAT",
      theme: "cream",
      iconType: "bottle",
      labelText: "MURNI",
      processing: "Susu murni hasil perah pagi, tanpa campuran air atau gula",
      storage: "Chiller 4°C, segera rebus sebelum konsumsi langsung",
      productionDate: "Diperah pukul 05.30 WIB hari ini",
      shipping: "Antar langsung area Semarang (< 10 km)",
      status: "approved",
      submittedAt: "2026-12-02 06:45",
      adminNote: "Terverifikasi Dinas Pertanian Semarang."
    },
    {
      id: 5,
      name: "Susu pasteurisasi original",
      category: "Susu Pasteurisasi",
      farmerId: "peternakan-gunungpati",
      price: 22000,
      wholesalePrice: "Rp 19.000 / liter (min. 10 L)",
      unit: "/ liter",
      rating: "4.8",
      badge: "",
      theme: "sage",
      iconType: "pasteurized",
      labelText: "PASTEUR",
      processing: "Pasteurisasi LTLT 63°C selama 30 menit menjaga nutrisi & rasa creamy",
      storage: "Wajib dingin 2°C – 4°C, siap minum hingga 5 hari",
      productionDate: "Diproduksi setiap Senin–Sabtu",
      shipping: "Kurir instan berinsulasi area Semarang",
      status: "approved",
      submittedAt: "2026-12-02 08:20",
      adminNote: "Standar pasteurisasi sesuai."
    },
    {
      id: 6,
      name: "Kefir susu sapi probiotik",
      category: "Kefir & Olahan",
      farmerId: "koperasi-boyolali",
      price: 30000,
      wholesalePrice: "Rp 26.000 / 500 ml (min. 12 botol)",
      unit: "/ 500 ml",
      rating: "4.9",
      badge: "",
      theme: "cream",
      iconType: "bottle",
      labelText: "KEFIR",
      processing: "Fermentasi bibit kefir grains alami 24 jam, kaya probiotik",
      storage: "Simpan suhu 4°C, tahan 14 hari",
      productionDate: "Batch segar mingguan",
      shipping: "Box berpendingin ke Semarang, Solo & Jogja",
      status: "approved",
      submittedAt: "2026-12-02 11:10",
      adminNote: "Lolos inspeksi koperasi."
    },
    {
      id: 7,
      name: "Greek yoghurt plain",
      category: "Yoghurt",
      farmerId: "susu-lestari-farm",
      price: 35000,
      wholesalePrice: "Rp 31.000 / 300 g (min. 10 cup)",
      unit: "/ 300 g",
      rating: "4.9",
      badge: "",
      theme: "blush",
      iconType: "yoghurt",
      labelText: "GREEK",
      processing: "Disaring 2x untuk tekstur kental tinggi protein tanpa gula tambahan",
      storage: "Chiller 4°C, tahan 10 hari",
      productionDate: "Produksi 2 hari lalu",
      shipping: "Kurir berpendingin Bandung & Jabodetabek",
      status: "approved",
      submittedAt: "2026-12-02 14:00",
      adminNote: "Terverifikasi."
    },
    {
      id: 8,
      name: "Keju mozzarella lokal",
      category: "Keju",
      farmerId: "lembah-hijau-malang",
      price: 48000,
      wholesalePrice: "Rp 42.000 / 250 g (min. 12 blok)",
      unit: "/ 250 g",
      rating: "4.7",
      badge: "",
      theme: "sage",
      iconType: "cheese",
      labelText: "MOZZA",
      processing: "Pasta filata tradisional dari susu segar Batu Malang, mudah meleleh",
      storage: "Chiller 2°C – 4°C atau freezer untuk simpan 2 bulan",
      productionDate: "Diproduksi 3 hari lalu",
      shipping: "Pengiriman vacuum + thermal pack",
      status: "approved",
      submittedAt: "2026-12-03 09:00",
      adminNote: "Terverifikasi NKV & Halal."
    },
    {
      id: 9,
      name: "Susu segar khusus kafe (B2B)",
      category: "Susu Segar",
      farmerId: "koperasi-boyolali",
      price: 15500,
      wholesalePrice: "Rp 14.200 / liter (kontrak > 50 L/minggu)",
      unit: "/ liter",
      rating: "5.0",
      badge: "GROSIR B2B",
      theme: "cream",
      iconType: "pasteurized",
      labelText: "KAFE B2B",
      processing: "Kadar lemak stabil (3.8%–4.2%) ideal untuk latte & foaming kopi",
      storage: "Tangki pendingin 4°C hingga pengantaran pagi",
      productionDate: "Jadwal rutin setiap pagi",
      shipping: "Armada pendingin langsung ke kafe/resto",
      status: "approved",
      submittedAt: "2026-12-03 10:30",
      adminNote: "Pemasok B2B unggulan."
    },
    {
      id: 10,
      name: "Yoghurt mangga madu",
      category: "Yoghurt",
      farmerId: "dapur-susu-nusa",
      price: 26000,
      wholesalePrice: "Rp 22.500 / botol (min. 15 botol)",
      unit: "/ botol",
      rating: "4.8",
      badge: "",
      theme: "blush",
      iconType: "yoghurt",
      labelText: "MANGGA",
      processing: "Susu pasteurisasi fermentasi dipadu pure mangga gedong & madu",
      storage: "Kulkas 4°C, tahan 9 hari",
      productionDate: "Produksi harian",
      shipping: "Same-day delivery Jabodetabek",
      status: "approved",
      submittedAt: "2026-12-03 13:45",
      adminNote: "Terverifikasi."
    },
    {
      id: 11,
      name: "Mentega susu (Cultured butter)",
      category: "Kefir & Olahan",
      farmerId: "susu-lestari-farm",
      price: 55000,
      wholesalePrice: "Rp 49.000 / 200 g (min. 8 pack)",
      unit: "/ 200 g",
      rating: "4.9",
      badge: "",
      theme: "sage",
      iconType: "cheese",
      labelText: "BUTTER",
      processing: "Krim susu sapi difermentasi 48 jam lalu diaduk perlahan",
      storage: "Chiller 4°C (3 minggu) atau freezer (3 bulan)",
      productionDate: "Batch terbaru minggu ini",
      shipping: "Thermal box dengan ice gel",
      status: "approved",
      submittedAt: "2026-12-03 15:20",
      adminNote: "Terverifikasi."
    },
    {
      id: 12,
      name: "Susu pasteurisasi cokelat",
      category: "Susu Pasteurisasi",
      farmerId: "peternakan-gunungpati",
      price: 24000,
      wholesalePrice: "Rp 20.500 / liter (min. 10 L)",
      unit: "/ liter",
      rating: "4.8",
      badge: "",
      theme: "cream",
      iconType: "pasteurized",
      labelText: "COKELAT",
      processing: "Susu pasteurisasi dengan kakao asli dan gula aren cair",
      storage: "Simpan 2°C – 4°C, tahan 5 hari",
      productionDate: "Diproduksi pagi ini",
      shipping: "Antar cepat area Semarang",
      status: "approved",
      submittedAt: "2026-12-04 07:10",
      adminNote: "Terverifikasi."
    },
    {
      id: 13,
      name: "Susu segar sapi perah Ungaran",
      category: "Susu Segar",
      farmerId: "peternakan-sari-alam",
      price: 17000,
      wholesalePrice: "Rp 14.500 / liter (min. 15 L)",
      unit: "/ liter",
      rating: "4.8",
      badge: "BARU DAFTAR",
      theme: "cream",
      iconType: "bottle",
      labelText: "UNGARAN",
      processing: "Perah pagi higienis & pendinginan cepat cooling unit 4°C",
      storage: "Wajib simpan di kulkas 2°C – 4°C",
      productionDate: "Diperah pukul 05.00 WIB",
      shipping: "Antar langsung Ungaran & Semarang Selatan",
      status: "pending",
      submittedAt: "2026-12-04 14:15",
      adminNote: ""
    },
    {
      id: 14,
      name: "Yoghurt leci probiotik",
      category: "Yoghurt",
      farmerId: "umkm-segar-jaya",
      price: 23000,
      wholesalePrice: "Rp 19.500 / botol (min. 20 botol)",
      unit: "/ botol",
      rating: "4.9",
      badge: "BARU DAFTAR",
      theme: "blush",
      iconType: "yoghurt",
      labelText: "LECI",
      processing: "Susu sapi lokal difermentasi kultur Lactobacillus + ekstrak leci",
      storage: "Simpan suhu 4°C, tahan hingga 10 hari",
      productionDate: "Produksi harian",
      shipping: "Thermal pack area Boyolali, Solo & Semarang",
      status: "pending",
      submittedAt: "2026-12-04 15:50",
      adminNote: ""
    }
  ];

  const DEFAULT_B2B = [
    {
      id: "b2b-101",
      businessName: "Kopi Senja Semarang",
      picName: "Raka Pratama",
      businessType: "Kafe / Coffee Shop",
      city: "Semarang",
      phone: "081228889900",
      needSummary: "Pasokan rutin Susu Segar Khusus Kafe (35 liter setiap 2 hari sekali)",
      submittedAt: "2026-12-04 10:20",
      status: "pending",
      adminNote: ""
    },
    {
      id: "b2b-102",
      businessName: "Dapur Pasta & Bakery Nusantara",
      picName: "Sinta Wijaya",
      businessType: "Restoran / Bakery",
      city: "Bandung",
      phone: "081322114455",
      needSummary: "Kebutuhan Keju Mozzarella 15 kg/minggu dan Cultured Butter 8 kg/minggu",
      submittedAt: "2026-12-03 16:40",
      status: "approved",
      adminNote: "Sudah dihubungkan dengan Susu Lestari Farm & Lembah Hijau."
    }
  ];

  function cloneDefaults() {
    return {
      farmers: JSON.parse(JSON.stringify(DEFAULT_FARMERS)),
      products: JSON.parse(JSON.stringify(DEFAULT_PRODUCTS)),
      b2bRequests: JSON.parse(JSON.stringify(DEFAULT_B2B))
    };
  }

  function getState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seed = cloneDefaults();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
        return seed;
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed.farmers) || !Array.isArray(parsed.products)) {
        const seed = cloneDefaults();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
        return seed;
      }
      if (!Array.isArray(parsed.b2bRequests)) {
        parsed.b2bRequests = JSON.parse(JSON.stringify(DEFAULT_B2B));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      }
      return parsed;
    } catch (err) {
      return cloneDefaults();
    }
  }

  function saveState(nextState) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch (err) {
      // Fallback safely if storage is unavailable
    }
    return nextState;
  }

  function resetDemo() {
    const seed = cloneDefaults();
    saveState(seed);
    return seed;
  }

  function getCategoryVisuals(category) {
    if (category === "Yoghurt") {
      return { theme: "blush", iconType: "yoghurt", labelText: "YOGHURT" };
    }
    if (category === "Keju") {
      return { theme: "sage", iconType: "cheese", labelText: "KEJU" };
    }
    if (category === "Susu Pasteurisasi") {
      return { theme: "sage", iconType: "pasteurized", labelText: "PASTEUR" };
    }
    if (category === "Kefir & Olahan") {
      return { theme: "cream", iconType: "bottle", labelText: "OLAHAN" };
    }
    return { theme: "cream", iconType: "bottle", labelText: "SUSU SEGAR" };
  }

  function formatNow() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function addRegistration(payload) {
    const state = getState();
    const farmerId = "seller-" + Date.now();
    const cleanPhone = String(payload.phone || "").replace(/[^0-9]/g, "");
    const whatsapp = cleanPhone.startsWith("0")
      ? "62" + cleanPhone.slice(1)
      : cleanPhone || "6281234567890";

    const newFarmer = {
      id: farmerId,
      name: payload.farmName,
      initials: payload.farmName.slice(0, 2).toUpperCase(),
      city: payload.city,
      area: payload.area || `Area ${payload.city}`,
      distanceKm: 3.5,
      capacity: payload.capacity,
      verified: "Menunggu Verifikasi Admin",
      targetBuyers: payload.targetBuyers || "Rumah Tangga & UMKM",
      whatsapp,
      description: `Produsen lokal dari ${payload.city} yang mendaftarkan usaha & produk melalui MilkSpace.`,
      documents: payload.documents || "Dokumen usaha diajukan untuk verifikasi",
      status: "pending"
    };

    const visuals = getCategoryVisuals(payload.category);
    const nextId = state.products.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0) + 1;

    const newProduct = {
      id: nextId,
      name: payload.productName,
      category: payload.category,
      farmerId,
      price: Number(payload.price) || 18000,
      wholesalePrice: payload.wholesalePrice || "Hubungi penjual untuk harga grosir",
      unit: payload.unit || "/ liter",
      rating: "4.9",
      badge: "BARU DAFTAR",
      theme: visuals.theme,
      iconType: visuals.iconType,
      labelText: visuals.labelText,
      processing: payload.processing || "Pemerahan & penanganan higienis",
      storage: payload.storage || "Simpan di lemari pendingin suhu 2°C – 4°C",
      productionDate: payload.productionDate || "Produksi harian terbaru",
      shipping: payload.shipping || `Antar area ${payload.city} & sekitar`,
      status: "pending",
      submittedAt: formatNow(),
      adminNote: ""
    };

    state.farmers.unshift(newFarmer);
    state.products.unshift(newProduct);
    saveState(state);

    return { farmer: newFarmer, product: newProduct };
  }

  function updateProductStatus(productId, nextStatus, adminNote) {
    const state = getState();
    const product = state.products.find((p) => p.id === Number(productId));
    if (!product) return state;

    product.status = nextStatus;
    if (typeof adminNote === "string") {
      product.adminNote = adminNote.trim();
    }

    if (nextStatus === "approved") {
      if (product.badge === "BARU DAFTAR") {
        product.badge = "TERVERIFIKASI";
      }
      const farmer = state.farmers.find((f) => f.id === product.farmerId);
      if (farmer) {
        farmer.status = "approved";
        if (farmer.verified === "Menunggu Verifikasi Admin") {
          farmer.verified = "Terverifikasi Admin MilkSpace";
        }
      }
    } else if (nextStatus === "rejected") {
      const farmer = state.farmers.find((f) => f.id === product.farmerId);
      const hasOtherApproved = state.products.some(
        (p) => p.farmerId === product.farmerId && p.id !== product.id && p.status === "approved"
      );
      if (farmer && !hasOtherApproved && farmer.verified.includes("Verifikasi")) {
        farmer.status = "pending";
      }
    }

    saveState(state);
    return state;
  }

  function updateFarmerStatus(farmerId, nextStatus) {
    const state = getState();
    const farmer = state.farmers.find((f) => f.id === farmerId);
    if (!farmer) return state;

    farmer.status = nextStatus;
    if (nextStatus === "approved") {
      if (farmer.verified.includes("Menunggu") || farmer.verified.includes("Ditolak")) {
        farmer.verified = "Terverifikasi Admin MilkSpace";
      }
    } else if (nextStatus === "rejected") {
      farmer.verified = "Ditolak / Perlu Revisi Dokumen";
    } else {
      farmer.verified = "Menunggu Verifikasi Admin";
    }
    saveState(state);
    return state;
  }

  function addB2BRequest(payload) {
    const state = getState();
    const entry = {
      id: "b2b-" + Date.now(),
      businessName: payload.businessName,
      picName: payload.picName || payload.businessName,
      businessType: payload.businessType || "Kafe / Restoran / UMKM Kuliner",
      city: payload.city || "Semarang",
      phone: payload.phone,
      needSummary: payload.needSummary,
      submittedAt: formatNow(),
      status: "pending",
      adminNote: ""
    };
    state.b2bRequests.unshift(entry);
    saveState(state);
    return entry;
  }

  function updateB2BStatus(b2bId, nextStatus, adminNote) {
    const state = getState();
    const entry = state.b2bRequests.find((b) => b.id === b2bId);
    if (!entry) return state;
    entry.status = nextStatus;
    if (typeof adminNote === "string") {
      entry.adminNote = adminNote.trim();
    }
    saveState(state);
    return state;
  }

  function deleteProduct(productId) {
    const state = getState();
    state.products = state.products.filter((p) => p.id !== Number(productId));
    saveState(state);
    return state;
  }

  function formatRupiah(amount) {
    return "Rp " + Number(amount || 0).toLocaleString("id-ID");
  }

  function getProductIllustration(type, labelText) {
    if (type === "bottle" || type === "pasteurized") {
      const capColor = type === "pasteurized" ? "#1F613B" : "#D6E8D8";
      return `
        <svg width="110" height="110" viewBox="0 0 110 110" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <ellipse cx="55" cy="92" rx="32" ry="8" fill="rgba(255,255,255,0.65)" />
          <rect x="42" y="16" width="26" height="10" rx="3" fill="${capColor}" />
          <path d="M41 26H69L74 40V84C74 88.4 70.4 92 66 92H44C39.6 92 36 88.4 36 84V40L41 26Z" fill="#FFFFFF" />
          <rect x="40" y="48" width="30" height="24" rx="5" fill="#F2F7F2" />
          <text x="55" y="63" text-anchor="middle" fill="#164A2C" font-size="7.5" font-weight="800" font-family="Plus Jakarta Sans, sans-serif">${labelText}</text>
        </svg>
      `;
    }

    if (type === "yoghurt") {
      return `
        <svg width="110" height="110" viewBox="0 0 110 110" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <ellipse cx="55" cy="84" rx="34" ry="8" fill="#FFFFFF" />
          <circle cx="55" cy="54" r="22" fill="#FFFFFF" />
          <circle cx="55" cy="54" r="14" fill="#F5E5E3" />
          <text x="55" y="88" text-anchor="middle" fill="#8C4943" font-size="7" font-weight="800" font-family="Plus Jakarta Sans, sans-serif">${labelText}</text>
        </svg>
      `;
    }

    return `
      <svg width="120" height="110" viewBox="0 0 120 110" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="18" y="34" width="84" height="48" rx="6" fill="#EBD06D" />
        <rect x="18" y="34" width="84" height="14" rx="4" fill="#E2C050" />
        <circle cx="84" cy="64" r="5" fill="#D4B040" />
        <circle cx="70" cy="72" r="3.5" fill="#D4B040" />
        <text x="44" y="66" text-anchor="middle" fill="#5D4407" font-size="11" font-weight="800" font-family="Plus Jakarta Sans, sans-serif">${labelText}</text>
      </svg>
    `;
  }

  global.MilkSpaceStore = {
    STORAGE_KEY,
    getState,
    saveState,
    resetDemo,
    addRegistration,
    updateProductStatus,
    updateFarmerStatus,
    addB2BRequest,
    updateB2BStatus,
    deleteProduct,
    formatRupiah,
    getProductIllustration
  };
})(window);

