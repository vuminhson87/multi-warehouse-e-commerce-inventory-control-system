import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useProducts } from '../context/ProductContext'
import { loadPublicFeaturedSlides } from '../services/featuredProductsApi'
import { getProductVisual } from '../utils/productVisuals'
import HomeVideoShowcase from '../components/HomeVideoShowcase'
import ProductCard from '../components/ProductCard'
import ProductImage from '../components/ProductImage'
import LucideIcon from '../components/LucideIcon'
import './HomePage.css'

const FEATURED_COUNT = 4
const EXPLORE_COUNT = 4
const TICK_MS = 140
const TICK_STEP = 2 // 140ms * 50 nhịp = 7 giây mỗi slide
const SLIDE_TRANSITION_FALLBACK_MS = 780
const FALLBACK_HERO_COUNT = 5
const INITIAL_SLIDE_PROGRESS = 0

const CATEGORY_ICON_RULES = [
    { keywords: ['laptop', 'máy tính'], icon: 'laptop' },
    { keywords: ['điện thoại', 'phone', 'smartphone'], icon: 'smartphone' },
    { keywords: ['màn hình', 'monitor', 'display'], icon: 'monitor' },
    { keywords: ['âm thanh', 'loa', 'tai nghe', 'audio'], icon: 'headphones' },
    { keywords: ['phụ kiện', 'bàn phím', 'chuột', 'sạc'], icon: 'keyboard' },
]

function getCategoryIconName(category) {
    const normalized = String(category || '').trim().toLowerCase()
    const matched = CATEGORY_ICON_RULES.find((rule) =>
        rule.keywords.some((keyword) => normalized.includes(keyword))
    )
    return matched ? matched.icon : 'layout-grid'
}

const TRUST_HIGHLIGHTS = [
    {
        icon: 'warehouse',
        title: 'Giao nhanh từ kho gần nhất',
        desc: 'Tự động điều phối từ 3 tổng kho TP.HCM, Hà Nội và Đà Nẵng.',
    },
    {
        icon: 'box',
        title: 'Tồn kho chính xác theo thời gian thực',
        desc: 'Tự động giữ chỗ tồn kho khi tạo đơn, tránh hết hàng đột ngột.',
    },
    {
        icon: 'shield',
        title: 'Bảo hành chính hãng 24 tháng',
        desc: 'Sản phẩm chính hãng, hỗ trợ đổi mới linh hoạt trong 7 ngày.',
    },
    {
        icon: 'message-circle',
        title: 'Hỗ trợ kỹ thuật trực tuyến',
        desc: 'Đội ngũ tư vấn và chăm sóc đơn hàng phản hồi nhanh mỗi ngày.',
    },
]

const TEAM_MEMBERS = [
    {
        name: 'Vũ Minh Sơn',
        role: 'Storefront, Giỏ hàng, Checkout & Inventory UI',
    },
    {
        name: 'Trần Hồ Duy Ân',
        role: 'Nghiệp vụ Đơn hàng, Thanh toán, UI & Frontend',
    },
    {
        name: 'Nguyễn Anh Quân',
        role: 'Thiết kế CSDL, PostgreSQL Transaction & Redis',
    },
    {
        name: 'Phạm Đức Thiện',
        role: 'Đảm bảo chất lượng (QA), Unit & Load Testing',
    },
]

function SectionHeader({ title }) {
    return (
        <div className="home-section__header">
            <h2>{title}</h2>
            <Link to="/products" className="home-section__link">
                Xem tất cả
                <LucideIcon name="arrow-right" size={16} />
            </Link>
        </div>
    )
}

function HomePage() {
    const location = useLocation()
    const { products } = useProducts()
    const [apiSlides, setApiSlides] = useState(null)

    useEffect(() => {
        if (location.hash !== '#video-showcase') return undefined
        const timer = window.setTimeout(() => {
            document.getElementById('video-showcase')?.scrollIntoView({ behavior: 'smooth' })
        }, 60)
        return () => window.clearTimeout(timer)
    }, [location.hash])

    const activeProducts = useMemo(
        () => products.filter((product) => (product.status ?? 'ACTIVE') === 'ACTIVE'),
        [products]
    )

    const fallbackSlides = useMemo(
        () => activeProducts.slice(0, FALLBACK_HERO_COUNT).map((product) => ({
            productId: product.id,
            name: product.name,
            category: product.category,
            description: product.description,
            imageUrl: product.imageUrl,
        })),
        [activeProducts]
    )

    const heroSlides = apiSlides ?? fallbackSlides

    useEffect(() => {
        const controller = new AbortController()

        async function loadSlides() {
            try {
                const data = await loadPublicFeaturedSlides({ signal: controller.signal })

                if (controller.signal.aborted) return

                const validSlides = Array.isArray(data?.slides) && data.slides.every(
                    (item) => Number.isSafeInteger(item?.productId)
                        && item.productId > 0
                        && typeof item.name === 'string'
                )

                if (!validSlides) {
                    throw new Error('API sản phẩm nổi bật trả dữ liệu không hợp lệ.')
                }

                setApiSlides(data.slides)
            } catch (error) {
                if (!controller.signal.aborted && import.meta.env.DEV) {
                    console.warn('Không tải được slide nổi bật từ API.', error)
                }
            }
        }

        void loadSlides()
        return () => controller.abort()
    }, [])

    const slideCount = heroSlides.length
    const hasLoop = slideCount > 1
    const [trackState, setTrackState] = useState(() => ({
        trackIndex: 1,
        progress: INITIAL_SLIDE_PROGRESS,
        instant: false,
    }))
    const [prevHeroSlides, setPrevHeroSlides] = useState(heroSlides)
    const [paused, setPaused] = useState(false)
    const snapTimerRef = useRef(null)
    const trackRef = useRef(null)

    if (prevHeroSlides !== heroSlides) {
        setPrevHeroSlides(heroSlides)
        setTrackState({
            trackIndex: 1,
            progress: INITIAL_SLIDE_PROGRESS,
            instant: true,
        })
    }

    const trackSlides = useMemo(() => {
        if (!hasLoop) return heroSlides
        return [heroSlides[slideCount - 1], ...heroSlides, heroSlides[0]]
    }, [heroSlides, hasLoop, slideCount])

    const rawTrackIndex = hasLoop ? trackState.trackIndex : 0
    const activeIndex = useMemo(() => {
        if (slideCount === 0) return 0
        if (!hasLoop) return 0
        if (rawTrackIndex <= 0) return slideCount - 1
        if (rawTrackIndex > slideCount) return 0
        return rawTrackIndex - 1
    }, [hasLoop, rawTrackIndex, slideCount])

    // Sau khi nhảy tức thì (từ clone về slide thật hoặc reset danh sách), ép reflow để khóa vị trí mới rồi mới bật lại transition.
    useEffect(() => {
        if (!trackState.instant) return undefined
        void trackRef.current?.offsetWidth
        let raf2 = 0
        const raf1 = window.requestAnimationFrame(() => {
            raf2 = window.requestAnimationFrame(() => {
                setTrackState((previous) =>
                    previous.instant ? { ...previous, instant: false } : previous
                )
            })
        })
        return () => {
            window.cancelAnimationFrame(raf1)
            if (raf2) window.cancelAnimationFrame(raf2)
        }
    }, [trackState.instant])

    const snapCloneIfNeeded = useCallback(
        (currentTrackIndex) => {
            if (!hasLoop) return
            if (currentTrackIndex !== 0 && currentTrackIndex !== slideCount + 1) return
            const targetIndex = currentTrackIndex === slideCount + 1 ? 1 : slideCount
            setTrackState((previous) => {
                if (previous.trackIndex !== currentTrackIndex) return previous
                return { ...previous, trackIndex: targetIndex, instant: true }
            })
        },
        [hasLoop, slideCount]
    )

    useEffect(() => {
        if (!hasLoop) return undefined
        if (rawTrackIndex !== 0 && rawTrackIndex !== slideCount + 1) return undefined

        snapTimerRef.current = window.setTimeout(() => {
            snapCloneIfNeeded(rawTrackIndex)
        }, SLIDE_TRANSITION_FALLBACK_MS)

        return () => {
            if (snapTimerRef.current) {
                window.clearTimeout(snapTimerRef.current)
                snapTimerRef.current = null
            }
        }
    }, [hasLoop, rawTrackIndex, slideCount, snapCloneIfNeeded])

    useEffect(() => {
        if (!hasLoop || paused) return undefined

        const timer = setInterval(() => {
            setTrackState((previous) => {
                // Đang trượt sang slide clone (đầu/cuối): chờ onTransitionEnd reset ngầm rồi mới đếm tiếp.
                if (previous.trackIndex <= 0 || previous.trackIndex >= slideCount + 1) {
                    return previous
                }

                const nextProgress = previous.progress + TICK_STEP

                if (nextProgress >= 100) {
                    return {
                        trackIndex: previous.trackIndex + 1,
                        progress: 0,
                        instant: false,
                    }
                }

                return {
                    ...previous,
                    progress: nextProgress,
                }
            })
        }, TICK_MS)

        return () => clearInterval(timer)
    }, [hasLoop, paused, slideCount])

    function goTo(index) {
        if (!hasLoop) return
        if (rawTrackIndex <= 0 || rawTrackIndex >= slideCount + 1) return

        // Từ slide cuối bấm về slide 1: trượt thẳng sang phải tới bản sao slide 1 để không tua ngược cả dãy.
        if (rawTrackIndex === slideCount && index === 0) {
            setTrackState({ trackIndex: slideCount + 1, progress: 0, instant: false })
            return
        }
        // Từ slide 1 bấm về slide cuối: trượt thẳng sang trái tới bản sao slide cuối.
        if (rawTrackIndex === 1 && index === slideCount - 1) {
            setTrackState({ trackIndex: 0, progress: 0, instant: false })
            return
        }

        setTrackState({
            trackIndex: index + 1,
            progress: 0,
            instant: false,
        })
    }

    function goRelative(delta) {
        if (!hasLoop) return
        if (rawTrackIndex <= 0 || rawTrackIndex >= slideCount + 1) return
        setTrackState((previous) => ({
            trackIndex: previous.trackIndex + delta,
            progress: 0,
            instant: false,
        }))
    }

    const featured = activeProducts.slice(0, FEATURED_COUNT)
    const explore = activeProducts.slice(
        FEATURED_COUNT,
        FEATURED_COUNT + EXPLORE_COUNT
    )
    const quickCategories = useMemo(() => {
        const counts = new Map()
        for (const product of activeProducts) {
            const name = product.category || 'Khác'
            counts.set(name, (counts.get(name) ?? 0) + 1)
        }
        return [...counts.entries()].map(([name, count]) => ({
            name,
            count,
            icon: getCategoryIconName(name),
        }))
    }, [activeProducts])

    function handleOpenLuckyWheel() {
        window.dispatchEvent(new Event('mw:open-lucky-wheel'))
    }

    return (
        <main className="home-page">
            {/* HERO FULL-BLEED */}
            <section
                className="home-hero"
                aria-roledescription="carousel"
                aria-label="Sản phẩm nổi bật"
                onMouseEnter={() => setPaused(true)}
                onMouseLeave={() => setPaused(false)}
                onFocus={() => setPaused(true)}
                onBlur={() => setPaused(false)}
            >
                {slideCount > 0 ? (
                    <div
                        ref={trackRef}
                        className={`home-hero__track${trackState.instant ? ' is-instant' : ''}`}
                        style={{ transform: `translateX(-${rawTrackIndex * 100}%)` }}
                        onTransitionEnd={(event) => {
                            if (event.target !== event.currentTarget) return
                            if (event.propertyName !== 'transform') return
                            snapCloneIfNeeded(rawTrackIndex)
                        }}
                    >
                        {trackSlides.map((slideItem, renderIndex) => {
                            const isVisibleSlide = renderIndex === rawTrackIndex
                            const realIndex = hasLoop
                                ? renderIndex === 0
                                    ? slideCount - 1
                                    : renderIndex > slideCount
                                      ? 0
                                      : renderIndex - 1
                                : 0
                            return (
                                <div
                                    className={`home-hero__slide home-hero__slide--tone-${realIndex % 5}`}
                                    key={`${slideItem.productId}-${renderIndex}`}
                                    aria-hidden={!isVisibleSlide}
                                >
                                    <div className="home-hero__slide-inner">
                                        <div className="home-hero__copy">
                                            {slideItem.category && (
                                                <p className="home-hero__eyebrow">
                                                    {slideItem.category}
                                                </p>
                                            )}
                                            <h1 className="home-hero__title">{slideItem.name}</h1>
                                            {slideItem.description && (
                                                <p className="home-hero__sub">
                                                    {slideItem.description}
                                                </p>
                                            )}
                                            <Link
                                                to={`/products/${slideItem.productId}`}
                                                className="home-hero__cta"
                                                tabIndex={isVisibleSlide ? 0 : -1}
                                            >
                                                Mua ngay
                                                <LucideIcon name="arrow-right" size={16} />
                                            </Link>
                                        </div>
                                        <div className="home-hero__media home-product-image">
                                            <ProductImage
                                                imageUrl={
                                                    slideItem.imageUrl ||
                                                    getProductVisual({
                                                        name: slideItem.name,
                                                        category: slideItem.category,
                                                    }).image
                                                }
                                                name={slideItem.name}
                                                loading="eager"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                ) : (
                    <div className="home-hero__slide">
                        <div className="home-hero__slide-inner">
                            <div className="home-hero__copy">
                                <p className="home-hero__eyebrow">Cửa hàng</p>
                                <h1 className="home-hero__title">
                                    Chào mừng bạn đến với cửa hàng
                                </h1>
                                <p className="home-hero__sub">
                                    Sản phẩm sẽ xuất hiện tại đây khi được thêm vào hệ thống.
                                </p>
                                <Link to="/products" className="home-hero__cta">
                                    Khám phá sản phẩm
                                    <LucideIcon name="arrow-right" size={16} />
                                </Link>
                            </div>
                        </div>
                    </div>
                )}

                {hasLoop && (
                    <div className="home-hero__controls">
                        <button
                            type="button"
                            className="home-hero__arrow is-prev"
                            onClick={() => goRelative(-1)}
                            aria-label="Slide trước"
                        >
                            <LucideIcon name="chevron-left" size={18} />
                        </button>
                        <button
                            type="button"
                            className="home-hero__arrow is-next"
                            onClick={() => goRelative(1)}
                            aria-label="Slide tiếp theo"
                        >
                            <LucideIcon name="chevron-right" size={18} />
                        </button>

                        <div className="home-hero__pager">
                            <span className="home-hero__counter">
                                {activeIndex + 1} / {slideCount}
                            </span>
                            <div className="home-hero__bars">
                                {heroSlides.map((item, index) => (
                                    <button
                                        key={item.productId}
                                        type="button"
                                        className="home-hero__bar"
                                        onClick={() => goTo(index)}
                                        aria-label={`Chuyển đến slide ${index + 1}`}
                                        aria-current={index === activeIndex}
                                    >
                                        <span
                                            style={{
                                                width:
                                                    index < activeIndex
                                                        ? '100%'
                                                        : index === activeIndex
                                                          ? `${trackState.progress}%`
                                                          : '0%',
                                            }}
                                        />
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </section>

            <div className="home-container">
                {/* DANH MỤC NHANH */}
                {quickCategories.length > 0 && (
                    <section className="home-categories" aria-label="Danh mục nhanh">
                        <div className="home-categories__list">
                            {quickCategories.map((cat) => (
                                <Link
                                    key={cat.name}
                                    to={`/products?category=${encodeURIComponent(cat.name)}`}
                                    className="home-category-pill"
                                >
                                    <span className="home-category-pill__icon" aria-hidden="true">
                                        <LucideIcon name={cat.icon} size={18} strokeWidth={1.75} />
                                    </span>
                                    <span className="home-category-pill__name">{cat.name}</span>
                                    <span className="home-category-pill__count">{cat.count}</span>
                                </Link>
                            ))}
                            <Link to="/products" className="home-category-pill home-category-pill--all">
                                <span className="home-category-pill__name">Tất cả sản phẩm</span>
                                <LucideIcon name="arrow-right" size={15} />
                            </Link>
                        </div>
                    </section>
                )}

                {/* SẢN PHẨM NỔI BẬT */}
                <section className="home-section" id="featured">
                    <SectionHeader title="Sản phẩm nổi bật" />
                    <div className="product-grid">
                        {featured.length === 0 ? (
                            <div className="store-empty">
                                <strong>Chưa có sản phẩm</strong>
                                Hiện chưa có sản phẩm nào đang kinh doanh.
                            </div>
                        ) : (
                            featured.map((product) => (
                                <ProductCard key={product.id} product={product} />
                            ))
                        )}
                    </div>
                </section>

                {/* VIDEO TRẢI NGHIỆM SẢN PHẨM */}
                <HomeVideoShowcase />
            </div>

            {/* BANNER ƯU ĐÃI VOUCHER TRÀN VIỀN */}
            <section className="home-promo" aria-label="Ưu đãi thành viên">
                <div className="home-container home-promo__inner">
                    <div className="home-promo__copy">
                        <span className="home-promo__badge">
                            <LucideIcon name="ticket" size={14} />
                            Ưu đãi thành viên
                        </span>
                        <h2 className="home-promo__title">
                            Quay vòng quay may mắn — nhận mã giảm giá đến 20%
                        </h2>
                        <p className="home-promo__desc">
                            Áp dụng trực tiếp khi thanh toán cho toàn bộ sản phẩm có sẵn tại 3 tổng kho.
                        </p>
                    </div>
                    <button
                        type="button"
                        className="home-promo__cta"
                        onClick={handleOpenLuckyWheel}
                    >
                        <span>Quay nhận mã ngay</span>
                        <LucideIcon name="arrow-right" size={16} />
                    </button>
                </div>
            </section>

            <div className="home-container">
                {/* KHÁM PHÁ THÊM (chỉ hiện khi còn sản phẩm khác) */}
                {explore.length > 0 && (
                    <section className="home-section" id="explore">
                        <SectionHeader title="Khám phá thêm" />
                        <div className="product-grid">
                            {explore.map((product) => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    </section>
                )}

                {/* THANH LỢI THẾ HỆ THỐNG ĐA KHO */}
                <section className="home-trust" aria-label="Lợi thế hệ thống đa kho">
                    <div className="home-trust__grid">
                        {TRUST_HIGHLIGHTS.map((item) => (
                            <div key={item.title} className="home-trust__card">
                                <span className="home-trust__icon" aria-hidden="true">
                                    <LucideIcon name={item.icon} size={20} strokeWidth={1.75} />
                                </span>
                                <h3 className="home-trust__title">{item.title}</h3>
                                <p className="home-trust__desc">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            <footer className="home-footer">
                <div className="home-container">
                    <div className="home-footer__grid">
                        <div className="home-footer__col">
                            <p className="home-footer__brand">Multi-Warehouse</p>
                            <p className="home-footer__about">
                                Hệ thống bán lẻ công nghệ &amp; kiểm soát tồn kho đa kho thời gian thực,
                                điều phối đơn hàng tối ưu từ 3 tổng kho toàn quốc.
                            </p>
                        </div>

                        <div className="home-footer__col">
                            <h3 className="home-footer__heading">Mua sắm</h3>
                            <ul className="home-footer__list">
                                <li><Link to="/products">Tất cả sản phẩm</Link></li>
                                <li><Link to="/#video-showcase">Video trải nghiệm</Link></li>
                                <li><Link to="/cart">Giỏ hàng</Link></li>
                                <li><Link to="/orders">Tra cứu &amp; lịch sử đơn hàng</Link></li>
                            </ul>
                        </div>

                        <div className="home-footer__col">
                            <h3 className="home-footer__heading">Hệ thống 3 tổng kho</h3>
                            <ul className="home-footer__list home-footer__list--static">
                                <li>Kho TP. Hồ Chí Minh · Miền Nam</li>
                                <li>Kho Hà Nội · Miền Bắc</li>
                                <li>Kho Đà Nẵng · Miền Trung</li>
                                <li>Làm việc: 08:00 – 21:00 hằng ngày</li>
                            </ul>
                        </div>

                        <div className="home-footer__col">
                            <h3 className="home-footer__heading">Hỗ trợ khách hàng</h3>
                            <ul className="home-footer__list">
                                <li><Link to="/contact">Liên hệ &amp; gửi yêu cầu hỗ trợ</Link></li>
                                <li>
                                    <a href="mailto:multiwarehousesystem@gmail.com">
                                        multiwarehousesystem@gmail.com
                                    </a>
                                </li>
                                <li><span className="home-footer__muted">Bảo hành chính hãng 24 tháng</span></li>
                                <li><span className="home-footer__muted">Đổi trả linh hoạt trong 7 ngày</span></li>
                            </ul>
                        </div>
                    </div>

                    <div className="home-footer__bottom">
                        <span>© {new Date().getFullYear()} Multi-Warehouse E-Commerce System.</span>
                        <span>Kiểm soát tồn kho đa kho · Đồng bộ thời gian thực</span>
                    </div>
                </div>
            </footer>

            {/* NHÓM 4 SINH VIÊN THỰC HIỆN DỰ ÁN */}
            <section className="home-team" aria-label="Đội ngũ thực hiện dự án">
                <div className="home-container">
                    <div className="home-team__grid">
                        <div className="home-team__info">
                            <p className="home-team__eyebrow">Dự án được thực hiện bởi</p>
                            <h2 className="home-team__title">4 SINH VIÊN</h2>
                            <p className="home-team__desc">
                                Nhóm 4 sinh viên đam mê công nghệ và sáng tạo, cùng nhau thiết kế
                                và phát triển hệ thống quản lý bán hàng đa kho Multi-Warehouse với
                                mong muốn mang lại giải pháp vận hành tinh gọn, hiện đại và tối ưu nhất.
                            </p>

                            <ul className="home-team__members">
                                {TEAM_MEMBERS.map((member) => (
                                    <li key={member.name} className="home-team__member">
                                        <span className="home-team__bullet" aria-hidden="true">•</span>
                                        <div>
                                            <strong className="home-team__member-name">
                                                {member.name}
                                            </strong>
                                            <span className="home-team__member-role">
                                                {member.role}
                                            </span>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <figure className="home-team__media">
                            <div className="home-team__photo-frame">
                                <img
                                    src="/images/team-candid.jpg"
                                    alt="Khoảnh khắc hậu trường lập trình của nhóm 4 sinh viên"
                                    loading="lazy"
                                />
                            </div>
                            <figcaption className="home-team__caption">
                                Candid moments of the team
                            </figcaption>
                        </figure>
                    </div>

                    <div className="home-team__bottom">
                        <span>© {new Date().getFullYear()} Multi-Warehouse. Tự hào được hoàn thiện bởi 4 Sinh viên.</span>
                    </div>
                </div>
            </section>
        </main>
    )
}

export default HomePage
