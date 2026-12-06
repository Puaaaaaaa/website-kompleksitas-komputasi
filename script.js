const $ = id => document.getElementById(id);

/* Menu Mobile Responsif */
const menuBtn = $("menu-btn");
const navMenu = $("nav-menu");

function closeMenu() {
  navMenu.classList.remove("open");
  menuBtn.setAttribute("aria-expanded", "false");
  menuBtn.textContent = "☰";
}

menuBtn.onclick = e => {
  e.stopPropagation();
  const isOpen = navMenu.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", isOpen);
  menuBtn.textContent = isOpen ? "✕" : "☰";
};

navMenu.querySelectorAll("a").forEach(link => {
  link.onclick = () => closeMenu();
});

document.addEventListener("click", e => {
  if (!navMenu.contains(e.target) && e.target !== menuBtn) {
    closeMenu();
  }
});

addEventListener("resize", () => {
  if (window.innerWidth > 600) closeMenu();
  draw();
});

/* Tema Terang / Gelap */
const th = $("th");
th.onclick = () => {
  const d = document.documentElement;
  const dark = matchMedia("(prefers-color-scheme:dark)").matches;
  const cur = d.dataset.theme || (dark ? "dark" : "light");
  d.dataset.theme = cur === "dark" ? "light" : "dark";
  syncAnalogyColors();
  draw();
};

/* Grafik Pertumbuhan Big-O */
const F = [
  ["O(1)", n => 1, "#64748b"],
  ["O(log n)", n => Math.log2(n) || 0.1, "#16a34a"],
  ["O(n)", n => n, "#2563eb"],
  ["O(n log n)", n => n * Math.log2(n), "#0d9488"],
  ["O(n²)", n => n * n, "#d97706"],
  ["O(n³)", n => n ** 3, "#db2777"],
  ["O(2ⁿ)", n => 2 ** n, "#dc2626"]
];

function draw() {
  const n = +$("nr").value;
  $("nv").textContent = n;
  const c = $("cv");
  const r = devicePixelRatio || 1;
  const W = c.clientWidth;
  const H = c.clientHeight;
  c.width = W * r;
  c.height = H * r;

  const x = c.getContext("2d");
  x.scale(r, r);

  const mx = Math.max(...F.map(f => f[1](Math.max(n, 2))));
  const L = Math.log10(mx) + 0.2;
  const p = 30;
  const X = i => p + ((W - p - 10) * (i - 1)) / Math.max(n - 1, 1);
  const Y = v => H - 20 - ((H - 30) * Math.max(Math.log10(v) + 0.3, 0)) / (L + 0.3);

  x.strokeStyle = getComputedStyle(document.body).getPropertyValue("--bd");
  x.strokeRect(p, 10, W - p - 10, H - 30);

  F.forEach(f => {
    x.strokeStyle = f[2];
    x.lineWidth = 2;
    x.beginPath();
    for (let i = 1; i <= n; i++) {
      const px = X(i);
      const py = Y(f[1](i));
      i == 1 ? x.moveTo(px, py) : x.lineTo(px, py);
    }
    x.stroke();
  });

  $("ct").innerHTML =
    "<tr>" +
    F.map(f => `<th style="color:${f[2]}">${f[0]}</th>`).join("") +
    "</tr><tr>" +
    F.map(f => `<td class="m">${Math.round(f[1](n)).toLocaleString("id-ID")}</td>`).join("") +
    "</tr>";
}

$("nr").oninput = draw;
draw();

/* Bagian 03: Lab Interaktif TBO & Kompleksitas Komputasi */
// 1. Diagram Interaktif Hierarki Chomsky
const CHOMSKY_DATA = [
  {
    badge: "Type-0: Recursively Enumerable",
    bg: "color-mix(in srgb, var(--tx) 12%, var(--sf))",
    fg: "var(--tx)",
    complexity: "Decidable vs Undecidable",
    machine: "Turing Machine (TM)",
    desc: "Memiliki pita tak terbatas. TBO memisahkan masalah decidable dari undecidable (Halting Problem), sementara Kompleksitas Komputasi membedah masalah decidable ke kelas P, NP, PSPACE, dan EXPTIME."
  },
  {
    badge: "Type-1: Context-Sensitive",
    bg: "color-mix(in srgb, #e11d48 16%, var(--sf))",
    fg: "#e11d48",
    complexity: "NSPACE(n) ⊆ PSPACE",
    machine: "Linear Bounded Automata (LBA)",
    desc: "Mesin Turing Non-Deterministik dengan panjang pita dibatasi secara linear (c · n sel). Ekuivalen dengan kelas kompleksitas ruang NSPACE(n) di dalam PSPACE."
  },
  {
    badge: "Type-2: Context-Free",
    bg: "color-mix(in srgb, var(--ac) 16%, var(--sf))",
    fg: "var(--ac)",
    complexity: "Waktu O(n³) · Kelas P",
    machine: "Pushdown Automata (PDA)",
    desc: "Dilengkapi memori tumpukan (stack) berprinsip LIFO. Pengenalan bahasa Context-Free dengan algoritma CYK membutuhkan waktu O(n³), sehingga masuk ke kelas P."
  },
  {
    badge: "Type-3: Regular",
    bg: "color-mix(in srgb, var(--ac2) 18%, var(--sf))",
    fg: "var(--ac2)",
    complexity: "O(1) Ruang · O(n) Waktu",
    machine: "Finite Automata (FA)",
    desc: "Tidak memiliki memori tambahan di luar state saat ini dan hanya membaca string satu kali dari kiri ke kanan."
  }
];

function selectChomsky(idx) {
  const d = CHOMSKY_DATA[idx];
  const badge = $("chomsky-type-badge");
  if (!badge) return;

  badge.textContent = d.badge;
  badge.style.background = d.bg;
  badge.style.color = d.fg;
  $("chomsky-complexity-badge").textContent = d.complexity;
  $("chomsky-machine").textContent = d.machine;
  $("chomsky-desc").textContent = d.desc;

  [0, 1, 2, 3].forEach(i => {
    const ring = $("ch-ring-" + i);
    if (ring) ring.style.opacity = i === idx ? "1" : "0.62";
  });
}

document.querySelectorAll(".ch-ring").forEach(ring => {
  ring.onclick = () => selectChomsky(+ring.dataset.ch);
});
selectChomsky(3);

// 2. Simulator Pita Mesin Turing (Jembatan 1)
const TM_SYMBOLS = ["1", "0", "1", "1", "0", "⊔"];
let tmHead = 0;
let tmSteps = 0;
let tmVisited = new Set([0]);

function renderTuring() {
  const tape = $("tm-tape");
  if (!tape) return;

  tape.innerHTML = TM_SYMBOLS.map((sym, i) => {
    const isHead = i === tmHead;
    const isVisited = tmVisited.has(i);
    const cls = isHead ? "head" : isVisited ? "visited" : "";
    return `<div class="tbo-tm-cell m ${cls}"><span>${sym}</span>${isHead ? "<small>▲</small>" : ""}</div>`;
  }).join("");

  $("tm-steps").textContent = `${tmSteps} langkah`;
  $("tm-cells").textContent = `${tmVisited.size} sel`;
  $("tm-state-badge").textContent = tmHead === 5 ? "state: accept" : `state: q${tmHead % 3}`;
}

if ($("tm-step-btn")) {
  $("tm-step-btn").onclick = () => {
    if (tmHead < 5) {
      tmHead += 1;
      tmSteps += 1;
      tmVisited.add(tmHead);
    }
    renderTuring();
  };
}

if ($("tm-reset-btn")) {
  $("tm-reset-btn").onclick = () => {
    tmHead = 0;
    tmSteps = 0;
    tmVisited = new Set([0]);
    renderTuring();
  };
}
renderTuring();

// 3. Kalkulator Ledakan Konversi NFA -> DFA (Jembatan 4)
const kSlider = $("k-slider");
function updateK(val) {
  const k = parseInt(val, 10);
  if (!$("k-badge")) return;
  $("k-badge").textContent = `k = ${k} state`;
  $("nfa-val").textContent = k.toLocaleString("id-ID");
  $("dfa-val").textContent = Math.pow(2, k).toLocaleString("id-ID");
}

if (kSlider) {
  kSlider.oninput = () => updateK(kSlider.value);
  updateK(5);
}

/* Bagian 04: Lab Interaktif Kelas P, NP, NP-Complete & NP-Hard */
const CLASS_INFO = {
  p: {
    badge: "Kelas P",
    badgeCls: "teal",
    tag: "Mudah Diselesaikan",
    tagCls: "pnp-sub-teal",
    title: "Polynomial Time — O(nᵏ)",
    desc: "Berisi seluruh masalah keputusan yang dapat diselesaikan oleh komputer deterministik standar (Mesin Turing Deterministik) dalam waktu polinomial. Karena mudah diselesaikan, otomatis mudah diverifikasi (P ⊆ NP).",
    examples: "Merge Sort O(n log n), Algoritma Dijkstra, Uji Bilangan Prima"
  },
  np: {
    badge: "Kelas NP",
    badgeCls: "blue",
    tag: "Mudah Diverifikasi",
    tagCls: "pnp-sub-blue",
    title: "Nondeterministic Polynomial Time",
    desc: 'Himpunan masalah keputusan yang jawaban "Ya"-nya dapat diverifikasi dalam waktu polinomial oleh komputer biasa asalkan diberikan bukti pendukung (certificate).',
    examples: "Teka-teki Sudoku n × n (verifikasi O(n²)), Pemfaktoran Bilangan Bulat"
  },
  npc: {
    badge: "Kelas NP-Complete",
    badgeCls: "neut",
    tag: "NP ∩ NP-Hard",
    tagCls: "pnp-sub-blue",
    title: "Masalah Tersulit di Dalam NP",
    desc: "Memenuhi dua syarat sekaligus: berada di dalam NP (bisa diverifikasi polinomial) dan berada di dalam NP-Hard (seluruh masalah NP dapat direduksi ke dalamnya).",
    examples: "SAT (Teorema Cook-Levin), TSP (Keputusan), Knapsack, Graph Coloring, Hamiltonian Cycle"
  },
  nphard: {
    badge: "Kelas NP-Hard",
    badgeCls: "rose",
    tag: "∀L ∈ NP, L ≤ₚ H",
    tagCls: "pnp-sub-rose",
    title: "Setidaknya Sama Sulitnya dengan Seluruh NP",
    desc: 'Tidak harus berada di dalam NP, tidak wajib berupa pertanyaan "Ya/Tidak" (bisa berupa optimasi), dan kebenaran jawabannya belum tentu dapat diverifikasi dengan cepat.',
    examples: "TSP Versi Optimasi (100 kota), Halting Problem (Undecidable, di luar NP)"
  }
};

function selectClass(key) {
  const d = CLASS_INFO[key];
  const badge = $("cls-badge");
  if (!d || !badge) return;

  badge.textContent = d.badge;
  badge.className = `pnp-badge ${d.badgeCls}`;
  const tag = $("cls-tag");
  tag.textContent = d.tag;
  tag.className = `m ${d.tagCls}`;
  $("cls-title").textContent = d.title;
  $("cls-desc").textContent = d.desc;
  $("cls-examples").textContent = d.examples;
}

document.querySelectorAll(".venn-zone").forEach(zone => {
  zone.onclick = () => selectClass(zone.dataset.cls);
});

const btnPneqNp = $("btn-pneqnp");
const btnPeqNp = $("btn-peqnp");
if (btnPneqNp && btnPeqNp) {
  btnPneqNp.onclick = () => {
    $("world-neq").removeAttribute("hidden");
    $("world-eq").setAttribute("hidden", "");
    btnPneqNp.classList.add("active");
    btnPeqNp.classList.remove("active");
    selectClass("p");
  };
  btnPeqNp.onclick = () => {
    $("world-neq").setAttribute("hidden", "");
    $("world-eq").removeAttribute("hidden");
    btnPeqNp.classList.add("active");
    btnPneqNp.classList.remove("active");
    selectClass("npc");
  };
}
selectClass("p");

// Lab Verifikasi NP: Sudoku 4x4 & Pemfaktoran
const tabSudoku = $("tab-sudoku");
const tabFactor = $("tab-factor");
if (tabSudoku && tabFactor) {
  tabSudoku.onclick = () => {
    $("panel-sudoku").removeAttribute("hidden");
    $("panel-factor").setAttribute("hidden", "");
    tabSudoku.classList.add("active");
    tabFactor.classList.remove("active");
  };
  tabFactor.onclick = () => {
    $("panel-sudoku").setAttribute("hidden", "");
    $("panel-factor").removeAttribute("hidden");
    tabFactor.classList.add("active");
    tabSudoku.classList.remove("active");
  };
}

const SUDOKU_EMPTY = [1, "", "", 4, "", 4, 1, "", "", 1, 4, "", 4, "", "", 1];
const SUDOKU_SOLVED = [1, 2, 3, 4, 3, 4, 1, 2, 2, 1, 4, 3, 4, 3, 2, 1];

function renderSudoku(cells, verified) {
  const grid = $("sudoku-grid");
  if (!grid) return;
  grid.innerHTML = cells.map(val => {
    const cls = verified ? "valid" : (val ? "given" : "");
    return `<div class="pnp-sudoku-cell ${cls}">${val || "·"}</div>`;
  }).join("");
}

if ($("btn-verify-sudoku")) {
  $("btn-verify-sudoku").onclick = () => {
    renderSudoku(SUDOKU_SOLVED, true);
    $("sudoku-status").innerHTML = `
      <span>Bukti jawaban diterima! Pemeriksaan 4 baris, 4 kolom, dan 4 kotak selesai dalam 16 langkah (<code class="m">O(n²)</code>).</span>
      <strong class="m pnp-sub-teal">Valid (Ya)</strong>
    `;
  };
}

if ($("btn-reset-sudoku")) {
  $("btn-reset-sudoku").onclick = () => {
    renderSudoku(SUDOKU_EMPTY, false);
    $("sudoku-status").innerHTML = `
      <span>Status papan: Kotak kosong — mencari solusi dari nol membutuhkan penelusuran cabang eksponensial.</span>
      <strong class="m pnp-sub-rose">Belum Terverifikasi</strong>
    `;
  };
}
renderSudoku(SUDOKU_EMPTY, false);

if ($("btn-verify-factor")) {
  $("btn-verify-factor").onclick = () => {
    $("factor-p").textContent = "53";
    $("factor-q").textContent = "61";
    $("factor-status").innerHTML = `
      <span>Perkalian <code class="m">53 × 61 = 3233</code> cocok dalam waktu polinomial (1 operasi perkalian).</span>
      <strong class="m pnp-sub-teal">Terbukti (Ya)</strong>
    `;
  };
}

// Simulator Efek Domino NP-Complete
let dominoTriggered = false;
if ($("domino-btn")) {
  $("domino-btn").onclick = () => {
    dominoTriggered = !dominoTriggered;
    document.querySelectorAll(".domino-tile").forEach(tile => {
      tile.classList.toggle("solved", dominoTriggered);
    });
    $("domino-btn").textContent = dominoTriggered
      ? "Reset Efek Domino"
      : "Pecahkan 1 Masalah NPC (SAT)";
  };
}

/* Kuis Evaluasi (20 Nomor + Review Hasil Lengkap) */
const Q = [
  // Bagian 01: Pengantar & Tingkatan Kompleksitas (1–5)
  {
    cat: "01 · Pengantar",
    q: "Apa yang sebenarnya diukur oleh kompleksitas komputasi (computational complexity)?",
    ans: "Seberapa cepat kebutuhan langkah kerja dan memori tumbuh seiring bertambahnya ukuran input (n)",
    opts: [
      "Kecepatan eksekusi program dalam satuan detik pada prosesor tertentu",
      "Seberapa cepat kebutuhan langkah kerja dan memori tumbuh seiring bertambahnya ukuran input (n)",
      "Jumlah baris kode sumber yang ditulis programmer dalam suatu bahasa pemrograman"
    ],
    exp: "Kompleksitas komputasi bebas dari perangkat keras; ia mengukur laju pertumbuhan penggunaan sumber daya waktu dan ruang saat ukuran data (n) membesar."
  },
  {
    cat: "01 · Pengantar",
    q: "Sebuah algoritma pencarian membelah dua sisa data pada setiap langkah (O(log n)). Jika ukuran data meningkat dari 10 menjadi 10.000, bagaimana perubahan jumlah langkahnya?",
    ans: "Bertambah sangat sedikit, dari sekitar 4 langkah menjadi sekitar 14 langkah",
    opts: [
      "Bertambah sangat sedikit, dari sekitar 4 langkah menjadi sekitar 14 langkah",
      "Bertambah lurus 1.000 kali lipat menjadi 4.000 langkah",
      "Tetap 1 langkah karena tidak bergantung pada jumlah data"
    ],
    exp: "Pada kompleksitas logaritmik O(log n), menggandakan ukuran data hanya menambah 1 langkah pengecekan, sehingga kenaikan 1.000 kali lipat hanya menambah sekitar 10 langkah."
  },
  {
    cat: "01 · Pengantar",
    q: "Manakah analogi dunia nyata yang paling tepat menggambarkan kompleksitas kuadratik O(n²)?",
    ans: "Setiap tamu di ruangan berjabat tangan satu per satu dengan seluruh tamu lainnya",
    opts: [
      "Mengambil satu buku paling atas dari tumpukan 10.000 buku",
      "Setiap tamu di ruangan berjabat tangan satu per satu dengan seluruh tamu lainnya",
      "Membuka halaman tengah kamus secara berulang untuk mencari satu kata"
    ],
    exp: "Membandingkan setiap elemen dengan seluruh elemen lainnya menghasilkan n × n pasangan interaksi, yang merupakan ciri khas kompleksitas kuadratik O(n²)."
  },
  {
    cat: "01 · Pengantar",
    q: "Mengapa algoritma berwaktu eksponensial O(2ⁿ) dianggap tidak layak (intractable) untuk input berukuran besar?",
    ans: "Karena menambah 1 elemen input saja sudah melipatgandakan total kemungkinan langkah",
    opts: [
      "Karena membutuhkan variabel pembantu sebanyak n buah di memori",
      "Karena menambah 1 elemen input saja sudah melipatgandakan total kemungkinan langkah",
      "Karena hanya dapat dijalankan pada Mesin Turing Deterministik"
    ],
    exp: "Pada O(2ⁿ), setiap penambahan 1 unit pada ukuran input n mengalikan dua jumlah operasi (n = 10 butuh 1.024 langkah, sedangkan n = 30 melonjak lebih dari 1 miliar langkah)."
  },
  {
    cat: "01 · Pengantar",
    q: "Mencari angka terbesar di dalam daftar berisi n angka dengan hanya memakai satu variabel penampung maks memiliki kompleksitas ruang sebesar...",
    ans: "O(1), karena memori tambahan yang dipakai tetap satu variabel berapa pun nilai n",
    opts: [
      "O(1), karena memori tambahan yang dipakai tetap satu variabel berapa pun nilai n",
      "O(n), karena harus memeriksa semua elemen daftar satu per satu",
      "O(n²), karena membandingkan setiap angka dengan angka lainnya"
    ],
    exp: "Meskipun waktu kerjanya O(n), kebutuhan memori tambahannya konstan O(1) karena algoritma tidak menyalin daftar ke wadah baru."
  },

  // Bagian 02: Cara Mengukur Kompleksitas Waktu & Ruang (6–10)
  {
    cat: "02 · Pengukuran",
    q: "Jika sebuah program memiliki dua perulangan tunggal (masing-masing berjalan n kali) secara berurutan, diikuti satu perulangan bersarang (n × n), berapakah persamaan langkah totalnya?",
    ans: "T(n) = n² + 2n",
    opts: [
      "T(n) = n² + 2n",
      "T(n) = n³ + n",
      "T(n) = 3n"
    ],
    exp: "Perulangan berurutan dijumlahkan (n + n = 2n), sedangkan perulangan bersarang dikalikan (n × n = n²), sehingga persamaan totalnya adalah T(n) = n² + 2n."
  },
  {
    cat: "02 · Pengukuran",
    q: "Dalam analisis algoritma standar, skenario mana yang dijadikan patokan utama untuk menjamin batas waktu maksimal program?",
    ans: "Skenario terburuk (Worst-Case), saat data berada di posisi paling akhir atau tidak ditemukan",
    opts: [
      "Skenario terbaik (Best-Case), saat data langsung ditemukan di indeks pertama",
      "Skenario terburuk (Worst-Case), saat data berada di posisi paling akhir atau tidak ditemukan",
      "Skenario rata-rata (Average-Case) dengan mengabaikan perulangan"
    ],
    exp: "Skenario terburuk (Worst-Case) memberikan jaminan batas atas sehingga waktu eksekusi program tidak akan pernah melampaui estimasi."
  },
  {
    cat: "02 · Pengukuran",
    q: "Nilai fungsi langkah T(n) = 4n³ + 7n² + 15n + 9 disederhanakan ke dalam notasi Big-O menjadi...",
    ans: "O(n³)",
    opts: [
      "O(n³)",
      "O(4n³)",
      "O(n³ + n²)"
    ],
    exp: "Sesuai dua aturan Big-O: buang konstanta pengali (4 menjadi 1) dan ambil suku dengan pangkat paling dominan (n³)."
  },
  {
    cat: "02 · Pengukuran",
    q: "Pada persamaan T(n) = n² + 2n + 3 dengan n = 1.000, mengapa suku 2n + 3 dapat dibuang?",
    ans: "Karena 2n + 3 bernilai 2.003 (kurang dari 0,2%) dibandingkan n² yang bernilai 1.000.000",
    opts: [
      "Karena 2n + 3 bernilai 2.003 (kurang dari 0,2%) dibandingkan n² yang bernilai 1.000.000",
      "Karena suku linear selalu bernilai nol saat n lebih besar dari 100",
      "Karena konstanta 3 membatalkan pertumbuhan variabel n"
    ],
    exp: "Saat n membesar, suku berderajat tertinggi (n² = 1.000.000) mendominasi total beban kerja secara mutlak dibandingkan suku 2n + 3."
  },
  {
    cat: "02 · Pengukuran",
    q: "Manakah aktivitas program berikut yang menyebabkan kompleksitas ruang menjadi O(n)?",
    ans: "Membuat salinan seluruh isi daftar tamu ke dalam wadah array baru",
    opts: [
      "Membuat salinan seluruh isi daftar tamu ke dalam wadah array baru",
      "Menghitung jumlah tamu menggunakan variabel tunggal total_tamu = 0",
      "Mengubah nilai boolean ada_kembar dari False menjadi True"
    ],
    exp: "Menyalin seluruh input ke struktur data baru memesan slot memori tambahan yang ukurannya tumbuh linear mengikuti n, yaitu O(n)."
  },

  // Bagian 03: Teori Bahasa dan Otomata & Hierarki Chomsky (11–15)
  {
    cat: "03 · Otomata",
    q: "Satuan apa yang dipakai untuk mengukur kompleksitas waktu dan ruang pada model Mesin Turing?",
    ans: "Waktu: jumlah transisi state (δ); Ruang: jumlah sel pita unik yang dikunjungi",
    opts: [
      "Waktu: milidetik eksekusi CPU; Ruang: ukuran file kode sumber dalam kilobyte",
      "Waktu: jumlah transisi state (δ); Ruang: jumlah sel pita unik yang dikunjungi",
      "Waktu: jumlah state akhir (accept); Ruang: jumlah huruf dalam alfabet Σ"
    ],
    exp: "Mesin Turing mengukur waktu dari banyaknya langkah transisi δ dan ruang dari banyaknya sel pita unik yang diakses kepala baca/tulis."
  },
  {
    cat: "03 · Otomata",
    q: "Dalam Teori Bahasa dan Otomata serta Kompleksitas Komputasi, bagaimana masalah keputusan dimodelkan secara formal?",
    ans: "Sebagai uji keanggotaan string masukan w terhadap suatu bahasa formal L (w ∈ L)",
    opts: [
      "Sebagai uji keanggotaan string masukan w terhadap suatu bahasa formal L (w ∈ L)",
      "Sebagai fungsi aritmetika yang menghasilkan bilangan pecahan tak hingga",
      "Sebagai diagram alir tanpa state awal maupun state penerima"
    ],
    exp: "Seluruh persoalan keputusan dikodekan menjadi string w lalu diuji apakah w merupakan anggota dari bahasa formal L (w ∈ L)."
  },
  {
    cat: "03 · Otomata",
    q: "Mengapa Finite Automata (Type-3: Regular) selalu memiliki kompleksitas ruang O(1) dan waktu O(n)?",
    ans: "Karena tidak memiliki memori tambahan di luar state saat ini dan hanya membaca string satu kali dari kiri ke kanan",
    opts: [
      "Karena tidak memiliki memori tambahan di luar state saat ini dan hanya membaca string satu kali dari kiri ke kanan",
      "Karena dilengkapi tumpukan (stack) LIFO berkapasitas tak terbatas",
      "Karena mampu menggerakkan kepala baca/tulis maju dan mundur di atas pita"
    ],
    exp: "Finite Automata tidak menyimpan riwayat karakter ke memori eksternal sehingga ruangnya konstan O(1) dan waktunya linear O(n)."
  },
  {
    cat: "03 · Otomata",
    q: "Bahasa bebas konteks (Type-2: Context-Free) dikenali oleh Pushdown Automata (PDA) dan dapat diuji dengan algoritma CYK dalam waktu O(n³). Artinya bahasa Context-Free masuk ke dalam...",
    ans: "Kelas P (waktu polinomial)",
    opts: [
      "Kelas P (waktu polinomial)",
      "Kelas NP-Hard di luar NP",
      "Kelas Undecidable"
    ],
    exp: "Karena O(n³) merupakan fungsi waktu polinomial (O(nᵏ) dengan k = 3), seluruh bahasa bebas konteks termasuk ke dalam kelas P."
  },
  {
    cat: "03 · Otomata",
    q: "Mengonversi Nondeterministic Finite Automata (NFA) dengan k state menjadi DFA melalui metode subset construction dapat memicu ledakan jumlah state maksimal hingga...",
    ans: "2ᵏ state",
    opts: [
      "2ᵏ state",
      "k² state",
      "2k state"
    ],
    exp: "Himpunan kuasa (power set) dari k buah state memiliki 2ᵏ kemungkinan kombinasi subset state pada DFA hasil konversi."
  },

  // Bagian 04: Kelas P, NP, NP-Complete, dan NP-Hard (16–20)
  {
    cat: "04 · P & NP",
    q: "Apa arti sebenarnya dari singkatan NP dalam teori kompleksitas komputasi?",
    ans: "Nondeterministic Polynomial Time — masalah keputusan yang jawabannya dapat diverifikasi dalam waktu polinomial",
    opts: [
      "Nondeterministic Polynomial Time — masalah keputusan yang jawabannya dapat diverifikasi dalam waktu polinomial",
      "Non-Polynomial Time — masalah yang mustahil memiliki algoritma efisien",
      "Negative Polynomial — masalah yang tidak memiliki solusi matematis"
    ],
    exp: "NP bukan singkatan dari Non-Polynomial, melainkan Nondeterministic Polynomial Time; setiap masalah di P juga termasuk NP (P ⊆ NP)."
  },
  {
    cat: "04 · P & NP",
    q: "Mengapa teka-teki Sudoku ukuran n × n termasuk ke dalam kelas NP?",
    ans: "Karena papan jawaban yang sudah terisi penuh (certificate) dapat diperiksa kebenarannya dalam waktu polinomial O(n²)",
    opts: [
      "Karena papan jawaban yang sudah terisi penuh (certificate) dapat diperiksa kebenarannya dalam waktu polinomial O(n²)",
      "Karena solusi Sudoku dari kotak kosong selalu bisa ditemukan dalam waktu konstan O(1)",
      "Karena Sudoku tidak memiliki aturan baris maupun kolom"
    ],
    exp: "Meskipun mencari solusi Sudoku dari nol sulit, memverifikasi bukti jawaban yang diberikan hanya membutuhkan pengecekan baris, kolom, dan kotak dalam waktu polinomial."
  },
  {
    cat: "04 · P & NP",
    q: "Apa makna dari notasi reduksi waktu polinomial A ≤ₚ B?",
    ans: "Masalah A dapat diterjemahkan ke masalah B dalam waktu polinomial, sehingga B setidaknya sama sulitnya dengan A",
    opts: [
      "Masalah A dapat diterjemahkan ke masalah B dalam waktu polinomial, sehingga B setidaknya sama sulitnya dengan A",
      "Masalah B selalu lebih mudah diselesaikan dibandingkan masalah A",
      "Masalah A dan B hanya dapat diselesaikan dalam waktu eksponensial"
    ],
    exp: "Jika A ≤ₚ B dan tersedia algoritma polinomial untuk B, maka masalah A otomatis dapat diselesaikan dalam waktu polinomial."
  },
  {
    cat: "04 · P & NP",
    q: "Manakah pernyataan yang tepat membedakan kelas NP-Hard dari kelas NP-Complete?",
    ans: "Masalah NP-Hard tidak wajib berada di dalam kelas NP dan tidak harus berupa masalah keputusan Ya/Tidak",
    opts: [
      "Masalah NP-Hard tidak wajib berada di dalam kelas NP dan tidak harus berupa masalah keputusan Ya/Tidak",
      "Semua masalah NP-Hard pasti dapat diverifikasi kebenarannya dalam waktu polinomial",
      "NP-Hard adalah himpunan bagian dari kelas P"
    ],
    exp: "NP-Complete adalah irisan NP ∩ NP-Hard, sedangkan NP-Hard mencakup masalah di luar NP seperti TSP versi optimasi dan Halting Problem yang undecidable."
  },
  {
    cat: "04 · P & NP",
    q: "Apa dampak besar yang terjadi apabila ditemukan algoritma waktu polinomial untuk satu saja masalah NP-Complete (seperti SAT)?",
    ans: "Seluruh masalah di dalam kelas NP otomatis dapat diselesaikan dalam waktu polinomial (P = NP)",
    opts: [
      "Seluruh masalah di dalam kelas NP otomatis dapat diselesaikan dalam waktu polinomial (P = NP)",
      "Halting Problem berubah menjadi masalah yang decidable",
      "Hanya masalah SAT yang masuk ke kelas P, sedangkan masalah NP-Complete lain tetap eksponensial"
    ],
    exp: "Karena seluruh masalah di NP dapat direduksi dalam waktu polinomial ke masalah NP-Complete mana pun, memecahkan satu masalah NPC dalam waktu polinomial meruntuhkan seluruh kelas NP ke dalam P."
  }
];

let qi = 0;
let sc = 0;
let quizHistory = [];
let reviewFilter = "all";

function getGradeLabel(pct) {
  if (pct >= 85) return { label: "Sangat Menguasai", cls: "teal" };
  if (pct >= 70) return { label: "Baik & Paham", cls: "blue" };
  if (pct >= 50) return { label: "Cukup, Perlu Latihan", cls: "warn" };
  return { label: "Perlu Mengulang Materi", cls: "rose" };
}

function renderQuizReview() {
  const z = $("qz");
  const total = Q.length;
  const wrong = total - sc;
  const pct = Math.round((sc / total) * 100);
  const grade = getGradeLabel(pct);

  // Hitung skor per bagian (01–04)
  const cats = ["01 · Pengantar", "02 · Pengukuran", "03 · Otomata", "04 · P & NP"];
  const catStats = cats.map(c => {
    const items = quizHistory.filter(h => Q[h.idx].cat === c);
    const correctCount = items.filter(h => h.ok).length;
    return { cat: c, correct: correctCount, total: items.length };
  });

  const filtered = quizHistory.filter(h => {
    if (reviewFilter === "wrong") return !h.ok;
    if (reviewFilter === "correct") return h.ok;
    return true;
  });

  z.innerHTML = `
    <div class="qz-summary">
      <div class="qz-score-hero">
        <div>
          <span class="m qz-cat">Hasil Evaluasi Akhir</span>
          <h3 style="margin:4px 0 6px">Skor Anda: <span class="m">${sc} / ${total}</span> (${pct}%)</h3>
          <p class="fb" style="margin:0">Tinjau kembali jawaban dan pembahasan setiap nomor di bawah ini untuk memperkuat pemahaman materi.</p>
        </div>
        <span class="qz-grade-badge ${grade.cls}">${grade.label}</span>
      </div>

      <div class="qz-stat-grid">
        <div class="qz-stat-card ok">
          <span>Jawaban Benar</span>
          <strong class="m">${sc} Soal</strong>
        </div>
        <div class="qz-stat-card no">
          <span>Jawaban Salah</span>
          <strong class="m">${wrong} Soal</strong>
        </div>
        <div class="qz-stat-card">
          <span>Akurasi Total</span>
          <strong class="m">${pct}%</strong>
        </div>
      </div>

      <div class="qz-breakdown">
        <strong style="font-size:13.5px">Rincian Penguasaan per Bagian:</strong>
        <div class="qz-bd-grid">
          ${catStats.map(st => {
            const p = Math.round((st.correct / st.total) * 100);
            return `
              <div class="qz-bd-item">
                <div class="qz-bd-top">
                  <span>${st.cat}</span>
                  <strong class="m">${st.correct}/${st.total}</strong>
                </div>
                <div class="qz-track">
                  <div class="qz-fill" style="width:${p}%"></div>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    </div>

    <div class="qz-rev-head">
      <h4 style="margin:0;font-size:17px">Review Pembahasan Soal (${filtered.length})</h4>
      <div class="pnp-seg" role="group" aria-label="Filter review soal">
        <button type="button" class="qz-flt ${reviewFilter === "all" ? "active" : ""}" data-flt="all">Semua (${total})</button>
        <button type="button" class="qz-flt ${reviewFilter === "wrong" ? "active" : ""}" data-flt="wrong">Salah (${wrong})</button>
        <button type="button" class="qz-flt ${reviewFilter === "correct" ? "active" : ""}" data-flt="correct">Benar (${sc})</button>
      </div>
    </div>

    <div class="qz-rev-list">
      ${
        filtered.length === 0
          ? `<div class="qz-empty">Tidak ada soal pada kategori filter ini.</div>`
          : filtered.map(item => {
              const qObj = Q[item.idx];
              return `
                <article class="qz-rev-item ${item.ok ? "ok" : "no"}">
                  <div class="qz-rev-top">
                    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                      <span class="m qz-num-pill">Soal ${item.idx + 1}</span>
                      <span class="m qz-cat">${qObj.cat}</span>
                    </div>
                    <span class="qz-rev-status ${item.ok ? "ok" : "no"}">
                      ${item.ok ? "✔ Benar" : "✘ Kurang Tepat"}
                    </span>
                  </div>

                  <p class="qz-rev-q">${qObj.q}</p>

                  <div class="qz-rev-ans-box">
                    <div class="qz-rev-line">
                      <span>Jawaban Anda:</span>
                      <strong class="${item.ok ? "txt-ok" : "txt-no"}">${item.chosen}</strong>
                    </div>
                    ${
                      item.ok
                        ? ""
                        : `<div class="qz-rev-line">
                            <span>Kunci Jawaban:</span>
                            <strong class="txt-ok">${qObj.ans}</strong>
                          </div>`
                    }
                  </div>

                  <p class="qz-rev-exp"><strong>Pembahasan:</strong> ${qObj.exp}</p>
                </article>
              `;
            }).join("")
      }
    </div>

    <div class="qz-actions" style="margin-top:16px">
      <button class="p" id="retry">Ulangi Kuis dari Nomor 1</button>
    </div>
  `;

  z.querySelectorAll(".qz-flt").forEach(btn => {
    btn.onclick = () => {
      reviewFilter = btn.dataset.flt;
      renderQuizReview();
    };
  });

  $("retry").onclick = () => {
    qi = 0;
    sc = 0;
    quizHistory = [];
    reviewFilter = "all";
    rq();
    z.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };
}

function rq() {
  const z = $("qz");
  if (!z) return;

  if (qi >= Q.length) {
    renderQuizReview();
    return;
  }

  const item = Q[qi];
  const progressPct = Math.round(((qi + 1) / Q.length) * 100);
  const letters = ["A", "B", "C", "D"];

  z.innerHTML = `
    <div class="qz-head">
      <div class="qz-progress-meta">
        <span class="m qz-cat">${item.cat}</span>
        <span class="m qz-count">Soal ${qi + 1} / ${Q.length}</span>
      </div>
      <div class="qz-track" aria-hidden="true">
        <div class="qz-fill" style="width:${progressPct}%"></div>
      </div>
    </div>

    <p class="qz-question">${item.q}</p>

    <div class="qz-options">
      ${item.opts
        .map(
          (o, idx) => `
          <button type="button" class="opt" data-opt-idx="${idx}">
            <span class="opt-key m">${letters[idx]}</span>
            <span class="opt-txt">${o}</span>
          </button>`
        )
        .join("")}
    </div>

    <div class="qz-feedback" id="fb" hidden></div>
  `;

  z.querySelectorAll(".opt").forEach(b => {
    b.onclick = () => {
      const chosenTxt = item.opts[+b.dataset.optIdx];
      const ok = chosenTxt === item.ans;
      if (ok) sc++;

      quizHistory.push({
        idx: qi,
        chosen: chosenTxt,
        ok
      });

      z.querySelectorAll(".opt").forEach(o => {
        o.disabled = true;
        const optTxt = item.opts[+o.dataset.optIdx];
        if (optTxt === item.ans) o.classList.add("ok");
      });

      if (!ok) b.classList.add("no");

      const fb = $("fb");
      fb.removeAttribute("hidden");
      fb.className = `qz-feedback ${ok ? "ok" : "no"}`;
      fb.innerHTML = `
        <div>
          <strong>${ok ? "✔ Jawaban Benar!" : "✘ Kurang Tepat."}</strong>
          <span>${item.exp}</span>
        </div>
        <div class="qz-actions">
          <button type="button" class="p" id="nx">
            ${qi + 1 < Q.length ? "Soal Berikutnya →" : "Lihat Hasil & Review →"}
          </button>
        </div>
      `;

      $("nx").onclick = () => {
        qi++;
        rq();
      };
    };
  });
}

rq();

/* Eksplorasi Tab & Card Analogi Big-O (Bagian Pengantar) */
const ANALOGIES = [
  {
    code: "O(1)",
    name: "Konstan",
    tag: "Paling Gesit",
    color: "#0d9488",
    title: "Konstan (Sekali Ambil)",
    desc: "Jumlah langkah selalu sama, tidak peduli seberapa banyak datanya.",
    example: "Mengambil buku paling atas dari sebuah tumpukan. Baik tumpukan itu berisi 10 buku maupun 10.000 buku, Anda tetap hanya butuh 1 gerakan untuk mengambil buku teratas.",
    smallItem: "10 Buku di Tumpukan",
    smallStep: "1 gerakan",
    smallPct: 8,
    largeItem: "10.000 Buku di Tumpukan",
    largeStep: "1 gerakan",
    largePct: 8,
    btnCompare: "Bandingkan 10 vs 10.000 Buku",
    btnReset: "Kembali ke 10 Buku"
  },
  {
    code: "O(log n)",
    name: "Logaritmik",
    tag: "Sangat Efisien",
    color: "#16a34a",
    title: "Logaritmik (Belah Dua)",
    desc: "Setiap langkah memangkas setengah dari sisa pilihan yang ada, sehingga data berlipat ganda hanya menambah 1 langkah.",
    example: "Mencari kata di kamus tebal dengan membuka bagian tengahnya, lalu membuang separuh halaman yang tidak relevan secara berulang hingga kata ditemukan.",
    smallItem: "10 Halaman Kamus",
    smallStep: "±4 bukaan",
    smallPct: 10,
    largeItem: "10.000 Halaman Kamus",
    largeStep: "±14 bukaan",
    largePct: 22,
    btnCompare: "Bandingkan 10 vs 10.000 Halaman",
    btnReset: "Kembali ke 10 Halaman"
  },
  {
    code: "O(n)",
    name: "Linear",
    tag: "Seimbang",
    color: "#2563eb",
    title: "Linear (Cek Satu per Satu)",
    desc: "Jumlah langkah bertambah lurus sebanding dengan banyaknya data. Jika data naik 1.000 kali lipat, langkah kerja juga naik 1.000 kali lipat.",
    example: "Mencari satu lembar kuitansi di dalam kardus acak dengan memeriksa setiap lembar dari awal hingga ketemu.",
    smallItem: "10 Lembar Kuitansi",
    smallStep: "10 pengecekan",
    smallPct: 10,
    largeItem: "10.000 Lembar Kuitansi",
    largeStep: "10.000 pengecekan",
    largePct: 68,
    btnCompare: "Bandingkan 10 vs 10.000 Lembar",
    btnReset: "Kembali ke 10 Lembar"
  },
  {
    code: "O(n log n)",
    name: "Linearitmik",
    tag: "Cukup Cepat",
    color: "#0284c7",
    title: "Linearitmik (Bagi & Urutkan)",
    desc: "Data dipecah menjadi kelompok kecil secara logaritmik, lalu tiap bagian diproses secara linear dan digabungkan kembali.",
    example: "Mengurutkan setumpuk kartu ujian berdasarkan NIM dengan membagi tumpukan menjadi dua bagian berulang kali, lalu menyusunnya kembali secara berurutan.",
    smallItem: "10 Kartu Ujian",
    smallStep: "±33 langkah",
    smallPct: 14,
    largeItem: "10.000 Kartu Ujian",
    largeStep: "±133.000 langkah",
    largePct: 80,
    btnCompare: "Bandingkan 10 vs 10.000 Kartu",
    btnReset: "Kembali ke 10 Kartu"
  },
  {
    code: "O(n²)",
    name: "Kuadratik",
    tag: "Mulai Berat",
    color: "#d97706",
    title: "Kuadratik (Semua Pasangan)",
    desc: "Setiap satu item harus dibandingkan dengan seluruh item lainnya. Pertumbuhan langkah melonjak tajam seiring bertambahnya data.",
    example: "Setiap tamu di sebuah ruangan berjabat tangan satu per satu dengan seluruh tamu lainnya yang hadir di ruangan tersebut.",
    smallItem: "10 Tamu Hadir",
    smallStep: "100 interaksi",
    smallPct: 15,
    largeItem: "10.000 Tamu Hadir",
    largeStep: "100.000.000 interaksi",
    largePct: 92,
    btnCompare: "Bandingkan 10 vs 10.000 Tamu",
    btnReset: "Kembali ke 10 Tamu"
  },
  {
    code: "O(2ⁿ) / O(n!)",
    name: "Eksponensial",
    tag: "Sangat Lambat",
    color: "#dc2626",
    title: "Eksponensial (Semua Kombinasi)",
    desc: "Menambah 1 data saja dapat melipatgandakan total kemungkinan yang harus dicoba. Sangat cepat menjadi tidak sanggup dihitung.",
    example: "Mencoba menebak kombinasi kunci koper atau menyusun semua kemungkinan rute perjalanan yang melewati setiap kota satu per satu.",
    smallItem: "10 Digit / Kota",
    smallStep: "1.024 kombinasi",
    smallPct: 18,
    largeItem: "30 Digit / Kota",
    largeStep: "1.073.741.824 kombinasi",
    largePct: 100,
    btnCompare: "Bandingkan 10 vs 30 Item",
    btnReset: "Kembali ke 10 Item"
  }
];

let anIdx = 0;
const anStates = ANALOGIES.map(() => false);
const anBoxEl = $("analogy-box");
const anTabsEl = $("an-tabs");
const anCardEl = $("an-card");

if (anBoxEl && anTabsEl && anCardEl) {
  anTabsEl.innerHTML = ANALOGIES.map(
    (item, i) => `
      <button type="button" class="an-tab" role="tab" aria-selected="${i === 0}" data-idx="${i}">
        <b class="m">${item.code}</b>
        <span>${item.name}</span>
      </button>
    `
  ).join("");

  function renderAnalogy() {
    const item = ANALOGIES[anIdx];
    const isLarge = anStates[anIdx];
    anBoxEl.style.setProperty("--tab-c", item.color);

    [...anTabsEl.children].forEach((btn, i) => {
      btn.setAttribute("aria-selected", i === anIdx);
    });

    anCardEl.innerHTML = `
      <div class="an-grid">
        <div class="an-info">
          <div class="an-top">
            <span class="an-badge m">${item.code}</span>
            <span class="an-tag">${item.tag}</span>
          </div>
          <h3 class="an-title">${item.title}</h3>
          <p class="an-sub">Cara Kerja:</p>
          <p class="an-desc">${item.desc}</p>

          <div class="an-example">
            <strong>Contoh Sehari-hari:</strong>
            <p>${item.example}</p>
          </div>
        </div>

        <div class="an-sim">
          <div class="an-sim-head">
            <b>Uji Analogi</b>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
              <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
            </svg>
          </div>

          <div class="an-meter">
            <div class="an-meter-row">
              <span>${isLarge ? item.largeItem : item.smallItem}</span>
              <b class="m">${isLarge ? item.largeStep : item.smallStep}</b>
            </div>
            <div class="an-bar-track">
              <div class="an-bar-fill" style="width: ${isLarge ? item.largePct : item.smallPct}%;"></div>
            </div>
          </div>

          <button type="button" class="an-btn" id="an-toggle">
            <span>${isLarge ? "↺" : "▷"}</span>
            <span>${isLarge ? item.btnReset : item.btnCompare}</span>
          </button>
        </div>
      </div>
    `;

    $("an-toggle").onclick = () => {
      anStates[anIdx] = !anStates[anIdx];
      renderAnalogy();
    };
  }

  anTabsEl.onclick = e => {
    const btn = e.target.closest(".an-tab");
    if (!btn) return;
    anIdx = +btn.dataset.idx;
    renderAnalogy();
  };

  renderAnalogy();
}

/* Bagian 02: Lab Interaktif Pengukuran Kompleksitas */
// 1. Pembanding Perulangan Berurutan vs Bersarang (Langkah 2)
["loop-btn-seq", "loop-btn-nest"].forEach(id => {
  const btn = $(id);
  if (!btn) return;
  btn.onclick = () => {
    $("loop-btn-seq").classList.toggle("active", id === "loop-btn-seq");
    $("loop-btn-nest").classList.toggle("active", id === "loop-btn-nest");
  };
});

// 2. Penyederhanaan Rumus Big-O Bertahap (Langkah 4)
const SIMPLIFY_STEPS = [
  { label: "Rumus Awal:", formula: "T(n) = 3n² + 5n + 2", btn: "Terapkan Aturan 1" },
  { label: "Aturan 1 (Buang Konstanta):", formula: "n² + 5n + 2", btn: "Terapkan Aturan 2" },
  { label: "Aturan 2 (Ambil Suku Dominan):", formula: "O(n²)", btn: "Ulangi dari Awal" }
];
let simplifyIdx = 0;
const simplifyBtn = $("simplify-btn");

if (simplifyBtn) {
  simplifyBtn.onclick = () => {
    simplifyIdx = (simplifyIdx + 1) % SIMPLIFY_STEPS.length;
    const s = SIMPLIFY_STEPS[simplifyIdx];
    $("simplify-stage-label").textContent = s.label;
    $("simplify-formula").textContent = s.formula;
    simplifyBtn.textContent = s.btn;
  };
}

// 3. Sorot Baris Kode cek_duplikat.py
const partList = $("m-part-list");
let activeCodeGrp = "";

if (partList) {
  partList.onclick = e => {
    const btn = e.target.closest(".m-part-btn");
    if (!btn) return;

    const grp = btn.dataset.grp;
    activeCodeGrp = activeCodeGrp === grp ? "" : grp;

    partList.querySelectorAll(".m-part-btn").forEach(b => {
      b.classList.toggle("active", b.dataset.grp === activeCodeGrp);
    });

    document.querySelectorAll(".m-code-line[data-grp]").forEach(line => {
      line.classList.remove("hl-const", "hl-single", "hl-nested");
      if (activeCodeGrp && line.dataset.grp === activeCodeGrp) {
        line.classList.add("hl-" + activeCodeGrp);
      }
    });
  };
}

// 4. Uji Dominasi Suku n² vs 2n + 3
const proofBtns = $("proof-btns");
if (proofBtns) {
  proofBtns.onclick = e => {
    const btn = e.target.closest("button[data-n]");
    if (!btn) return;

    const n = +btn.dataset.n;
    const n2 = n * n;
    const rest = 2 * n + 3;
    const pct = ((rest / (n2 + rest)) * 100).toFixed(2).replace(".", ",");

    proofBtns.querySelectorAll("button").forEach(b => b.classList.toggle("active", b === btn));
    $("proof-n2").textContent = n2.toLocaleString("id-ID");
    $("proof-rest").textContent = rest.toLocaleString("id-ID");
    $("proof-caption").innerHTML = `Jika jumlah tamu <b class="m">n = ${n.toLocaleString("id-ID")}</b>, maka <b class="m">n² = ${n2.toLocaleString("id-ID")}</b>, sedangkan <b class="m">2n + 3</b> hanyalah <b class="m">${rest.toLocaleString("id-ID")}</b> (${pct}% dari total beban kerja). Suku <b class="m">2n + 3</b> dibuang karena kalah dominan oleh <b class="m">n²</b>.`;
  };
}

// 5. Pengalih Skala Kompleksitas Ruang O(1) vs O(n)
const spaceToggle = $("space-toggle");
if (spaceToggle) {
  spaceToggle.onclick = e => {
    const btn = e.target.closest("button[data-scale]");
    if (!btn) return;

    const scale = +btn.dataset.scale;
    spaceToggle.querySelectorAll("button").forEach(b => b.classList.toggle("active", b === btn));
    $("space-o1-val").textContent = "2 slot (Tetap)";
    $("space-on-val").textContent = scale === 10 ? "10 slot" : "10.000.000 slot!";
  };
}

function isDarkMode() {
  const explicit = document.documentElement.getAttribute("data-theme");
  if (explicit === "dark") return true;
  if (explicit === "light") return false;
  return matchMedia("(prefers-color-scheme: dark)").matches;
}

const TIER_COLORS = {
  light: ["#00524b", "#15803d", "#006399", "#0369a1", "#b45309", "#95002a"],
  dark:  ["#82d5ca", "#4ade80", "#94ccff", "#60a5fa", "#fbbf24", "#ffb2b7"]
};

function syncAnalogyColors() {
  const palette = isDarkMode() ? TIER_COLORS.dark : TIER_COLORS.light;
  ANALOGIES.forEach((item, idx) => {
    item.color = palette[idx] || item.color;
  });
  const activeTab = anTabsEl && anTabsEl.querySelector('.an-tab[aria-selected="true"]');
  if (activeTab) activeTab.click();
}

CHOMSKY_DATA[0].bg = "var(--sf-high)";
CHOMSKY_DATA[0].fg = "var(--tx)";

CHOMSKY_DATA[1].bg = "var(--ac-tint)";
CHOMSKY_DATA[1].fg = "var(--ac)";

CHOMSKY_DATA[2].bg = "var(--ac3-tint)";
CHOMSKY_DATA[2].fg = "var(--on-ac3-tint)";

CHOMSKY_DATA[3].bg = "var(--ac2-tint)";
CHOMSKY_DATA[3].fg = "var(--on-ac2-tint)";

selectChomsky(3);
syncAnalogyColors();

/* Highlight Tombol Navigasi Sesuai Section yang Dikunjungi */
(() => {
  const navLinks = Array.from(document.querySelectorAll('nav a[href^="#"]'));
  const sections = navLinks
    .map(link => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (!navLinks.length || !sections.length) return;

  function setActiveNav(id) {
    navLinks.forEach(link => {
      const isMatch = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("active", isMatch);
      if (isMatch) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function updateActiveOnScroll() {
    const headerH = document.querySelector("header")?.offsetHeight || 64;
    const scrollPos = window.scrollY + headerH + 90;

    // Jika sudah mentok di paling bawah halaman, aktifkan section terakhir (#s5)
    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 12;
    if (atBottom) {
      setActiveNav(sections[sections.length - 1].id);
      return;
    }

    let currentId = sections[0].id;
    for (const sec of sections) {
      if (sec.offsetTop <= scrollPos) {
        currentId = sec.id;
      }
    }
    setActiveNav(currentId);
  }

  // Aktifkan langsung saat tombol nav diklik
  navLinks.forEach(link => {
    link.addEventListener("click", () => {
      const targetId = link.getAttribute("href").slice(1);
      setActiveNav(targetId);
    });
  });

  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateActiveOnScroll();
          ticking = false;
        });
        ticking = true;
      }
    },
    { passive: true }
  );

  window.addEventListener("resize", updateActiveOnScroll);
  updateActiveOnScroll();
})();

/* Bar Progres Scroll di Bagian Bawah Navbar */
(() => {
  const header = document.querySelector("header");
  if (!header) return;

  const track = document.createElement("div");
  track.className = "nav-progress";
  track.setAttribute("aria-hidden", "true");

  const bar = document.createElement("div");
  bar.className = "nav-progress-bar";
  track.appendChild(bar);
  header.appendChild(track);

  function updateProgressBar() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    const pct =
      docHeight > 0
        ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100))
        : 0;
    bar.style.width = `${pct.toFixed(2)}%`;
  }

  let ticking = false;
  function onScrollOrResize() {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        updateProgressBar();
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener("scroll", onScrollOrResize, { passive: true });
  window.addEventListener("resize", onScrollOrResize, { passive: true });

  if ("ResizeObserver" in window) {
    new ResizeObserver(onScrollOrResize).observe(document.body);
  }

  updateProgressBar();
})();