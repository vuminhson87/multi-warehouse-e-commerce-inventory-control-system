// M3 - Nguyễn Anh Quân: Dữ liệu seed thuần (không truy cập DB) để dễ unit test.
// Quy mô kiểm thử theo SRS: 100–300 sản phẩm, 3 kho (NFR-PER-04, T21).
// 3 sản phẩm đầu và 6 tài khoản demo khớp với mock của frontend (src/data/*.js)
// để M1 chuyển từ mock sang API mà không đổi id.

export const SEED_WAREHOUSES = Object.freeze([
    { id: 1, code: 'HCM', name: 'Kho TP. Hồ Chí Minh', address: 'TP. Hồ Chí Minh' },
    { id: 2, code: 'HN', name: 'Kho Hà Nội', address: 'Hà Nội' },
    { id: 3, code: 'DN', name: 'Kho Đà Nẵng', address: 'Đà Nẵng' },
])

// Mật khẩu chỉ dùng cho môi trường demo; seed sẽ hash bằng bcrypt trước khi ghi DB (NFR-SEC-01).
export const SEED_USERS = Object.freeze([
    { id: 1, username: 'customer', fullName: 'Khách hàng Demo', role: 'CUSTOMER', assignedWarehouseId: null },
    { id: 2, username: 'warehouse', fullName: 'Quản lý kho HCM', role: 'WAREHOUSE_MANAGER', assignedWarehouseId: 1 },
    { id: 3, username: 'admin', fullName: 'Quản trị viên', role: 'ADMIN', assignedWarehouseId: null },
    { id: 4, username: 'customer2', fullName: 'Khách hàng Demo 2', role: 'CUSTOMER', assignedWarehouseId: null },
    { id: 5, username: 'warehouse2', fullName: 'Quản lý kho Hà Nội', role: 'WAREHOUSE_MANAGER', assignedWarehouseId: 2 },
    { id: 6, username: 'warehouse3', fullName: 'Quản lý kho Đà Nẵng', role: 'WAREHOUSE_MANAGER', assignedWarehouseId: 3 },
])

const BASE_PRODUCTS = [
    {
        name: 'Laptop Dell Inspiron 15',
        category: 'Laptop',
        price: 15990000,
        description: 'Laptop phù hợp cho học tập và làm việc.',
        imageUrl: '/images/products/p1.jpg',
    },
    {
        name: 'Logitech G304',
        category: 'Phụ kiện',
        price: 790000,
        description: 'Chuột gaming không dây Logitech G304.',
        imageUrl: '/images/products/p2.jpg',
    },
    {
        name: 'Keychron K2',
        category: 'Phụ kiện',
        price: 2190000,
        description: 'Bàn phím cơ không dây Keychron K2.',
        imageUrl: '/images/products/p3.jpg',
    },
    {
        name: 'Apple MacBook Pro 16 M3 Max',
        category: 'Laptop',
        price: 79990000,
        description: 'Chip Apple M3 Max 16-core CPU, 40-core GPU, 36GB Unified Memory, màn hình Liquid Retina XDR 120Hz siêu nét.',
        imageUrl: '/images/products/p4.jpg',
    },
    {
        name: 'Apple MacBook Air 13 M3',
        category: 'Laptop',
        price: 27990000,
        description: 'Thiết kế nhôm siêu mỏng nhẹ chỉ 1.24kg, chip Apple M3 8-core CPU và 10-core GPU, thời lượng pin 18 tiếng liên tục.',
        imageUrl: '/images/products/p5.jpg',
    },
    {
        name: 'Dell XPS 13 Plus 9320',
        category: 'Laptop',
        price: 42500000,
        description: 'Màn hình OLED 3.5K viền siêu mỏng InfinityEdge, bàn phím tràn cạnh liền mạch với hàng phím chức năng cảm ứng.',
        imageUrl: '/images/products/p6.jpg',
    },
    {
        name: 'ASUS ROG Zephyrus G14',
        category: 'Laptop',
        price: 48990000,
        description: 'Laptop gaming đỉnh cao mỏng nhẹ, AMD Ryzen 9 8945HS, NVIDIA RTX 4070 8GB, màn hình ROG Nebula OLED 3K 120Hz.',
        imageUrl: '/images/products/p7.jpg',
    },
    {
        name: 'Lenovo ThinkPad X1 Carbon Gen 11',
        category: 'Laptop',
        price: 41900000,
        description: 'Vỏ sợi carbon siêu bền chuẩn quân sự Mỹ, bàn phím gõ êm ái huyền thoại, Intel Core i7 vPro, trọng lượng 1.12kg.',
        imageUrl: '/images/products/p8.jpg',
    },
    {
        name: 'HP Spectre x360 14',
        category: 'Laptop',
        price: 38990000,
        description: 'Laptop xoay gập 2-in-1 cao cấp, màn hình cảm ứng OLED 2.8K 120Hz, kèm bút Stylus cảm ứng lực Bang & Olufsen.',
        imageUrl: '/images/products/p9.jpg',
    },
    {
        name: 'Acer Swift Go 14 AI OLED',
        category: 'Laptop',
        price: 22490000,
        description: 'Trang bị Intel Core Ultra 7 tích hợp nhân NPU xử lý trí tuệ nhân tạo, màn hình OLED 2.8K 90Hz 100% DCI-P3.',
        imageUrl: '/images/products/p10.jpg',
    },
    {
        name: 'MSI Stealth 16 Studio A13V',
        category: 'Laptop',
        price: 52990000,
        description: 'Chứng nhận đồ họa chuyên nghiệp NVIDIA Studio, Intel Core i9-13900H, card rời RTX 4080 tản nhiệt Cooler Boost 5.',
        imageUrl: '/images/products/p11.jpg',
    },
    {
        name: 'LG Gram 17 2024 Pro',
        category: 'Laptop',
        price: 35900000,
        description: 'Màn hình lớn 17 inch WQXGA IPS chống chói nhưng trọng lượng siêu nhẹ 1.35kg, viên pin dung lượng 80Wh.',
        imageUrl: '/images/products/p12.jpg',
    },
    {
        name: 'iPhone 16 Pro Max 256GB',
        category: 'Điện thoại',
        price: 34990000,
        description: 'Khung viền Titan sa mạc đẳng cấp, chip A18 Pro 3nm vượt trội, nút Camera Control thế hệ mới.',
        imageUrl: '/images/products/p13.jpg',
    },
    {
        name: 'iPhone 15 128GB',
        category: 'Điện thoại',
        price: 19490000,
        description: 'Màn hình Dynamic Island hiện đại, mặt lưng kính pha màu mịn lì sang trọng, camera chính 48MP zoom 2x.',
        imageUrl: '/images/products/p14.jpg',
    },
    {
        name: 'Samsung Galaxy S24 Ultra 5G',
        category: 'Điện thoại',
        price: 31990000,
        description: 'Khung viền Titan siêu bền, bút S-Pen tích hợp, công nghệ Galaxy AI hỗ trợ dịch thuật tức thì, camera 200MP.',
        imageUrl: '/images/products/p15.jpg',
    },
    {
        name: 'Samsung Galaxy Z Fold6 5G',
        category: 'Điện thoại',
        price: 41990000,
        description: 'Smartphone gập cao cấp thế hệ mới, mỏng nhẹ vượt bậc, màn hình Dynamic AMOLED 2X 120Hz mở rộng 7.6 inch.',
        imageUrl: '/images/products/p16.jpg',
    },
    {
        name: 'Samsung Galaxy Z Flip6 5G',
        category: 'Điện thoại',
        price: 24990000,
        description: 'Gập vỏ sò thời thượng, màn hình ngoài Flex Window 3.4 inch độc đáo, camera 50MP ProVisual Engine.',
        imageUrl: '/images/products/p17.jpg',
    },
    {
        name: 'Google Pixel 9 Pro 5G',
        category: 'Điện thoại',
        price: 26500000,
        description: 'Trải nghiệm Android thuần khiết mượt mà, chip Tensor G4 cùng AI Gemini xử lý độc quyền, camera chụp đêm đỉnh cao.',
        imageUrl: '/images/products/p18.jpg',
    },
    {
        name: 'Xiaomi 14 Ultra Leica Optics',
        category: 'Điện thoại',
        price: 29990000,
        description: 'Hệ thống 4 camera quang học Leica huyền thoại, cảm biến 1 inch khẩu độ tùy biến f/1.63-f/4.0, quay video 8K.',
        imageUrl: '/images/products/p19.jpg',
    },
    {
        name: 'Xiaomi Redmi Note 13 Pro+ 5G',
        category: 'Điện thoại',
        price: 9490000,
        description: 'Camera chính 200MP chống rung OIS, màn hình AMOLED cong 1.5K 120Hz rực rỡ, sạc siêu tốc 120W HyperCharge.',
        imageUrl: '/images/products/p20.jpg',
    },
    {
        name: 'OPPO Find N3 Flip 5G',
        category: 'Điện thoại',
        price: 21990000,
        description: 'Thiết kế gập cao cấp với cụm 3 camera Hasselblad chuyên nghiệp, bản lề giọt nước tàng hình không nếp gấp.',
        imageUrl: '/images/products/p21.jpg',
    },
    {
        name: 'Sony Xperia 1 VI 5G',
        category: 'Điện thoại',
        price: 32990000,
        description: 'Ống kính tiềm vọng zoom quang học liên tục 85-170mm, cảm biến Exmor T, màn hình LTPO OLED chuẩn rạp chiếu phim.',
        imageUrl: '/images/products/p22.jpg',
    },
    {
        name: 'Logitech MX Master 3S Wireless Mouse',
        category: 'Phụ kiện',
        price: 2450000,
        description: 'Chuột công thái học cao cấp, con lăn điện từ MagSpeed cuộn 1.000 dòng/giây, click êm ái Quiet Click 8000 DPI.',
        imageUrl: '/images/products/p23.jpg',
    },
    {
        name: 'Bàn phím cơ Keychron Q1 Pro Custom',
        category: 'Phụ kiện',
        price: 4890000,
        description: 'Vỏ nhôm CNC nguyên khối anodized tinh xảo, cấu trúc đệm Double Gasket mount gõ đầm ấm, núm xoay đa năng.',
        imageUrl: '/images/products/p24.jpg',
    },
    {
        name: 'Bàn phím cơ Akko MOD007 PC Magnetic',
        category: 'Phụ kiện',
        price: 2790000,
        description: 'Switch từ tính Magnetic Hall Effect hỗ trợ Rapid Trigger độ trễ 0.1mm, hệ thống đèn nền RGB rực rỡ.',
        imageUrl: '/images/products/p25.jpg',
    },
    {
        name: 'Củ sạc nhanh Anker GaNPrime 65W 3 cổng',
        category: 'Phụ kiện',
        price: 990000,
        description: 'Công nghệ bán dẫn GaN thế hệ mới, sạc đồng thời cho Laptop, Điện thoại và Tai nghe nhỏ gọn bỏ túi.',
        imageUrl: '/images/products/p26.jpg',
    },
    {
        name: 'Đế sạc không dây 3-in-1 Belkin MagSafe 15W',
        category: 'Phụ kiện',
        price: 3290000,
        description: 'Đế sạc không dây cao cấp chuẩn MagSafe chính thức từ Apple, sạc nhanh 15W cho iPhone, Apple Watch và AirPods.',
        imageUrl: '/images/products/p27.jpg',
    },
    {
        name: 'Chuột Gaming Razer DeathAdder V3 Pro',
        category: 'Phụ kiện',
        price: 3490000,
        description: 'Trọng lượng siêu nhẹ chỉ 63g, cảm biến quang học Focus Pro 30K DPI, switch quang học Gen 3 độ bền 90 triệu click.',
        imageUrl: '/images/products/p28.jpg',
    },
    {
        name: 'Balo Laptop Tomtoc Slash Premium 16"',
        category: 'Phụ kiện',
        price: 1850000,
        description: 'Chất liệu vải Cordura kháng nước chống xé rách, công nghệ đệm bảo vệ góc máy tính CornerArmor bản quyền chống sốc.',
        imageUrl: '/images/products/p29.jpg',
    },
    {
        name: 'Hub chuyển đổi HyperDrive USB-C 10-in-1 Dual 4K',
        category: 'Phụ kiện',
        price: 2190000,
        description: 'Vỏ nhôm tản nhiệt nguyên khối, mở rộng 2 cổng HDMI 4K 60Hz, sạc pass-through USB-C Power Delivery 100W.',
        imageUrl: '/images/products/p30.jpg',
    },
    {
        name: 'Dell UltraSharp 27 4K USB-C U2723QE',
        category: 'Màn hình',
        price: 14500000,
        description: 'Màn hình IPS Black đầu tiên với tỷ lệ tương phản 2000:1, dải màu rộng 98% DCI-P3, USB-C Hub sạc 90W tiện lợi.',
        imageUrl: '/images/products/p31.jpg',
    },
    {
        name: 'Dell UltraSharp 32 6K Thunderbolt U3224KB',
        category: 'Màn hình',
        price: 58900000,
        description: 'Độ phân giải 6K sắc sảo từng pixel, tích hợp sẵn camera 4K HDR và hệ thống mic lọc tiếng ồn chuẩn phòng họp.',
        imageUrl: '/images/products/p32.jpg',
    },
    {
        name: 'LG UltraGear 27GR95QE-B OLED 240Hz',
        category: 'Màn hình',
        price: 19990000,
        description: 'Tấm nền OLED độ phân giải QHD tần số quét 240Hz, phản hồi siêu tốc 0.03ms cho trải nghiệm gaming đỉnh cao.',
        imageUrl: '/images/products/p33.jpg',
    },
    {
        name: 'LG DualUp 28MQ780 Ergo Stand',
        category: 'Màn hình',
        price: 13900000,
        description: 'Màn hình tỷ lệ độc đáo 16:18 tương đương 2 màn hình 21.5 inch ghép đôi kèm tay nâng công thái học Ergo linh hoạt.',
        imageUrl: '/images/products/p34.jpg',
    },
    {
        name: 'Apple Studio Display 27 5K Retina',
        category: 'Màn hình',
        price: 39990000,
        description: 'Màn hình 5K độ sáng 600 nits với 14.7 triệu điểm ảnh, camera 12MP Center Stage, hệ thống 6 loa âm thanh vòm.',
        imageUrl: '/images/products/p35.jpg',
    },
    {
        name: 'Samsung Odyssey OLED G9 49" Curved 240Hz',
        category: 'Màn hình',
        price: 33990000,
        description: 'Màn hình cong góc nhìn siêu rộng 49 inch tỷ lệ 32:9 DQHD, tần số quét 240Hz 0.03ms với chip xử lý Neo Quantum Pro.',
        imageUrl: '/images/products/p36.jpg',
    },
    {
        name: 'Samsung ViewFinity S9 27" 5K Matte Display',
        category: 'Màn hình',
        price: 24900000,
        description: 'Tấm nền 5K chống chói chuẩn studio, độ bao phủ 99% DCI-P3, tích hợp ứng dụng Smart Calibration cân màu qua điện thoại.',
        imageUrl: '/images/products/p37.jpg',
    },
    {
        name: 'ASUS ProArt PA279CV 27" 4K Professional',
        category: 'Màn hình',
        price: 11900000,
        description: 'Màn hình chuyên biệt cho đồ họa Calman Verified, độ lệch màu Delta E < 2, chuẩn màu 100% sRGB, USB-C 65W.',
        imageUrl: '/images/products/p38.jpg',
    },
    {
        name: 'ViewSonic ColorPro VP2786-4K Studio',
        category: 'Màn hình',
        price: 23500000,
        description: 'Màn hình đồ họa cao cấp đi kèm núm xoay vật lý ColorPro Wheel hiệu chỉnh màu nhanh và tấm chắn sáng chống lóa.',
        imageUrl: '/images/products/p39.jpg',
    },
    {
        name: 'BenQ PD3205U 32" 4K Designer Display',
        category: 'Màn hình',
        price: 18900000,
        description: 'Màn hình 32 inch 4K với tính năng hiển thị màu kép DualView, công tắc KVM chuyển đổi nhanh 2 nguồn máy tính.',
        imageUrl: '/images/products/p40.jpg',
    },
    {
        name: 'Tai nghe chụp tai chống ồn Sony WH-1000XM5',
        category: 'Âm thanh',
        price: 7990000,
        description: 'Khử tiếng ồn đỉnh cao hàng đầu thế giới với vi xử lý kép V1 và QN1, đàm thoại 8 micro trong trẻo, Hi-Res Audio LDAC.',
        imageUrl: '/images/products/p41.jpg',
    },
    {
        name: 'Tai nghe True Wireless Sony WF-1000XM5',
        category: 'Âm thanh',
        price: 5990000,
        description: 'Màng loa Dynamic Driver X tái hiện âm bass trầm ấm và chi tiết cao ngút ngàn, thiết kế nhỏ gọn hơn 25%, pin 24 giờ.',
        imageUrl: '/images/products/p42.jpg',
    },
    {
        name: 'Apple AirPods Max Wireless Headphone',
        category: 'Âm thanh',
        price: 12990000,
        description: 'Chụp tai chế tác từ nhôm nguyên khối, đệm tai vải lưới thoáng khí cao cấp, chế độ chống ồn chủ động ANC và Spatial Audio.',
        imageUrl: '/images/products/p43.jpg',
    },
    {
        name: 'Apple AirPods Pro 2 MagSafe (USB-C)',
        category: 'Âm thanh',
        price: 5690000,
        description: 'Trang bị chip Apple H2 chống ồn chủ động mạnh gấp đôi, tính năng âm thanh thích ứng thích nghi theo môi trường xung quanh.',
        imageUrl: '/images/products/p44.jpg',
    },
    {
        name: 'Loa Bluetooth Marshall Stanmore III',
        category: 'Âm thanh',
        price: 9990000,
        description: 'Huyền thoại âm thanh phong cách rock cổ điển bọc da tinh xảo, củ loa hướng ra ngoài tạo âm trường mở rộng công suất 80W.',
        imageUrl: '/images/products/p45.jpg',
    },
    {
        name: 'Loa Di Động Marshall Emberton II',
        category: 'Âm thanh',
        price: 4290000,
        description: 'Âm thanh đa hướng 360 độ công nghệ True Stereophonic, kháng nước và chống bụi tuyệt đối IP67, pin nghe nhạc 30 giờ.',
        imageUrl: '/images/products/p46.jpg',
    },
    {
        name: 'Loa Bluetooth di động JBL Charge 5',
        category: 'Âm thanh',
        price: 3490000,
        description: 'Âm thanh JBL Original Pro Sound với loa woofer tối ưu âm trầm, pin 7500mAh kiêm chức năng sạc dự phòng cho điện thoại.',
        imageUrl: '/images/products/p47.jpg',
    },
    {
        name: 'Loa Trong Suốt Harman Kardon Aura Studio 4',
        category: 'Âm thanh',
        price: 6890000,
        description: 'Thiết kế vòm trong suốt biểu tượng kết hợp hiệu ứng ánh sáng kim cương đồng điệu, loa siêu trầm 132mm bass uy lực.',
        imageUrl: '/images/products/p48.jpg',
    },
    {
        name: 'Tai nghe Gaming không dây HyperX Cloud III',
        category: 'Âm thanh',
        price: 3890000,
        description: 'Đệm mút hoạt tính bọc da cao cấp êm tai cả ngày dài, củ loa 53mm DTS Headphone:X Spatial Audio, thời lượng pin 120 giờ.',
        imageUrl: '/images/products/p49.jpg',
    },
    {
        name: 'Loa Bluetooth cao cấp B&O Beosound A1 2nd Gen',
        category: 'Âm thanh',
        price: 7490000,
        description: 'Tuyệt tác âm thanh Đan Mạch gia công từ nhôm phay cao cấp, thiết kế mỏng tròn có dây đeo da thật, kháng nước IP67.',
        imageUrl: '/images/products/p50.jpg',
    },
    // === 35 sản phẩm thật bổ sung (#51 – #85) kèm ảnh riêng ===
    {
        name: 'ASUS Zenbook 14 OLED UX3405',
        category: 'Laptop',
        price: 28990000,
        description: 'Ultrabook mỏng nhẹ 1.2kg đạt chuẩn Intel Evo, Intel Core Ultra 5/7, màn hình ASUS Lumina OLED 3K 120Hz siêu sắc nét.',
        imageUrl: '/images/products/p51.png',
    },
    {
        name: 'Lenovo Yoga Slim 7i Pro OLED',
        category: 'Laptop',
        price: 27490000,
        description: 'Vỏ nhôm nguyên khối sang trọng, chip Intel Core Ultra tích hợp AI Boost, màn hình OLED 2.8K chuẩn màu DCI-P3.',
        imageUrl: '/images/products/p52.webp',
    },
    {
        name: 'Acer Predator Helios Neo 16',
        category: 'Laptop',
        price: 36990000,
        description: 'Laptop gaming hiệu năng cao Intel Core i7 Gen 13/14, card rời RTX 4060, tản nhiệt kim loại lỏng AeroBlade 3D.',
        imageUrl: '/images/products/p53.jpg',
    },
    {
        name: 'HP Pavilion Plus 14 OLED',
        category: 'Laptop',
        price: 23990000,
        description: 'Thiết kế gọn nhẹ chỉ 1.44kg, màn hình OLED 2.8K IMAX Enhanced rực rỡ, webcam 5MP sắc nét cho học tập và văn phòng.',
        imageUrl: '/images/products/p54.png',
    },
    {
        name: 'Apple MacBook Air 15 M3',
        category: 'Laptop',
        price: 32990000,
        description: 'Màn hình Liquid Retina 15.3 inch rộng rãi, chip Apple M3 8-core CPU mạnh mẽ, không quạt tản nhiệt hoạt động êm ái.',
        imageUrl: '/images/products/p55.png',
    },
    {
        name: 'Dell Latitude 7440 Ultrabook',
        category: 'Laptop',
        price: 31500000,
        description: 'Dòng laptop doanh nhân siêu bền chuẩn quân sự, Intel Core i7 vPro bảo mật cao, bàn phím gõ êm và thời lượng pin dài.',
        imageUrl: '/images/products/p56.webp',
    },
    {
        name: 'MSI Modern 15 H B13M',
        category: 'Laptop',
        price: 16990000,
        description: 'Laptop văn phòng hiệu năng cao với CPU Intel dòng H mạnh mẽ, bản lề mở 180 độ tiện dụng và đầy đủ cổng kết nối.',
        imageUrl: '/images/products/p57.webp',
    },
    {
        name: 'iPhone 16 Pro 128GB',
        category: 'Điện thoại',
        price: 28990000,
        description: 'Khung Titan cấp hàng không vũ trụ gọn nhẹ 6.3 inch, chip A18 Pro hỗ trợ Apple Intelligence và nút Camera Control.',
        imageUrl: '/images/products/p58.png',
    },
    {
        name: 'Samsung Galaxy S24 FE 5G',
        category: 'Điện thoại',
        price: 16990000,
        description: 'Trang bị đầy đủ tính năng Galaxy AI thông minh, màn hình Dynamic AMOLED 2X 6.7 inch 120Hz sáng rõ ngoài trời.',
        imageUrl: '/images/products/p59.webp',
    },
    {
        name: 'Samsung Galaxy A55 5G',
        category: 'Điện thoại',
        price: 9990000,
        description: 'Khung kim loại kết hợp mặt lưng kính Gorilla Glass Victus+, camera 50MP OIS chụp đêm sắc nét và kháng nước IP67.',
        imageUrl: '/images/products/p60.jpg',
    },
    {
        name: 'Xiaomi Redmi Note 13 Pro 5G',
        category: 'Điện thoại',
        price: 8990000,
        description: 'Camera 200MP chống rung OIS ấn tượng trong phân khúc, màn hình AMOLED 1.5K 120Hz và sạc nhanh Turbo 67W.',
        imageUrl: '/images/products/p61.jpg',
    },
    {
        name: 'OPPO Reno12 Pro 5G',
        category: 'Điện thoại',
        price: 17990000,
        description: 'Thiết kế mặt lưng dòng chảy hiện đại, AI Eraser xóa vật thể thông minh, màn hình cong 4 cạnh AMOLED 120Hz.',
        imageUrl: '/images/products/p62.jpg',
    },
    {
        name: 'Vivo V30 Pro 5G ZEISS',
        category: 'Điện thoại',
        price: 15990000,
        description: 'Hệ thống 3 camera 50MP hợp tác cùng ZEISS và vòng sáng Aura Light Studio chụp chân dung chuyên nghiệp.',
        imageUrl: '/images/products/p63.jpg',
    },
    {
        name: 'Realme GT 6 5G',
        category: 'Điện thoại',
        price: 14490000,
        description: 'Chip Snapdragon 8s Gen 3 mạnh mẽ, màn hình độ sáng đỉnh 6000 nits và sạc siêu nhanh SuperVOOC 120W.',
        imageUrl: '/images/products/p64.webp',
    },
    {
        name: 'Chuột Logitech MX Master 3S',
        category: 'Phụ kiện',
        price: 2490000,
        description: 'Chuột công thái học hàng đầu cho lập trình viên và thiết kế, con lăn điện từ MagSpeed, cảm biến 8000 DPI trên kính.',
        imageUrl: '/images/products/p65.png',
    },
    {
        name: 'Chuột Gaming Razer Viper V3 Pro',
        category: 'Phụ kiện',
        price: 3990000,
        description: 'Trọng lượng siêu nhẹ 54g dành cho thi đấu eSports, cảm biến Focus Pro 35K Gen-2 và kết nối HyperPolling 8000Hz.',
        imageUrl: '/images/products/p66.jpg',
    },
    {
        name: 'Bàn phím cơ Keychron Q1 Pro',
        category: 'Phụ kiện',
        price: 4590000,
        description: 'Khung nhôm CNC nguyên khối cao cấp, cấu trúc Gasket Mount êm ái, hỗ trợ QMK/VIA và Bluetooth 5.1 đa thiết bị.',
        imageUrl: '/images/products/p67.webp',
    },
    {
        name: 'Bàn phím cơ Akko 5075B Plus',
        category: 'Phụ kiện',
        price: 1890000,
        description: 'Layout 75% nhỏ gọn kèm núm xoay kim loại, keycap PBT Double-Shot bền bỉ, hỗ trợ 3 chế độ kết nối và Hotswap.',
        imageUrl: '/images/products/p68.webp',
    },
    {
        name: 'Chuột Corsair Harpoon RGB Wireless',
        category: 'Phụ kiện',
        price: 1290000,
        description: 'Công nghệ không dây SLIPSTREAM độ trễ dưới 1ms, cảm biến quang học 10.000 DPI và switch Omron bền 50 triệu lần nhấn.',
        imageUrl: '/images/products/p69.webp',
    },
    {
        name: 'Webcam Logitech Brio 500 Full HD',
        category: 'Phụ kiện',
        price: 3290000,
        description: 'Độ phân giải 1080p HDR tự động căn chỉnh khung hình RightSight, micro khử ồn kép và nắp che riêng tư tích hợp.',
        imageUrl: '/images/products/p70.jpg',
    },
    {
        name: 'Ổ cứng SSD di động Samsung T7 1TB',
        category: 'Phụ kiện',
        price: 2690000,
        description: 'Tốc độ đọc ghi chuẩn USB 3.2 Gen 2 lên đến 1050MB/s, vỏ kim loại nguyên khối chịu rơi từ độ cao 2 mét.',
        imageUrl: '/images/products/p71.webp',
    },
    {
        name: 'Màn hình Dell UltraSharp U2724DE 27 inch QHD',
        category: 'Màn hình',
        price: 13490000,
        description: 'Tấm nền IPS Black độ tương phản 2000:1, tần số quét 120Hz mượt mà, tích hợp hub Thunderbolt 4 sạc laptop 90W.',
        imageUrl: '/images/products/p72.webp',
    },
    {
        name: 'Màn hình cong LG UltraWide 34WR50QC-B 34 inch',
        category: 'Màn hình',
        price: 9290000,
        description: 'Tỷ lệ siêu rộng 21:9 độ phân giải WQHD 3440x1440, độ cong 1800R lý tưởng cho đa nhiệm tài chính và dựng phim.',
        imageUrl: '/images/products/p73.webp',
    },
    {
        name: 'Màn hình Samsung Odyssey G5 27 inch 165Hz',
        category: 'Màn hình',
        price: 6490000,
        description: 'Màn hình gaming độ phân giải QHD sắc nét, tần số quét 165Hz tốc độ phản hồi 1ms hỗ trợ AMD FreeSync.',
        imageUrl: '/images/products/p74.webp',
    },
    {
        name: 'Màn hình ASUS TUF Gaming VG27AQ3A 180Hz',
        category: 'Màn hình',
        price: 6890000,
        description: 'Tấm nền Fast IPS 27 inch 2K 180Hz, công nghệ ELMB Sync giảm bóng mờ chuyển động và loa tích hợp tiện lợi.',
        imageUrl: '/images/products/p75.webp',
    },
    {
        name: 'Màn hình MSI PRO MP275Q 27 inch 2K',
        category: 'Màn hình',
        price: 4790000,
        description: 'Màn hình văn phòng sắc nét 2560x1440 IPS 100Hz bảo vệ mắt EyesErgo chống nhấp nháy và lọc ánh sáng xanh.',
        imageUrl: '/images/products/p76.webp',
    },
    {
        name: 'Màn hình ViewSonic VA2432-H 24 inch IPS',
        category: 'Màn hình',
        price: 2590000,
        description: 'Thiết kế 3 cạnh viền siêu mỏng, tấm nền SuperClear IPS góc nhìn 178 độ, tần số quét 100Hz mượt mà.',
        imageUrl: '/images/products/p77.jpg',
    },
    {
        name: 'Màn hình Gaming AOC 24G4E 24 inch 180Hz',
        category: 'Màn hình',
        price: 3390000,
        description: 'Màn hình eSports Fast IPS Full HD 180Hz thời gian phản hồi 0.5ms MPRT, hỗ trợ HDR10 và tương thích G-Sync.',
        imageUrl: '/images/products/p78.png',
    },
    {
        name: 'Tai nghe Sony WH-1000XM5 Wireless',
        category: 'Âm thanh',
        price: 7990000,
        description: 'Chống ồn chủ động đầu bảng với 8 micro và 2 bộ xử lý, âm thanh Hi-Res LDAC, thời lượng pin lên tới 30 giờ.',
        imageUrl: '/images/products/p79.jpg',
    },
    {
        name: 'Loa Bluetooth Marshall Emberton II',
        category: 'Âm thanh',
        price: 4490000,
        description: 'Thiết kế cổ điển bọc da đặc trưng, âm thanh đa hướng True Stereophonic 360 độ, kháng bụi nước IP67 và pin 30 giờ.',
        imageUrl: '/images/products/p80.webp',
        isActive: false,
    },
    {
        name: 'Tai nghe Apple AirPods Pro 2 USB-C',
        category: 'Âm thanh',
        price: 5990000,
        description: 'Chip Apple H2 khử ồn chủ động gấp 2 lần, chế độ Xuyên âm thích ứng thông minh và hộp sạc cổng USB-C chuẩn IP54.',
        imageUrl: '/images/products/p81.png',
    },
    {
        name: 'Loa Bluetooth JBL Charge 5',
        category: 'Âm thanh',
        price: 3690000,
        description: 'Âm thanh JBL Original Pro Sound mạnh mẽ, chuẩn chống nước bụi IP67, pin 20 giờ kiêm sạc dự phòng cho điện thoại.',
        imageUrl: '/images/products/p82.webp',
    },
    {
        name: 'Tai nghe Samsung Galaxy Buds3 Pro',
        category: 'Âm thanh',
        price: 4990000,
        description: 'Thiết kế Blade Light hiện đại, loa 2 chiều Hi-Fi 24-bit kèm phiên dịch trực tiếp Galaxy AI và chống ồn thích ứng.',
        imageUrl: '/images/products/p83.webp',
    },
    {
        name: 'Loa kiểm âm Edifier MR4 Studio Monitor',
        category: 'Âm thanh',
        price: 2190000,
        description: 'Loa bookshelf phòng thu công suất 42W RMS đáp ứng tần số phẳng trung thực, chuyển nhanh chế độ Nghe nhạc / Kiểm âm.',
        imageUrl: '/images/products/p84.png',
    },
    {
        name: 'Tai nghe Anker Soundcore Space One',
        category: 'Âm thanh',
        price: 2290000,
        description: 'Chụp tai chống ồn chủ động giảm tới 98% tạp âm, chuẩn âm thanh không dây LDAC và thời gian nghe liên tục 40 giờ.',
        imageUrl: '/images/products/p85.webp',
    },
    {
        name: 'ASUS Vivobook 15 OLED A1505',
        category: 'Laptop',
        price: 16990000,
        description: 'Màn hình OLED 15.6 inch Full HD chuẩn màu 100% DCI-P3, chip Intel Core i5 thế hệ 13 và bản lề mở 180 độ linh hoạt.',
        imageUrl: '/images/products/p86.png',
    },
    {
        name: 'Lenovo IdeaPad Slim 5 14IMH9',
        category: 'Laptop',
        price: 20490000,
        description: 'Thiết kế vỏ nhôm mỏng nhẹ 1.46kg chuẩn quân đội, vi xử lý Intel Core Ultra 5 cùng màn hình OLED sắc nét.',
        imageUrl: '/images/products/p87.webp',
    },
    {
        name: 'Acer Aspire 5 A515',
        category: 'Laptop',
        price: 14990000,
        description: 'Laptop học tập và văn phòng bền bỉ với màn hình IPS 15.6 inch chống chói, RAM 16GB và SSD NVMe tốc độ cao.',
        imageUrl: '/images/products/p88.webp',
    },
    {
        name: 'HP Envy x360 14',
        category: 'Laptop',
        price: 27990000,
        description: 'Laptop xoay gập 360 độ cảm ứng đa điểm 14 inch 2.8K OLED, hỗ trợ bút cảm ứng cho sáng tạo nội dung di động.',
        imageUrl: '/images/products/p89.png',
    },
    {
        name: 'Dell Inspiron 14 5440',
        category: 'Laptop',
        price: 19490000,
        description: 'Tỷ lệ màn hình 16:10 rộng rãi, vỏ hợp kim sang trọng cùng hiệu năng ổn định cho công việc văn phòng và lập trình.',
        imageUrl: '/images/products/p90.png',
    },
    {
        name: 'MSI Cyborg 15 A13V',
        category: 'Laptop',
        price: 22990000,
        description: 'Laptop gaming khung bán trong suốt độc đáo, trang bị RTX 4050 6GB và màn hình 144Hz chiến mượt các tựa game eSports.',
        imageUrl: '/images/products/p91.webp',
    },
    {
        name: 'LG Gram 16 2024',
        category: 'Laptop',
        price: 34990000,
        description: 'Siêu nhẹ chỉ khoảng 1.19kg cho kích thước 16 inch WQXGA, pin dung lượng lớn 77Wh đáp ứng làm việc cả ngày dài.',
        imageUrl: '/images/products/p92.jpg',
    },
    {
        name: 'iPhone 16 128GB',
        category: 'Điện thoại',
        price: 21490000,
        description: 'Trang bị chip Apple A18 mạnh mẽ, nút Camera Control mới, màn hình Super Retina XDR 6.1 inch và camera Fusion 48MP.',
        imageUrl: '/images/products/p93.png',
    },
    {
        name: 'Samsung Galaxy S24 5G',
        category: 'Điện thoại',
        price: 17990000,
        description: 'Flagship nhỏ gọn cao cấp tích hợp trọn bộ Galaxy AI, màn hình Dynamic AMOLED 2X 120Hz sáng tới 2600 nits.',
        imageUrl: '/images/products/p94.png',
    },
    {
        name: 'Samsung Galaxy A35 5G',
        category: 'Điện thoại',
        price: 7690000,
        description: 'Thiết kế mặt lưng kính sang trọng chuẩn kháng nước IP67, màn hình Super AMOLED 120Hz và camera 50MP chống rung OIS.',
        imageUrl: '/images/products/p95.webp',
    },
    {
        name: 'Xiaomi 14T Pro 5G',
        category: 'Điện thoại',
        price: 15990000,
        description: 'Hệ thống ống kính Leica Summilux chuyên nghiệp, chip Dimensity 9300+ hàng đầu và sạc nhanh HyperCharge 120W.',
        imageUrl: '/images/products/p96.jpg',
    },
    {
        name: 'OPPO Find N3 Flip 5G (512GB)',
        category: 'Điện thoại',
        price: 21490000,
        description: 'Phiên bản bộ nhớ 512GB màu Vàng Thạch Anh, bản lề giọt nước không nếp gấp và cụm 3 camera Hasselblad 50MP.',
        imageUrl: '/images/products/p97.jpg',
    },
    {
        name: 'Google Pixel 9 5G',
        category: 'Điện thoại',
        price: 18990000,
        description: 'Tích hợp chip Google Tensor G4 tối ưu Gemini AI, camera kép chụp đêm ấn tượng và cam kết cập nhật Android dài hạn.',
        imageUrl: '/images/products/p98.jpg',
    },
    {
        name: 'Sony Xperia 1 VI 5G (512GB)',
        category: 'Điện thoại',
        price: 31990000,
        description: 'Phiên bản 512GB Xanh Khaki, ống kính tele zoom quang học liên tục 85-170mm hợp tác ZEISS và giắc cắm 3.5mm Hi-Res.',
        imageUrl: '/images/products/p99.webp',
    },
    {
        name: 'Chuột Logitech G Pro X Superlight 2',
        category: 'Phụ kiện',
        price: 3590000,
        description: 'Trọng lượng siêu nhẹ 60g, cảm biến HERO 2 lên tới 32.000 DPI, switch quang học Lightforce và tần số quét 8000Hz.',
        imageUrl: '/images/products/p100.webp',
    },
    {
        name: 'Bàn phím cơ Logitech G Pro X TKL',
        category: 'Phụ kiện',
        price: 4290000,
        description: 'Layout Tenkeyless nhỏ gọn chuẩn thi đấu, kết nối không dây Lightspeed ổn định cùng keycap PBT bền bỉ và LED RGB.',
        imageUrl: '/images/products/p101.png',
    },
    {
        name: 'Tai nghe Gaming Razer BlackShark V2 Pro',
        category: 'Phụ kiện',
        price: 4490000,
        description: 'Tai nghe eSports không dây trọng lượng nhẹ 320g, micro Super Wideband thu âm rõ nét và pin lên tới 70 giờ.',
        imageUrl: '/images/products/p102.webp',
    },
    {
        name: 'Bàn phím cơ Razer BlackWidow V4 Pro',
        category: 'Phụ kiện',
        price: 5490000,
        description: 'Bàn phím full-size cao cấp có núm xoay Razer Command Dial, dãy phím macro chuyên dụng và kê tay từ tính bọc da êm ái.',
        imageUrl: '/images/products/p103.webp',
    },
    {
        name: 'Chuột không dây Apple Magic Mouse USB-C',
        category: 'Phụ kiện',
        price: 2190000,
        description: 'Bề mặt cảm ứng Multi-Touch mượt mà hỗ trợ thao tác cuộn và vuốt trên macOS, sạc tiện lợi qua cổng USB-C.',
        imageUrl: '/images/products/p104.jpg',
    },
    {
        name: 'Đế sạc không dây Anker MagGo 3-in-1',
        category: 'Phụ kiện',
        price: 2590000,
        description: 'Chuẩn Qi2 sạc nhanh không dây 15W cho iPhone cùng lúc Apple Watch và AirPods, thiết kế gập gọn bỏ túi tiện mang theo.',
        imageUrl: '/images/products/p105.webp',
    },
    {
        name: 'Ổ cứng SSD di động SanDisk Extreme 1TB',
        category: 'Phụ kiện',
        price: 2890000,
        description: 'Tốc độ đọc ghi lên tới 1050MB/s qua USB-C 3.2 Gen 2, vỏ cao su chống sốc rơi 3m và kháng bụi nước chuẩn IP65.',
        imageUrl: '/images/products/p106.png',
    },
    {
        name: 'Màn hình Dell P2725H 27 inch Full HD IPS',
        category: 'Màn hình',
        price: 5690000,
        description: 'Màn hình văn phòng cao cấp tần số quét 100Hz mượt mà, công nghệ ComfortView Plus giảm ánh sáng xanh 4 sao và chân đế xoay 4 chiều.',
        imageUrl: '/images/products/p107.png',
    },
    {
        name: 'Màn hình LG UltraGear 27GS75Q-B 27 inch QHD 180Hz',
        category: 'Màn hình',
        price: 7490000,
        description: 'Tấm nền IPS 2K sắc nét đạt tần số quét ép xung 200Hz, phản hồi 1ms GtG, hỗ trợ NVIDIA G-Sync Compatible.',
        imageUrl: '/images/products/p108.jpg',
    },
    {
        name: 'Màn hình Samsung Smart Monitor M7 32 inch 4K',
        category: 'Màn hình',
        price: 9490000,
        description: 'Màn hình 4K UHD tích hợp hệ điều hành Tizen xem Netflix, YouTube độc lập kèm cổng USB-C xuất hình và sạc 65W.',
        imageUrl: '/images/products/p109.webp',
    },
    {
        name: 'Màn hình ASUS ProArt PA278QV 27 inch QHD',
        category: 'Màn hình',
        price: 7890000,
        description: 'Chuẩn màu đồ họa Calman Verified với 100% sRGB/Rec.709, sai lệch màu Delta E < 2 và chân đế công thái học.',
        imageUrl: '/images/products/p110.png',
    },
    {
        name: 'Màn hình Gigabyte M27Q 27 inch 170Hz KVM',
        category: 'Màn hình',
        price: 6990000,
        description: 'Trang bị tính năng KVM chuyển đổi điều khiển nhiều thiết bị bằng một bộ phím chuột, tấm nền SS IPS 2K 170Hz.',
        imageUrl: '/images/products/p111.png',
    },
    {
        name: 'Màn hình BenQ PD2705U 27 inch 4K Designer',
        category: 'Màn hình',
        price: 13490000,
        description: 'Màn hình thiết kế chuyên nghiệp 4K HDR10, chế độ Darkroom/CAD/Animation cùng nút điều khiển Hotkey Puck G2 đi kèm.',
        imageUrl: '/images/products/p112.webp',
    },
    {
        name: 'Màn hình Lenovo ThinkVision P27h-30 27 inch QHD',
        category: 'Màn hình',
        price: 9990000,
        description: 'Giải pháp một dây cáp USB-C cấp nguồn tới 100W kèm cổng mạng RJ45 và xuất chuỗi Daisy Chain đa màn hình.',
        imageUrl: '/images/products/p113.png',
    },
    {
        name: 'Tai nghe Bose QuietComfort Ultra Headphones',
        category: 'Âm thanh',
        price: 9990000,
        description: 'Chống ồn chủ động hàng đầu thế giới, công nghệ âm thanh không gian Bose Immersive Audio và đệm tai da siêu mềm.',
        imageUrl: '/images/products/p114.webp',
    },
    {
        name: 'Tai nghe Sennheiser Momentum 4 Wireless',
        category: 'Âm thanh',
        price: 7890000,
        description: 'Chất âm audiophile chi tiết từ driver 42mm, thiết kế headband bọc vải thanh lịch và thời lượng pin kỷ lục 60 giờ.',
        imageUrl: '/images/products/p115.jpg',
    },
    {
        name: 'Loa Bluetooth Sony ULT FIELD 1',
        category: 'Âm thanh',
        price: 2790000,
        description: 'Loa di động nhỏ gọn trang bị nút nhấn ULT tăng cường âm bass mạnh mẽ, kháng nước bụi IP67 và dây đeo tiện lợi.',
        imageUrl: '/images/products/p116.webp',
    },
    {
        name: 'Loa Bluetooth JBL Flip 6',
        category: 'Âm thanh',
        price: 2590000,
        description: 'Hệ thống loa 2 đường tiếng cho âm thanh sống động, chống nước bụi IP67 và kết nối PartyBoost ghép nối nhiều loa.',
        imageUrl: '/images/products/p117.png',
    },
    {
        name: 'Tai nghe Apple AirPods 4 ANC',
        category: 'Âm thanh',
        price: 4490000,
        description: 'Thiết kế open-fit đeo thoải mái nhưng vẫn tích hợp chống ồn chủ động, chip H2 và hộp sạc USB-C hỗ trợ sạc không dây.',
        imageUrl: '/images/products/p118.png',
    },
    {
        name: 'Loa Bluetooth Marshall Acton III',
        category: 'Âm thanh',
        price: 6890000,
        description: 'Loa đặt bàn thiết kế cổ điển với âm trường rộng hơn thế hệ trước, Bluetooth 5.2 ổn định và núm chỉnh Bass/Treble vật lý.',
        imageUrl: '/images/products/p119.png',
    },
    {
        name: 'Tai nghe Beats Studio Pro Wireless',
        category: 'Âm thanh',
        price: 7490000,
        description: 'Hỗ trợ âm thanh Lossless qua cổng USB-C, Spatial Audio theo dõi chuyển động đầu và tương thích mượt cả Apple lẫn Android.',
        imageUrl: '/images/products/p120.jpg',
        isActive: false,
    },
]

const GENERATED_CATALOG = [
    { category: 'Laptop', brands: ['Asus', 'Acer', 'Lenovo', 'HP', 'MSI'], basePrice: 12000000 },
    { category: 'Điện thoại', brands: ['Samsung', 'Xiaomi', 'Oppo', 'Vivo', 'Realme'], basePrice: 4000000 },
    { category: 'Phụ kiện', brands: ['Logitech', 'Razer', 'Corsair', 'Rapoo', 'Akko'], basePrice: 300000 },
    { category: 'Màn hình', brands: ['LG', 'Dell', 'ViewSonic', 'AOC', 'Samsung'], basePrice: 3000000 },
    { category: 'Âm thanh', brands: ['Sony', 'JBL', 'Edifier', 'Soundcore', 'Marshall'], basePrice: 800000 },
]

// Bộ sinh số giả ngẫu nhiên có seed cố định để mỗi lần seed ra cùng dữ liệu (dễ tái lập kết quả test).
function createRng(seed) {
    let state = seed >>> 0

    return () => {
        state = (state * 1664525 + 1013904223) >>> 0
        return state / 0x100000000
    }
}

const MIN_SEED_PRODUCTS = 50

export function buildProducts(total = 120) {
    if (!Number.isInteger(total) || total < MIN_SEED_PRODUCTS || total > 300) {
        throw new Error(`Số sản phẩm seed phải từ ${MIN_SEED_PRODUCTS} đến 300, nhận được: ${total}`)
    }

    const rng = createRng(310)
    const products = BASE_PRODUCTS.slice(0, total).map((product, index) => ({
        id: index + 1,
        sku: `SKU-${String(index + 1).padStart(4, '0')}`,
        isActive: true,
        ...product,
    }))

    for (let id = products.length + 1; id <= total; id += 1) {
        const group = GENERATED_CATALOG[id % GENERATED_CATALOG.length]
        const brand = group.brands[Math.floor(rng() * group.brands.length)]
        // Giá làm tròn tới 10.000đ.
        const price = Math.round((group.basePrice * (1 + rng() * 2)) / 10000) * 10000

        products.push({
            id,
            sku: `SKU-${String(id).padStart(4, '0')}`,
            name: `${group.category} ${brand} M${id}`,
            category: group.category,
            price,
            description: `${group.category} ${brand} mẫu M${id} dùng cho dữ liệu kiểm thử.`,
            // Một số sản phẩm ngừng kinh doanh để kiểm thử SR-CAT-01 / SR-PROD-03.
            isActive: id % 40 !== 0,
        })
    }

    return products
}

// Tồn kho cho mọi cặp (kho, sản phẩm). reserved = 0 khi seed: hàng giữ chỉ phát sinh từ đơn thật,
// tránh tạo reserved "mồ côi" không gắn StockReservation nào.
export function buildInventories(products, warehouses = SEED_WAREHOUSES) {
    const rng = createRng(52400310)
    const rows = []

    // Khớp mock frontend: sản phẩm 1, 2 có hàng; sản phẩm 3 (Keychron K2) hết hàng ở mọi kho.
    const fixedOnHand = {
        1: { 1: 20, 2: 15, 3: 10 },
        2: { 1: 30, 2: 25, 3: 20 },
        3: { 1: 0, 2: 0, 3: 0 },
    }

    for (const product of products) {
        for (const warehouse of warehouses) {
            const fixed = fixedOnHand[product.id]?.[warehouse.id]
            const onHand = fixed ?? Math.floor(rng() * 60)

            rows.push({
                warehouseId: warehouse.id,
                productId: product.id,
                onHand,
                reserved: 0,
                lowStockThreshold: 5,
            })
        }
    }

    return rows
}
