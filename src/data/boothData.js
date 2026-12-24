export const EVENT_META = {
  name: 'S-Creative Zone – Không gian Sáng tạo Sinh viên 2027',
  code: 'HSV-ACT-2027-5J4Z6D',
  conceptName: 'TRẠM VŨ TRỤ 5 TỐT — UET S-TECH STATION',
  tagline: '5 Cánh Sao Công Nghệ – Handmade Siêu Tiết Kiệm (~1 Triệu)',
  organizer: 'Trung ương Hội Sinh viên Việt Nam',
  date: 'Thứ Bảy, 09/01/2027 • 08:00 – 17:30',
  deadline: '25/12/2026',
  venue: 'Sân vận động Học viện An ninh nhân dân (C500), Hà Nội',
  dimensions: '3m × 5m × cao 3,6m (15m²)',
  teamLimit: 'Tối đa 20 thành viên (5SS: 7 • RC: 7 • uetX: 6)',
  scoring: '50% Ban Giám khảo + 50% Bình chọn trực tiếp'
};

export const CAMERA_PRESETS = {
  overview: {
    id: 'overview',
    label: 'Toàn cảnh',
    pos: [5.2, 3.8, 6.4],
    target: [0, 1.45, 0.2],
    title: 'Tổng thể Gian trại UET S-Tech Station — Phiên bản Handmade (~1 Triệu)',
    badge: '5SS × RC × uetX • ~1TR',
    club: 'Liên quân 3 CLB VNU-UET',
    summary:
      'Tối ưu chi phí còn ~1,05 triệu đồng bằng cách tận dụng 100% robot có sẵn (Robot Nhện, Micromouse, Lồng ươm IoT, Cánh tay Robot), kết hợp vách sau Handmade treo Cờ SV5T + Cờ RC và trang trí 2 bên cổng bằng dây ruy-băng, cờ đuôi nheo, khung check-in bìa carton tái chế.',
    specs: [
      'Khung chuẩn BTC: ngang 5,0m × sâu 3,0m × cao 3,6m (mượn bàn ghế & khăn trải Đoàn-Hội: 0đ)',
      'Background Handmade đơn giản: vải nền navy + Cây Công Nghệ dán băng dính + treo Cờ SV5T & Cờ RC sẵn có',
      '2 bên cổng trang trí lại: quấn ruy-băng xoắn, cờ đuôi nheo 5SS/RC, bóng bay, khung check-in carton & biển chỉ dẫn',
      'Tổng dự toán chỉ ~1.050.000đ (~350.000đ/CLB khi chưa tính hỗ trợ BTC)'
    ],
    judgePoint: 'Ghi điểm mạnh tinh thần sinh viên sáng tạo – tái chế – tiết kiệm nhưng vẫn có Robot sống chuyển động nổi bật nhất sân vận động.'
  },
  facade: {
    id: 'facade',
    label: 'Mặt tiền & 2 Cột Cổng',
    pos: [0.0, 2.1, 6.5],
    target: [0, 1.85, 1.2],
    title: 'Thiết kế lại Mặt tiền & 2 Bên Cổng — Handmade Rực Rỡ Chi Phí Thấp',
    badge: 'Tiết kiệm ~2,7TR',
    club: '5SS Handmade • RC & uetX Dựng khung',
    summary:
      'Thay toàn bộ vòm CNC foamex 3 triệu bằng biển tên bìa cứng/vải sơn viền kraft, ngôi sao gấp giấy 3D + dây cờ tam giác căng ngang. Hai cột cổng được làm mới hoàn toàn bằng bản sắc riêng của 5SS (trái) và RC × uetX (phải).',
    specs: [
      'Nóc cổng: Biển tên handmade buộc dây + sao vàng giấy 3D + cánh bồ câu 77 năm + dây cờ tam giác 5 màu',
      'Cột trái (5SS): Quấn ruy-băng navy-vàng, cờ đuôi nheo 5SS, chùm bóng bay + Khung Check-in bìa carton rỗng ruột',
      'Cột phải (RC × uetX): Quấn ruy-băng vàng-đen, cờ đuôi nheo RC, biển chỉ dẫn mũi tên 3 tầng + Bảng chữ A QR Vote A3 ép plastic',
      'Chi phí toàn bộ mặt tiền & 2 bên cổng: dưới 280.000đ (không cần cắt CNC hay in Standee đắt tiền)'
    ],
    judgePoint: 'Cân đối 2 cánh cổng, hút mắt từ xa nhờ màu sắc tương phản & cờ phướn tung bay ngoài trời, lại thân thiện môi trường.'
  },
  topdown: {
    id: 'topdown',
    label: 'Góc chim bay',
    pos: [0.0, 8.6, 2.6],
    target: [0, 0.4, 0.25],
    title: 'Bố cục Mặt bằng 3m × 5m (Chia 5 Trạm hình chữ U không tắc hàng)',
    badge: 'Layout 15m²',
    club: 'Điều phối luồng khách 5SS',
    summary:
      'Giữ nguyên luồng chữ U thông thoáng cho 2 chiều khách vào – ra. Sàn trải bạt dã ngoại/thảm mượn CLB + kẻ viền băng dính màu vàng-cyan trước cổng làm đường đua Robot Nhện.',
    specs: [
      'Cánh trái (1,6m): Trạm 1 uetX (Micromouse, dò line, Drone) đặt trong bóng râm chống lóa cảm biến',
      'Trung tâm (1,8m): Trạm 4 Eco-Tech đặt ngay trước vách Handmade treo Cờ SV5T (trái) + Cây 5 Tốt (giữa) + Cờ RC (phải)',
      'Cánh phải (1,6m): Trạm 2 RC (Luồn dây LED, Rubik, Tay Robot) & Trạm 3 5SS (Visa 8 ngôn ngữ)',
      'Mép trước: Khu Robot Nhện kẻ băng dính màu + Khung check-in carton (trái) & Bảng QR chữ A (phải)'
    ],
    judgePoint: 'Tối giản vật tư nhưng vẫn giữ nguyên công suất phục vụ 3–4 khách/phút (800–1.200 lượt bình chọn/ngày).'
  },
  station1: {
    id: 'station1',
    label: 'Trạm 1: Học tập',
    pos: [-2.8, 2.1, 2.6],
    target: [-1.65, 1.0, 0.1],
    title: 'Trạm 1: Học tập tốt — Giải Mã Mê Cung (MAZE & AI)',
    badge: 'Tiêu chí 1/5 • uetX',
    club: 'CLB Điện tử & Tự động hóa (uetX)',
    summary:
      'Trình diễn trực tiếp Robot Micromouse tự hành giải mê cung thật và xe dò line — tiền trạm nóng hổi cho Chung kết UET Makerthon ngày 17/01/2027.',
    specs: [
      'Thiết bị sẵn có: Mê cung Micromouse gỗ, robot dò line, Drone trưng bày, laptop tuning',
      'Thử thách 30–45s: Quan sát robot tìm đường + trả lời nhanh 1 câu hỏi AI/Công nghệ/9-1',
      'Lưu ý kỹ thuật: Đặt lùi vào bóng râm bên trong trại để nắng gắt không nhiễu cảm biến hồng ngoại',
      'Chi phí phát sinh: 0đ (tận dụng 100% tài nguyên chuẩn bị Makerthon)'
    ],
    judgePoint: 'Chứng minh năng lực NCKH & lập trình nhúng thực chất của sinh viên UET.'
  },
  station2: {
    id: 'station2',
    label: 'Trạm 2: Thể lực',
    pos: [3.1, 2.0, 1.6],
    target: [1.65, 1.05, -0.35],
    title: 'Trạm 2: Thể lực tốt — Phản Xạ & Bền Bỉ (STEADY HAND)',
    badge: 'Tiêu chí 2/5 • RC',
    club: 'UET Robotics Club (RC)',
    summary:
      'Tận dụng bộ game luồn dây điện khéo tay có sẵn của RC (nâng cấp đèn LED đỏ báo chạm rõ ngoài nắng) kết hợp bóp kìm lực tay / xoay Rubik bấm giờ.',
    specs: [
      'Thiết bị sẵn có: Bộ luồn dây điện rung chuông, Rubik bấm giờ, Cánh tay Robot in 3D',
      'Cơ chế chống tắc: Giới hạn 30 giây hoặc 3 mạng chạm dây, có đèn LED đỏ sáng rõ bất chấp tiếng ồn',
      'Chiến lược bảo vệ Cánh tay Robot: Chạy biểu diễn đón BGK & mở khung giờ vàng gắp bóng nhẹ đổi quà VIP',
      'Chi phí phát sinh: ~50.000đ (đèn LED đỏ báo chạm + pin dự phòng)'
    ],
    judgePoint: 'Vừa bền bỉ chịu tải cả ngày, vừa giữ được “wow moment” Cánh tay Robot đúng lúc BGK chấm.'
  },
  station3: {
    id: 'station3',
    label: 'Trạm 3: Hội nhập',
    pos: [3.0, 2.0, 2.9],
    target: [1.65, 1.05, 0.8],
    title: 'Trạm 3: Hội nhập tốt — Hello, World! Visa × Code (Đa ngôn ngữ)',
    badge: 'Tiêu chí 3/5 • 0% Điện',
    club: 'CLB Sinh viên 5 Tốt (5SS)',
    summary:
      'Phương án siêu tiết kiệm 0% điện: Vòng quay Visa 8 ngôn ngữ tự làm từ bìa cứng + 45 thẻ in giấy cứng cắt tay + Bảng dịch mã vui “Ngôn ngữ Thế giới × Ngôn ngữ Code”.',
    specs: [
      'Vòng quay 8 múi (Anh, Nhật, Hàn, Trung, Pháp, Đức, TBN, Nga) tự làm bằng bìa cứng + trục xoay tái chế',
      '45 thẻ câu chào có phiên âm Latin & bảng ghép thẻ “Hello, World!” ↔ “Bonjour!” ↔ print("Hello 9/1")',
      'Đóng dấu / ký tên Visa trực tiếp lên thẻ Hộ chiếu 5 Sao trong 25–35 giây/lượt',
      'Chi phí phát sinh: ~60.000đ (in màu A4/A3 giấy bìa cứng & cắt thủ công)'
    ],
    judgePoint: 'Đánh trúng 100% trọng tâm tiêu chí Hội nhập quốc tế & ngoại ngữ mà vẫn đậm chất dân Công nghệ.'
  },
  station4: {
    id: 'station4',
    label: 'Trạm 4: Tình nguyện',
    pos: [0.0, 2.0, 2.5],
    target: [0, 1.25, -0.95],
    title: 'Trạm 4: Tình nguyện tốt — Mầm Xanh Số & Background Cờ SV5T + RC',
    badge: 'Tiêu chí 4/5 • Vũ khí BGK',
    club: 'uetX (IoT) × 5SS (Handmade)',
    summary:
      'Điểm nhấn thị giác trung tâm: Vách sau Handmade phủ nền xanh navy, treo đối xứng Cờ CLB Sinh viên 5 Tốt (trái) và Cờ Robotics RC (phải), chính giữa là Cây Công Nghệ 5 Tốt dán tay kết hợp Lồng ươm mầm IoT trồng rau thật.',
    specs: [
      'Background Handmade: Vải nền xanh navy + dây cờ sao nối liền Cờ SV5T & Cờ RC có sẵn của 2 CLB (0đ in cờ)',
      'Cây Công Nghệ 5 Tốt tự làm: Tạo hình thân & nhánh mạch điện bằng băng dính màu cyan + 500 lá giấy cắt tay',
      'Lồng ươm mầm IoT uetX: Trồng rau mầm thật trước 4–5 ngày, màn hình OLED hiện nhiệt/ẩm (24°C | 78%)',
      'Tương tác 10s: Khách chạm cảm biến bật đèn/phun sương và dán lá cam kết sống xanh 09/01 lên cây'
    ],
    judgePoint: 'Vừa tiết kiệm hàng triệu tiền in bạt, vừa thể hiện đậm nét bản sắc liên quân 5SS × RC × uetX và thông điệp xanh tái chế.'
  },
  station5: {
    id: 'station5',
    label: 'Trạm 5: Đạo đức & Vote',
    pos: [-0.9, 1.9, 4.4],
    target: [0.1, 0.9, 1.45],
    title: 'Trạm 5: Bản sắc 5 Tốt — Check-in Carton, Robot Nhện & QR Vote',
    badge: 'Chuyển đổi 50% Vote',
    club: '5SS × RC (Robot Nhện)',
    summary:
      'Đầu vào và đầu ra quyết định chiến thắng 50% bình chọn trực tiếp: Robot Nhện 4 chân chạy trên khu vực kẻ băng dính màu trước cổng, khách check-in khung bìa carton handmade → quét QR trên bảng chữ A → bốc quà.',
    specs: [
      'Trước cổng: Robot Nhện 4 chân & xe RC chạy tương tác trên bạt kẻ băng dính màu vàng-cyan',
      'Quy tắc thông minh: Chơi 2/5 trạm (60–90s) + Quét QR Vote trên bảng chữ A ép plastic là nhận quà ngay',
      'Quà thực tế siêu tiết kiệm: Móc khóa RCUET (kho sẵn), sticker cắt tay, bánh kẹo snack mua sỉ',
      '2 thành viên 5SS cầm tờ QR ép plastic đi dọc hàng chờ hướng dẫn vote trước khi vào nhận quà'
    ],
    judgePoint: 'Biến 80%+ khách ghé thăm thành lượt bình chọn hợp lệ ngay tại sân vận động với chi phí quà cực thấp.'
  }
};

export const CLUB_ASSETS = [
  {
    id: 'uetx',
    short: 'uetX',
    name: 'CLB Điện tử và Tự động hóa',
    followers: '4,1K followers',
    color: '#0284C7',
    bgSoft: '#E0F2FE',
    role: 'Chiều sâu Công nghệ & Thi công khung điện',
    count: 6,
    assets: [
      'Mê cung & Robot Micromouse thật (đang chạy đà Chung kết UET Makerthon 17/01)',
      'Xe dò line tự hành + sa bàn lưới thực tế',
      'Lồng ươm mầm tự động IoT có cảm biến nhiệt/ẩm & Rover địa hình',
      'Drone trưng bày, tay điều khiển RC, kỹ thuật điện & gia cố dây buộc chống gió'
    ],
    shifts: '2 người trực Trạm 1 (Micromouse), 2 người trực Trạm 4 (Lồng ươm IoT & Rover), 2 người kỹ thuật điện – kết cấu – luân phiên.'
  },
  {
    id: 'rc',
    short: 'RC',
    name: 'UET Robotics Club (RCUET)',
    followers: '3,4K followers',
    color: '#D97706',
    bgSoft: '#FEF3C7',
    role: 'Nam châm Robot chuyển động, Cờ RC & Minigame',
    count: 7,
    assets: [
      'Cờ CLB Robotics (RC) treo vách sau & cờ đuôi nheo trang trí cột phải cổng (0đ)',
      'Robot Nhện 4 chân (quadruped) & xe RC chạy tương tác trước cổng',
      'Cánh tay Robot in 3D/servo (bật biểu diễn đón BGK & khung giờ vàng kéo vote)',
      'Game luồn dây điện + Rubik bấm giờ + móc khóa RCUET có sẵn làm quà tặng'
    ],
    shifts: '2 người điều khiển Robot Nhện trước cổng, 2 người trọng tài Trạm 2 (Luồn dây & Rubik), 2 người vận hành Cánh tay Robot giờ vàng/BGK, 1 kỹ thuật trực sạc pin & sửa nhanh.'
  },
  {
    id: '5ss',
    short: '5SS',
    name: 'CLB Sinh viên 5 Tốt UET',
    followers: '569 followers',
    color: '#0B1F4B',
    bgSoft: '#E2E8F0',
    role: 'Đầu mối Hồ sơ, Thủ công Handmade, Cờ SV5T & Kéo Vote',
    count: 7,
    assets: [
      'Cờ CLB Sinh viên 5 Tốt (SV5T/5SS) treo vách sau & cờ phướn trang trí cột trái cổng (0đ)',
      'Thiết kế & làm thủ công biển tên, khung check-in carton 77 năm, Cây 5 Tốt, vòng quay Visa 8 ngôn ngữ',
      'Đầu mối hồ sơ thiết kế nộp BTC trước 25/12/2026 & thuyết trình BGK 3 phút',
      'Ekip Media quay Reels thực chiến, điều phối Hộ chiếu 5 Sao & QR Bình chọn'
    ],
    shifts: '1 Trại trưởng điều phối chung, 2 MC hoạt náo & thuyết trình BGK, 2 người trực Trạm 3 (Visa 8 ngôn ngữ) & Cây 5 Tốt, 2 người trực Quầy Passport – QR Vote – Media.'
  }
];

export const TIMELINE_ITEMS = [
  {
    date: '22/12 – 23/12',
    phase: 'Chốt Concept Handmade (~1 Triệu) & Đội hình 20 người',
    owner: '3 Ban Chủ nhiệm',
    urgent: false,
    tasks: 'Chốt phương án siêu tiết kiệm dùng Cờ SV5T + Cờ RC + trang trí Handmade, chốt danh sách 20 thành viên, kiểm kê robot/cờ/móc khóa sẵn có.'
  },
  {
    date: '23/12 – 24/12',
    phase: 'Hoàn thiện Hồ sơ Thiết kế 3m×5m',
    owner: '5SS + duyệt RC, uetX',
    urgent: false,
    tasks: 'Xuất ảnh mô hình 3D phương án Handmade, sơ đồ 5 trạm, thuyết minh ý tưởng tái chế – công nghệ & dự toán ~1,05 triệu gửi BTC.'
  },
  {
    date: 'Sáng 25/12/2026',
    phase: 'DEADLINE NỘP HỒ SƠ BTC TW HỘI',
    owner: 'Trại trưởng 5SS',
    urgent: true,
    tasks: 'Nộp bản thiết kế & kế hoạch hoạt động đúng hạn để được duyệt và xin hỗ trợ kinh phí từ BTC. Xác nhận đầu điện tại SVĐ HV An ninh.'
  },
  {
    date: '26/12 – 02/01',
    phase: 'Workshop Làm đồ Handmade & Truyền thông Pre-event',
    owner: 'Toàn liên quân',
    urgent: false,
    tasks: 'Họp 3 CLB cắt dán biển tên, khung check-in carton, biển chỉ dẫn 2 bên cổng, vòng quay Visa, 500 lá giấy; in thẻ Passport & QR ép plastic; đăng bài Teaser chéo 3 fanpage.'
  },
  {
    date: '03/01 – 06/01',
    phase: 'Tổng duyệt (Dry-run) & Gieo mầm xanh',
    owner: 'Toàn liên quân',
    urgent: false,
    tasks: 'Treo thử Cờ SV5T + Cờ RC và đồ trang trí cổng tại Xuân Thủy, gieo hạt rau mầm trong lồng ươm IoT (trước 4–5 ngày), diễn tập thuyết trình BGK 3 phút.'
  },
  {
    date: '07/01 – 08/01',
    phase: 'Đóng gói & Chuẩn bị Xe máy Tự túc',
    owner: 'Ban Hậu cần 3 CLB',
    urgent: false,
    tasks: 'Sạc 100% pin dự phòng/ắc-quy, bọc chống sốc robot, chia đồ gọn nhẹ chở bằng xe máy của thành viên từ Xuân Thủy ↔ HV An ninh (~10km, tiết kiệm 100% tiền thuê xe).'
  },
  {
    date: '09/01/2027',
    phase: 'NGÀY THI CHÍNH THỨC (08:00 – 17:30)',
    owner: '20 thành viên (2 ca)',
    urgent: true,
    tasks: '06:00 dựng hoàn thiện & treo cờ • 07:30 check-in GPS • 08:00–11:30 đón khách & BGK chấm • 13:30–16:30 nước rút bình chọn trực tiếp • 17:30 trao giải.'
  }
];

export const BUDGET_ITEMS = [
  {
    category: '1. Background Handmade & Trang trí 2 bên cổng',
    detail: 'Vải nền navy, bìa cứng/carton tái chế làm biển tên & khung check-in 77 năm, ruy-băng quấn 2 cột, dây cờ tam giác, bóng bay, keo nến (Cờ SV5T + Cờ RC có sẵn: 0đ)',
    cost: 280000
  },
  {
    category: '2. In ấn cốt lõi & Ép plastic chống nước',
    detail: 'In màu A3 bảng QR Vote & biển chỉ dẫn 5 trạm (ép plastic), 45 thẻ Visa 8 ngôn ngữ, bảng Thế giới × Code, 400 thẻ Hộ chiếu 5 Sao cắt từ giấy cứng A4',
    cost: 220000
  },
  {
    category: '3. Đạo cụ Trạm 2, 3, 4 & Kẻ đường đua Robot',
    detail: 'Đèn LED đỏ báo chạm Trạm 2, hạt rau mầm gieo lồng IoT, 500 lá giấy màu cắt tay dán Cây 5 Tốt, băng dính màu kẻ đường đua, dây rút gia cố gió',
    cost: 150000
  },
  {
    category: '4. Quà kéo Vote tiết kiệm (~500–600 suất)',
    detail: 'Ghép kho móc khóa RCUET sẵn có (0đ) + in sticker cắt tay + bánh kẹo/snack mua sỉ theo thùng',
    cost: 250000
  },
  {
    category: '5. Pin dự phòng & Nước uống hậu cần',
    detail: 'Pin AA/9V sơ cua, nước bình 20L cho 20 thành viên (mượn bàn ghế/khăn trải Đoàn-Hội & tự túc xe máy vận chuyển: 0đ)',
    cost: 150000
  }
];

export const RISKS = [
  {
    title: 'Gió lớn SVĐ làm bay cờ SV5T/RC hoặc đổ khung check-in carton',
    level: 'Cao',
    fix: 'Luồn thanh tre/ống PVC nhẹ ở mép dưới cờ để giữ phẳng, buộc dây rút bản to vào khung sắt BTC; kẹp gạch/chai nước 1,5L sau chân đế khung check-in và bảng chữ A.'
  },
  {
    title: 'Nắng gắt làm nhiễu cảm biến hồng ngoại (Micromouse/dò line)',
    level: 'Cao',
    fix: 'Đặt bàn Trạm 1 lùi sâu vào phần bóng râm sau tấm vải che hông bên trái trại & dùng hộp carton làm mái che màn hình laptop.'
  },
  {
    title: 'Quá tải/cháy servo Cánh tay Robot khi khách bấm liên tục',
    level: 'Đã triệt tiêu',
    fix: 'Chuyển luồng khách đại trà Trạm 3 sang Đa ngôn ngữ 0% điện; Cánh tay Robot chỉ bật đón BGK & giờ vàng (kèm nguồn riêng 5V/5A + 3 servo dự phòng).'
  },
  {
    title: 'Đồ giấy/carton handmade bị ẩm hoặc nhàu ngoài trời',
    level: 'Trung bình',
    fix: 'Ép plastic toàn bộ bảng QR, thẻ Visa, biển chỉ dẫn 5 trạm; dán băng dính trong bản to phủ mặt ngoài biển tên & khung check-in.'
  },
  {
    title: 'Ùn tắc hàng chờ khiến khách bỏ đi chưa kịp Vote',
    level: 'Cao',
    fix: 'Chỉ cần chơi 2/5 trạm (60–90s) là được đổi quà; 2 thành viên 5SS cầm tờ QR ép plastic đi dọc hàng chờ hướng dẫn quét vote trước.'
  }
];

export const PITCH_SEGMENTS = [
  {
    time: '0:00 – 0:30',
    seconds: 30,
    title: 'Màn Chào Sống “Wow Moment”',
    camera: 'station5',
    cue: 'Robot Nhện 4 chân tiến ra chào trước cổng Handmade + Cánh tay Robot gắp trao Trưởng BGK thiệp kỷ niệm 77 năm HSSV.',
    script:
      '“Kính chào Ban Giám khảo đến với Trạm Vũ Trụ 5 Tốt – UET S-Tech Station, gian trại handmade tiết kiệm chỉ khoảng 1 triệu đồng nhưng hội tụ trọn vẹn trí tuệ công nghệ từ 3 CLB Đại học Công nghệ – ĐHQGHN: 5SS, UET Robotics Club và uetX.”'
  },
  {
    time: '0:30 – 1:45',
    seconds: 75,
    title: 'Giải Mã “5 Cánh Sao Công Nghệ × Đa Ngôn Ngữ”',
    camera: 'topdown',
    cue: 'Dẫn BGK đi đúng 1 vòng chữ U (Trạm 1 uetX → Trạm 4 Eco-Tech → Trạm 2 RC → Trạm 3 Đa ngôn ngữ).',
    script:
      '“Thay vì tốn hàng triệu đồng in ấn tĩnh, chúng em tự tay làm đồ trang trí tái chế kết hợp cờ truyền thống của SV5T và RC, dồn toàn bộ điểm nhấn vào 5 trạm trải nghiệm sống: Học tập tốt với mê cung Micromouse; Thể lực với luồn dây LED & Cánh tay robot; Hội nhập với vòng quay Visa 8 ngôn ngữ; và Tình nguyện bằng công nghệ xanh.”'
  },
  {
    time: '1:45 – 2:30',
    seconds: 45,
    title: 'Điểm Nhấn Xanh, Tái Chế & Kết Nối 77 Năm 09/01',
    camera: 'station4',
    cue: 'Chỉ trực tiếp vào rau mầm thật trong Lồng ươm IoT, Cờ SV5T + Cờ RC và tán lá giấy handmade trên Cây Công Nghệ 5 Tốt.',
    script:
      '“Thưa BGK, với sinh viên Công nghệ, sáng tạo phải đi đôi với tiết kiệm và bền vững. Đây là lồng ươm mầm IoT nuôi cây thật; phía sau là vách handmade treo hai lá cờ tự hào của SV5T và RC cùng Cây Công Nghệ 5 Tốt đang nở kín hàng trăm chiếc lá cam kết sống xanh do sinh viên các trường bạn tự tay dán lên.”'
  },
  {
    time: '2:30 – 3:00',
    seconds: 30,
    title: 'Mời BGK Trải Nghiệm & Chốt Slogan',
    camera: 'facade',
    cue: 'Mời 1 giám khảo dán 1 chiếc lá kỷ niệm lên Cây Công Nghệ hoặc check-in cùng khung carton 77 năm; cả đội hô đồng thanh.',
    script:
      '“Xin trân trọng kính mời Ban Giám khảo dán chiếc lá kỷ niệm đầu tiên lên Cây Công Nghệ UET! UET S-Tech Station — Sinh viên Công nghệ, Sáng tạo để Phụng sự!”'
  }
];
