export const EVENT_META = {
  name: 'S-Creative Zone – Không gian Sáng tạo Sinh viên 2027',
  code: 'HSV-ACT-2027-5J4Z6D',
  conceptName: 'UET S-TECH STATION — ONE UET',
  tagline: 'Mỗi bước rèn luyện, một bước tỏa sáng • Innovative Thinking for the Future',
  organizer: 'Trung ương Hội Sinh viên Việt Nam',
  date: 'Thứ Bảy, 09/01/2027 • 08:00 – 17:30',
  deadline: '25/12/2026',
  venue: 'Sân vận động Học viện An ninh nhân dân (C500), Hà Nội',
  dimensions: '5,0m × 3,0m × cao 3,6m (15m²)',
  teamLimit: 'Tối đa 20 thành viên (5SS: 6 • RC: 6 • uetX: 5 • ACUET: 3)',
  scoring: '50% Ban Giám khảo + 50% Bình chọn trực tiếp'
};

export const CAMERA_PRESETS = {
  overview: {
    id: 'overview',
    label: 'Toàn cảnh',
    pos: [5.4, 3.15, 6.6],
    target: [0, 1.45, 0.15],
    title: 'Tổng thể Gian trại UET S-Tech Station — Liên quân 4 CLB (5m × 3m × 3,6m)',
    badge: '5SS × RC × uetX × ACUET',
    club: 'Liên quân 4 CLB VNU-UET',
    summary:
      'Liên quân 4 CLB (5SS, RC, uetX và CLB Hàng không Vũ trụ ACUET) tại SVĐ Học viện An ninh (C500): khung nhà bạt truss nhôm/thép gia cố bao cát, nhận diện Trắng – Xanh Cobalt – Ice-Cyan – Sao Vàng, kết hợp Robot Nhện, Micromouse, UAV/Drone và Cánh tay Robot phân loại rác trước Cây Công Nghệ 5 Tốt.',
    specs: [
      'Kết cấu thi công thực tế: khung truss xếp 5,0m × 3,0m × 3,6m, đế thép bản lớn + bao cát chống gió tháng 1',
      'Vòm cổng CNC Formex/Mica đa lớp bắt ngàm thép, kết hợp logo VNU-UET, 5SS và biểu tượng Sao Vàng 5 Tốt',
      'Backdrop in Hiflex mờ chống lóa nắng tích hợp khu Cây Công Nghệ 5 Tốt gắn lá nổi 3D ở trung tâm',
      '5 bàn trải khăn xanh Cobalt có nếp gấp thực tế + thảm sự kiện xám-xanh + cầu bọc dây điện an toàn'
    ],
    judgePoint: 'Cân bằng hoàn hảo giữa thẩm mỹ kiến trúc sạch sáng chuẩn nhận diện 5SS – UET, khả năng thi công 100% ngoài trời và trải nghiệm công nghệ sống.'
  },
  facade: {
    id: 'facade',
    label: 'Mặt tiền 3D',
    pos: [0.0, 1.95, 6.45],
    target: [0, 1.72, 1.0],
    title: 'Mặt tiền Vòm Cổng CNC & Hệ Standee Hai Cánh',
    badge: 'Nhận diện 5SS × UET',
    club: 'Kiến trúc Gian trại UET',
    summary:
      'Mặt tiền thanh thoát theo đúng bảng màu Trắng – Cobalt – Ice-Cyan – Sao Vàng: vòm CNC Formex 10mm xếp lớp nghiêng kỹ thuật, chữ nổi UET S-TECH STATION rõ nét từ 30m, hai cánh là Standee Phi hành gia Check-in và Bảng chữ A nhôm QR Vote.',
    specs: [
      'Fascia mặt tiền: khung xương thép hộp bắt kẹp vào truss, mặt Formex trắng + dải chéo Cobalt/Ice-Cyan + Sao Vàng ánh kim',
      'Cánh trái cổng: Standee Phi hành gia 5SS đứng độc lập có chân chống chữ A phía sau chống gió sân vận động',
      'Cánh phải cổng: Bảng chữ A khung nhôm bạc “SCAN QR VOTE #UET” sắc nét ở tầm mắt khách đi qua',
      'Thảm demo trước cổng: khu trình diễn Robot Nhện 4 chân thu hút đám đông ngay từ lối đi chính'
    ],
    judgePoint: 'Dễ nhận diện từ xa giữa hàng chục gian trại trên sân vận động nhờ bố cục sạch, chữ rõ, màu sáng hiện đại không rối mắt.'
  },
  topdown: {
    id: 'topdown',
    label: 'Góc chim bay',
    pos: [0.0, 9.4, 1.85],
    target: [0.0, 0.35, 0.05],
    title: 'Mặt bằng Chữ U 5,0m × 3,0m (Luồng khách 90s không ùn tắc)',
    badge: 'Layout 15m²',
    club: 'Điều phối luồng khách 5SS',
    summary:
      'Bố trí bàn hình chữ U tối ưu diện tích 15m² cho dòng khách vào – ra tách biệt. Từng trạm được tính toán khoảng lùi hợp lý để khách dừng trải nghiệm mà vẫn thoáng lối đi ở trung tâm.',
    specs: [
      'Cánh trái (X = −1,86m): Trạm 1 uetX × ACUET (Mê cung Micromouse, UAV/Drone ACUET, Laptop telemetry) đặt sâu trong bóng râm',
      'Trung tâm sau (Z = −0,94m): Trạm 4 RC × 5SS (Cánh tay Robot phân loại rác + 3 thùng rác mini + Lồng IoT uetX) trước Cây Công Nghệ 5 Tốt & Cờ SV5T/RC',
      'Cánh phải (X = +1,86m): Trạm 2 5SS (Luồn dây khéo léo LED đỏ tự chuẩn bị) & Trạm 3 5SS (Vòng quay Visa 8 ngôn ngữ)',
      'Lối vào/ra phía trước: Thảm Robot Nhện 4 chân, Standee Check-in, Bảng QR chữ A và Quầy Hộ chiếu – Hộp quà mica'
    ],
    judgePoint: 'Tối ưu lưu thông 3–4 khách/phút (800–1.200 lượt bình chọn/ngày) với ranh giới vận hành rõ ràng cho từng CLB.'
  },
  station1: {
    id: 'station1',
    label: 'Trạm 1',
    pos: [0.35, 1.72, 1.85],
    target: [-1.82, 1.02, 0.08],
    title: 'Trạm 1: Học tập tốt — Micromouse, Drone & Telemetry (uetX × ACUET)',
    badge: 'Tiêu chí 1/5 • uetX × ACUET',
    club: 'uetX × ACUET',
    summary:
      'Khu trưng bày và trình diễn công nghệ lõi của sinh viên UET: Mê cung gỗ Micromouse chuẩn thi đấu cùng robot PCB dò đường, Quadcopter khung carbon có vòng bảo vệ cánh và Laptop hiển thị biểu đồ telemetry trực tiếp.',
    specs: [
      'Mê cung gỗ Micromouse chuẩn lưới với robot tự hành chạy tuần tra mượt mà, đặt trong bóng râm chống nhiễu cảm biến IR',
      'Mô hình Quadcopter Drone khung carbon 4 motor không chổi than, có vòng bảo vệ cánh quạt & gimbal camera trưng bày an toàn',
      'Laptop vỏ nhôm mở trực tiếp giao diện telemetry và khay dụng cụ kỹ thuật / pin LiPo gọn gàng',
      'Thử thách 30–45s: quan sát robot giải mê cung + trả lời nhanh 1 câu hỏi công nghệ/AI/09-01 để nhận dấu Hộ chiếu'
    ],
    judgePoint: 'Chứng minh năng lực NCKH, lập trình nhúng và kỹ thuật hàng không vũ trụ thực chất bằng phần cứng chạy thật.'
  },
  station2: {
    id: 'station2',
    label: 'Trạm 2',
    pos: [-0.25, 1.72, 1.35],
    target: [1.82, 1.02, -0.38],
    title: 'Trạm 2: Thể lực tốt — Luồn Dây Khéo Léo LED Đỏ (STEADY HAND)',
    badge: 'Tiêu chí 2/5 • 5SS tự chuẩn bị',
    club: 'CLB Sinh viên 5 Tốt (5SS)',
    summary:
      'Tinh gọn tập trung vào trò chơi luồn dây đồng khéo léo do 5SS tự chuẩn bị, nâng cấp đèn vòm LED đỏ sáng rõ song song còi báo để khách dễ chơi ngoài sân vận động ồn ào và chịu tải 8 giờ không ùn tắc.',
    specs: [
      'Bộ luồn dây đồng uốn lượn gắn trên đế gỗ/mica kèm tay cầm vòng đồng và đèn vòm LED đỏ báo chạm rõ giữa trời nắng',
      'Luật chơi gọn 30s: đưa vòng dây qua hết đường cong với tối đa 3 lần chạm để rèn sự khéo léo & bền bỉ cổ tay',
      'Không phụ thuộc thiết bị phức tạp, chịu tải liên tục 8 tiếng không lo hỏng hóc hay tắc hàng',
      'Thẻ số trạm mica 02 để bàn gọn gàng, phối hợp trực tiếp với Trạm 3 ngay cạnh bên'
    ],
    judgePoint: 'Tạo không khí hào hứng, tương tác tay thật – mắt thật với chi phí cực thấp và độ bền vận hành 100% cả ngày.'
  },
  station3: {
    id: 'station3',
    label: 'Trạm 3',
    pos: [-0.25, 1.72, 2.15],
    target: [1.82, 1.02, 0.58],
    title: 'Trạm 3: Hội nhập tốt — Vòng quay Visa 8 Ngôn ngữ × Code',
    badge: 'Tiêu chí 3/5 • 0% Điện',
    club: 'CLB Sinh viên 5 Tốt (5SS)',
    summary:
      'Trạm tương tác 0% điện siêu bền bỉ: Vòng quay gỗ 8 ngôn ngữ đặt trên giá chữ A hướng ra lối đi, chồng Hộ chiếu 5 Sao + dấu mộc Visa + khay mực xanh và bảng nghiêng “Hello, World! × Code”.',
    specs: [
      'Vòng quay gỗ 8 múi (Anh, Nhật, Hàn, Trung, Pháp, Đức, TBN, Nga) gắn chốt đồng và kim chỉ gạt mượt mà',
      'Chồng sổ tay “5-Star Passport” xếp ngăn nắp kèm dấu mộc gỗ Visa và hộp mực xanh đóng dấu trực tiếp',
      'Bảng giá vẽ Formex trắng–cobalt “Hello, World! × Code” ghép câu chào quốc tế với cú pháp lập trình',
      'Thời lượng 25–35 giây/lượt, không lo nguồn điện hay lỗi kỹ thuật giữa trời nắng'
    ],
    judgePoint: 'Đánh trúng 100% tiêu chí Hội nhập quốc tế & ngoại ngữ với cách thể hiện mang bản sắc riêng của sinh viên Công nghệ.'
  },
  station4: {
    id: 'station4',
    label: 'Trạm 4',
    pos: [0.0, 1.78, 1.75],
    target: [0.0, 1.15, -1.05],
    title: 'Trạm 4: Tình nguyện tốt — Cánh Tay Robot Phân Loại Rác & Cây 5 Tốt',
    badge: 'Tiêu chí 4/5 • Vũ khí BGK',
    club: 'RC × 5SS × uetX',
    summary:
      'Điểm nhấn trung tâm ăn điểm tuyệt đối BGK: Cánh tay Robot 4-DOF in 3D của RC gắp phân loại khối rác siêu nhẹ vào 3 thùng rác mini (Hữu cơ – Tái chế – Vô cơ), đặt cùng Lồng ươm mầm IoT uetX ngay trước Cây Công Nghệ 5 Tốt & Cờ SV5T/RC.',
    specs: [
      'Cánh tay Robot 4-DOF phân loại rác (RC): gắp khối rác siêu nhẹ vào 3 thùng rác mini Hữu cơ (xanh) – Tái chế (lam) – Vô cơ (vàng)',
      'Lồng ươm mầm IoT vòm mica trong suốt (uetX) hiển thị OLED 24.5°C | 78% RH đặt bổ trợ bên cạnh cùng giỏ hạt giống Mầm Xanh',
      'Cây Công Nghệ 5 Tốt trên vách backdrop gắn hàng chục lá giấy xanh – cyan – vàng nổi 3D do chính khách tham quan dán',
      'Vách sau treo đối xứng Cờ SV5T (5SS) và Cờ Robotics (RC) tôn vinh bản sắc liên quân UET'
    ],
    judgePoint: 'Biến “Tình nguyện bằng Công nghệ – Tech for Good” thành màn trình diễn trực quan nhất sân vận động khi BGK chấm điểm.'
  },
  station5: {
    id: 'station5',
    label: 'Trạm 5',
    pos: [-1.45, 1.72, 4.75],
    target: [0.0, 0.85, 1.75],
    title: 'Trạm 5: Đạo đức & Check-in — Robot Nhện, Standee & QR Bình chọn',
    badge: 'Chuyển đổi 50% Vote',
    club: '5SS × RC',
    summary:
      'Cửa ngõ hút khách và chốt 50% điểm bình chọn trực tiếp: Robot Nhện 4 chân chạy trên thảm demo trước cổng, Standee Phi hành gia Check-in, Bảng chữ A nhôm QR Vote và quầy đổi quà có hộp mica nơ vàng.',
    specs: [
      'Thảm demo trước cổng: Robot Nhện Quadruped 4 chân khớp servo mắt quang cyan biểu diễn chuyển động sống động',
      'Standee Phi hành gia 5SS (trái) và Bảng chữ A nhôm bạc “SCAN QR VOTE #UET” (phải) đặt góc mở đón dòng khách',
      'Quầy Trạm 5: Hộp quà Bí ẩn bằng mica trong suốt thắt nơ vàng cùng thẻ Hộ chiếu, brochure & lanyard ban tổ chức',
      'Luật đổi quà thông minh: hoàn thành 2/5 trạm (60–90s) + quét QR bình chọn hợp lệ là nhận quà ngay'
    ],
    judgePoint: 'Tối đa hóa tỷ lệ chuyển đổi 80%+ khách ghé thăm thành lượt bình chọn hợp lệ ngay tại sân vận động.'
  }
};

export const CLUB_ASSETS = [
  {
    id: '5ss',
    short: '5SS',
    name: 'CLB Sinh viên 5 Tốt UET',
    followers: '569 followers',
    color: '#0B3A8F',
    bgSoft: '#E8F4FD',
    role: 'Đầu mối Hồ sơ, Nhận diện 5SS, Trạm 2 (Steady-Hand) & Trạm 3 (Visa), Cây 5 Tốt & QR Vote',
    count: 6,
    assets: [
      'Hệ nhận diện Trắng – Cobalt – Ice-Cyan – Sao Vàng & Cờ CLB Sinh viên 5 Tốt treo vách sau',
      'Tự chuẩn bị & vận hành Trạm 2 (Luồn dây khéo léo LED đỏ) và Trạm 3 (Vòng quay gỗ Visa 8 ngôn ngữ)',
      'Chủ trì Cây Công Nghệ 5 Tốt, 3 thùng rác mini, Standee Phi hành gia & Bảng QR Vote chữ A',
      'Đầu mối hồ sơ BTC 25/12, MC thuyết trình BGK 3 phút, Quầy đổi quà & Media'
    ],
    shifts: '1 Trại trưởng điều phối chung, 1 MC/Media, 2 người trực Trạm 2 (Luồn dây) & Trạm 3 (Visa 8 ngôn ngữ), 2 người trực Cây 5 Tốt – Quầy Hộ chiếu – QR Vote.'
  },
  {
    id: 'rc',
    short: 'RC',
    name: 'UET Robotics Club (RCUET)',
    followers: '3,4K followers',
    color: '#B45309',
    bgSoft: '#FEF6D8',
    role: 'Robot Nhện 4 chân (Trước cổng) & Cánh tay Robot phân loại rác (Trạm 4)',
    count: 6,
    assets: [
      'Robot Nhện 4 chân (Quadruped) biểu diễn thu hút khách trên thảm demo trước cổng',
      'Cánh tay Robot in 3D 4-DOF gắp phân loại rác vào 3 thùng rác mini tại Trạm 4 trung tâm',
      'Cờ CLB Robotics (RC) treo vách sau & móc khóa RCUET làm quà kéo bình chọn',
      'Đội kỹ thuật cơ điện tử trực sạc pin & servo dự phòng xuyên suốt ngày thi'
    ],
    shifts: '2 người điều khiển Robot Nhện trước cổng (Trạm 5), 3 người vận hành Cánh tay Robot phân loại rác (Trạm 4), 1 kỹ thuật trực sạc pin.'
  },
  {
    id: 'uetx',
    short: 'uetX',
    name: 'CLB Điện tử và Tự động hóa',
    followers: '4,1K followers',
    color: '#0284C7',
    bgSoft: '#E0F2FE',
    role: 'Trạm 1 Micromouse, Trạm 4 Lồng ươm IoT & Rover, Hệ thống Điện – Kết cấu',
    count: 5,
    assets: [
      'Mê cung gỗ & Robot Micromouse tự hành + Laptop telemetry tại Trạm 1',
      'Lồng ươm mầm IoT hiển thị OLED nhiệt ẩm & Xe Rover 4 bánh tại Trạm 4',
      'Cầu bọc cáp an toàn, nguồn điện dự phòng 5V/5A và gia cố chống gió sân vận động',
      'Tư vấn kỹ thuật trực tiếp cho BGK về mạch nhúng & tự động hóa'
    ],
    shifts: '2 người trực Trạm 1 (Micromouse & telemetry), 2 người trực Trạm 4 (IoT & Rover), 1 kỹ thuật điện dự phòng – gia cố.'
  },
  {
    id: 'acuet',
    short: 'ACUET',
    name: 'CLB Hàng không Vũ trụ UET',
    followers: 'UAV & AI Arena 2026',
    color: '#4338CA',
    bgSoft: '#E0E7FF',
    role: 'Quadcopter Drone, Công nghệ Hàng không Vũ trụ & AI (Trạm 1)',
    count: 3,
    assets: [
      'Quadcopter Drone khung carbon có vòng bảo vệ cánh quạt & gimbal trưng bày tại Trạm 1',
      'Bộ câu hỏi & trải nghiệm kiến thức Hàng không – Vũ trụ, khí động học và AI',
      'Hoàn thiện bản sắc “Trạm Vũ Trụ 5 Tốt — UET S-Tech Station”',
      'Hỗ trợ thuyết minh chuyên môn với BGK & truyền thông chéo kéo vote'
    ],
    shifts: '3 thành viên chia 2 ca đồng trực Trạm 1 cùng uetX: thuyết minh Quadcopter Drone & đặt câu hỏi AI/Hàng không.'
  }
];

export const TIMELINE_ITEMS = [
  {
    date: '22/12 – 23/12',
    phase: 'Chốt Liên quân & Concept Kiến trúc 5SS × UET',
    owner: 'Ban Chủ nhiệm các CLB',
    urgent: false,
    tasks: 'Chốt đội hình đúng 20 thành viên, chốt thiết kế kiến trúc Trắng – Cobalt – Ice-Cyan – Sao Vàng và danh mục thiết bị tại 5 trạm.'
  },
  {
    date: '23/12 – 24/12',
    phase: 'Hoàn thiện Hồ sơ Thiết kế 5m×3m & Mô hình 3D',
    owner: '5SS + duyệt RC, uetX, ACUET',
    urgent: false,
    tasks: 'Xuất ảnh phối cảnh 3D đa góc (Toàn cảnh, Mặt tiền, Chim bay, 5 Trạm), hoàn thiện báo cáo nộp BTC & dự toán chi tiết.'
  },
  {
    date: 'Sáng 25/12/2026',
    phase: 'DEADLINE NỘP HỒ SƠ BTC TW HỘI',
    owner: 'Trại trưởng 5SS',
    urgent: true,
    tasks: 'Nộp bản thiết kế & kế hoạch hoạt động đúng hạn để được duyệt và đăng ký điểm cấp điện tại SVĐ HV An ninh (C500).'
  },
  {
    date: '26/12 – 02/01',
    phase: 'Thi công Vòm CNC, In Backdrop Hiflex & Test 5 Trạm',
    owner: 'Toàn liên quân',
    urgent: false,
    tasks: 'Gia công mặt vòm Formex + in Backdrop Hiflex mờ + dựng Standee Phi hành gia & QR chữ A; chạy thử Micromouse, Cánh tay Robot, Lồng ươm IoT & Robot Nhện.'
  },
  {
    date: '03/01 – 06/01',
    phase: 'Tổng duyệt (Dry-run) & Test bền ngoài trời',
    owner: 'Toàn liên quân',
    urgent: false,
    tasks: 'Lắp thử toàn bộ mặt bàn & vòm cổng tại Xuân Thủy, kiểm tra độ sáng OLED/LED ngoài trời nắng và diễn tập thuyết trình BGK 3 phút.'
  },
  {
    date: '07/01 – 08/01',
    phase: 'Đóng gói, Sạc Pin & Bốc xếp Vận chuyển',
    owner: 'Ban Hậu cần Liên quân',
    urgent: false,
    tasks: 'Sạc 100% pin LiPo/ắc-quy, bọc chống sốc robot/drone/lồng mica, chuẩn bị bao cát gia cố chân truss & cáp điện.'
  },
  {
    date: '09/01/2027',
    phase: 'NGÀY THI CHÍNH THỨC (08:00 – 17:30)',
    owner: '20 thành viên (2 ca)',
    urgent: true,
    tasks: '06:00 dựng khung truss & treo vòm • 07:30 check-in GPS • 08:00–11:30 đón khách & BGK chấm • 13:30–16:30 nước rút bình chọn • 17:30 trao giải.'
  }
];

export const BUDGET_ITEMS = [
  {
    category: '1. Vòm mặt tiền Formex, Backdrop Hiflex & Standee',
    detail: 'Vòm mặt tiền CNC Formex 10mm ghép ngàm, Backdrop in Hiflex mờ 5m×2,7m chuẩn nhận diện 5SS, Standee Phi hành gia & Bảng chữ A nhôm QR Vote',
    cost: 280000
  },
  {
    category: '2. In ấn Trạm 3, Bảng số Mica & Hộ chiếu 5 Sao',
    detail: 'Bảng số trạm mica 01–05, 45 thẻ Visa 8 ngôn ngữ, bảng Hello World × Code, 400 thẻ Hộ chiếu 5 Sao giấy cứng & lá giấy dán Cây 5 Tốt',
    cost: 220000
  },
  {
    category: '3. Đạo cụ Trạm 2, Trạm 4 & Thảm Demo Robot',
    detail: 'Dây đồng + đèn LED đỏ bộ Steady-Hand, giỏ hạt giống Mầm Xanh, băng keo viền thảm sự kiện & cầu bọc cáp chống vấp',
    cost: 150000
  },
  {
    category: '4. Quà kéo Bình chọn (~500–600 suất)',
    detail: 'Móc khóa RCUET (kho sẵn 0đ) + sticker nhận diện 5SS × UET + bánh kẹo snack đặt trong hộp quà mica nơ vàng',
    cost: 250000
  },
  {
    category: '5. Pin dự phòng, Bao cát gia cố & Nước uống hậu cần',
    detail: 'Pin sơ cua, bao cát dằn chân nhà bạt chống gió, nước bình 20L cho 20 thành viên (mượn bàn ghế & khăn trải Đoàn-Hội: 0đ)',
    cost: 150000
  }
];

export const RISKS = [
  {
    title: 'Gió lớn SVĐ C500 làm rung vòm cổng hoặc đổ Standee',
    level: 'Cao',
    fix: 'Đặt bao cát nặng tại cả 4 đế thép chân truss, bắt kẹp sắt cố định vòm Formex vào xà truss, và gia cố chân chống chữ A sau Standee Phi hành gia.'
  },
  {
    title: 'Quá tải servo Cánh tay Robot 4-DOF & Robot Nhện trong 8 giờ',
    level: 'Cao',
    fix: 'Chạy chế độ trình diễn theo chu kỳ nghỉ hạ nhiệt, cấp nguồn riêng 5V/5A, mang sẵn 3 servo dự phòng và pin thay nhanh.'
  },
  {
    title: 'An toàn trưng bày Quadcopter Drone ngoài trời đông người',
    level: 'Đã kiểm soát',
    fix: 'Drone gắn đầy đủ vòng bảo vệ cánh quạt, cố định trên bàn Trạm 1 và ngắt nguồn motor khi khách lại gần quan sát.'
  },
  {
    title: 'Nắng gắt làm lóa màn hình Laptop & nhiễu cảm biến Micromouse',
    level: 'Cao',
    fix: 'Đặt bàn Trạm 1 sâu trong bóng râm cánh trái dưới mái bạt PVC và ưu tiên màn hình độ sáng cao kèm mái che.'
  },
  {
    title: 'Ùn tắc hàng chờ bình chọn vào giờ cao điểm',
    level: 'Trung bình',
    fix: 'Áp dụng luật chơi nhanh 2/5 trạm (60–90s) và bố trí 2 thành viên 5SS cầm bảng QR đi dọc hàng chờ hướng dẫn vote trước.'
  }
];

export const PITCH_SEGMENTS = [
  {
    time: '0:00 – 0:30',
    seconds: 30,
    title: 'Màn Chào Sống “Wow Moment”',
    camera: 'station5',
    cue: 'Robot Nhện 4 chân tiến ra chào trước cổng UET S-Tech Station; MC 5SS giới thiệu liên quân VNU-UET.',
    script:
      '“Kính chào Ban Giám khảo đến với UET S-Tech Station — không gian sáng tạo chuẩn kiến trúc Trắng – Cobalt – Sao Vàng hội tụ trí tuệ công nghệ từ liên quân CLB Sinh viên 5 Tốt (5SS), UET Robotics Club, uetX và ACUET thuộc Trường ĐH Công nghệ – ĐHQGHN.”'
  },
  {
    time: '0:30 – 1:45',
    seconds: 75,
    title: 'Giải Mã 5 Trạm “Sinh viên 5 Tốt × Công nghệ”',
    camera: 'topdown',
    cue: 'Dẫn BGK đi đúng 1 vòng chữ U (Trạm 1 Micromouse & Drone → Trạm 4 Eco-Tech → Trạm 2 Robotics → Trạm 3 Visa 8 ngôn ngữ).',
    script:
      '“Toàn bộ diện tích 5m × 3m được tổ chức theo luồng chữ U thông thoáng cho 5 tiêu chí 5 Tốt: Học tập tốt với mê cung Micromouse & Quadcopter Drone; Thể lực khéo léo với Steady-Hand, Rubik & Cánh tay Robot 4-DOF; Hội nhập với vòng quay gỗ Visa 8 ngôn ngữ × Code; và Tình nguyện bằng công nghệ xanh.”'
  },
  {
    time: '1:45 – 2:30',
    seconds: 45,
    title: 'Điểm Nhấn Xanh: Lồng ươm IoT & Cây Công Nghệ 5 Tốt',
    camera: 'station4',
    cue: 'Giới thiệu chỉ số OLED thực tế trên Lồng ươm IoT và mời BGK dán lá nổi 3D lên Cây Công Nghệ 5 Tốt.',
    script:
      '“Thưa BGK, với sinh viên Công nghệ, tình nguyện không chỉ bằng đôi tay mà còn bằng giải pháp IoT bền vững. Đây là Lồng ươm mầm IoT tự động theo dõi nhiệt độ – độ ẩm, xe Rover giáo dục và Cây Công Nghệ 5 Tốt đang nở kín hàng trăm chiếc lá cam kết sống xanh từ sinh viên các trường bạn.”'
  },
  {
    time: '2:30 – 3:00',
    seconds: 30,
    title: 'Mời BGK Trải Nghiệm & Chốt Slogan',
    camera: 'facade',
    cue: 'Mời 1 giám khảo dán lá lên Cây Công Nghệ hoặc thử Steady-Hand; cả đội hô đồng thanh slogan.',
    script:
      '“Xin trân trọng kính mời Ban Giám khảo trải nghiệm trực tiếp 5 trạm công nghệ và lưu lại chiếc lá kỷ niệm trên Cây 5 Tốt UET! UET S-Tech Station — Mỗi bước rèn luyện, một bước tỏa sáng!”'
  }
];
