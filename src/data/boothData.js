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
  teamLimit: 'Tối đa 20 thành viên (5SS: 6 • RC: 6 • uetX: 5 • ACUET: 3)',
  scoring: '50% Ban Giám khảo + 50% Bình chọn trực tiếp'
};

export const CAMERA_PRESETS = {
  overview: {
    id: 'overview',
    label: 'Toàn cảnh',
    pos: [5.2, 3.8, 6.4],
    target: [0, 1.45, 0.2],
    title: 'Tổng thể Gian trại UET S-Tech Station — Liên quân 4 CLB (~1 Triệu)',
    badge: '5SS × RC × uetX × ACUET',
    club: 'Liên quân 4 CLB VNU-UET',
    summary:
      'Tối ưu chi phí còn ~1,05 triệu đồng (~263k/CLB) với 4 CLB (5SS, RC, uetX và CLB Hàng không Vũ trụ ACUET): kết hợp Robot Nhện, Micromouse, UAV/Drone, Cánh tay Robot phân loại rác cùng vách sau Handmade treo Cờ SV5T + Cờ RC.',
    specs: [
      'Khung chuẩn BTC: ngang 5,0m × sâu 3,0m × cao 3,6m (mượn bàn ghế & khăn trải Đoàn-Hội: 0đ)',
      'Background Handmade đơn giản: vải nền navy + Cây Công Nghệ + treo Cờ SV5T & Cờ RC sẵn có',
      '2 bên cổng trang trí lại: quấn ruy-băng xoắn, cờ đuôi nheo 4 CLB, bóng bay, khung check-in carton & biển chỉ dẫn',
      'Tổng dự toán chỉ ~1.050.000đ (~262.500đ/CLB khi chia 4 CLB trước hỗ trợ BTC)'
    ],
    judgePoint: 'Ghi điểm mạnh tinh thần sinh viên sáng tạo – tái chế – tiết kiệm nhưng vẫn có Robot sống & công nghệ hàng không nổi bật nhất sân vận động.'
  },
  facade: {
    id: 'facade',
    label: 'Mặt tiền & 2 Cột Cổng',
    pos: [0.0, 2.1, 6.5],
    target: [0, 1.85, 1.2],
    title: 'Thiết kế lại Mặt tiền & 2 Bên Cổng — Handmade Rực Rỡ Chi Phí Thấp',
    badge: 'Tiết kiệm ~2,7TR',
    club: '5SS Handmade • RC, uetX & ACUET Dựng khung',
    summary:
      'Thay toàn bộ vòm CNC foamex 3 triệu bằng biển tên bìa cứng/vải sơn viền kraft, ngôi sao gấp giấy 3D + dây cờ tam giác căng ngang. Hai cột cổng được làm mới hoàn toàn bằng bản sắc 5SS (trái) và liên quân công nghệ RC × uetX × ACUET (phải).',
    specs: [
      'Nóc cổng: Biển tên handmade buộc dây + sao vàng giấy 3D + cánh bồ câu 77 năm + dây cờ tam giác 5 màu',
      'Cột trái (5SS): Quấn ruy-băng navy-vàng, cờ đuôi nheo 5SS, chùm bóng bay + Khung Check-in bìa carton rỗng ruột',
      'Cột phải (RC × uetX × ACUET): Quấn ruy-băng vàng-đen, cờ đuôi nheo 3 CLB công nghệ, biển chỉ dẫn 3 tầng + Bảng chữ A QR Vote A3',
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
      'Luồng chữ U thông thoáng cho 2 chiều khách vào – ra. Sàn trải bạt dã ngoại/thảm mượn CLB + kẻ viền băng dính màu vàng-cyan trước cổng làm đường đua Robot Nhện.',
    specs: [
      'Cánh trái (1,6m): Trạm 1 uetX × ACUET (Micromouse, dò line, mô hình UAV/Drone) đặt trong bóng râm',
      'Trung tâm (1,8m): Trạm 4 RC × 5SS (Cánh tay Robot phân loại rác + 3 thùng rác mini + Cây 5 Tốt & Cờ SV5T/RC)',
      'Cánh phải (1,6m): Trạm 2 5SS (Luồn dây khéo léo tự chuẩn bị) & Trạm 3 5SS (Visa 8 ngôn ngữ 0% điện)',
      'Mép trước: Khu Robot Nhện kẻ băng dính màu + Khung check-in carton (trái) & Bảng QR chữ A (phải)'
    ],
    judgePoint: 'Phân công rõ rệt không chồng chéo giữa 4 CLB, giữ công suất phục vụ 3–4 khách/phút (800–1.200 lượt vote/ngày).'
  },
  station1: {
    id: 'station1',
    label: 'Trạm 1: Học tập',
    pos: [-2.8, 2.1, 2.6],
    target: [-1.65, 1.0, 0.1],
    title: 'Trạm 1: Học tập tốt — Giải Mã Mê Cung & Không Gian Bay (MAZE, UAV & AI)',
    badge: 'Tiêu chí 1/5 • uetX × ACUET',
    club: 'uetX × CLB Hàng không Vũ trụ (ACUET)',
    summary:
      'Kết hợp Robot Micromouse tự hành giải mê cung thật của uetX và khu trưng bày mô hình UAV/Drone “Make in Viet Nam” cùng kiến thức Hàng không Vũ trụ & AI của ACUET.',
    specs: [
      'Thiết bị sẵn có: Mê cung Micromouse gỗ, xe dò line (uetX) + Mô hình UAV/Drone trưng bày an toàn (ACUET)',
      'Thử thách 30–45s: Quan sát robot tìm đường hoặc tìm hiểu nguyên lý UAV + trả lời nhanh 1 câu hỏi AI/Hàng không/09-01',
      'An toàn ngoài trời: Đặt trong bóng râm tránh lóa cảm biến IR; UAV trưng bày cố định ngắt cánh quạt khi khách gần',
      'Chi phí phát sinh: 0đ (tận dụng 100% thiết bị thi đấu Makerthon & UAV Buildathon)'
    ],
    judgePoint: 'Chứng minh năng lực NCKH, lập trình nhúng và công nghệ Hàng không Vũ trụ thực chất của sinh viên UET.'
  },
  station2: {
    id: 'station2',
    label: 'Trạm 2: Thể lực',
    pos: [3.1, 2.0, 1.6],
    target: [1.65, 1.05, -0.35],
    title: 'Trạm 2: Thể lực tốt — Khéo Tay & Bền Bỉ (STEADY HAND)',
    badge: 'Tiêu chí 2/5 • 5SS tự chuẩn bị',
    club: 'CLB Sinh viên 5 Tốt (5SS)',
    summary:
      'Tinh gọn chỉ giữ duy nhất trò chơi luồn dây điện khéo léo do 5SS tự chuẩn bị, nâng cấp đèn LED đỏ sáng rõ song song còi báo để khách dễ chơi ngoài sân vận động ồn ào.',
    specs: [
      'Thiết bị tự làm: Khung dây uốn lượn + que luồn dây + mạch báo chạm đèn LED đỏ & còi (do 5SS chuẩn bị)',
      'Luật chơi gọn 30s: Đưa vòng dây qua hết đường cong với tối đa 3 lần chạm để rèn sự khéo léo & bền bỉ cổ tay',
      'Không phụ thuộc thiết bị phức tạp, chịu tải liên tục 8 tiếng không lo hỏng hóc hay ùn tắc',
      'Chi phí phát sinh: ~50.000đ (dây đồng, đèn LED đỏ, pin 9V)'
    ],
    judgePoint: 'Vận hành cực mượt, giải phóng hoàn toàn nhân lực & Cánh tay Robot của RC sang làm điểm nhấn trung tâm ở Trạm 4.'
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
    title: 'Trạm 4: Tình nguyện tốt — Cánh Tay Robot Phân Loại Rác & Cây 5 Tốt',
    badge: 'Tiêu chí 4/5 • Vũ khí BGK',
    club: 'RC (Cánh tay Robot) × 5SS (Cây 5 Tốt)',
    summary:
      'Điểm nhấn trung tâm ăn điểm tuyệt đối BGK: Cánh tay Robot in 3D của RC gắp phân loại khối rác siêu nhẹ (5–15g) vào 3 thùng rác mini handmade (Hữu cơ – Tái chế – Vô cơ), đặt ngay trước vách Handmade treo Cờ SV5T + Cờ RC & Cây Công Nghệ 5 Tốt.',
    specs: [
      'Cánh tay Robot phân loại rác (RC): Chạy chế độ bán tự động 1 nút bấm chọn thùng rác (cấp nguồn riêng 5V/5A + 3 servo dự phòng)',
      'Đạo cụ thân thiện: 3 thùng rác mini bằng bìa carton màu & khối xốp siêu nhẹ dán biểu tượng rác tái chế/hữu cơ/vô cơ',
      'Cây Công Nghệ 5 Tốt (5SS): Khách dán lá giấy cam kết sống xanh 09/01 lên cây (xen kẽ trong lúc hạ nhiệt servo)',
      'Vách sau Handmade: Treo đối xứng Cờ SV5T & Cờ RC có sẵn (0đ) + đặt Lồng ươm IoT uetX làm mô hình xanh bổ trợ'
    ],
    judgePoint: 'Biến “Tình nguyện bằng Công nghệ – Tech for Good” thành màn trình diễn trực quan nhất sân vận động khi BGK chấm.'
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
    id: '5ss',
    short: '5SS',
    name: 'CLB Sinh viên 5 Tốt UET',
    followers: '569 followers',
    color: '#0B1F4B',
    bgSoft: '#E2E8F0',
    role: 'Đầu mối Hồ sơ, Handmade, Trạm 2 & 3, Cờ SV5T & Vote',
    count: 6,
    assets: [
      'Cờ CLB Sinh viên 5 Tốt (SV5T/5SS) treo vách sau & cờ phướn cột trái (0đ)',
      'Tự chuẩn bị & vận hành Trạm 2 (Luồn dây khéo léo LED đỏ) và Trạm 3 (Vòng quay Visa 8 ngôn ngữ)',
      'Thi công đồ Handmade (biển tên, khung check-in carton 77 năm, Cây 5 Tốt, 3 thùng rác mini)',
      'Đầu mối hồ sơ BTC 25/12, MC thuyết trình BGK 3 phút, Quầy Passport – QR Vote & Media'
    ],
    shifts: '1 Trại trưởng điều phối chung, 1 MC/Media, 2 người trực Trạm 2 (Luồn dây) & Trạm 3 (Visa 8 ngôn ngữ), 2 người trực Cây 5 Tốt – Quầy Passport & QR Vote.'
  },
  {
    id: 'rc',
    short: 'RC',
    name: 'UET Robotics Club (RCUET)',
    followers: '3,4K followers',
    color: '#D97706',
    bgSoft: '#FEF3C7',
    role: 'Cánh tay Robot Phân Loại Rác (Trạm 4), Robot Nhện & Cờ RC',
    count: 6,
    assets: [
      'Cờ CLB Robotics (RC) treo vách sau & cờ đuôi nheo cột phải (0đ)',
      'Cánh tay Robot in 3D/servo chủ trì Trạm 4: gắp phân loại rác bán tự động vào 3 thùng mini',
      'Robot Nhện 4 chân (quadruped) & xe RC chạy tương tác trên thảm trước cổng (Trạm 5)',
      'Móc khóa RCUET sẵn có làm quà kéo vote & đội kỹ thuật trực pin/servo dự phòng'
    ],
    shifts: '2 người điều khiển Robot Nhện trước cổng (Trạm 5), 3 người vận hành & bảo trì Cánh tay Robot phân loại rác (Trạm 4), 1 kỹ thuật trực sạc pin.'
  },
  {
    id: 'uetx',
    short: 'uetX',
    name: 'CLB Điện tử và Tự động hóa',
    followers: '4,1K followers',
    color: '#0284C7',
    bgSoft: '#E0F2FE',
    role: 'Trạm 1 Micromouse, Mô hình IoT & Điện – Kết cấu',
    count: 5,
    assets: [
      'Mê cung gỗ & Robot Micromouse tự hành (đang chạy đà Chung kết UET Makerthon 17/01)',
      'Xe dò line tự hành + sa bàn lưới thực tế tại Trạm 1',
      'Lồng ươm mầm IoT trưng bày xanh bổ trợ cạnh Trạm 4 & Rover địa hình',
      'Nguồn điện dự phòng (cấp nguồn riêng 5V/5A cho Cánh tay Robot Trạm 4) & gia cố chống gió'
    ],
    shifts: '3 người trực Trạm 1 (Micromouse & dò line), 2 người kỹ thuật điện dự phòng – nguồn 5V/5A – gia cố kết cấu.'
  },
  {
    id: 'acuet',
    short: 'ACUET',
    name: 'CLB Hàng không Vũ trụ UET',
    followers: 'UAV & AI Arena 2026',
    color: '#4F46E5',
    bgSoft: '#E0E7FF',
    role: 'Công nghệ Hàng không Vũ trụ, UAV/Drone & AI (Trạm 1)',
    count: 3,
    assets: [
      'Mô hình UAV / Drone “Make in Viet Nam” trưng bày an toàn tại Trạm 1 (từ UAV Buildathon 2026)',
      'Bộ câu hỏi & trải nghiệm kiến thức Hàng không – Vũ trụ, khí động học và AI (Chung kết AI Arena 2026)',
      'Hoàn thiện bản sắc “Trạm Vũ Trụ 5 Tốt — UET S-Tech Station” đúng nghĩa hàng không vũ trụ',
      'Hỗ trợ thuyết minh chuyên môn với BGK & truyền thông chéo kéo vote'
    ],
    shifts: '3 thành viên chia 2 ca đồng trực Trạm 1 cùng uetX: thuyết minh mô hình UAV/Drone & đặt câu hỏi AI/Hàng không.'
  }
];

export const TIMELINE_ITEMS = [
  {
    date: '22/12 – 23/12',
    phase: 'Chốt Liên quân 4 CLB & Concept Handmade (~1 Triệu)',
    owner: '4 Ban Chủ nhiệm',
    urgent: false,
    tasks: 'Chốt liên quân 5SS × RC × uetX × ACUET (đúng 20 thành viên), chốt phương án Trạm 2 (5SS luồn dây) & Trạm 4 (RC Cánh tay Robot phân loại rác).'
  },
  {
    date: '23/12 – 24/12',
    phase: 'Hoàn thiện Hồ sơ Thiết kế 3m×5m & Mô hình 3D',
    owner: '5SS + duyệt RC, uetX, ACUET',
    urgent: false,
    tasks: 'Chụp ảnh mô hình 3D phương án Handmade, hoàn thiện báo cáo 3 phần nộp BTC & dự toán ~1,05 triệu.'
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
    phase: 'Workshop Handmade, Test Robot Phân Rác & Teaser 4 CLB',
    owner: 'Toàn liên quân',
    urgent: false,
    tasks: '5SS làm bộ luồn dây LED, biển tên, khung check-in, 3 thùng rác mini & vòng quay Visa; RC lập trình nút bấm gắp rác cho Cánh tay Robot; đăng bài Teaser chéo 4 fanpage.'
  },
  {
    date: '03/01 – 06/01',
    phase: 'Tổng duyệt (Dry-run) & Test bền ngoài trời',
    owner: 'Toàn liên quân',
    urgent: false,
    tasks: 'Treo thử Cờ SV5T + Cờ RC tại Xuân Thủy, test Cánh tay Robot phân loại rác với nguồn 5V/5A, test UAV trưng bày & diễn tập thuyết trình BGK 3 phút.'
  },
  {
    date: '07/01 – 08/01',
    phase: 'Đóng gói & Chuẩn bị Xe máy Tự túc',
    owner: 'Ban Hậu cần 4 CLB',
    urgent: false,
    tasks: 'Sạc 100% pin dự phòng/ắc-quy, bọc chống sốc robot & UAV, chia đồ gọn nhẹ chở bằng xe máy của thành viên từ Xuân Thủy ↔ HV An ninh (~10km).'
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
    detail: 'Dây đồng & LED đỏ bộ luồn dây 5SS, 3 thùng rác mini carton + khối rác xốp cho Trạm 4, 500 lá giấy Cây 5 Tốt, băng dính màu kẻ đường đua, dây rút',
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
    title: 'Quá tải/cháy servo Cánh tay Robot phân loại rác tại Trạm 4',
    level: 'Cao',
    fix: 'Chỉ gắp khối xốp/giấy siêu nhẹ 5–15g ở chế độ bán tự động 1 nút bấm, cấp nguồn riêng 5V/5A, mang sẵn 3 servo dự phòng; khi nghỉ hạ nhiệt servo khách chuyển sang dán lá Cây 5 Tốt.'
  },
  {
    title: 'An toàn trưng bày mô hình UAV/Drone ACUET ngoài trời đông người',
    level: 'Đã kiểm soát',
    fix: 'UAV trưng bày tĩnh trên giá cố định, ngắt pin/cánh quạt khi khách tiếp cận gần để đảm bảo an toàn tuyệt đối 100%.'
  },
  {
    title: 'Nắng gắt làm nhiễu cảm biến hồng ngoại (Micromouse/dò line)',
    level: 'Cao',
    fix: 'Đặt bàn Trạm 1 lùi sâu vào phần bóng râm sau tấm vải che hông bên trái trại & dùng hộp carton làm mái che màn hình laptop.'
  },
  {
    title: 'Đồ giấy/carton handmade bị ẩm hoặc ùn tắc hàng chờ Vote',
    level: 'Trung bình',
    fix: 'Ép plastic bảng QR, thẻ Visa, biển chỉ dẫn; chỉ cần chơi 2/5 trạm (60–90s) để đổi quà và bố trí 2 bạn 5SS cầm QR đi dọc hàng chờ.'
  }
];

export const PITCH_SEGMENTS = [
  {
    time: '0:00 – 0:30',
    seconds: 30,
    title: 'Màn Chào Sống “Wow Moment”',
    camera: 'station5',
    cue: 'Robot Nhện 4 chân tiến ra chào trước cổng Handmade; MC 5SS giới thiệu liên quân 4 CLB UET.',
    script:
      '“Kính chào Ban Giám khảo đến với Trạm Vũ Trụ 5 Tốt – UET S-Tech Station, gian trại handmade siêu tiết kiệm chỉ khoảng 1 triệu đồng nhưng hội tụ trọn vẹn trí tuệ công nghệ từ 4 CLB Đại học Công nghệ – ĐHQGHN: 5SS, UET Robotics Club, uetX và CLB Hàng không Vũ trụ ACUET.”'
  },
  {
    time: '0:30 – 1:45',
    seconds: 75,
    title: 'Giải Mã “5 Cánh Sao Công Nghệ × Hàng Không × Đa Ngôn Ngữ”',
    camera: 'topdown',
    cue: 'Dẫn BGK đi đúng 1 vòng chữ U (Trạm 1 uetX×ACUET → Trạm 4 Robot phân rác → Trạm 2 Luồn dây 5SS → Trạm 3 Visa).',
    script:
      '“Thay vì tốn hàng triệu đồng in ấn tĩnh, chúng em tự tay làm đồ trang trí tái chế kết hợp cờ truyền thống của SV5T và RC, dồn điểm nhấn vào 5 trạm trải nghiệm sống: Học tập tốt với mê cung Micromouse và mô hình UAV Hàng không Vũ trụ; Thể lực khéo léo với thử thách luồn dây LED; Hội nhập với vòng quay Visa 8 ngôn ngữ; và Tình nguyện bằng công nghệ xanh.”'
  },
  {
    time: '1:45 – 2:30',
    seconds: 45,
    title: 'Điểm Nhấn Xanh: Cánh Tay Robot Phân Loại Rác & Cây 5 Tốt',
    camera: 'station4',
    cue: 'Bấm nút cho Cánh tay Robot RC gắp phân loại rác vào 3 thùng mini trước vách Cờ SV5T + Cờ RC & Cây Công Nghệ.',
    script:
      '“Thưa BGK, với sinh viên Công nghệ, tình nguyện không chỉ bằng đôi tay mà còn bằng giải pháp tự động hóa. Đây là Cánh tay Robot phân loại rác tự động của RC đặt ngay trước vách handmade treo hai lá cờ SV5T – RC và Cây Công Nghệ 5 Tốt đang nở kín hàng trăm chiếc lá cam kết sống xanh từ sinh viên các trường bạn.”'
  },
  {
    time: '2:30 – 3:00',
    seconds: 30,
    title: 'Mời BGK Trải Nghiệm & Chốt Slogan',
    camera: 'facade',
    cue: 'Mời 1 giám khảo bấm nút phân loại rác cùng Robot hoặc dán lá lên Cây Công Nghệ; cả đội hô đồng thanh.',
    script:
      '“Xin trân trọng kính mời Ban Giám khảo trải nghiệm nút bấm phân loại rác cùng Robot và dán chiếc lá kỷ niệm lên Cây Công Nghệ UET! UET S-Tech Station — Sinh viên Công nghệ, Sáng tạo để Phụng sự!”'
  }
];
