// ============================================================================
// NhàTrọPro - Hệ thống Quản lý Nhà trọ (14 Phân hệ + Nâng cao + 5 Tính năng AI)
// ============================================================================

const STORAGE_KEY = "nhatropro_db_v1";
const TODAY = "2026-12-19"; // Thời điểm hiện tại của hệ thống

let db = loadDB();
let currentUser = null;
let currentRoute = "dashboard";

function loadDB() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn("Lỗi đọc localStorage, dùng dữ liệu mẫu:", e);
  }
  const clone = JSON.parse(JSON.stringify(DEFAULT_DB));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(clone));
  return clone;
}

function saveDB() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function resetDemoData() {
  if (!confirm("Khôi phục toàn bộ dữ liệu về mặc định ban đầu?")) return;
  db = JSON.parse(JSON.stringify(DEFAULT_DB));
  saveDB();
  showToast("Đã khôi phục dữ liệu mẫu thành công!", "success");
  renderCurrentView();
}

// ============================================================================
// HELPERS & VALIDATION
// ============================================================================
function uid(prefix) {
  return prefix + "_" + Math.random().toString(36).slice(2, 8);
}

function formatVND(amount) {
  return Number(amount || 0).toLocaleString("vi-VN") + " đ";
}

function daysBetween(d1, d2) {
  return Math.ceil((new Date(d2) - new Date(d1)) / (1000 * 60 * 60 * 24));
}

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getRoom(id) { return db.rooms.find(r => r.id === id); }
function getArea(id) { return db.areas.find(a => a.id === id); }
function getTenant(id) { return db.tenants.find(t => t.id === id); }
function getInvoice(id) { return db.invoices.find(i => i.id === id); }

function getRoomLabel(roomId) {
  const r = getRoom(roomId);
  if (!r) return "N/A";
  const a = getArea(r.areaId);
  return `${r.code} (${a ? a.name : ""})`;
}

function statusBadge(status) {
  const map = {
    "Trống": "badge-success",
    "Đã thuê": "badge-info",
    "Bảo trì": "badge-danger",
    "Đặt cọc": "badge-warning",
    "Hiệu lực": "badge-success",
    "Hết hạn": "badge-danger",
    "Đã thanh lý": "badge-neutral",
    "Đã thanh toán": "badge-success",
    "Chưa thanh toán": "badge-warning",
    "Thanh toán một phần": "badge-info",
    "Quá hạn": "badge-danger",
    "Hoàn thành": "badge-success",
    "Đang xử lý": "badge-info",
    "Chờ xử lý": "badge-warning",
    "Đã xác nhận": "badge-success",
    "Chờ duyệt": "badge-warning",
    "Tốt": "badge-success",
    "Cần sửa chữa": "badge-danger"
  };
  return `<span class="badge ${map[status] || "badge-neutral"}">${esc(status)}</span>`;
}

function showToast(msg, type = "success") {
  const box = document.getElementById("toastContainer");
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => el.remove(), 3800);
}

function openModal(title, html) {
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalBody").innerHTML = html;
  document.getElementById("modalOverlay").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("modalOverlay").classList.add("hidden");
}

function toggleSidebar(open) {
  document.getElementById("sidebar").classList.toggle("open", open);
  document.getElementById("sidebarBackdrop").classList.toggle("open", open);
}

function toggleTheme() {
  const html = document.documentElement;
  const isDark = html.getAttribute("data-theme") === "dark";
  html.setAttribute("data-theme", isDark ? "light" : "dark");
  const btn = document.getElementById("themeToggleBtn");
  if (btn) btn.textContent = isDark ? "🌙" : "☀️";
}

// ============================================================================
// AUTHENTICATION & PUBLIC PORTAL
// ============================================================================
document.querySelectorAll(".auth-tab").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".auth-tab").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    const target = btn.dataset.authTab;
    document.querySelectorAll(".auth-card").forEach(c => c.classList.remove("active"));
    if (target === "login") document.getElementById("loginForm").classList.add("active");
    if (target === "register") document.getElementById("registerForm").classList.add("active");
    if (target === "forgot") document.getElementById("forgotForm").classList.add("active");
    if (target === "public") {
      document.getElementById("publicFinderCard").classList.add("active");
      renderPublicRooms();
    }
  });
});

function quickLogin(username) {
  document.getElementById("loginUsername").value = username;
  document.getElementById("loginPassword").value = "123";
  performLogin(username, "123");
}

document.getElementById("loginForm").addEventListener("submit", e => {
  e.preventDefault();
  performLogin(
    document.getElementById("loginUsername").value.trim(),
    document.getElementById("loginPassword").value
  );
});

function performLogin(username, password) {
  const user = db.users.find(u => u.username === username && u.password === password);
  if (!user) return showToast("Sai tên đăng nhập hoặc mật khẩu!", "error");
  if (!user.active) return showToast("Tài khoản đã bị khóa. Liên hệ Admin!", "error");
  currentUser = user;
  document.getElementById("authScreen").classList.add("hidden");
  document.getElementById("appShell").classList.remove("hidden");
  document.getElementById("chatbotWidget").classList.remove("hidden");

  const roleNames = { admin: "Quản trị viên", landlord: "Chủ nhà trọ", tenant: "Người thuê trọ" };
  document.getElementById("sidebarRoleLabel").textContent = roleNames[user.role];
  document.getElementById("userDisplayName").textContent = user.fullName;
  document.getElementById("userRoleBadge").textContent = roleNames[user.role];
  document.getElementById("userAvatar").textContent = user.fullName.split(" ").slice(-2).map(w => w[0]).join("").toUpperCase();

  currentRoute = user.role === "tenant" ? "tenant-home" : "dashboard";
  buildSidebar();
  navigate(currentRoute);
  showToast(`Chào mừng ${user.fullName} (${roleNames[user.role]})!`, "success");
}

document.getElementById("registerForm").addEventListener("submit", e => {
  e.preventDefault();
  const username = document.getElementById("regUsername").value.trim();
  if (db.users.some(u => u.username === username)) {
    return showToast("Tên đăng nhập đã tồn tại!", "error");
  }
  const newUser = {
    id: uid("u"),
    username,
    password: document.getElementById("regPassword").value,
    fullName: document.getElementById("regFullName").value.trim(),
    phone: document.getElementById("regPhone").value.trim(),
    email: document.getElementById("regEmail").value.trim(),
    role: document.getElementById("regRole").value,
    active: true
  };
  db.users.push(newUser);
  saveDB();
  showToast("Đăng ký thành công! Bạn có thể đăng nhập ngay.", "success");
  document.querySelector('[data-auth-tab="login"]').click();
  document.getElementById("loginUsername").value = username;
});

document.getElementById("forgotForm").addEventListener("submit", e => {
  e.preventDefault();
  const username = document.getElementById("forgotUsername").value.trim();
  const phone = document.getElementById("forgotPhone").value.trim();
  const newPass = document.getElementById("forgotNewPass").value;
  const user = db.users.find(u => u.username === username && u.phone === phone);
  if (!user) return showToast("Không tìm thấy tài khoản khớp SĐT!", "error");
  user.password = newPass;
  saveDB();
  showToast("Đặt lại mật khẩu thành công!", "success");
  document.querySelector('[data-auth-tab="login"]').click();
});

function logout() {
  currentUser = null;
  document.getElementById("appShell").classList.add("hidden");
  document.getElementById("chatbotWidget").classList.add("hidden");
  document.getElementById("authScreen").classList.remove("hidden");
}

function renderPublicRooms(targetId = "publicRoomsList") {
  const q = (document.getElementById("pubSearch")?.value || "").toLowerCase();
  const maxP = Number(document.getElementById("pubMaxPrice")?.value || 0);
  const rooms = db.rooms.filter(r => {
    if (r.status !== "Trống" && !r.listed) return false;
    const area = getArea(r.areaId);
    const hay = `${r.code} ${r.amenities} ${r.description} ${area?.name || ""} ${area?.address || ""}`.toLowerCase();
    if (q && !hay.includes(q)) return false;
    if (maxP && r.price > maxP) return false;
    return true;
  });
  const el = document.getElementById(targetId);
  if (!el) return;
  if (!rooms.length) {
    el.innerHTML = `<div class="alert alert-info">Không tìm thấy phòng trống phù hợp tiêu chí.</div>`;
    return;
  }
  el.innerHTML = rooms.map(r => {
    const area = getArea(r.areaId);
    return `
      <div class="room-tile status-empty" style="cursor:default">
        <div class="room-tile-top">
          <span class="room-code">${esc(r.code)} • Tầng ${r.floor}</span>
          ${statusBadge(r.status)}
        </div>
        <div class="room-price">${formatVND(r.price)}/tháng</div>
        <div class="room-meta">📍 ${esc(area?.name)} — ${esc(area?.address)}</div>
        <div class="room-meta">📐 ${r.area}m² • Tối đa ${r.maxPeople} người</div>
        <div class="room-meta">✨ ${esc(r.amenities)}</div>
        <button class="btn btn-primary btn-sm btn-full" style="margin-top:10px" onclick="openBookingModal('${r.id}')">📅 Đặt lịch xem phòng</button>
      </div>
    `;
  }).join("");
}

function openBookingModal(roomId) {
  const r = getRoom(roomId);
  openModal(`Đặt lịch xem phòng ${r?.code || ""}`, `
    <form onsubmit="submitBooking(event, '${roomId}')">
      <div class="form-group"><label>Họ và tên khách *</label><input id="bkName" required placeholder="Nguyễn Văn Khách"></div>
      <div class="form-group"><label>Số điện thoại *</label><input id="bkPhone" required pattern="0[0-9]{9}" placeholder="0901234567"></div>
      <div class="form-row">
        <div class="form-group"><label>Ngày xem *</label><input type="date" id="bkDate" required min="${TODAY}" value="2026-12-20"></div>
        <div class="form-group"><label>Giờ xem *</label><input type="time" id="bkTime" required value="10:00"></div>
      </div>
      <div class="form-group"><label>Ghi chú</label><textarea id="bkNote" rows="2" placeholder="Yêu cầu thêm..."></textarea></div>
      <button type="submit" class="btn btn-primary btn-full">Xác nhận đặt lịch</button>
    </form>
  `);
}

function submitBooking(e, roomId) {
  e.preventDefault();
  db.appointments.unshift({
    id: uid("ap"),
    roomId,
    visitorName: document.getElementById("bkName").value.trim(),
    phone: document.getElementById("bkPhone").value.trim(),
    visitDate: document.getElementById("bkDate").value,
    visitTime: document.getElementById("bkTime").value,
    status: "Chờ duyệt",
    note: document.getElementById("bkNote").value.trim()
  });
  saveDB();
  closeModal();
  showToast("Đã gửi lịch hẹn xem phòng! Chủ trọ sẽ liên hệ xác nhận.", "success");
}

function openPublicPortalModal() {
  openModal("Cổng tìm phòng trọ & Đặt lịch xem", `
    <div class="public-filters">
      <input type="text" id="pubModalSearch" placeholder="Tìm khu trọ, tiện ích..." oninput="renderPublicModalRooms()" />
    </div>
    <div id="pubModalList" class="public-rooms-grid"></div>
  `);
  renderPublicModalRooms();
}

function renderPublicModalRooms() {
  const q = (document.getElementById("pubModalSearch")?.value || "").toLowerCase();
  const rooms = db.rooms.filter(r => r.status === "Trống" && (!q || `${r.code} ${r.amenities} ${getArea(r.areaId)?.name}`.toLowerCase().includes(q)));
  document.getElementById("pubModalList").innerHTML = rooms.map(r => `
    <div class="room-tile status-empty">
      <div class="room-tile-top"><span class="room-code">${esc(r.code)}</span>${statusBadge(r.status)}</div>
      <div class="room-price">${formatVND(r.price)}/tháng</div>
      <div class="room-meta">📍 ${esc(getArea(r.areaId)?.name)} • ${r.area}m²</div>
      <div class="room-meta">${esc(r.amenities)}</div>
      <button class="btn btn-primary btn-sm btn-full" style="margin-top:8px" onclick="openBookingModal('${r.id}')">📅 Đặt lịch xem</button>
    </div>
  `).join("") || `<div class="alert alert-info">Hiện không có phòng trống phù hợp.</div>`;
}

// ============================================================================
// NAVIGATION & SIDEBAR (14 PHÂN HỆ + NÂNG CAO + AI)
// ============================================================================
const NAV_CONFIG = {
  admin_landlord: [
    { group: "Tổng quan & Trực quan", items: [
      { id: "dashboard", label: "Bảng điều khiển", icon: "📊" },
      { id: "floorplan", label: "Sơ đồ phòng theo tầng", icon: "🏢" }
    ]},
    { group: "14 Phân hệ chính", items: [
      { id: "accounts", num: "1", label: "Tài khoản", roles: ["admin"] },
      { id: "areas", num: "2", label: "Khu trọ" },
      { id: "rooms", num: "3", label: "Phòng trọ" },
      { id: "tenants", num: "4", label: "Người thuê" },
      { id: "contracts", num: "5", label: "Hợp đồng", badgeFn: () => getExpiringContracts().length },
      { id: "services", num: "6", label: "Dịch vụ" },
      { id: "utilities", num: "7", label: "Điện nước", badgeFn: () => getElectricAnomalies().length },
      { id: "invoices", num: "8", label: "Hóa đơn" },
      { id: "payments", num: "9", label: "Thanh toán & Công nợ" },
      { id: "transactions", num: "10", label: "Thu chi" },
      { id: "issues", num: "11", label: "Sự cố", badgeFn: () => db.issues.filter(i => i.status !== "Hoàn thành").length },
      { id: "notifications", num: "12", label: "Thông báo" },
      { id: "reports", num: "13", label: "Báo cáo thống kê" },
      { id: "assets", num: "14", label: "Tài sản" }
    ]},
    { group: "Nâng cao & Trí tuệ nhân tạo", items: [
      { id: "listings", label: "Tin đăng & Lịch xem", icon: "📅", badgeFn: () => db.appointments.filter(a => a.status === "Chờ duyệt").length },
      { id: "ai-assistant", label: "Trợ lý AI & Dự báo", icon: "✨" },
      { id: "erd", label: "Thiết kế CSDL (ERD)", icon: "🗄️" }
    ]}
  ],
  tenant: [
    { group: "Không gian Người thuê", items: [
      { id: "tenant-home", label: "Phòng & Hợp đồng của tôi", icon: "🏠" },
      { id: "utilities", label: "Chỉ số Điện nước", icon: "⚡" },
      { id: "invoices", label: "Hóa đơn & Thanh toán", icon: "🧾" },
      { id: "issues", label: "Báo sự cố sửa chữa", icon: "🛠️" },
      { id: "notifications", label: "Thông báo từ Chủ trọ", icon: "🔔" }
    ]}
  ]
};

function buildSidebar() {
  const nav = document.getElementById("sidebarNav");
  const groups = currentUser.role === "tenant" ? NAV_CONFIG.tenant : NAV_CONFIG.admin_landlord;
  nav.innerHTML = groups.map(g => {
    const visibleItems = g.items.filter(it => !it.roles || it.roles.includes(currentUser.role));
    if (!visibleItems.length) return "";
    return `
      <div class="nav-group-label">${g.group}</div>
      ${visibleItems.map(it => {
        const badge = it.badgeFn ? it.badgeFn() : 0;
        return `
          <button class="nav-item ${currentRoute === it.id ? "active" : ""}" data-route="${it.id}" onclick="navigate('${it.id}')">
            <span class="nav-item-left">
              ${it.num ? `<span class="nav-num">${it.num}</span>` : `<span>${it.icon}</span>`}
              <span>${it.label}</span>
            </span>
            ${badge > 0 ? `<span class="nav-badge">${badge}</span>` : ""}
          </button>
        `;
      }).join("")}
    `;
  }).join("");
  document.getElementById("notifBadge").textContent = db.notifications.length;
}

const ROUTE_TITLES = {
  "dashboard": ["Bảng điều khiển tổng quan", "Theo dõi doanh thu, tỷ lệ lấp đầy, cảnh báo thông minh"],
  "floorplan": ["Sơ đồ phòng trọ theo từng tầng", "Trực quan hóa trạng thái phòng theo khu & tầng"],
  "accounts": ["1. Quản lý Tài khoản & Phân quyền", "Quản trị viên, Chủ nhà trọ và Người thuê"],
  "areas": ["2. Quản lý Khu trọ & Tòa nhà", "Danh sách khu trọ, số tầng và địa chỉ"],
  "rooms": ["3. Quản lý Phòng trọ", "Thêm, sửa, xóa, tìm kiếm & cập nhật trạng thái"],
  "tenants": ["4. Quản lý Người thuê", "Hồ sơ cá nhân, CCCD, liên hệ & lịch sử thuê"],
  "contracts": ["5. Quản lý Hợp đồng & Tiền cọc", "Lập, gia hạn, thanh lý & cảnh báo hết hạn"],
  "services": ["6. Quản lý Dịch vụ", "Đơn giá điện, nước, Internet, giữ xe, vệ sinh"],
  "utilities": ["7. Ghi chỉ số Điện nước & OCR", "Tính tiền tự động & cảnh báo tiêu thụ bất thường"],
  "invoices": ["8. Quản lý Hóa đơn", "Lập hóa đơn tự động, xuất PDF & in hóa đơn"],
  "payments": ["9. Thanh toán & Công nợ", "Ghi nhận thanh toán tiền mặt / chuyển khoản"],
  "transactions": ["10. Quản lý Thu chi", "Theo dõi doanh thu, chi phí và lợi nhuận ròng"],
  "issues": ["11. Tiếp nhận & Xử lý Sự cố", "Yêu cầu sửa chữa từ người thuê"],
  "notifications": ["12. Thông báo thời gian thực", "Gửi thông báo tiền phòng, lịch bảo trì, nội quy"],
  "reports": ["13. Báo cáo & Thống kê", "Biểu đồ trực quan, xuất báo cáo Excel & PDF"],
  "assets": ["14. Quản lý Tài sản & Bàn giao", "Theo dõi thiết bị, nội thất từng phòng"],
  "listings": ["Đăng tin phòng trống & Lịch xem phòng", "Quản lý tin đăng công khai và lịch hẹn khách"],
  "ai-assistant": ["Trợ lý AI, Phát hiện bất thường & Dự báo", "5 tính năng AI tích hợp trên dữ liệu thực"],
  "erd": ["Thiết kế Cơ sở dữ liệu (ERD)", "Sơ đồ thực thể – liên kết chuẩn 14 phân hệ"],
  "tenant-home": ["Không gian Người thuê trọ", "Thông tin phòng đang thuê và hợp đồng của bạn"]
};

function navigate(route) {
  currentRoute = route;
  toggleSidebar(false);
  buildSidebar();
  const [title, sub] = ROUTE_TITLES[route] || ["NhàTrọPro", ""];
  document.getElementById("pageTitle").textContent = title;
  document.getElementById("pageSubtitle").textContent = sub;
  renderCurrentView();
}

function renderCurrentView() {
  const main = document.getElementById("mainContent");
  const handlers = {
    "dashboard": renderDashboard,
    "floorplan": renderFloorPlan,
    "accounts": renderAccounts,
    "areas": renderAreas,
    "rooms": renderRooms,
    "tenants": renderTenants,
    "contracts": renderContracts,
    "services": renderServices,
    "utilities": renderUtilities,
    "invoices": renderInvoices,
    "payments": renderPayments,
    "transactions": renderTransactions,
    "issues": renderIssues,
    "notifications": renderNotifications,
    "reports": renderReports,
    "assets": renderAssets,
    "listings": renderListings,
    "ai-assistant": renderAIAssistant,
    "erd": renderERD,
    "tenant-home": renderTenantHome
  };
  (handlers[currentRoute] || renderDashboard)(main);
}

// ============================================================================
// BUSINESS LOGIC COMPUTATIONS (CẢNH BÁO, BẤT THƯỜNG, LỢI NHUẬN)
// ============================================================================
function getExpiringContracts(days = 30) {
  return db.contracts.filter(c => {
    if (c.status !== "Hiệu lực") return false;
    const diff = daysBetween(TODAY, c.endDate);
    return diff >= 0 && diff <= days;
  });
}

function getElectricAnomalies(thresholdPct = 30) {
  const curr = db.utilities.filter(u => u.month === "2026-12");
  const prev = db.utilities.filter(u => u.month === "2026-11");
  const list = [];
  curr.forEach(c => {
    const p = prev.find(x => x.roomId === c.roomId);
    if (!p) return;
    const currUse = c.elecNew - c.elecOld;
    const prevUse = p.elecNew - p.elecOld;
    if (prevUse > 0) {
      const pct = ((currUse - prevUse) / prevUse) * 100;
      if (pct > thresholdPct) {
        list.push({ roomId: c.roomId, prevUse, currUse, pct: Math.round(pct) });
      }
    }
  });
  return list;
}

function getMonthlyFinance6Months() {
  const months = ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"];
  return months.map(m => {
    const thu = db.transactions.filter(t => t.date.startsWith(m) && t.type === "Thu").reduce((s, t) => s + t.amount, 0);
    const chi = db.transactions.filter(t => t.date.startsWith(m) && t.type === "Chi").reduce((s, t) => s + t.amount, 0);
    return { month: m, thu, chi, profit: thu - chi };
  });
}

// ============================================================================
// SVG CHARTS (OFFLINE, SHARP, ZERO EXTERNAL DEPENDENCY)
// ============================================================================
function buildBarChartSVG(data) {
  const maxVal = Math.max(...data.map(d => Math.max(d.thu, d.chi)), 1);
  const w = 520, h = 210, padL = 55, padB = 30, chartH = 155;
  const barW = 22, gap = (w - padL - 20) / data.length;
  let bars = "";
  data.forEach((d, i) => {
    const x = padL + i * gap + 12;
    const hThu = (d.thu / maxVal) * chartH;
    const hChi = (d.chi / maxVal) * chartH;
    bars += `
      <rect x="${x}" y="${15 + chartH - hThu}" width="${barW}" height="${hThu}" rx="4" fill="#0f766e" />
      <rect x="${x + barW + 4}" y="${15 + chartH - hChi}" width="${barW}" height="${hChi}" rx="4" fill="#f59e0b" />
      <text x="${x + barW}" y="${h - 8}" text-anchor="middle" font-size="11" fill="#64748b">${d.month.slice(5)}/${d.month.slice(2,4)}</text>
    `;
  });
  return `
    <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto">
      <line x1="${padL}" y1="${15 + chartH}" x2="${w - 10}" y2="${15 + chartH}" stroke="#cbd5e1" />
      <text x="4" y="24" font-size="10.5" fill="#64748b">${Math.round(maxVal / 1e6)}tr</text>
      <text x="4" y="${15 + chartH / 2}" font-size="10.5" fill="#64748b">${Math.round(maxVal / 2e6)}tr</text>
      <text x="4" y="${15 + chartH}" font-size="10.5" fill="#64748b">0</text>
      ${bars}
    </svg>
    <div style="display:flex;gap:16px;justify-content:center;font-size:12px;margin-top:6px">
      <span><span style="display:inline-block;width:10px;height:10px;background:#0f766e;border-radius:2px"></span> Doanh thu</span>
      <span><span style="display:inline-block;width:10px;height:10px;background:#f59e0b;border-radius:2px"></span> Chi phí</span>
    </div>
  `;
}

// ============================================================================
// DASHBOARD & FLOOR PLAN
// ============================================================================
function renderDashboard(el) {
  const totalRooms = db.rooms.length;
  const rentedRooms = db.rooms.filter(r => r.status === "Đã thuê").length;
  const emptyRooms = db.rooms.filter(r => r.status === "Trống").length;
  const occRate = totalRooms ? Math.round((rentedRooms / totalRooms) * 100) : 0;
  const totalDebt = db.invoices.reduce((s, i) => s + Math.max(0, i.total - i.paid), 0);
  const fin6 = getMonthlyFinance6Months();
  const profit6 = fin6.reduce((s, m) => s + m.profit, 0);
  const expiring = getExpiringContracts();
  const anomalies = getElectricAnomalies();

  el.innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label"><span>Tỷ lệ lấp đầy</span><span>🏠</span></div>
        <div class="kpi-value">${occRate}% (${rentedRooms}/${totalRooms})</div>
        <div class="kpi-sub">Còn ${emptyRooms} phòng trống sẵn sàng cho thuê</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label"><span>Lợi nhuận 6 tháng gần nhất</span><span>💰</span></div>
        <div class="kpi-value" style="color:var(--primary)">${formatVND(profit6)}</div>
        <div class="kpi-sub">Tổng thu trừ chi phí vận hành</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label"><span>Công nợ chưa thu (T12)</span><span>🧾</span></div>
        <div class="kpi-value" style="color:var(--danger)">${formatVND(totalDebt)}</div>
        <div class="kpi-sub">${db.invoices.filter(i => i.total > i.paid).length} phòng chưa thanh toán đủ</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label"><span>Cảnh báo hệ thống</span><span>⚠️</span></div>
        <div class="kpi-value">${expiring.length + anomalies.length}</div>
        <div class="kpi-sub">${expiring.length} HĐ sắp hết hạn • ${anomalies.length} điện tăng &gt;30%</div>
      </div>
    </div>

    ${expiring.length ? `<div class="alert alert-warning"><span>⏰</span><div><strong>Cảnh báo hợp đồng sắp hết hạn (30 ngày tới):</strong> ${expiring.map(c => `${c.code} (${getRoomLabel(c.roomId)} - hết hạn ${c.endDate})`).join("; ")}</div></div>` : ""}
    ${anomalies.length ? `<div class="alert alert-danger"><span>⚡</span><div><strong>AI Phát hiện bất thường tiêu thụ điện (&gt;30%):</strong> ${anomalies.map(a => `${getRoomLabel(a.roomId)} tăng ${a.pct}% (${a.prevUse} → ${a.currUse} kWh)`).join("; ")}</div></div>` : ""}

    <div class="grid-2">
      <div class="card">
        <div class="card-header">
          <h3>Biểu đồ Doanh thu & Chi phí (6 tháng gần nhất)</h3>
          <button class="btn btn-outline btn-sm" onclick="navigate('reports')">Chi tiết</button>
        </div>
        <div class="card-body">${buildBarChartSVG(fin6)}</div>
      </div>
      <div class="card">
        <div class="card-header">
          <h3>Hóa đơn cần thu tháng 12/2026</h3>
          <button class="btn btn-outline btn-sm" onclick="navigate('invoices')">Xem tất cả</button>
        </div>
        <div class="card-body table-wrap">
          <table>
            <thead><tr><th>Phòng</th><th>Còn nợ</th><th>Trạng thái</th><th></th></tr></thead>
            <tbody>
              ${db.invoices.filter(i => i.total > i.paid).map(i => `
                <tr>
                  <td><strong>${getRoom(i.roomId)?.code}</strong></td>
                  <td style="color:var(--danger);font-weight:700">${formatVND(i.total - i.paid)}</td>
                  <td>${statusBadge(i.status)}</td>
                  <td><button class="btn btn-primary btn-sm" onclick="openPayModal('${i.id}')">Thu tiền</button></td>
                </tr>
              `).join("") || `<tr><td colspan="4">Tất cả hóa đơn đã thanh toán đủ!</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function renderFloorPlan(el) {
  const areaHtml = db.areas.map(area => {
    const areaRooms = db.rooms.filter(r => r.areaId === area.id);
    const floors = [...new Set(areaRooms.map(r => r.floor))].sort((a, b) => a - b);
    return `
      <div class="card">
        <div class="card-header">
          <div>
            <h3>🏢 ${esc(area.name)}</h3>
            <small style="color:var(--text-muted)">${esc(area.address)} • ${areaRooms.length} phòng</small>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            ${statusBadge("Trống")} ${statusBadge("Đã thuê")} ${statusBadge("Đặt cọc")} ${statusBadge("Bảo trì")}
          </div>
        </div>
        <div class="card-body">
          ${floors.map(f => {
            const fRooms = areaRooms.filter(r => r.floor === f);
            return `
              <div class="floor-section">
                <div class="floor-title"><span>Tầng ${f}</span><span>${fRooms.length} phòng</span></div>
                <div class="room-grid">
                  ${fRooms.map(r => {
                    const cls = r.status === "Trống" ? "status-empty" : r.status === "Đã thuê" ? "status-rented" : r.status === "Bảo trì" ? "status-maint" : "status-deposit";
                    const contract = db.contracts.find(c => c.roomId === r.id && c.status === "Hiệu lực");
                    const tenant = contract ? getTenant(contract.tenantId) : null;
                    return `
                      <div class="room-tile ${cls}" onclick="openRoomQuickDetail('${r.id}')">
                        <div class="room-tile-top">
                          <span class="room-code">${esc(r.code)}</span>
                          ${statusBadge(r.status)}
                        </div>
                        <div class="room-price">${formatVND(r.price)}/tháng</div>
                        <div class="room-meta">📐 ${r.area}m² • ${tenant ? "👤 " + esc(tenant.fullName) : "Chưa có người thuê"}</div>
                        <div class="room-meta">${esc(r.amenities)}</div>
                      </div>
                    `;
                  }).join("")}
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }).join("");
  el.innerHTML = areaHtml;
}

function openRoomQuickDetail(roomId) {
  const r = getRoom(roomId);
  const contract = db.contracts.find(c => c.roomId === roomId && c.status === "Hiệu lực");
  const tenant = contract ? getTenant(contract.tenantId) : null;
  openModal(`Chi tiết phòng ${r.code}`, `
    <p><strong>Khu trọ:</strong> ${esc(getArea(r.areaId)?.name)} (Tầng ${r.floor})</p>
    <p><strong>Giá thuê:</strong> ${formatVND(r.price)} • <strong>Diện tích:</strong> ${r.area}m²</p>
    <p><strong>Trạng thái:</strong> ${statusBadge(r.status)}</p>
    <p><strong>Tiện ích:</strong> ${esc(r.amenities)}</p>
    <p><strong>Người thuê hiện tại:</strong> ${tenant ? `${esc(tenant.fullName)} (${tenant.phone})` : "Chưa có"}</p>
    <div style="display:flex;gap:8px;margin-top:16px">
      <button class="btn btn-outline" onclick="closeModal();navigate('rooms')">Quản lý phòng</button>
      ${r.status === "Trống" ? `<button class="btn btn-primary" onclick="closeModal();navigate('contracts')">Lập hợp đồng mới</button>` : ""}
    </div>
  `);
}

// ============================================================================
// 1. TÀI KHOẢN (ADMIN)
// ============================================================================
function renderAccounts(el) {
  el.innerHTML = `
    <div class="toolbar">
      <div class="toolbar-filters">
        <button class="btn btn-outline btn-sm" onclick="resetDemoData()">🔄 Khôi phục dữ liệu mẫu</button>
      </div>
      <button class="btn btn-primary" onclick="openAccountForm()">+ Thêm tài khoản</button>
    </div>
    <div class="card"><div class="table-wrap">
      <table>
        <thead><tr><th>Họ tên</th><th>Username</th><th>SĐT</th><th>Vai trò</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
        <tbody>
          ${db.users.map(u => `
            <tr>
              <td><strong>${esc(u.fullName)}</strong><br><small style="color:var(--text-muted)">${esc(u.email)}</small></td>
              <td><code>${esc(u.username)}</code></td>
              <td>${esc(u.phone)}</td>
              <td><span class="badge badge-info">${u.role === "admin" ? "Quản trị viên" : u.role === "landlord" ? "Chủ trọ" : "Người thuê"}</span></td>
              <td>${u.active ? `<span class="badge badge-success">Hoạt động</span>` : `<span class="badge badge-danger">Đã khóa</span>`}</td>
              <td>
                <button class="btn btn-outline btn-sm" onclick="toggleUserActive('${u.id}')">${u.active ? "Khóa" : "Mở khóa"}</button>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div></div>
  `;
}

function toggleUserActive(id) {
  const u = db.users.find(x => x.id === id);
  if (u.id === currentUser.id) return showToast("Không thể tự khóa tài khoản đang đăng nhập!", "warning");
  u.active = !u.active;
  saveDB();
  renderAccounts(document.getElementById("mainContent"));
}

function openAccountForm() {
  openModal("Thêm tài khoản mới", `
    <form onsubmit="saveAccount(event)">
      <div class="form-group"><label>Họ và tên *</label><input id="accName" required></div>
      <div class="form-row">
        <div class="form-group"><label>Username *</label><input id="accUser" required></div>
        <div class="form-group"><label>Mật khẩu *</label><input id="accPass" required value="123"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Số điện thoại *</label><input id="accPhone" required pattern="0[0-9]{9}"></div>
        <div class="form-group"><label>Vai trò</label>
          <select id="accRole"><option value="landlord">Chủ trọ</option><option value="tenant">Người thuê</option><option value="admin">Quản trị viên</option></select>
        </div>
      </div>
      <button type="submit" class="btn btn-primary btn-full">Lưu tài khoản</button>
    </form>
  `);
}

function saveAccount(e) {
  e.preventDefault();
  const username = document.getElementById("accUser").value.trim();
  if (db.users.some(u => u.username === username)) return showToast("Username đã tồn tại!", "error");
  db.users.push({
    id: uid("u"), username, password: document.getElementById("accPass").value,
    fullName: document.getElementById("accName").value.trim(),
    phone: document.getElementById("accPhone").value.trim(),
    email: username + "@nhatropro.vn", role: document.getElementById("accRole").value, active: true
  });
  saveDB(); closeModal(); renderAccounts(document.getElementById("mainContent"));
  showToast("Đã thêm tài khoản mới!", "success");
}

// ============================================================================
// 2. KHU TRỌ
// ============================================================================
function renderAreas(el) {
  el.innerHTML = `
    <div class="toolbar">
      <div></div>
      <button class="btn btn-primary" onclick="openAreaForm()">+ Thêm khu trọ</button>
    </div>
    <div class="card"><div class="table-wrap">
      <table>
        <thead><tr><th>Tên khu trọ</th><th>Địa chỉ</th><th>Số tầng</th><th>Số phòng</th><th>Quản lý</th><th>Thao tác</th></tr></thead>
        <tbody>
          ${db.areas.map(a => `
            <tr>
              <td><strong>${esc(a.name)}</strong><br><small style="color:var(--text-muted)">${esc(a.description)}</small></td>
              <td>${esc(a.address)}</td>
              <td>${a.floors} tầng</td>
              <td>${db.rooms.filter(r => r.areaId === a.id).length} phòng</td>
              <td>${esc(a.manager)}</td>
              <td>
                <button class="btn btn-outline btn-sm" onclick="openAreaForm('${a.id}')">Sửa</button>
                <button class="btn btn-danger btn-sm" onclick="deleteArea('${a.id}')">Xóa</button>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div></div>
  `;
}

function openAreaForm(id = null) {
  const a = id ? getArea(id) : { name: "", address: "", floors: 3, manager: currentUser.fullName, description: "" };
  openModal(id ? "Cập nhật khu trọ" : "Thêm khu trọ mới", `
    <form onsubmit="saveArea(event, '${id || ""}')">
      <div class="form-group"><label>Tên khu trọ *</label><input id="arName" required value="${esc(a.name)}"></div>
      <div class="form-group"><label>Địa chỉ *</label><input id="arAddr" required value="${esc(a.address)}"></div>
      <div class="form-row">
        <div class="form-group"><label>Số tầng *</label><input type="number" id="arFloors" min="1" max="20" required value="${a.floors}"></div>
        <div class="form-group"><label>Người quản lý</label><input id="arMgr" value="${esc(a.manager)}"></div>
      </div>
      <div class="form-group"><label>Mô tả</label><textarea id="arDesc" rows="2">${esc(a.description)}</textarea></div>
      <button type="submit" class="btn btn-primary btn-full">Lưu khu trọ</button>
    </form>
  `);
}

function saveArea(e, id) {
  e.preventDefault();
  const data = {
    name: document.getElementById("arName").value.trim(),
    address: document.getElementById("arAddr").value.trim(),
    floors: Number(document.getElementById("arFloors").value),
    manager: document.getElementById("arMgr").value.trim(),
    description: document.getElementById("arDesc").value.trim()
  };
  if (id) Object.assign(getArea(id), data);
  else db.areas.push({ id: uid("a"), ...data });
  saveDB(); closeModal(); renderAreas(document.getElementById("mainContent"));
  showToast("Đã lưu thông tin khu trọ!", "success");
}

function deleteArea(id) {
  if (db.rooms.some(r => r.areaId === id)) return showToast("Không thể xóa khu trọ đang có phòng!", "error");
  db.areas = db.areas.filter(a => a.id !== id);
  saveDB(); renderAreas(document.getElementById("mainContent"));
  showToast("Đã xóa khu trọ.", "success");
}

// ============================================================================
// 3. PHÒNG TRỌ
// ============================================================================
function renderRooms(el) {
  const q = (document.getElementById("rmFilterQ")?.value || "").toLowerCase();
  const st = document.getElementById("rmFilterStatus")?.value || "";
  const list = db.rooms.filter(r => {
    if (st && r.status !== st) return false;
    if (q && !`${r.code} ${r.amenities} ${getArea(r.areaId)?.name}`.toLowerCase().includes(q)) return false;
    return true;
  });

  el.innerHTML = `
    <div class="toolbar">
      <div class="toolbar-filters">
        <input id="rmFilterQ" placeholder="Tìm mã phòng, tiện ích..." value="${esc(q)}" oninput="renderRooms(document.getElementById('mainContent'))" />
        <select id="rmFilterStatus" onchange="renderRooms(document.getElementById('mainContent'))">
          <option value="">Tất cả trạng thái</option>
          ${["Trống","Đã thuê","Đặt cọc","Bảo trì"].map(s => `<option ${st===s?"selected":""}>${s}</option>`).join("")}
        </select>
      </div>
      <button class="btn btn-primary" onclick="openRoomForm()">+ Thêm phòng</button>
    </div>
    <div class="card"><div class="table-wrap">
      <table>
        <thead><tr><th>Mã phòng</th><th>Khu trọ</th><th>Tầng</th><th>Giá thuê</th><th>Diện tích</th><th>Trạng thái</th><th>Đăng tin</th><th>Thao tác</th></tr></thead>
        <tbody>
          ${list.map(r => `
            <tr>
              <td><strong>${esc(r.code)}</strong></td>
              <td>${esc(getArea(r.areaId)?.name)}</td>
              <td>Tầng ${r.floor}</td>
              <td><strong>${formatVND(r.price)}</strong></td>
              <td>${r.area} m²</td>
              <td>${statusBadge(r.status)}</td>
              <td><button class="btn btn-outline btn-sm" onclick="toggleRoomListed('${r.id}')">${r.listed ? "✅ Đang đăng" : "Ẩn"}</button></td>
              <td>
                <button class="btn btn-outline btn-sm" onclick="openRoomForm('${r.id}')">Sửa</button>
                <button class="btn btn-danger btn-sm" onclick="deleteRoom('${r.id}')">Xóa</button>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div></div>
  `;
}

function toggleRoomListed(id) {
  const r = getRoom(id);
  r.listed = !r.listed;
  saveDB();
  renderRooms(document.getElementById("mainContent"));
  showToast(r.listed ? `Đã đăng tin phòng ${r.code} lên cổng tìm phòng!` : `Đã ẩn tin phòng ${r.code}.`, "success");
}

function openRoomForm(id = null) {
  const r = id ? getRoom(id) : { areaId: db.areas[0]?.id || "", code: "", floor: 1, price: 3000000, area: 20, maxPeople: 2, status: "Trống", amenities: "Máy lạnh, Kệ bếp", listed: true };
  openModal(id ? `Cập nhật phòng ${r.code}` : "Thêm phòng trọ mới", `
    <form onsubmit="saveRoom(event, '${id || ""}')">
      <div class="form-row">
        <div class="form-group"><label>Khu trọ *</label>
          <select id="rmArea" required>${db.areas.map(a => `<option value="${a.id}" ${a.id===r.areaId?"selected":""}>${esc(a.name)}</option>`).join("")}</select>
        </div>
        <div class="form-group"><label>Mã phòng *</label><input id="rmCode" required value="${esc(r.code)}" placeholder="VD: P104"></div>
      </div>
      <div class="form-row-3">
        <div class="form-group"><label>Tầng *</label><input type="number" id="rmFloor" min="1" required value="${r.floor}"></div>
        <div class="form-group"><label>Giá thuê (đ) *</label><input type="number" id="rmPrice" min="500000" step="50000" required value="${r.price}"></div>
        <div class="form-group"><label>Diện tích (m²)</label><input type="number" id="rmAreaSq" min="8" required value="${r.area}"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Trạng thái</label>
          <select id="rmStatus">${["Trống","Đã thuê","Đặt cọc","Bảo trì"].map(s => `<option ${s===r.status?"selected":""}>${s}</option>`).join("")}</select>
        </div>
        <div class="form-group"><label>Số người tối đa</label><input type="number" id="rmMax" min="1" max="6" value="${r.maxPeople}"></div>
      </div>
      <div class="form-group"><label>Tiện ích</label><input id="rmAmen" value="${esc(r.amenities)}"></div>
      <button type="submit" class="btn btn-primary btn-full">Lưu thông tin phòng</button>
    </form>
  `);
}

function saveRoom(e, id) {
  e.preventDefault();
  const data = {
    areaId: document.getElementById("rmArea").value,
    code: document.getElementById("rmCode").value.trim().toUpperCase(),
    floor: Number(document.getElementById("rmFloor").value),
    price: Number(document.getElementById("rmPrice").value),
    area: Number(document.getElementById("rmAreaSq").value),
    status: document.getElementById("rmStatus").value,
    maxPeople: Number(document.getElementById("rmMax").value),
    amenities: document.getElementById("rmAmen").value.trim(),
    listed: document.getElementById("rmStatus").value === "Trống"
  };
  if (id) Object.assign(getRoom(id), data);
  else db.rooms.push({ id: uid("r"), ...data, description: "" });
  saveDB(); closeModal(); renderRooms(document.getElementById("mainContent"));
  showToast("Đã lưu thông tin phòng!", "success");
}

function deleteRoom(id) {
  if (db.contracts.some(c => c.roomId === id && c.status === "Hiệu lực")) {
    return showToast("Phòng đang có hợp đồng hiệu lực, không thể xóa!", "error");
  }
  db.rooms = db.rooms.filter(r => r.id !== id);
  saveDB(); renderRooms(document.getElementById("mainContent"));
  showToast("Đã xóa phòng.", "success");
}

// ============================================================================
// 4. NGƯỜI THUÊ
// ============================================================================
function renderTenants(el) {
  el.innerHTML = `
    <div class="toolbar">
      <div></div>
      <button class="btn btn-primary" onclick="openTenantForm()">+ Thêm người thuê</button>
    </div>
    <div class="card"><div class="table-wrap">
      <table>
        <thead><tr><th>Họ và tên</th><th>CCCD</th><th>SĐT</th><th>Quê quán</th><th>Phòng hiện tại</th><th>Lịch sử thuê</th><th>Thao tác</th></tr></thead>
        <tbody>
          ${db.tenants.map(t => `
            <tr>
              <td><strong>${esc(t.fullName)}</strong><br><small style="color:var(--text-muted)">${esc(t.job)}</small></td>
              <td><code>${esc(t.cccd)}</code></td>
              <td>${esc(t.phone)}</td>
              <td>${esc(t.hometown)}</td>
              <td>${t.roomId ? `<strong>${getRoom(t.roomId)?.code}</strong>` : "—"}</td>
              <td><small>${esc(t.history)}</small></td>
              <td>
                <button class="btn btn-outline btn-sm" onclick="openTenantForm('${t.id}')">Sửa</button>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div></div>
  `;
}

function openTenantForm(id = null) {
  const t = id ? getTenant(id) : { fullName: "", cccd: "", phone: "", email: "", hometown: "", job: "", roomId: "", history: "Thuê mới" };
  openModal(id ? "Cập nhật người thuê" : "Thêm người thuê mới", `
    <form onsubmit="saveTenant(event, '${id || ""}')">
      <div class="form-group"><label>Họ và tên *</label><input id="tnName" required value="${esc(t.fullName)}"></div>
      <div class="form-row">
        <div class="form-group"><label>CCCD (12 số) *</label><input id="tnCccd" required pattern="[0-9]{12}" value="${esc(t.cccd)}" placeholder="079099001234"></div>
        <div class="form-group"><label>Số điện thoại (10 số) *</label><input id="tnPhone" required pattern="0[0-9]{9}" value="${esc(t.phone)}" placeholder="0901234567"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Quê quán</label><input id="tnHome" value="${esc(t.hometown)}"></div>
        <div class="form-group"><label>Nghề nghiệp</label><input id="tnJob" value="${esc(t.job)}"></div>
      </div>
      <div class="form-group"><label>Email</label><input type="email" id="tnEmail" value="${esc(t.email)}"></div>
      <button type="submit" class="btn btn-primary btn-full">Lưu hồ sơ người thuê</button>
    </form>
  `);
}

function saveTenant(e, id) {
  e.preventDefault();
  const data = {
    fullName: document.getElementById("tnName").value.trim(),
    cccd: document.getElementById("tnCccd").value.trim(),
    phone: document.getElementById("tnPhone").value.trim(),
    hometown: document.getElementById("tnHome").value.trim(),
    job: document.getElementById("tnJob").value.trim(),
    email: document.getElementById("tnEmail").value.trim()
  };
  if (id) Object.assign(getTenant(id), data);
  else db.tenants.push({ id: uid("t"), ...data, roomId: "", status: "Chờ nhận phòng", history: `Tạo hồ sơ ${TODAY}` });
  saveDB(); closeModal(); renderTenants(document.getElementById("mainContent"));
  showToast("Đã lưu thông tin người thuê!", "success");
}

// ============================================================================
// 5. HỢP ĐỒNG & TIỀN CỌC
// ============================================================================
function renderContracts(el) {
  const exp = getExpiringContracts();
  el.innerHTML = `
    ${exp.length ? `<div class="alert alert-warning"><span>⏰</span><div>Có <strong>${exp.length} hợp đồng</strong> sắp hết hạn trong 30 ngày tới: ${exp.map(c => c.code).join(", ")}. Hãy gia hạn hoặc liên hệ thanh lý.</div></div>` : ""}
    <div class="toolbar">
      <div></div>
      <button class="btn btn-primary" onclick="openContractForm()">+ Lập hợp đồng mới</button>
    </div>
    <div class="card"><div class="table-wrap">
      <table>
        <thead><tr><th>Mã HĐ</th><th>Phòng</th><th>Người thuê</th><th>Thời hạn</th><th>Giá thuê</th><th>Tiền cọc</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
        <tbody>
          ${db.contracts.map(c => {
            const daysLeft = daysBetween(TODAY, c.endDate);
            const warn = c.status === "Hiệu lực" && daysLeft >= 0 && daysLeft <= 30;
            return `
              <tr>
                <td><strong>${esc(c.code)}</strong></td>
                <td>${esc(getRoomLabel(c.roomId))}</td>
                <td>${esc(getTenant(c.tenantId)?.fullName)}</td>
                <td>${c.startDate} → ${c.endDate} ${warn ? `<br><span class="badge badge-warning">Còn ${daysLeft} ngày</span>` : ""}</td>
                <td>${formatVND(c.rentPrice)}</td>
                <td><strong>${formatVND(c.deposit)}</strong></td>
                <td>${statusBadge(c.status)}</td>
                <td>
                  ${c.status === "Hiệu lực" ? `
                    <button class="btn btn-outline btn-sm" onclick="extendContract('${c.id}')">Gia hạn +6T</button>
                    <button class="btn btn-danger btn-sm" onclick="terminateContract('${c.id}')">Thanh lý</button>
                  ` : "—"}
                </td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
    </div></div>
  `;
}

function openContractForm() {
  const emptyRooms = db.rooms.filter(r => r.status === "Trống" || r.status === "Đặt cọc");
  if (!emptyRooms.length) return showToast("Hiện không còn phòng trống để lập hợp đồng!", "warning");
  openModal("Lập hợp đồng thuê phòng mới", `
    <form onsubmit="saveContract(event)">
      <div class="form-row">
        <div class="form-group"><label>Chọn phòng *</label>
          <select id="ctRoom" required>${emptyRooms.map(r => `<option value="${r.id}">${r.code} - ${formatVND(r.price)}</option>`).join("")}</select>
        </div>
        <div class="form-group"><label>Chọn người thuê *</label>
          <select id="ctTenant" required>${db.tenants.map(t => `<option value="${t.id}">${esc(t.fullName)} (${t.phone})</option>`).join("")}</select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Ngày bắt đầu *</label><input type="date" id="ctStart" required value="${TODAY}"></div>
        <div class="form-group"><label>Ngày kết thúc *</label><input type="date" id="ctEnd" required value="2027-12-19"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Tiền cọc (đ) *</label><input type="number" id="ctDeposit" required value="3000000" min="0"></div>
        <div class="form-group"><label>Ghi chú</label><input id="ctNote" placeholder="VD: Cọc 1 tháng"></div>
      </div>
      <button type="submit" class="btn btn-primary btn-full">Ký hợp đồng & Giao phòng</button>
    </form>
  `);
}

function saveContract(e) {
  e.preventDefault();
  const roomId = document.getElementById("ctRoom").value;
  const tenantId = document.getElementById("ctTenant").value;
  const startDate = document.getElementById("ctStart").value;
  const endDate = document.getElementById("ctEnd").value;
  if (endDate <= startDate) return showToast("Ngày kết thúc phải sau ngày bắt đầu!", "error");

  const room = getRoom(roomId);
  const tenant = getTenant(tenantId);
  db.contracts.unshift({
    id: uid("c"),
    code: "HD-2026-" + String(db.contracts.length + 1).padStart(3, "0"),
    roomId, tenantId, startDate, endDate,
    rentPrice: room.price,
    deposit: Number(document.getElementById("ctDeposit").value),
    status: "Hiệu lực",
    note: document.getElementById("ctNote").value.trim()
  });
  room.status = "Đã thuê";
  room.listed = false;
  tenant.roomId = roomId;
  tenant.status = "Đang thuê";
  tenant.history += `; Thuê ${room.code} từ ${startDate}`;
  saveDB(); closeModal(); renderContracts(document.getElementById("mainContent"));
  showToast(`Đã lập hợp đồng cho phòng ${room.code}!`, "success");
}

function extendContract(id) {
  const c = db.contracts.find(x => x.id === id);
  const d = new Date(c.endDate);
  d.setMonth(d.getMonth() + 6);
  c.endDate = d.toISOString().slice(0, 10);
  saveDB(); renderContracts(document.getElementById("mainContent"));
  showToast(`Đã gia hạn hợp đồng ${c.code} thêm 6 tháng đến ${c.endDate}!`, "success");
}

function terminateContract(id) {
  if (!confirm("Xác nhận thanh lý hợp đồng và trả phòng về trạng thái Trống?")) return;
  const c = db.contracts.find(x => x.id === id);
  c.status = "Đã thanh lý";
  const r = getRoom(c.roomId);
  if (r) { r.status = "Trống"; r.listed = true; }
  saveDB(); renderContracts(document.getElementById("mainContent"));
  showToast(`Đã thanh lý hợp đồng ${c.code}. Phòng ${r?.code} đã trống.`, "success");
}

// ============================================================================
// 6. DỊCH VỤ
// ============================================================================
function renderServices(el) {
  el.innerHTML = `
    <div class="toolbar"><div></div><button class="btn btn-primary" onclick="openServiceForm()">+ Thêm dịch vụ</button></div>
    <div class="card"><div class="table-wrap">
      <table>
        <thead><tr><th>Tên dịch vụ</th><th>Đơn vị tính</th><th>Đơn giá</th><th>Cách tính</th><th>Thao tác</th></tr></thead>
        <tbody>
          ${db.services.map(s => `
            <tr>
              <td><strong>${esc(s.name)}</strong></td>
              <td>${esc(s.unit)}</td>
              <td><strong>${formatVND(s.price)}</strong></td>
              <td><span class="badge badge-info">${esc(s.type)}</span></td>
              <td><button class="btn btn-outline btn-sm" onclick="openServiceForm('${s.id}')">Sửa giá</button></td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div></div>
  `;
}

function openServiceForm(id = null) {
  const s = id ? db.services.find(x => x.id === id) : { name: "", unit: "Tháng", price: 50000, type: "Cố định" };
  openModal(id ? "Cập nhật dịch vụ" : "Thêm dịch vụ", `
    <form onsubmit="saveService(event, '${id || ""}')">
      <div class="form-group"><label>Tên dịch vụ *</label><input id="svName" required value="${esc(s.name)}"></div>
      <div class="form-row">
        <div class="form-group"><label>Đơn vị tính *</label><input id="svUnit" required value="${esc(s.unit)}"></div>
        <div class="form-group"><label>Đơn giá (đ) *</label><input type="number" id="svPrice" min="0" required value="${s.price}"></div>
      </div>
      <div class="form-group"><label>Cách tính</label>
        <select id="svType"><option ${s.type==="Theo chỉ số"?"selected":""}>Theo chỉ số</option><option ${s.type==="Cố định"?"selected":""}>Cố định</option></select>
      </div>
      <button type="submit" class="btn btn-primary btn-full">Lưu dịch vụ</button>
    </form>
  `);
}

function saveService(e, id) {
  e.preventDefault();
  const data = {
    name: document.getElementById("svName").value.trim(),
    unit: document.getElementById("svUnit").value.trim(),
    price: Number(document.getElementById("svPrice").value),
    type: document.getElementById("svType").value,
    active: true
  };
  if (id) Object.assign(db.services.find(x => x.id === id), data);
  else db.services.push({ id: uid("s"), ...data });
  saveDB(); closeModal(); renderServices(document.getElementById("mainContent"));
  showToast("Đã cập nhật bảng giá dịch vụ!", "success");
}

// ============================================================================
// 7. ĐIỆN NƯỚC (TỰ ĐỘNG TÍNH + OCR + PHÁT HIỆN BẤT THƯỜNG)
// ============================================================================
function renderUtilities(el) {
  const anomalies = getElectricAnomalies();
  const isTenant = currentUser.role === "tenant";
  const rows = db.utilities.filter(u => u.month === "2026-12" && (!isTenant || getTenant(currentUser.tenantId)?.roomId === u.roomId));

  el.innerHTML = `
    ${!isTenant && anomalies.length ? `<div class="alert alert-danger"><span>⚡</span><div><strong>Cảnh báo AI phát hiện bất thường:</strong> ${anomalies.map(a => `${getRoom(a.roomId)?.code} tiêu thụ điện tăng <strong>+${a.pct}%</strong> so với tháng 11 (${a.prevUse} → ${a.currUse} kWh)`).join(" | ")}</div></div>` : ""}
    <div class="toolbar">
      <div class="toolbar-filters"><strong>Kỳ ghi chỉ số: Tháng 12/2026</strong></div>
      ${!isTenant ? `<button class="btn btn-primary" onclick="openUtilityForm()">+ Ghi chỉ số & OCR ảnh đồng hồ</button>` : ""}
    </div>
    <div class="card"><div class="table-wrap">
      <table>
        <thead><tr><th>Phòng</th><th>Điện (Cũ → Mới)</th><th>Tiêu thụ Điện</th><th>Tiền điện</th><th>Nước (Cũ → Mới)</th><th>Tiền nước</th><th>Tổng cộng</th></tr></thead>
        <tbody>
          ${rows.map(u => {
            const eUse = u.elecNew - u.elecOld;
            const wUse = u.waterNew - u.waterOld;
            const eMoney = eUse * u.elecPrice;
            const wMoney = wUse * u.waterPrice;
            const anom = anomalies.find(a => a.roomId === u.roomId);
            return `
              <tr>
                <td><strong>${getRoom(u.roomId)?.code}</strong></td>
                <td>${u.elecOld} → ${u.elecNew}</td>
                <td>${eUse} kWh ${anom ? `<span class="badge badge-danger">+${anom.pct}%</span>` : ""}</td>
                <td>${formatVND(eMoney)}</td>
                <td>${u.waterOld} → ${u.waterNew} (${wUse} m³)</td>
                <td>${formatVND(wMoney)}</td>
                <td><strong>${formatVND(eMoney + wMoney)}</strong></td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
    </div></div>
  `;
}

function openUtilityForm() {
  const rented = db.rooms.filter(r => r.status === "Đã thuê");
  openModal("Ghi chỉ số Điện nước (Hỗ trợ OCR)", `
    <div class="alert alert-info" style="margin-bottom:12px">
      <span>📷</span>
      <div><strong>AI OCR:</strong> Tải ảnh đồng hồ điện/nước để hệ thống tự động nhận dạng chỉ số mới!</div>
    </div>
    <form onsubmit="saveUtility(event)">
      <div class="form-group"><label>Chọn phòng *</label>
        <select id="utRoom" onchange="prefillOldMeter()">${rented.map(r => `<option value="${r.id}">${r.code}</option>`).join("")}</select>
      </div>
      <div class="form-group">
        <label>Quét ảnh đồng hồ bằng AI OCR (tùy chọn)</label>
        <input type="file" accept="image/*" onchange="simulateOCR(event)" />
        <small id="ocrStatus" style="color:var(--primary);display:block;margin-top:4px"></small>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Điện cũ</label><input type="number" id="utElecOld" required></div>
        <div class="form-group"><label>Điện mới *</label><input type="number" id="utElecNew" required></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Nước cũ</label><input type="number" id="utWaterOld" required></div>
        <div class="form-group"><label>Nước mới *</label><input type="number" id="utWaterNew" required></div>
      </div>
      <button type="submit" class="btn btn-primary btn-full">Lưu chỉ số & Tính tiền tự động</button>
    </form>
  `);
  prefillOldMeter();
}

function prefillOldMeter() {
  const roomId = document.getElementById("utRoom").value;
  const last = db.utilities.find(u => u.month === "2026-12" && u.roomId === roomId) || db.utilities.find(u => u.month === "2026-11" && u.roomId === roomId);
  document.getElementById("utElecOld").value = last ? last.elecNew : 0;
  document.getElementById("utElecNew").value = last ? last.elecNew + 95 : 100;
  document.getElementById("utWaterOld").value = last ? last.waterNew : 0;
  document.getElementById("utWaterNew").value = last ? last.waterNew + 6 : 6;
}

function simulateOCR(e) {
  const file = e.target.files[0];
  if (!file) return;
  const status = document.getElementById("ocrStatus");
  status.textContent = "⏳ AI OCR đang phân tích chữ số trên mặt đồng hồ...";
  setTimeout(() => {
    const oldE = Number(document.getElementById("utElecOld").value || 1000);
    const detected = oldE + Math.floor(85 + Math.random() * 60);
    document.getElementById("utElecNew").value = detected;
    status.textContent = `✅ OCR nhận dạng thành công từ "${file.name}": Chỉ số điện = ${detected} kWh (Độ tin cậy 97.4%)`;
  }, 700);
}

function saveUtility(e) {
  e.preventDefault();
  const roomId = document.getElementById("utRoom").value;
  const elecOld = Number(document.getElementById("utElecOld").value);
  const elecNew = Number(document.getElementById("utElecNew").value);
  const waterOld = Number(document.getElementById("utWaterOld").value);
  const waterNew = Number(document.getElementById("utWaterNew").value);
  if (elecNew < elecOld || waterNew < waterOld) return showToast("Chỉ số mới phải lớn hơn hoặc bằng chỉ số cũ!", "error");

  const existing = db.utilities.find(u => u.month === "2026-12" && u.roomId === roomId);
  const elecPrice = db.services.find(s => s.id === "s1")?.price || 3500;
  const waterPrice = db.services.find(s => s.id === "s2")?.price || 18000;
  if (existing) Object.assign(existing, { elecOld, elecNew, waterOld, waterNew, elecPrice, waterPrice });
  else db.utilities.push({ id: uid("ut"), month: "2026-12", roomId, elecOld, elecNew, waterOld, waterNew, elecPrice, waterPrice });

  saveDB(); closeModal(); renderUtilities(document.getElementById("mainContent"));
  showToast("Đã cập nhật chỉ số điện nước!", "success");
}

// ============================================================================
// 8. HÓA ĐƠN (TỰ ĐỘNG LẬP + XUẤT PDF / IN)
// ============================================================================
function renderInvoices(el) {
  const isTenant = currentUser.role === "tenant";
  const rows = db.invoices.filter(i => !isTenant || i.tenantId === currentUser.tenantId);

  el.innerHTML = `
    <div class="toolbar">
      <div class="toolbar-filters"><strong>Danh sách hóa đơn tháng 12/2026</strong></div>
      ${!isTenant ? `<button class="btn btn-primary" onclick="autoGenerateInvoices()">⚡ Tự động lập hóa đơn còn thiếu</button>` : ""}
    </div>
    <div class="card"><div class="table-wrap">
      <table>
        <thead><tr><th>Mã HĐ</th><th>Phòng</th><th>Tiền phòng</th><th>Điện + Nước</th><th>Dịch vụ</th><th>Tổng cộng</th><th>Đã đóng</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
        <tbody>
          ${rows.map(i => `
            <tr>
              <td><strong>${esc(i.code)}</strong></td>
              <td>${getRoom(i.roomId)?.code}</td>
              <td>${formatVND(i.roomFee)}</td>
              <td>${formatVND(i.elecFee + i.waterFee)}</td>
              <td>${formatVND(i.serviceFee)}</td>
              <td><strong>${formatVND(i.total)}</strong></td>
              <td style="color:var(--success)">${formatVND(i.paid)}</td>
              <td>${statusBadge(i.status)}</td>
              <td>
                <button class="btn btn-outline btn-sm" onclick="printInvoice('${i.id}')">🖨️ In / PDF</button>
                ${i.total > i.paid ? `<button class="btn btn-primary btn-sm" onclick="openPayModal('${i.id}')">Thanh toán</button>` : ""}
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div></div>
  `;
}

function autoGenerateInvoices() {
  let created = 0;
  const fixedSvc = db.services.filter(s => s.type === "Cố định").reduce((sum, s) => sum + s.price, 0);
  db.contracts.filter(c => c.status === "Hiệu lực").forEach(c => {
    if (db.invoices.some(i => i.month === "2026-12" && i.roomId === c.roomId)) return;
    const ut = db.utilities.find(u => u.month === "2026-12" && u.roomId === c.roomId);
    const elecFee = ut ? (ut.elecNew - ut.elecOld) * ut.elecPrice : 0;
    const waterFee = ut ? (ut.waterNew - ut.waterOld) * ut.waterPrice : 0;
    const total = c.rentPrice + elecFee + waterFee + fixedSvc;
    db.invoices.push({
      id: uid("inv"), code: `INV-202612-${getRoom(c.roomId)?.code}`,
      month: "2026-12", roomId: c.roomId, tenantId: c.tenantId,
      roomFee: c.rentPrice, elecFee, waterFee, serviceFee: fixedSvc,
      total, paid: 0, status: "Chưa thanh toán", dueDate: "2026-12-20"
    });
    created++;
  });
  saveDB(); renderInvoices(document.getElementById("mainContent"));
  showToast(created ? `Đã tự động lập ${created} hóa đơn mới!` : "Tất cả phòng đang thuê đã có hóa đơn tháng 12.", "success");
}

function printInvoice(id) {
  const inv = getInvoice(id);
  const room = getRoom(inv.roomId);
  const area = getArea(room?.areaId);
  const tenant = getTenant(inv.tenantId);
  const pa = document.getElementById("printArea");
  pa.innerHTML = `
    <div style="font-family:sans-serif;max-width:700px;margin:auto;border:1px solid #ccc;padding:28px;border-radius:8px">
      <div style="display:flex;justify-content:space-between;border-bottom:2px solid #0f766e;padding-bottom:12px;margin-bottom:16px">
        <div>
          <h2 style="color:#0f766e;margin:0">HÓA ĐƠN TIỀN PHÒNG TRỌ</h2>
          <p style="margin:4px 0;color:#555">${esc(area?.name)} — ${esc(area?.address)}</p>
        </div>
        <div style="text-align:right">
          <strong>Mã: ${esc(inv.code)}</strong><br>
          <span>Kỳ: ${inv.month}</span><br>
          <span>Hạn đóng: ${inv.dueDate}</span>
        </div>
      </div>
      <p><strong>Khách thuê:</strong> ${esc(tenant?.fullName)} &nbsp;|&nbsp; <strong>SĐT:</strong> ${esc(tenant?.phone)} &nbsp;|&nbsp; <strong>Phòng:</strong> ${esc(room?.code)}</p>
      <table style="width:100%;border-collapse:collapse;margin:16px 0">
        <thead><tr style="background:#f1f5f9"><th style="padding:8px;border:1px solid #ddd">Khoản mục</th><th style="padding:8px;border:1px solid #ddd;text-align:right">Thành tiền</th></tr></thead>
        <tbody>
          <tr><td style="padding:8px;border:1px solid #ddd">Tiền thuê phòng (${esc(room?.code)})</td><td style="padding:8px;border:1px solid #ddd;text-align:right">${formatVND(inv.roomFee)}</td></tr>
          <tr><td style="padding:8px;border:1px solid #ddd">Tiền điện sinh hoạt</td><td style="padding:8px;border:1px solid #ddd;text-align:right">${formatVND(inv.elecFee)}</td></tr>
          <tr><td style="padding:8px;border:1px solid #ddd">Tiền nước sinh hoạt</td><td style="padding:8px;border:1px solid #ddd;text-align:right">${formatVND(inv.waterFee)}</td></tr>
          <tr><td style="padding:8px;border:1px solid #ddd">Dịch vụ cố định (Wifi, Rác, Xe)</td><td style="padding:8px;border:1px solid #ddd;text-align:right">${formatVND(inv.serviceFee)}</td></tr>
          <tr style="font-weight:bold;background:#f0fdfa"><td style="padding:10px;border:1px solid #ddd">TỔNG CỘNG</td><td style="padding:10px;border:1px solid #ddd;text-align:right">${formatVND(inv.total)}</td></tr>
          <tr><td style="padding:8px;border:1px solid #ddd">Đã thanh toán</td><td style="padding:8px;border:1px solid #ddd;text-align:right">${formatVND(inv.paid)}</td></tr>
          <tr style="font-weight:bold;color:#dc2626"><td style="padding:10px;border:1px solid #ddd">CÒN PHẢI ĐÓNG</td><td style="padding:10px;border:1px solid #ddd;text-align:right">${formatVND(inv.total - inv.paid)}</td></tr>
        </tbody>
      </table>
      <p style="font-size:12px;color:#666">Cảm ơn quý khách! Vui lòng chuyển khoản đúng mã hóa đơn ${esc(inv.code)}.</p>
    </div>
  `;
  window.print();
}

// ============================================================================
// 9. THANH TOÁN & CÔNG NỢ
// ============================================================================
function renderPayments(el) {
  el.innerHTML = `
    <div class="grid-2">
      <div class="card">
        <div class="card-header"><h3>Công nợ chưa thu</h3></div>
        <div class="card-body table-wrap">
          <table>
            <thead><tr><th>Hóa đơn</th><th>Phòng</th><th>Còn nợ</th><th>Thao tác</th></tr></thead>
            <tbody>
              ${db.invoices.filter(i => i.total > i.paid).map(i => `
                <tr>
                  <td>${esc(i.code)}</td>
                  <td><strong>${getRoom(i.roomId)?.code}</strong></td>
                  <td style="color:var(--danger);font-weight:700">${formatVND(i.total - i.paid)}</td>
                  <td><button class="btn btn-primary btn-sm" onclick="openPayModal('${i.id}')">Ghi nhận thu</button></td>
                </tr>
              `).join("") || `<tr><td colspan="4">Không có công nợ!</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><h3>Lịch sử giao dịch thanh toán</h3></div>
        <div class="card-body table-wrap">
          <table>
            <thead><tr><th>Ngày</th><th>Hóa đơn</th><th>Số tiền</th><th>Phương thức</th></tr></thead>
            <tbody>
              ${db.payments.map(p => `
                <tr>
                  <td>${p.date}</td>
                  <td>${esc(getInvoice(p.invoiceId)?.code)}</td>
                  <td style="color:var(--success);font-weight:700">${formatVND(p.amount)}</td>
                  <td><span class="badge badge-info">${esc(p.method)}</span></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function openPayModal(invoiceId) {
  const inv = getInvoice(invoiceId);
  const remain = inv.total - inv.paid;
  openModal(`Thanh toán hóa đơn ${inv.code}`, `
    <form onsubmit="submitPayment(event, '${invoiceId}')">
      <p style="margin-bottom:12px">Phòng <strong>${getRoom(inv.roomId)?.code}</strong> • Còn phải đóng: <strong style="color:var(--danger)">${formatVND(remain)}</strong></p>
      <div class="form-group"><label>Số tiền thanh toán (đ) *</label><input type="number" id="payAmount" required min="1000" max="${remain}" value="${remain}"></div>
      <div class="form-group"><label>Phương thức</label>
        <select id="payMethod"><option>Chuyển khoản (VietQR)</option><option>Tiền mặt</option><option>Ví MoMo</option></select>
      </div>
      <div class="form-group"><label>Ghi chú</label><input id="payNote" placeholder="VD: Đóng đủ tháng 12"></div>
      <button type="submit" class="btn btn-primary btn-full">Xác nhận thanh toán</button>
    </form>
  `);
}

function submitPayment(e, invoiceId) {
  e.preventDefault();
  const inv = getInvoice(invoiceId);
  const amt = Number(document.getElementById("payAmount").value);
  const method = document.getElementById("payMethod").value;
  inv.paid += amt;
  inv.status = inv.paid >= inv.total ? "Đã thanh toán" : "Thanh toán một phần";
  db.payments.unshift({ id: uid("pay"), invoiceId, date: TODAY, amount: amt, method, note: document.getElementById("payNote").value });
  db.transactions.push({ id: uid("tr"), date: TODAY, type: "Thu", category: "Tiền phòng & Dịch vụ", amount: amt, note: `Thu ${inv.code} (${method})` });
  saveDB(); closeModal(); renderCurrentView();
  showToast(`Đã ghi nhận thanh toán ${formatVND(amt)} cho ${inv.code}!`, "success");
}

// ============================================================================
// 10. THU CHI
// ============================================================================
function renderTransactions(el) {
  const totalThu = db.transactions.filter(t => t.type === "Thu").reduce((s, t) => s + t.amount, 0);
  const totalChi = db.transactions.filter(t => t.type === "Chi").reduce((s, t) => s + t.amount, 0);
  el.innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-card"><div class="kpi-label">Tổng Thu</div><div class="kpi-value" style="color:var(--success)">${formatVND(totalThu)}</div></div>
      <div class="kpi-card"><div class="kpi-label">Tổng Chi</div><div class="kpi-value" style="color:var(--warning)">${formatVND(totalChi)}</div></div>
      <div class="kpi-card"><div class="kpi-label">Lợi nhuận ròng</div><div class="kpi-value" style="color:var(--primary)">${formatVND(totalThu - totalChi)}</div></div>
    </div>
    <div class="toolbar"><div></div><button class="btn btn-primary" onclick="openTransForm()">+ Ghi phiếu Thu / Chi</button></div>
    <div class="card"><div class="table-wrap">
      <table>
        <thead><tr><th>Ngày</th><th>Loại</th><th>Danh mục</th><th>Số tiền</th><th>Diễn giải</th></tr></thead>
        <tbody>
          ${[...db.transactions].reverse().map(t => `
            <tr>
              <td>${t.date}</td>
              <td>${t.type === "Thu" ? `<span class="badge badge-success">Thu</span>` : `<span class="badge badge-warning">Chi</span>`}</td>
              <td>${esc(t.category)}</td>
              <td style="font-weight:700;color:${t.type==="Thu"?"var(--success)":"var(--danger)"}">${t.type==="Thu"?"+":"-"}${formatVND(t.amount)}</td>
              <td>${esc(t.note)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div></div>
  `;
}

function openTransForm() {
  openModal("Thêm phiếu Thu / Chi", `
    <form onsubmit="saveTrans(event)">
      <div class="form-row">
        <div class="form-group"><label>Loại</label><select id="trType"><option>Chi</option><option>Thu</option></select></div>
        <div class="form-group"><label>Ngày</label><input type="date" id="trDate" required value="${TODAY}"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Danh mục</label><input id="trCat" required value="Bảo trì & Sửa chữa"></div>
        <div class="form-group"><label>Số tiền (đ) *</label><input type="number" id="trAmt" required min="1000"></div>
      </div>
      <div class="form-group"><label>Diễn giải</label><input id="trNote" required placeholder="Nội dung thu/chi..."></div>
      <button type="submit" class="btn btn-primary btn-full">Lưu phiếu</button>
    </form>
  `);
}

function saveTrans(e) {
  e.preventDefault();
  db.transactions.push({
    id: uid("tr"), date: document.getElementById("trDate").value,
    type: document.getElementById("trType").value,
    category: document.getElementById("trCat").value.trim(),
    amount: Number(document.getElementById("trAmt").value),
    note: document.getElementById("trNote").value.trim()
  });
  saveDB(); closeModal(); renderTransactions(document.getElementById("mainContent"));
  showToast("Đã ghi nhận phiếu thu chi!", "success");
}

// ============================================================================
// 11. SỰ CỐ
// ============================================================================
function renderIssues(el) {
  const isTenant = currentUser.role === "tenant";
  const myRoomId = isTenant ? getTenant(currentUser.tenantId)?.roomId : null;
  const list = db.issues.filter(i => !isTenant || i.roomId === myRoomId);
  el.innerHTML = `
    <div class="toolbar"><div></div><button class="btn btn-primary" onclick="openIssueForm()">+ Báo sự cố sửa chữa</button></div>
    <div class="card"><div class="table-wrap">
      <table>
        <thead><tr><th>Ngày</th><th>Phòng</th><th>Vấn đề</th><th>Mức độ</th><th>Trạng thái</th>${!isTenant ? "<th>Xử lý</th>" : ""}</tr></thead>
        <tbody>
          ${list.map(i => `
            <tr>
              <td>${i.createdAt}</td>
              <td><strong>${getRoom(i.roomId)?.code}</strong></td>
              <td><strong>${esc(i.title)}</strong><br><small style="color:var(--text-muted)">${esc(i.description)}</small></td>
              <td>${esc(i.priority)}</td>
              <td>${statusBadge(i.status)}</td>
              ${!isTenant ? `<td>
                <select onchange="updateIssueStatus('${i.id}', this.value)" style="padding:4px 8px;border-radius:6px;border:1px solid var(--border)">
                  ${["Chờ xử lý","Đang xử lý","Hoàn thành"].map(s => `<option ${i.status===s?"selected":""}>${s}</option>`).join("")}
                </select>
              </td>` : ""}
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div></div>
  `;
}

function openIssueForm() {
  const myRoomId = currentUser.role === "tenant" ? getTenant(currentUser.tenantId)?.roomId : null;
  openModal("Báo cáo sự cố / Yêu cầu sửa chữa", `
    <form onsubmit="saveIssue(event)">
      <div class="form-group"><label>Phòng *</label>
        <select id="isRoom" ${myRoomId ? "disabled" : ""}>${db.rooms.map(r => `<option value="${r.id}" ${r.id===myRoomId?"selected":""}>${r.code}</option>`).join("")}</select>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Tiêu đề sự cố *</label><input id="isTitle" required placeholder="VD: Hỏng khóa cửa, rò nước..."></div>
        <div class="form-group"><label>Mức độ ưu tiên</label><select id="isPrio"><option>Trung bình</option><option>Cao</option><option>Thấp</option></select></div>
      </div>
      <div class="form-group"><label>Mô tả chi tiết</label><textarea id="isDesc" rows="3" required></textarea></div>
      <button type="submit" class="btn btn-primary btn-full">Gửi yêu cầu</button>
    </form>
  `);
}

function saveIssue(e) {
  e.preventDefault();
  db.issues.unshift({
    id: uid("iss"), roomId: document.getElementById("isRoom").value,
    tenantId: currentUser.tenantId || null,
    title: document.getElementById("isTitle").value.trim(),
    priority: document.getElementById("isPrio").value,
    status: "Chờ xử lý", createdAt: TODAY,
    description: document.getElementById("isDesc").value.trim()
  });
  saveDB(); closeModal(); renderIssues(document.getElementById("mainContent"));
  showToast("Đã gửi yêu cầu sửa chữa thành công!", "success");
}

function updateIssueStatus(id, status) {
  db.issues.find(i => i.id === id).status = status;
  saveDB(); buildSidebar();
  showToast(`Đã cập nhật trạng thái sự cố: ${status}`, "success");
}

// ============================================================================
// 12. THÔNG BÁO (THỜI GIAN THỰC)
// ============================================================================
function renderNotifications(el) {
  const isTenant = currentUser.role === "tenant";
  el.innerHTML = `
    <div class="toolbar"><div></div>${!isTenant ? `<button class="btn btn-primary" onclick="openNotifForm()">📢 Gửi thông báo mới</button>` : ""}</div>
    <div class="card"><div class="card-body">
      ${db.notifications.map(n => `
        <div style="padding:14px;border:1px solid var(--border);border-radius:10px;margin-bottom:10px">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <strong>${esc(n.title)}</strong>
            <span class="badge badge-info">${esc(n.category)}</span>
          </div>
          <p style="color:#334155;margin-bottom:6px">${esc(n.content)}</p>
          <small style="color:var(--text-muted)">🕒 ${n.createdAt} • Đối tượng: ${esc(n.target)}</small>
        </div>
      `).join("")}
    </div></div>
  `;
}

function openNotifForm() {
  openModal("Gửi thông báo thời gian thực", `
    <form onsubmit="saveNotif(event)">
      <div class="form-group"><label>Tiêu đề *</label><input id="ntTitle" required placeholder="VD: Thông báo đóng tiền phòng..."></div>
      <div class="form-row">
        <div class="form-group"><label>Phân loại</label><select id="ntCat"><option>Tiền phòng</option><option>Bảo trì</option><option>Nội quy</option></select></div>
        <div class="form-group"><label>Đối tượng</label><select id="ntTarget"><option>Tất cả người thuê</option>${db.areas.map(a => `<option>${esc(a.name)}</option>`).join("")}</select></div>
      </div>
      <div class="form-group"><label>Nội dung *</label><textarea id="ntContent" rows="3" required></textarea></div>
      <button type="submit" class="btn btn-primary btn-full">Phát thông báo ngay</button>
    </form>
  `);
}

function saveNotif(e) {
  e.preventDefault();
  const title = document.getElementById("ntTitle").value.trim();
  db.notifications.unshift({
    id: uid("not"), title,
    category: document.getElementById("ntCat").value,
    target: document.getElementById("ntTarget").value,
    createdAt: `${TODAY} ${new Date().toTimeString().slice(0,5)}`,
    content: document.getElementById("ntContent").value.trim()
  });
  saveDB(); closeModal(); buildSidebar(); renderNotifications(document.getElementById("mainContent"));
  showToast(`🔔 Thông báo mới vừa được phát: "${title}"`, "success");
}

// ============================================================================
// 13. BÁO CÁO THỐNG KÊ & XUẤT EXCEL / PDF
// ============================================================================
function renderReports(el) {
  const fin6 = getMonthlyFinance6Months();
  const totalDebt = db.invoices.reduce((s, i) => s + Math.max(0, i.total - i.paid), 0);
  el.innerHTML = `
    <div class="toolbar">
      <div><strong>Báo cáo tài chính & Vận hành</strong></div>
      <div style="display:flex;gap:8px">
        <button class="btn btn-outline" onclick="exportExcelReport()">📊 Xuất Excel (.csv)</button>
        <button class="btn btn-primary" onclick="printFullReport()">📄 Xuất PDF / In báo cáo</button>
      </div>
    </div>
    <div class="grid-2">
      <div class="card">
        <div class="card-header"><h3>Biểu đồ Doanh thu - Chi phí 6 tháng</h3></div>
        <div class="card-body">${buildBarChartSVG(fin6)}</div>
      </div>
      <div class="card">
        <div class="card-header"><h3>Bảng tổng hợp 6 tháng gần nhất</h3></div>
        <div class="card-body table-wrap">
          <table>
            <thead><tr><th>Tháng</th><th>Doanh thu</th><th>Chi phí</th><th>Lợi nhuận</th></tr></thead>
            <tbody>
              ${fin6.map(m => `<tr><td>${m.month}</td><td>${formatVND(m.thu)}</td><td>${formatVND(m.chi)}</td><td style="font-weight:700;color:var(--primary)">${formatVND(m.profit)}</td></tr>`).join("")}
            </tbody>
          </table>
          <p style="margin-top:12px;font-size:13px">Tổng công nợ hiện tại: <strong style="color:var(--danger)">${formatVND(totalDebt)}</strong></p>
        </div>
      </div>
    </div>
  `;
}

function exportExcelReport() {
  const fin6 = getMonthlyFinance6Months();
  let csv = "\uFEFFThang,Doanh thu (VND),Chi phi (VND),Loi nhuan (VND)\n";
  fin6.forEach(m => { csv += `${m.month},${m.thu},${m.chi},${m.profit}\n`; });
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `Bao_cao_NhaTroPro_${TODAY}.csv`;
  a.click();
  showToast("Đã xuất file báo cáo Excel (.csv)!", "success");
}

function printFullReport() {
  const fin6 = getMonthlyFinance6Months();
  document.getElementById("printArea").innerHTML = `
    <div style="font-family:sans-serif;padding:20px">
      <h2 style="color:#0f766e">BÁO CÁO THỐNG KÊ HOẠT ĐỘNG NHÀ TRỌ</h2>
      <p>Ngày xuất: ${TODAY} • Tổng số phòng: ${db.rooms.length} • Đang thuê: ${db.rooms.filter(r=>r.status==="Đã thuê").length}</p>
      <table style="width:100%;border-collapse:collapse;margin-top:14px">
        <thead><tr style="background:#f1f5f9"><th style="padding:8px;border:1px solid #ccc">Tháng</th><th style="padding:8px;border:1px solid #ccc">Thu</th><th style="padding:8px;border:1px solid #ccc">Chi</th><th style="padding:8px;border:1px solid #ccc">Lợi nhuận</th></tr></thead>
        <tbody>${fin6.map(m => `<tr><td style="padding:8px;border:1px solid #ccc">${m.month}</td><td style="padding:8px;border:1px solid #ccc">${formatVND(m.thu)}</td><td style="padding:8px;border:1px solid #ccc">${formatVND(m.chi)}</td><td style="padding:8px;border:1px solid #ccc">${formatVND(m.profit)}</td></tr>`).join("")}</tbody>
      </table>
    </div>
  `;
  window.print();
}

// ============================================================================
// 14. TÀI SẢN
// ============================================================================
function renderAssets(el) {
  el.innerHTML = `
    <div class="toolbar"><div></div><button class="btn btn-primary" onclick="openAssetForm()">+ Thêm tài sản</button></div>
    <div class="card"><div class="table-wrap">
      <table>
        <thead><tr><th>Mã TS</th><th>Tên thiết bị / Nội thất</th><th>Phòng</th><th>SL</th><th>Tình trạng</th><th>Ngày bàn giao</th></tr></thead>
        <tbody>
          ${db.assets.map(a => `
            <tr>
              <td><code>${esc(a.code)}</code></td>
              <td><strong>${esc(a.name)}</strong></td>
              <td>${getRoom(a.roomId)?.code}</td>
              <td>${a.quantity}</td>
              <td>${statusBadge(a.condition)}</td>
              <td>${a.handoverDate}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div></div>
  `;
}

function openAssetForm() {
  openModal("Thêm tài sản / Bàn giao phòng", `
    <form onsubmit="saveAsset(event)">
      <div class="form-row">
        <div class="form-group"><label>Mã tài sản *</label><input id="asCode" required placeholder="VD: ML-P103"></div>
        <div class="form-group"><label>Phòng *</label><select id="asRoom">${db.rooms.map(r => `<option value="${r.id}">${r.code}</option>`).join("")}</select></div>
      </div>
      <div class="form-group"><label>Tên thiết bị / Nội thất *</label><input id="asName" required placeholder="VD: Tủ quần áo gỗ"></div>
      <div class="form-row">
        <div class="form-group"><label>Số lượng</label><input type="number" id="asQty" min="1" value="1"></div>
        <div class="form-group"><label>Tình trạng</label><select id="asCond"><option>Tốt</option><option>Cần sửa chữa</option></select></div>
      </div>
      <button type="submit" class="btn btn-primary btn-full">Lưu tài sản</button>
    </form>
  `);
}

function saveAsset(e) {
  e.preventDefault();
  db.assets.push({
    id: uid("as"), code: document.getElementById("asCode").value.trim(),
    roomId: document.getElementById("asRoom").value, name: document.getElementById("asName").value.trim(),
    quantity: Number(document.getElementById("asQty").value), condition: document.getElementById("asCond").value, handoverDate: TODAY
  });
  saveDB(); closeModal(); renderAssets(document.getElementById("mainContent"));
  showToast("Đã thêm tài sản bàn giao!", "success");
}

// ============================================================================
// NÂNG CAO: TIN ĐĂNG & LỊCH XEM PHÒNG
// ============================================================================
function renderListings(el) {
  el.innerHTML = `
    <div class="card">
      <div class="card-header"><h3>Lịch hẹn xem phòng trực tuyến từ khách</h3></div>
      <div class="card-body table-wrap">
        <table>
          <thead><tr><th>Khách hàng</th><th>SĐT</th><th>Phòng muốn xem</th><th>Thời gian</th><th>Ghi chú</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
          <tbody>
            ${db.appointments.map(a => `
              <tr>
                <td><strong>${esc(a.visitorName)}</strong></td>
                <td>${esc(a.phone)}</td>
                <td><strong>${getRoom(a.roomId)?.code}</strong></td>
                <td>${a.visitDate} lúc ${a.visitTime}</td>
                <td>${esc(a.note)}</td>
                <td>${statusBadge(a.status)}</td>
                <td>
                  ${a.status === "Chờ duyệt" ? `<button class="btn btn-primary btn-sm" onclick="approveAppointment('${a.id}')">Xác nhận</button>` : "—"}
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function approveAppointment(id) {
  db.appointments.find(a => a.id === id).status = "Đã xác nhận";
  saveDB(); buildSidebar(); renderListings(document.getElementById("mainContent"));
  showToast("Đã xác nhận lịch hẹn xem phòng!", "success");
}

// ============================================================================
// TÍCH HỢP TRÍ TUỆ NHÂN TẠO (5 CHỨC NĂNG AI)
// ============================================================================
function renderAIAssistant(el) {
  const fin6 = getMonthlyFinance6Months();
  const avgProfit = Math.round(fin6.reduce((s, m) => s + m.profit, 0) / fin6.length);
  const anomalies = getElectricAnomalies();
  const occRate = Math.round((db.rooms.filter(r => r.status === "Đã thuê").length / db.rooms.length) * 100);

  el.innerHTML = `
    <div class="card">
      <div class="card-header"><h3>✨ Trợ lý AI — Tra cứu dữ liệu bằng ngôn ngữ tự nhiên</h3></div>
      <div class="card-body">
        <div class="ai-prompts">
          <button class="ai-chip" onclick="askAI('Tháng này còn những phòng nào chưa đóng tiền?')">Tháng này còn những phòng nào chưa đóng tiền?</button>
          <button class="ai-chip" onclick="askAI('Phòng nào có mức tiêu thụ điện tăng trên 30% so với tháng trước?')">Phòng nào có mức tiêu thụ điện tăng trên 30% so với tháng trước?</button>
          <button class="ai-chip" onclick="askAI('Có bao nhiêu hợp đồng sẽ hết hạn trong 30 ngày tới?')">Có bao nhiêu hợp đồng sẽ hết hạn trong 30 ngày tới?</button>
          <button class="ai-chip" onclick="askAI('Tổng lợi nhuận trong 6 tháng gần nhất là bao nhiêu?')">Tổng lợi nhuận trong 6 tháng gần nhất là bao nhiêu?</button>
        </div>
        <form onsubmit="event.preventDefault(); askAI(document.getElementById('aiQueryInput').value)" style="display:flex;gap:8px">
          <input id="aiQueryInput" style="flex:1;padding:10px 14px;border:1px solid var(--border);border-radius:8px" placeholder="Đặt câu hỏi bất kỳ về doanh thu, công nợ, điện nước, hợp đồng..." required />
          <button type="submit" class="btn btn-ai">Hỏi Trợ lý AI</button>
        </form>
        <div id="aiAnswerArea" class="ai-answer-box">Chọn một câu hỏi gợi ý phía trên hoặc nhập câu hỏi của bạn để AI phân tích dữ liệu trực tiếp.</div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-header"><h3>📈 AI Dự báo Doanh thu & Tỷ lệ phòng trống</h3></div>
        <div class="card-body">
          <p>Dựa trên chuỗi dữ liệu 6 tháng gần nhất và tỷ lệ lấp đầy hiện tại (<strong>${occRate}%</strong>):</p>
          <ul style="margin:10px 0 0 18px;line-height:1.8">
            <li><strong>Dự báo lợi nhuận tháng 01/2027:</strong> ~<strong style="color:var(--primary)">${formatVND(Math.round(avgProfit * 1.06))}</strong> (+6% nếu lấp đầy thêm 1 phòng trống).</li>
            <li><strong>Dự báo tỷ lệ phòng trống 30 ngày tới:</strong> Khoảng <strong>${100 - occRate}%</strong> (chú ý 1 hợp đồng sắp hết hạn tại P202).</li>
          </ul>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><h3>⚡ AI Phát hiện bất thường & OCR</h3></div>
        <div class="card-body">
          <p><strong>Phát hiện bất thường (&gt;30%):</strong> ${anomalies.length} phòng cảnh báo (${anomalies.map(a => `${getRoom(a.roomId)?.code}: +${a.pct}%`).join(", ") || "Không có"}).</p>
          <p style="margin-top:10px"><strong>Nhận dạng ký tự (OCR):</strong> Đã tích hợp sẵn trong phân hệ <em>7. Điện nước</em> để quét số đồng hồ tự động.</p>
          <button class="btn btn-outline btn-sm" style="margin-top:10px" onclick="navigate('utilities')">Mở OCR ghi chỉ số</button>
        </div>
      </div>
    </div>
  `;
}

function askAI(q) {
  document.getElementById("aiQueryInput").value = q;
  const low = q.toLowerCase();
  let ans = "";
  if (low.includes("chưa đóng") || low.includes("nợ")) {
    const unpaid = db.invoices.filter(i => i.total > i.paid);
    ans = unpaid.length
      ? `Hiện tại tháng 12/2026 còn <strong>${unpaid.length} phòng</strong> chưa đóng đủ tiền:<br>• ` + unpaid.map(i => `<strong>${getRoom(i.roomId)?.code}</strong> (${getTenant(i.tenantId)?.fullName}): còn nợ <strong style="color:var(--danger)">${formatVND(i.total - i.paid)}</strong> (${i.status})`).join("<br>• ")
      : "Tất cả các phòng đều đã thanh toán đủ tiền tháng này!";
  } else if (low.includes("30%") || low.includes("điện")) {
    const anom = getElectricAnomalies(30);
    ans = anom.length
      ? `Phát hiện <strong>${anom.length} phòng</strong> có mức tiêu thụ điện tăng trên 30% so với tháng 11:<br>• ` + anom.map(a => `<strong>${getRoom(a.roomId)?.code}</strong>: tăng <strong style="color:var(--danger)">+${a.pct}%</strong> (${a.prevUse} → ${a.currUse} kWh)`).join("<br>• ")
      : "Không có phòng nào tăng tiêu thụ điện vượt ngưỡng 30%.";
  } else if (low.includes("hết hạn") || low.includes("hợp đồng")) {
    const exp = getExpiringContracts(30);
    ans = `Có <strong>${exp.length} hợp đồng</strong> sẽ hết hạn trong 30 ngày tới:<br>• ` + (exp.map(c => `<strong>${c.code}</strong> — Phòng ${getRoom(c.roomId)?.code} (${getTenant(c.tenantId)?.fullName}), hết hạn ngày <strong>${c.endDate}</strong>`).join("<br>• ") || "Không có.");
  } else if (low.includes("lợi nhuận") || low.includes("6 tháng")) {
    const fin6 = getMonthlyFinance6Months();
    const total = fin6.reduce((s, m) => s + m.profit, 0);
    ans = `Tổng lợi nhuận ròng trong 6 tháng gần nhất (07/2026 – 12/2026) là <strong style="color:var(--primary);font-size:16px">${formatVND(total)}</strong>.<br>Chi tiết: ` + fin6.map(m => `${m.month}: ${formatVND(m.profit)}`).join(" | ");
  } else {
    ans = `Hệ thống đang có <strong>${db.rooms.length} phòng</strong> (${db.rooms.filter(r=>r.status==="Trống").length} trống), <strong>${db.contracts.filter(c=>c.status==="Hiệu lực").length} hợp đồng hiệu lực</strong> và tổng công nợ tháng 12 là <strong>${formatVND(db.invoices.reduce((s,i)=>s+(i.total-i.paid),0))}</strong>. Bạn có thể hỏi cụ thể về công nợ, điện nước, hợp đồng hoặc lợi nhuận!`;
  }
  document.getElementById("aiAnswerArea").innerHTML = `<strong>🤖 Trợ lý AI:</strong><div style="margin-top:6px;line-height:1.7">${ans}</div>`;
}

// ============================================================================
// CHATBOT WIDGET (HỎI ĐÁP NHANH)
// ============================================================================
function toggleChatbot() {
  document.getElementById("chatbotPanel").classList.toggle("hidden");
}
function sendChatQuick(txt) {
  document.getElementById("chatbotInput").value = txt;
  handleChatSubmit(new Event("submit"));
}
function handleChatSubmit(e) {
  e.preventDefault();
  const inp = document.getElementById("chatbotInput");
  const msg = inp.value.trim();
  if (!msg) return;
  const box = document.getElementById("chatbotMessages");
  box.innerHTML += `<div class="chat-msg user">${esc(msg)}</div>`;
  inp.value = "";
  const low = msg.toLowerCase();
  let reply = "Cảm ơn bạn! Bạn có thể liên hệ Chủ trọ qua mục Thông báo hoặc Báo sự cố nếu cần hỗ trợ trực tiếp.";
  if (low.includes("điện") || low.includes("nước") || low.includes("giá")) {
    reply = "Giá dịch vụ hiện tại: Điện 3.500đ/kWh, Nước 18.000đ/m³, Wifi 100.000đ/phòng, Giữ xe 120.000đ/xe, Vệ sinh 50.000đ/phòng.";
  } else if (low.includes("nội quy") || low.includes("giờ")) {
    reply = "Nội quy nhà trọ: Giờ giấc tự do bằng khóa vân tay, đóng cổng sau 23:00, giữ yên tĩnh chung và xếp xe đúng vạch.";
  } else if (low.includes("trống") || low.includes("phòng")) {
    const empty = db.rooms.filter(r => r.status === "Trống").map(r => `${r.code} (${formatVND(r.price)})`);
    reply = empty.length ? `Hiện còn các phòng trống: ${empty.join(", ")}.` : "Hiện tại tất cả phòng đã được thuê hết.";
  }
  setTimeout(() => {
    box.innerHTML += `<div class="chat-msg bot">${reply}</div>`;
    box.scrollTop = box.scrollHeight;
  }, 300);
}

// ============================================================================
// KHÔNG GIAN NGƯỜI THUÊ & THIẾT KẾ CSDL (ERD)
// ============================================================================
function renderTenantHome(el) {
  const tenant = getTenant(currentUser.tenantId);
  const room = tenant ? getRoom(tenant.roomId) : null;
  const contract = db.contracts.find(c => c.tenantId === tenant?.id && c.status === "Hiệu lực");
  const myDebt = db.invoices.filter(i => i.tenantId === tenant?.id).reduce((s, i) => s + (i.total - i.paid), 0);

  el.innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-card"><div class="kpi-label">Phòng đang thuê</div><div class="kpi-value">${room ? room.code : "Chưa có"}</div><div class="kpi-sub">${esc(getArea(room?.areaId)?.name)}</div></div>
      <div class="kpi-card"><div class="kpi-label">Giá thuê / tháng</div><div class="kpi-value">${room ? formatVND(room.price) : "—"}</div><div class="kpi-sub">HĐ: ${contract ? contract.code : "—"}</div></div>
      <div class="kpi-card"><div class="kpi-label">Hóa đơn cần thanh toán</div><div class="kpi-value" style="color:${myDebt>0?"var(--danger)":"var(--success)"}">${formatVND(myDebt)}</div><div class="kpi-sub">${myDebt > 0 ? "Vui lòng thanh toán đúng hạn" : "Đã thanh toán đủ"}</div></div>
    </div>
    <div class="card">
      <div class="card-header"><h3>Thông tin hợp đồng & Phòng trọ</h3></div>
      <div class="card-body">
        <p><strong>Người thuê:</strong> ${esc(tenant?.fullName)} • <strong>CCCD:</strong> ${esc(tenant?.cccd)} • <strong>SĐT:</strong> ${esc(tenant?.phone)}</p>
        <p style="margin-top:8px"><strong>Thời hạn hợp đồng:</strong> ${contract?.startDate || "—"} đến ${contract?.endDate || "—"} • <strong>Tiền cọc:</strong> ${formatVND(contract?.deposit || 0)}</p>
        <p style="margin-top:8px"><strong>Tiện ích phòng:</strong> ${esc(room?.amenities)}</p>
      </div>
    </div>
  `;
}

function renderERD(el) {
  const entities = [
    ["TAI_KHOAN (Users)", "id (PK), username, password_hash, full_name, phone, email, role (admin/landlord/tenant), active"],
    ["KHU_TRO (Areas)", "id (PK), name, address, floors, manager_id (FK -> Users)"],
    ["PHONG_TRO (Rooms)", "id (PK), area_id (FK -> Areas), code, floor, price, area_m2, status, amenities, listed"],
    ["NGUOI_THUE (Tenants)", "id (PK), user_id (FK), full_name, cccd, phone, hometown, room_id (FK -> Rooms)"],
    ["HOP_DONG (Contracts)", "id (PK), code, room_id (FK), tenant_id (FK), start_date, end_date, rent_price, deposit, status"],
    ["DICH_VU (Services)", "id (PK), name, unit, price, type (meter/fixed)"],
    ["DIEN_NUOC (Utilities)", "id (PK), room_id (FK), month, elec_old, elec_new, water_old, water_new"],
    ["HOA_DON (Invoices)", "id (PK), code, room_id (FK), tenant_id (FK), month, room_fee, elec_fee, water_fee, service_fee, total, paid, status"],
    ["THANH_TOAN (Payments)", "id (PK), invoice_id (FK -> Invoices), payment_date, amount, method"],
    ["THU_CHI (Transactions)", "id (PK), date, type (Thu/Chi), category, amount, note"],
    ["SU_CO (Issues)", "id (PK), room_id (FK), tenant_id (FK), title, priority, status, created_at"],
    ["THONG_BAO (Notifications)", "id (PK), title, category, target, content, created_at"],
    ["TAI_SAN (Assets)", "id (PK), room_id (FK), code, name, quantity, condition, handover_date"],
    ["LICH_XEM_PHONG (Appointments)", "id (PK), room_id (FK), visitor_name, phone, visit_date, visit_time, status"]
  ];
  el.innerHTML = `
    <div class="alert alert-info"><span>🗄️</span><div>Sơ đồ thực thể – liên kết (ERD) đầy đủ cũng được lưu dạng Mermaid diagram trong file <code>ERD.md</code> của dự án.</div></div>
    <div class="room-grid" style="grid-template-columns:repeat(auto-fill,minmax(300px,1fr))">
      ${entities.map(([name, cols]) => `
        <div class="card" style="margin-bottom:0">
          <div class="card-header" style="background:var(--primary-light)"><strong style="color:var(--primary)">${name}</strong></div>
          <div class="card-body" style="font-size:12.5px;color:#334155"><code>${cols}</code></div>
        </div>
      `).join("")}
    </div>
  `;
}
