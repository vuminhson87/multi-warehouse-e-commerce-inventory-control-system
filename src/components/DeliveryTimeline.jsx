import { formatDateTime, getDeliveryStageLabel } from '../constants/order'
import './DeliveryTimeline.css'

// Chỉ làm sáng xanh 2 đầu chấm của chặng hiện tại (mốc mới nhất và mốc liền trước đó).
function DeliveryTimeline({
    events = [],
    compact = false,
    emptyText = 'Chưa có mốc vận chuyển bổ sung.',
    emptyClassName = '',
}) {
    const reversedEvents = [...events].reverse()

    if (reversedEvents.length === 0) {
        return <p className={emptyClassName} style={{ marginTop: 0 }}>{emptyText}</p>
    }

    return (
        <ol className={`delivery-timeline${compact ? ' delivery-timeline--compact' : ''}`}>
            {reversedEvents.map((ev, index) => {
                const isLatest = index === 0
                const isLit = index <= 1
                const hasNext = index < reversedEvents.length - 1
                const isSegmentActive = index === 0 && hasNext

                return (
                    <li
                        key={ev.id ?? `${ev.stage}-${index}`}
                        className={[
                            'delivery-timeline__item',
                            isLit ? 'delivery-timeline__item--lit' : '',
                            isLatest ? 'delivery-timeline__item--latest' : '',
                            isSegmentActive ? 'delivery-timeline__item--segment-active' : '',
                        ]
                            .filter(Boolean)
                            .join(' ')}
                    >
                        {hasNext && <span aria-hidden="true" className="delivery-timeline__line" />}
                        {isLit && <span aria-hidden="true" className="delivery-timeline__pulse" />}
                        <span aria-hidden="true" className="delivery-timeline__dot" />

                        <div className="delivery-timeline__head">
                            <span className="delivery-timeline__title">
                                {getDeliveryStageLabel(ev.stage)}
                            </span>
                            <span className="delivery-timeline__time">
                                {formatDateTime(ev.createdAt)}
                            </span>
                        </div>

                        {ev.note && <p className="delivery-timeline__note">{ev.note}</p>}

                        {(ev.location || ev.trackingCode) && (
                            <p className="delivery-timeline__meta">
                                {ev.location ? `Địa điểm: ${ev.location}` : ''}
                                {ev.location && ev.trackingCode ? ' · ' : ''}
                                {ev.trackingCode ? `Mã vận đơn: ${ev.trackingCode}` : ''}
                            </p>
                        )}
                    </li>
                )
            })}
        </ol>
    )
}

export default DeliveryTimeline
