import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useProducts } from '../context/ProductContext'
import { loadProductAvailability } from '../services/productApi'
import { VIDEO_SHOWCASE_ITEMS, extractYouTubeId } from '../data/videoShowcase'
import { formatPrice } from '../utils/format'
import { getProductVisual } from '../utils/productVisuals'
import ProductImage from './ProductImage'
import LucideIcon from './LucideIcon'
import './HomeVideoShowcase.css'

const DEFAULT_WAREHOUSES = [
    { id: 1, name: 'Kho TP. Hồ Chí Minh', available: 0 },
    { id: 2, name: 'Kho Hà Nội', available: 0 },
    { id: 3, name: 'Kho Đà Nẵng', available: 0 },
]

function HomeVideoShowcase() {
    const { products } = useProducts()
    const [activeIdx, setActiveIdx] = useState(0)
    const [isPlaying, setIsPlaying] = useState(false)
    const [availabilityMap, setAvailabilityMap] = useState({})
    const [warehousesMeta, setWarehousesMeta] = useState(DEFAULT_WAREHOUSES)

    // Gắn thông tin thật (tên, giá, ảnh) từ danh sách sản phẩm trong DB nếu có.
    const items = useMemo(() => {
        const byId = new Map(products.map((p) => [Number(p.id), p]))
        return VIDEO_SHOWCASE_ITEMS.map((item) => {
            const matched = byId.get(Number(item.productId))
            const name = matched?.name ?? item.fallbackName
            const category = matched?.category ?? item.fallbackCategory
            const price = matched?.price ?? item.fallbackPrice
            const imageUrl =
                matched?.imageUrl ||
                item.fallbackImage ||
                getProductVisual({ name, category }).image

            return {
                ...item,
                productId: matched?.id ?? item.productId,
                name,
                category,
                price,
                imageUrl,
                youtubeId: extractYouTubeId(item.youtubeUrl),
            }
        })
    }, [products])

    const productIdsKey = useMemo(
        () => items.map((i) => i.productId).join(','),
        [items]
    )

    // Tải tồn kho trực tuyến theo 3 tổng kho từ API công khai /api/products/availability.
    useEffect(() => {
        const ids = productIdsKey
            .split(',')
            .map(Number)
            .filter((id) => Number.isSafeInteger(id) && id > 0)
        if (!ids.length) return undefined

        const controller = new AbortController()
        loadProductAvailability(ids, controller.signal)
            .then((data) => {
                if (controller.signal.aborted) return
                if (Array.isArray(data?.warehouses) && data.warehouses.length > 0) {
                    setWarehousesMeta(data.warehouses)
                }
                const nextMap = {}
                for (const row of data?.items ?? []) {
                    const pid = Number(row.productId)
                    if (!nextMap[pid]) nextMap[pid] = []
                    nextMap[pid].push({
                        warehouseId: Number(row.warehouseId),
                        available: Number(row.available ?? 0),
                    })
                }
                setAvailabilityMap(nextMap)
            })
            .catch(() => {})

        return () => controller.abort()
    }, [productIdsKey])

    const activeItem = items[activeIdx] ?? items[0]
    const nextIdx = (activeIdx + 1) % items.length
    const nextItem = items[nextIdx] ?? items[0]

    const warehouseStocks = useMemo(() => {
        const rows = availabilityMap[Number(activeItem.productId)] ?? []
        const byWarehouse = new Map(rows.map((r) => [Number(r.warehouseId), Number(r.available ?? 0)]))
        const list = warehousesMeta.map((wh) => ({
            id: wh.id,
            name: wh.name,
            available: byWarehouse.get(Number(wh.id)) ?? 0,
        }))
        const maxStock = Math.max(1, ...list.map((item) => item.available))
        const topWarehouseId = list.reduce(
            (best, curr) => (curr.available > best.available ? curr : best),
            list[0] ?? { id: null, available: -1 }
        ).id

        return list.map((wh) => ({
            ...wh,
            percent: Math.round((wh.available / maxStock) * 100),
            isTop: wh.id === topWarehouseId && wh.available > 0,
        }))
    }, [availabilityMap, activeItem.productId, warehousesMeta])

    function selectVideo(index, autoPlay = true) {
        setActiveIdx(index)
        setIsPlaying(autoPlay)
    }

    function handleThumbError(event, youtubeId) {
        const img = event.currentTarget
        if (img.dataset.fallbackApplied === '1' || !youtubeId) return
        img.dataset.fallbackApplied = '1'
        img.src = `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`
    }

    const embedSrc = activeItem.youtubeId
        ? `https://www.youtube-nocookie.com/embed/${activeItem.youtubeId}?autoplay=1&rel=0&modestbranding=1`
        : ''
    const activePosterUrl = activeItem.youtubeId
        ? `https://i.ytimg.com/vi/${activeItem.youtubeId}/maxresdefault.jpg`
        : ''
    const nextPosterUrl = nextItem.youtubeId
        ? `https://i.ytimg.com/vi/${nextItem.youtubeId}/hqdefault.jpg`
        : ''

    return (
        <section
            className="home-section hvs-section"
            id="video-showcase"
            aria-label="Video trải nghiệm sản phẩm"
        >
            <div className="home-section__header">
                <h2>Video trải nghiệm sản phẩm</h2>
                <div className="hvs-tabs" role="tablist" aria-label="Chọn video sản phẩm">
                    {items.map((item, idx) => (
                        <button
                            key={item.id}
                            type="button"
                            role="tab"
                            aria-selected={idx === activeIdx}
                            className={`hvs-tab${idx === activeIdx ? ' is-active' : ''}`}
                            onClick={() => selectVideo(idx, isPlaying)}
                        >
                            {item.name}
                        </button>
                    ))}
                </div>
            </div>

            <div className="hvs-bento">
                {/* KHỐI TRÁI LỚN: VIDEO STUDIO SHOWCASE */}
                <div className="hvs-main">
                    {isPlaying && embedSrc ? (
                        <div className="hvs-player-wrap">
                            <iframe
                                key={activeItem.youtubeId}
                                className="hvs-iframe"
                                src={embedSrc}
                                title={`Video giới thiệu ${activeItem.name}`}
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                allowFullScreen
                            />
                            <div className="hvs-playing-bar">
                                <div className="hvs-playing-product">
                                    <span className="hvs-playing-dot" aria-hidden="true" />
                                    <span className="hvs-playing-name">{activeItem.name}</span>
                                    <span className="hvs-playing-price">
                                        {formatPrice(activeItem.price)}
                                    </span>
                                </div>
                                <div className="hvs-playing-actions">
                                    <Link
                                        to={`/products/${activeItem.productId}`}
                                        className="hvs-pill-btn"
                                    >
                                        Xem nhanh
                                    </Link>
                                    <button
                                        type="button"
                                        className="hvs-close-btn"
                                        onClick={() => setIsPlaying(false)}
                                        aria-label="Đóng trình phát video"
                                    >
                                        <LucideIcon name="x" size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="hvs-stage">
                            {activePosterUrl && (
                                <img
                                    key={activePosterUrl}
                                    className="hvs-stage__poster"
                                    src={activePosterUrl}
                                    alt=""
                                    aria-hidden="true"
                                    loading="lazy"
                                    onError={(e) => handleThumbError(e, activeItem.youtubeId)}
                                />
                            )}
                            <div className="hvs-stage__scrim" aria-hidden="true" />
                            <div className="hvs-stage__glow" aria-hidden="true" />

                            <div className="hvs-stage__top">
                                <span className="hvs-badge">
                                    <span className="hvs-badge__dot" aria-hidden="true" />
                                    {activeItem.badge}
                                </span>
                                <span className="hvs-counter">
                                    {activeIdx + 1} / {items.length}
                                </span>
                            </div>

                            <div className="hvs-stage__copy">
                                <p className="hvs-eyebrow">{activeItem.eyebrow}</p>
                                <h3 className="hvs-title">{activeItem.title}</h3>
                                <p className="hvs-subtitle">{activeItem.subtitle}</p>

                                <button
                                    type="button"
                                    className="hvs-play-cta"
                                    onClick={() => setIsPlaying(true)}
                                >
                                    <span className="hvs-play-cta__icon" aria-hidden="true">
                                        <LucideIcon name="play" size={15} fill="currentColor" />
                                    </span>
                                    <span>Phát video trải nghiệm</span>
                                </button>
                            </div>

                            <div className="hvs-floating-card">
                                <div className="hvs-floating-card__thumb">
                                    <ProductImage
                                        imageUrl={activeItem.imageUrl}
                                        name={activeItem.name}
                                        loading="lazy"
                                    />
                                </div>
                                <div className="hvs-floating-card__info">
                                    <span className="hvs-floating-card__label">
                                        Đang giới thiệu trong video
                                    </span>
                                    <div className="hvs-floating-card__row">
                                        <strong>{activeItem.name}</strong>
                                        <span className="hvs-floating-card__price">
                                            {formatPrice(activeItem.price)}
                                        </span>
                                    </div>
                                </div>
                                <Link
                                    to={`/products/${activeItem.productId}`}
                                    className="hvs-pill-btn"
                                >
                                    Xem nhanh
                                </Link>
                            </div>
                        </div>
                    )}
                </div>

                {/* CỘT PHẢI: VIDEO TIẾP THEO + TỒN KHO 3 TỔNG KHO */}
                <div className="hvs-side">
                    <button
                        type="button"
                        className="hvs-next-card"
                        onClick={() => selectVideo(nextIdx, true)}
                        aria-label={`Phát video ${nextItem.name}`}
                    >
                        <div className="hvs-next-card__bg" aria-hidden="true">
                            {nextPosterUrl && (
                                <img
                                    src={nextPosterUrl}
                                    alt=""
                                    loading="lazy"
                                />
                            )}
                        </div>
                        <div className="hvs-next-card__scrim" aria-hidden="true" />

                        <div className="hvs-next-card__top">
                            <span className="hvs-badge hvs-badge--compact">
                                <LucideIcon name="play-circle" size={13} />
                                {nextItem.shortBadge}
                            </span>
                            <span className="hvs-next-card__play" aria-hidden="true">
                                <LucideIcon name="play" size={16} fill="currentColor" />
                            </span>
                        </div>

                        <div className="hvs-next-card__bottom">
                            <p className="hvs-next-card__eyebrow">{nextItem.eyebrow}</p>
                            <h3 className="hvs-next-card__name">{nextItem.name}</h3>
                            <div className="hvs-next-card__meta">
                                <span className="hvs-next-card__price">
                                    {formatPrice(nextItem.price)}
                                </span>
                                <span className="hvs-next-card__cta">
                                    Xem video trên tay
                                    <LucideIcon name="arrow-up-right" size={14} />
                                </span>
                            </div>
                        </div>
                    </button>

                    <div className="hvs-stock-card">
                        <div className="hvs-stock-card__head">
                            <div>
                                <p className="hvs-stock-card__eyebrow">TỒN KHO TRỰC TUYẾN</p>
                                <h3 className="hvs-stock-card__title">
                                    Phân bổ {warehouseStocks.length} tổng kho
                                </h3>
                            </div>
                            <span className="hvs-live-pill">
                                <span className="hvs-live-pill__dot" aria-hidden="true" />
                                Live
                            </span>
                        </div>

                        <p className="hvs-stock-card__product">
                            Sản phẩm: <strong>{activeItem.name}</strong>
                        </p>

                        <ul className="hvs-stock-list">
                            {warehouseStocks.map((wh) => (
                                <li
                                    key={wh.id}
                                    className={`hvs-stock-item${wh.isTop ? ' is-top' : ''}`}
                                >
                                    <div className="hvs-stock-item__row">
                                        <span className="hvs-stock-item__name">
                                            <span
                                                className="hvs-stock-item__dot"
                                                aria-hidden="true"
                                            />
                                            {wh.name}
                                        </span>
                                        <strong className="hvs-stock-item__qty">
                                            {wh.available} sp
                                        </strong>
                                    </div>
                                    <div className="hvs-stock-bar">
                                        <span
                                            className="hvs-stock-bar__fill"
                                            style={{ width: `${wh.percent}%` }}
                                        />
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default HomeVideoShowcase
