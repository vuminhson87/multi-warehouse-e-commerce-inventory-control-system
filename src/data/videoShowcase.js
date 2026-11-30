// Danh sách video YouTube giới thiệu sản phẩm nổi bật (0 MB dung lượng lưu trữ).
// Có thể thay youtubeUrl bằng bất kỳ link YouTube nào (watch?v=..., youtu.be/..., embed/...) hoặc ID 11 ký tự.

export const VIDEO_SHOWCASE_ITEMS = Object.freeze([
    {
        id: 'macbook-pro-m3',
        productId: 4,
        fallbackName: 'Apple MacBook Pro 16 M3 Max',
        fallbackCategory: 'Laptop',
        fallbackPrice: 79990000,
        fallbackImage: '/images/products/p4.jpg',
        badge: 'Studio Showcase • YouTube HD',
        eyebrow: 'MULTI-WAREHOUSE STUDIO FILM',
        title: 'Hiệu Năng Đỉnh Cao M3 Max',
        subtitle: 'MacBook Pro 16 M3 Max • Màn hình XDR 120Hz • 36GB RAM',
        shortBadge: 'Trên tay nhanh',
        youtubeUrl: 'https://www.youtube.com/watch?v=cJaBKpvOPYU',
    },
    {
        id: 'keychron-k2',
        productId: 3,
        fallbackName: 'Keychron K2',
        fallbackCategory: 'Phụ kiện',
        fallbackPrice: 2190000,
        fallbackImage: '/images/products/p3.jpg',
        badge: 'Mở hộp nhanh • YouTube HD',
        eyebrow: 'PHỤ KIỆN CHUẨN MINIMAL',
        title: 'Gõ Êm Chuẩn Minimalist',
        subtitle: 'Keychron K2 Wireless • Layout 75% gọn nhẹ • Kết nối 3 thiết bị',
        shortBadge: 'Mở hộp nhanh',
        youtubeUrl: 'https://www.youtube.com/watch?v=m75wzqrUOF0',
    },
    {
        id: 'dell-xps-9320',
        productId: 6,
        fallbackName: 'Dell XPS 13 Plus 9320',
        fallbackCategory: 'Laptop',
        fallbackPrice: 42500000,
        fallbackImage: '/images/products/p6.jpg',
        badge: 'Studio Showcase • YouTube HD',
        eyebrow: 'THIẾT KẾ TỐI GIẢN TƯƠNG LAI',
        title: 'Viền Siêu Mỏng InfinityEdge',
        subtitle: 'Dell XPS 13 Plus 9320 • Màn hình OLED 3.5K • Bàn phím tràn cạnh',
        shortBadge: 'Đánh giá nhanh',
        youtubeUrl: 'https://www.youtube.com/watch?v=g2-CL4pg3xs',
    },
    {
        id: 'zephyrus-g14',
        productId: 7,
        fallbackName: 'ASUS ROG Zephyrus G14',
        fallbackCategory: 'Laptop',
        fallbackPrice: 48990000,
        fallbackImage: '/images/products/p7.jpg',
        badge: 'Studio Showcase • YouTube HD',
        eyebrow: 'MULTI-WAREHOUSE STUDIO FILM',
        title: 'Setup Góc Công Nghệ Tối Giản',
        subtitle: 'Zephyrus G14 • RTX 4070 • Màn hình ROG Nebula OLED 3K 120Hz',
        shortBadge: 'Review chi tiết',
        youtubeUrl: 'https://www.youtube.com/watch?v=KPkmQyr1WJA',
    },
    {
        id: 'logitech-g304',
        productId: 2,
        fallbackName: 'Logitech G304',
        fallbackCategory: 'Phụ kiện',
        fallbackPrice: 790000,
        fallbackImage: '/images/products/p2.jpg',
        badge: 'Trải nghiệm nhanh • YouTube HD',
        eyebrow: 'PHỤ KIỆN GAMING KHÔNG DÂY',
        title: 'Nhẹ Nhàng Chuẩn LIGHTSPEED',
        subtitle: 'Logitech G304 Wireless • Cảm biến HERO 12.000 DPI • Pin 250 giờ',
        shortBadge: 'Trên tay 30s',
        youtubeUrl: 'https://www.youtube.com/watch?v=Nh8OHvu5i2E',
    },
])

export function extractYouTubeId(input) {
    if (!input) return ''
    const raw = String(input).trim()
    if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) return raw
    const match = raw.match(
        /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    )
    return match ? match[1] : ''
}
