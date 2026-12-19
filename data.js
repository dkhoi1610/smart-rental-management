// Dữ liệu mẫu chuẩn hóa cho hệ thống Quản lý Nhà trọ (14 phân hệ + AI + Nâng cao)
const DEFAULT_DB = {
  users: [
    { id: "u1", username: "admin", password: "123", fullName: "Nguyễn Văn Quản Trị", email: "admin@nhatropro.vn", phone: "0901000001", role: "admin", active: true },
    { id: "u2", username: "chutro", password: "123", fullName: "Trần Thị Minh Châu", email: "chutro@nhatropro.vn", phone: "0909123456", role: "landlord", active: true },
    { id: "u3", username: "nguoithue", password: "123", fullName: "Lê Hoàng Nam", email: "nam.le@gmail.com", phone: "0912345678", role: "tenant", tenantId: "t1", active: true }
  ],
  areas: [
    { id: "a1", name: "Khu Trọ An Bình", address: "128 Nguyễn Văn Cừ, Q.5, TP.HCM", floors: 3, manager: "Trần Thị Minh Châu", description: "Gần ĐH KHTN, ĐH Sư Phạm, an ninh vân tay 24/7." },
    { id: "a2", name: "Khu Trọ Xanh Riverside", address: "45 Hoàng Diệu 2, Thủ Đức, TP.HCM", floors: 2, manager: "Trần Thị Minh Châu", description: "Khu vực làng đại học, có sân để xe rộng và máy giặt chung." }
  ],
  rooms: [
    { id: "r1", areaId: "a1", code: "P101", floor: 1, price: 3500000, area: 22, maxPeople: 2, status: "Đã thuê", amenities: "Máy lạnh, Tủ lạnh, Gác lửng", listed: false, description: "Phòng thoáng mát có cửa sổ lớn." },
    { id: "r2", areaId: "a1", code: "P102", floor: 1, price: 3200000, area: 20, maxPeople: 2, status: "Đã thuê", amenities: "Máy lạnh, Kệ bếp", listed: false, description: "Phòng tầng trệt tiện di chuyển." },
    { id: "r3", areaId: "a1", code: "P103", floor: 1, price: 3000000, area: 18, maxPeople: 2, status: "Trống", amenities: "Quạt trần, Gác lửng, Kệ bếp", listed: true, description: "Phòng mới sơn sửa, giờ giấc tự do." },
    { id: "r4", areaId: "a1", code: "P201", floor: 2, price: 3800000, area: 25, maxPeople: 3, status: "Đã thuê", amenities: "Máy lạnh, Tủ lạnh, Ban công", listed: false, description: "Phòng góc 2 mặt thoáng." },
    { id: "r5", areaId: "a1", code: "P202", floor: 2, price: 3600000, area: 22, maxPeople: 2, status: "Đã thuê", amenities: "Máy lạnh, Nước nóng lạnh", listed: false, description: "Yên tĩnh, phù hợp sinh viên & nhân viên văn phòng." },
    { id: "r6", areaId: "a1", code: "P203", floor: 2, price: 3400000, area: 20, maxPeople: 2, status: "Bảo trì", amenities: "Máy lạnh, Kệ bếp", listed: false, description: "Đang bảo trì hệ thống ống nước." },
    { id: "r7", areaId: "a1", code: "P301", floor: 3, price: 3700000, area: 24, maxPeople: 2, status: "Trống", amenities: "Máy lạnh, Ban công, Tủ quần áo", listed: true, description: "Tầng cao thoáng gió, view công viên." },
    { id: "r8", areaId: "a1", code: "P302", floor: 3, price: 3500000, area: 22, maxPeople: 2, status: "Đã thuê", amenities: "Máy lạnh, Gác lửng", listed: false, description: "Có sẵn bàn học và kệ sách." },
    { id: "r9", areaId: "a2", code: "B101", floor: 1, price: 2800000, area: 18, maxPeople: 2, status: "Đã thuê", amenities: "Quạt, Gác lửng, Wifi riêng", listed: false, description: "Gần cổng ra vào, có chỗ đậu xe." },
    { id: "r10", areaId: "a2", code: "B102", floor: 1, price: 2900000, area: 20, maxPeople: 2, status: "Trống", amenities: "Máy lạnh, Kệ bếp", listed: true, description: "Phòng mới 100%, ưu tiên ở lâu dài." },
    { id: "r11", areaId: "a2", code: "B201", floor: 2, price: 3100000, area: 22, maxPeople: 2, status: "Đã thuê", amenities: "Máy lạnh, Ban công", listed: false, description: "Sạch sẽ, an ninh tốt." },
    { id: "r12", areaId: "a2", code: "B202", floor: 2, price: 3100000, area: 22, maxPeople: 2, status: "Đặt cọc", amenities: "Máy lạnh, Ban công", listed: false, description: "Khách đã cọc giữ phòng đến 25/12." }
  ],
  tenants: [
    { id: "t1", fullName: "Lê Hoàng Nam", cccd: "079099001234", phone: "0912345678", email: "nam.le@gmail.com", hometown: "Đồng Nai", job: "Kỹ sư phần mềm", roomId: "r1", status: "Đang thuê", history: "Thuê P101 từ 01/01/2026" },
    { id: "t2", fullName: "Nguyễn Thị Hồng Nhung", cccd: "082198004567", phone: "0934567890", email: "nhung.nguyen@gmail.com", hometown: "Tiền Giang", job: "Nhân viên kế toán", roomId: "r2", status: "Đang thuê", history: "Thuê P102 từ 15/02/2026" },
    { id: "t3", fullName: "Phạm Quốc Bảo", cccd: "075097008899", phone: "0987654321", email: "bao.pham@gmail.com", hometown: "Bình Dương", job: "Sinh viên ĐH KHTN", roomId: "r4", status: "Đang thuê", history: "Thuê P201 từ 01/03/2026" },
    { id: "t4", fullName: "Trần Thanh Thảo", cccd: "052199003344", phone: "0977112233", email: "thao.tran@gmail.com", hometown: "Bình Định", job: "Thiết kế đồ họa", roomId: "r5", status: "Đang thuê", history: "Thuê P202 từ 10/04/2026" },
    { id: "t5", fullName: "Võ Minh Tuấn", cccd: "086096005566", phone: "0966223344", email: "tuan.vo@gmail.com", hometown: "Vĩnh Long", job: "Nhân viên kinh doanh", roomId: "r8", status: "Đang thuê", history: "Thuê P302 từ 01/05/2026" },
    { id: "t6", fullName: "Đặng Thu Hà", cccd: "040199007788", phone: "0944556677", email: "ha.dang@gmail.com", hometown: "Nghệ An", job: "Sinh viên SPKT", roomId: "r9", status: "Đang thuê", history: "Thuê B101 từ 01/06/2026" },
    { id: "t7", fullName: "Bùi Đức Mạnh", cccd: "036095009911", phone: "0911889900", email: "manh.bui@gmail.com", hometown: "Nam Định", job: "Lập trình viên", roomId: "r11", status: "Đang thuê", history: "Thuê B201 từ 01/07/2026" }
  ],
  contracts: [
    { id: "c1", code: "HD-2026-001", roomId: "r1", tenantId: "t1", startDate: "2026-01-01", endDate: "2027-01-05", rentPrice: 3500000, deposit: 3500000, status: "Hiệu lực", note: "Cọc 1 tháng tiền phòng" },
    { id: "c2", code: "HD-2026-002", roomId: "r2", tenantId: "t2", startDate: "2026-02-15", endDate: "2027-01-10", rentPrice: 3200000, deposit: 3200000, status: "Hiệu lực", note: "Thanh toán mùng 5 hàng tháng" },
    { id: "c3", code: "HD-2026-003", roomId: "r4", tenantId: "t3", startDate: "2026-03-01", endDate: "2027-03-01", rentPrice: 3800000, deposit: 3800000, status: "Hiệu lực", note: "Ở tối đa 3 người" },
    { id: "c4", code: "HD-2026-004", roomId: "r5", tenantId: "t4", startDate: "2026-04-10", endDate: "2026-12-30", rentPrice: 3600000, deposit: 3600000, status: "Hiệu lực", note: "Sắp hết hạn, cần liên hệ gia hạn" },
    { id: "c5", code: "HD-2026-005", roomId: "r8", tenantId: "t5", startDate: "2026-05-01", endDate: "2027-05-01", rentPrice: 3500000, deposit: 3500000, status: "Hiệu lực", note: "" },
    { id: "c6", code: "HD-2026-006", roomId: "r9", tenantId: "t6", startDate: "2026-06-01", endDate: "2027-06-01", rentPrice: 2800000, deposit: 2800000, status: "Hiệu lực", note: "" },
    { id: "c7", code: "HD-2026-007", roomId: "r11", tenantId: "t7", startDate: "2026-07-01", endDate: "2027-07-01", rentPrice: 3100000, deposit: 3100000, status: "Hiệu lực", note: "" }
  ],
  services: [
    { id: "s1", name: "Điện sinh hoạt", unit: "kWh", price: 3500, type: "Theo chỉ số", active: true },
    { id: "s2", name: "Nước sinh hoạt", unit: "m³", price: 18000, type: "Theo chỉ số", active: true },
    { id: "s3", name: "Internet Wifi", unit: "Phòng/tháng", price: 100000, type: "Cố định", active: true },
    { id: "s4", name: "Giữ xe máy", unit: "Xe/tháng", price: 120000, type: "Cố định", active: true },
    { id: "s5", name: "Vệ sinh & Rác", unit: "Phòng/tháng", price: 50000, type: "Cố định", active: true }
  ],
  utilities: [
    { id: "u_11_1", month: "2026-11", roomId: "r1", elecOld: 1100, elecNew: 1220, waterOld: 80, waterNew: 88, elecPrice: 3500, waterPrice: 18000 },
    { id: "u_11_2", month: "2026-11", roomId: "r2", elecOld: 900, elecNew: 990, waterOld: 65, waterNew: 71, elecPrice: 3500, waterPrice: 18000 },
    { id: "u_11_3", month: "2026-11", roomId: "r4", elecOld: 1400, elecNew: 1520, waterOld: 110, waterNew: 120, elecPrice: 3500, waterPrice: 18000 },
    { id: "u_11_4", month: "2026-11", roomId: "r5", elecOld: 800, elecNew: 890, waterOld: 50, waterNew: 56, elecPrice: 3500, waterPrice: 18000 },
    { id: "u_11_5", month: "2026-11", roomId: "r8", elecOld: 700, elecNew: 785, waterOld: 45, waterNew: 50, elecPrice: 3500, waterPrice: 18000 },
    { id: "u_11_6", month: "2026-11", roomId: "r9", elecOld: 500, elecNew: 570, waterOld: 40, waterNew: 45, elecPrice: 3500, waterPrice: 18000 },
    { id: "u_11_7", month: "2026-11", roomId: "r11", elecOld: 620, elecNew: 710, waterOld: 55, waterNew: 61, elecPrice: 3500, waterPrice: 18000 },
    { id: "u_12_1", month: "2026-12", roomId: "r1", elecOld: 1220, elecNew: 1405, waterOld: 88, waterNew: 97, elecPrice: 3500, waterPrice: 18000 },
    { id: "u_12_2", month: "2026-12", roomId: "r2", elecOld: 990, elecNew: 1085, waterOld: 71, waterNew: 77, elecPrice: 3500, waterPrice: 18000 },
    { id: "u_12_3", month: "2026-12", roomId: "r4", elecOld: 1520, elecNew: 1695, waterOld: 120, waterNew: 131, elecPrice: 3500, waterPrice: 18000 },
    { id: "u_12_4", month: "2026-12", roomId: "r5", elecOld: 890, elecNew: 985, waterOld: 56, waterNew: 62, elecPrice: 3500, waterPrice: 18000 },
    { id: "u_12_5", month: "2026-12", roomId: "r8", elecOld: 785, elecNew: 875, waterOld: 50, waterNew: 56, elecPrice: 3500, waterPrice: 18000 },
    { id: "u_12_6", month: "2026-12", roomId: "r9", elecOld: 570, elecNew: 645, waterOld: 45, waterNew: 51, elecPrice: 3500, waterPrice: 18000 },
    { id: "u_12_7", month: "2026-12", roomId: "r11", elecOld: 710, elecNew: 800, waterOld: 61, waterNew: 67, elecPrice: 3500, waterPrice: 18000 }
  ],
  invoices: [
    { id: "inv1", code: "INV-202612-P101", month: "2026-12", roomId: "r1", tenantId: "t1", roomFee: 3500000, elecFee: 647500, waterFee: 162000, serviceFee: 270000, total: 4579500, paid: 4579500, status: "Đã thanh toán", dueDate: "2026-12-10" },
    { id: "inv2", code: "INV-202612-P102", month: "2026-12", roomId: "r2", tenantId: "t2", roomFee: 3200000, elecFee: 332500, waterFee: 108000, serviceFee: 270000, total: 3910500, paid: 0, status: "Chưa thanh toán", dueDate: "2026-12-15" },
    { id: "inv3", code: "INV-202612-P201", month: "2026-12", roomId: "r4", tenantId: "t3", roomFee: 3800000, elecFee: 612500, waterFee: 198000, serviceFee: 270000, total: 4880500, paid: 2000000, status: "Thanh toán một phần", dueDate: "2026-12-15" },
    { id: "inv4", code: "INV-202612-P202", month: "2026-12", roomId: "r5", tenantId: "t4", roomFee: 3600000, elecFee: 332500, waterFee: 108000, serviceFee: 270000, total: 4310500, paid: 4310500, status: "Đã thanh toán", dueDate: "2026-12-10" },
    { id: "inv5", code: "INV-202612-P302", month: "2026-12", roomId: "r8", tenantId: "t5", roomFee: 3500000, elecFee: 315000, waterFee: 108000, serviceFee: 270000, total: 4193000, paid: 0, status: "Quá hạn", dueDate: "2026-12-10" },
    { id: "inv6", code: "INV-202612-B101", month: "2026-12", roomId: "r9", tenantId: "t6", roomFee: 2800000, elecFee: 262500, waterFee: 108000, serviceFee: 270000, total: 3440500, paid: 3440500, status: "Đã thanh toán", dueDate: "2026-12-10" },
    { id: "inv7", code: "INV-202612-B201", month: "2026-12", roomId: "r11", tenantId: "t7", roomFee: 3100000, elecFee: 315000, waterFee: 108000, serviceFee: 270000, total: 3793000, paid: 0, status: "Chưa thanh toán", dueDate: "2026-12-20" }
  ],
  payments: [
    { id: "pay1", invoiceId: "inv1", date: "2026-12-05", amount: 4579500, method: "Chuyển khoản", note: "VietQR - Lê Hoàng Nam" },
    { id: "pay2", invoiceId: "inv3", date: "2026-12-08", amount: 2000000, method: "Tiền mặt", note: "Đóng trước một phần" },
    { id: "pay3", invoiceId: "inv4", date: "2026-12-06", amount: 4310500, method: "Chuyển khoản", note: "Momo - Trần Thanh Thảo" },
    { id: "pay4", invoiceId: "inv6", date: "2026-12-07", amount: 3440500, method: "Chuyển khoản", note: "VietQR - Đặng Thu Hà" }
  ],
  transactions: [
    { id: "tr1", date: "2026-07-10", type: "Thu", category: "Tiền phòng & Dịch vụ", amount: 24500000, note: "Tổng thu tháng 07/2026" },
    { id: "tr2", date: "2026-07-20", type: "Chi", category: "Điện nước tổng & Vận hành", amount: 5200000, note: "Chi điện lực & nước tháng 07" },
    { id: "tr3", date: "2026-08-10", type: "Thu", category: "Tiền phòng & Dịch vụ", amount: 25800000, note: "Tổng thu tháng 08/2026" },
    { id: "tr4", date: "2026-08-22", type: "Chi", category: "Bảo trì & Sửa chữa", amount: 6100000, note: "Bảo dưỡng máy lạnh định kỳ" },
    { id: "tr5", date: "2026-09-10", type: "Thu", category: "Tiền phòng & Dịch vụ", amount: 26200000, note: "Tổng thu tháng 09/2026" },
    { id: "tr6", date: "2026-09-18", type: "Chi", category: "Điện nước tổng & Vận hành", amount: 5500000, note: "Chi phí vận hành tháng 09" },
    { id: "tr7", date: "2026-10-10", type: "Thu", category: "Tiền phòng & Dịch vụ", amount: 27100000, note: "Tổng thu tháng 10/2026" },
    { id: "tr8", date: "2026-10-25", type: "Chi", category: "Mua sắm nội thất", amount: 4800000, note: "Thay mới 2 máy nước nóng" },
    { id: "tr9", date: "2026-11-10", type: "Thu", category: "Tiền phòng & Dịch vụ", amount: 27900000, note: "Tổng thu tháng 11/2026" },
    { id: "tr10", date: "2026-11-20", type: "Chi", category: "Điện nước tổng & Vận hành", amount: 5900000, note: "Chi điện nước & internet tổng" },
    { id: "tr11", date: "2026-12-08", type: "Thu", category: "Tiền phòng & Dịch vụ", amount: 14330500, note: "Thu đợt 1 tháng 12/2026" },
    { id: "tr12", date: "2026-12-12", type: "Chi", category: "Bảo trì & Sửa chữa", amount: 2400000, note: "Sửa đường ống nước P203" }
  ],
  issues: [
    { id: "iss1", roomId: "r6", tenantId: null, title: "Rò rỉ ống nước nhà vệ sinh", priority: "Cao", status: "Đang xử lý", createdAt: "2026-12-12", description: "Ống xả bồn rửa mặt bị rò nước." },
    { id: "iss2", roomId: "r1", tenantId: "t1", title: "Vệ sinh máy lạnh định kỳ", priority: "Trung bình", status: "Chờ xử lý", createdAt: "2026-12-16", description: "Máy lạnh hơi kém mát, nhờ thợ kiểm tra." },
    { id: "iss3", roomId: "r4", tenantId: "t3", title: "Thay bóng đèn ban công", priority: "Thấp", status: "Hoàn thành", createdAt: "2026-12-05", description: "Đã thay bóng LED 12W mới." }
  ],
  notifications: [
    { id: "not1", title: "Thông báo đóng tiền phòng tháng 12/2026", target: "Tất cả người thuê", category: "Tiền phòng", createdAt: "2026-12-05 08:30", content: "Quý khách vui lòng thanh toán hóa đơn tháng 12 trước ngày 15/12/2026 qua VietQR hoặc tiền mặt." },
    { id: "not2", title: "Lịch bảo trì hệ thống điện Khu An Bình", target: "Khu Trọ An Bình", category: "Bảo trì", createdAt: "2026-12-14 14:00", content: "Từ 09:00 - 11:00 ngày 21/12/2026 sẽ ngắt điện 2 giờ để bảo trì tủ điện tổng." },
    { id: "not3", title: "Nhắc nhở nội quy giữ xe & giờ giấc", target: "Tất cả người thuê", category: "Nội quy", createdAt: "2026-12-01 09:00", content: "Vui lòng xếp xe gọn gàng theo vạch kẻ và đóng cổng vân tay sau 23:00." }
  ],
  assets: [
    { id: "as1", roomId: "r1", name: "Máy lạnh Inverter 1HP", code: "ML-P101", quantity: 1, condition: "Tốt", handoverDate: "2026-01-01" },
    { id: "as2", roomId: "r1", name: "Tủ lạnh Sharp 150L", code: "TL-P101", quantity: 1, condition: "Tốt", handoverDate: "2026-01-01" },
    { id: "as3", roomId: "r2", name: "Máy lạnh Daikin 1HP", code: "ML-P102", quantity: 1, condition: "Tốt", handoverDate: "2026-02-15" },
    { id: "as4", roomId: "r4", name: "Máy lạnh + Kệ bếp gỗ", code: "KB-P201", quantity: 1, condition: "Tốt", handoverDate: "2026-03-01" },
    { id: "as5", roomId: "r6", name: "Bộ vòi sen & Lavabo", code: "VS-P203", quantity: 1, condition: "Cần sửa chữa", handoverDate: "2026-01-01" }
  ],
  appointments: [
    { id: "ap1", roomId: "r3", visitorName: "Nguyễn Minh Khoa", phone: "0908776655", visitDate: "2026-12-20", visitTime: "10:00", status: "Chờ duyệt", note: "Muốn xem phòng P103 để chuyển vào đầu tháng 1." },
    { id: "ap2", roomId: "r7", visitorName: "Lê Thị Mai Anh", phone: "0933445566", visitDate: "2026-12-21", visitTime: "15:30", status: "Đã xác nhận", note: "Đi xem cùng bạn." }
  ]
};
