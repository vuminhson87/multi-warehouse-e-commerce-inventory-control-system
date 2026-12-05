import { useEffect, useRef, useState } from 'react'

/**
 * Custom dropdown đồng bộ với giao diện quản trị (.mgmt-picker),
 * thay thế <select> gốc để luôn sổ xuống dưới gọn gàng.
 */
export default function MgmtPicker({
    id,
    options,
    value,
    onChange,
    ariaLabel,
    disabled = false,
    placeholder = 'Chọn...',
    triggerStyle,
    containerStyle,
    fixedMenu = false,
    searchable = false,
    searchPlaceholder = 'Tìm kiếm...',
}) {
    const [open, setOpen] = useState(false)
    const [query, setQuery] = useState('')
    const [menuPos, setMenuPos] = useState(null)
    const pickerRef = useRef(null)
    const triggerRef = useRef(null)
    const searchRef = useRef(null)
    const selected = options.find((opt) => String(opt.value) === String(value))

    const visibleOptions = searchable && query.trim()
        ? options.filter((opt) =>
            String(opt.label ?? '').toLowerCase().includes(query.trim().toLowerCase())
        )
        : options

    function closeMenu() {
        setOpen(false)
        setQuery('')
    }

    useEffect(() => {
        if (!open) return undefined
        const handleOutsideClick = (event) => {
            if (pickerRef.current && !pickerRef.current.contains(event.target)) {
                closeMenu()
            }
        }
        const handleEscape = (event) => {
            if (event.key === 'Escape') closeMenu()
        }
        const handleScrollOrResize = (event) => {
            if (!fixedMenu) return
            if (event?.type === 'scroll' && pickerRef.current?.contains(event.target)) {
                return
            }
            closeMenu()
        }
        document.addEventListener('mousedown', handleOutsideClick)
        document.addEventListener('keydown', handleEscape)
        if (fixedMenu) {
            window.addEventListener('scroll', handleScrollOrResize, true)
            window.addEventListener('resize', handleScrollOrResize)
        }
        return () => {
            document.removeEventListener('mousedown', handleOutsideClick)
            document.removeEventListener('keydown', handleEscape)
            if (fixedMenu) {
                window.removeEventListener('scroll', handleScrollOrResize, true)
                window.removeEventListener('resize', handleScrollOrResize)
            }
        }
    }, [open, fixedMenu])

    useEffect(() => {
        if (open && searchable) {
            searchRef.current?.focus()
        }
    }, [open, searchable])

    function handleToggle() {
        if (open) {
            closeMenu()
            return
        }
        if (triggerRef.current) {
            const rect = triggerRef.current.getBoundingClientRect()
            const rawZoom = Number.parseFloat(getComputedStyle(document.documentElement).zoom)
            const zoom = Number.isFinite(rawZoom) && rawZoom > 0 ? rawZoom : 1
            const rectTop = rect.top / zoom
            const rectBottom = rect.bottom / zoom
            const rectLeft = rect.left / zoom
            const rectWidth = rect.width / zoom
            const viewportHeight = window.innerHeight / zoom
            const estimatedMenuHeight = searchable ? 245 : 195
            const spaceBelow = viewportHeight - rectBottom
            const openUp = spaceBelow < estimatedMenuHeight && rectTop > spaceBelow

            if (fixedMenu) {
                setMenuPos(
                    openUp
                        ? {
                            position: 'fixed',
                            bottom: viewportHeight - rectTop + 4,
                            top: 'auto',
                            left: rectLeft,
                            width: rectWidth,
                            right: 'auto',
                        }
                        : {
                            position: 'fixed',
                            top: rectBottom + 4,
                            left: rectLeft,
                            width: rectWidth,
                            right: 'auto',
                        }
                )
            } else {
                setMenuPos(
                    openUp
                        ? { top: 'auto', bottom: 'calc(100% + 4px)' }
                        : null
                )
            }
        }
        setOpen(true)
    }

    return (
        <div className="mgmt-picker" style={containerStyle} ref={pickerRef}>
            <button
                ref={triggerRef}
                id={id}
                type="button"
                className="mgmt-picker__trigger"
                style={triggerStyle}
                disabled={disabled}
                aria-label={ariaLabel}
                aria-haspopup="listbox"
                aria-expanded={open}
                onClick={handleToggle}
            >
                <span
                    className="mgmt-picker__label"
                    style={!selected ? { color: '#737373' } : undefined}
                >
                    {selected?.label ?? placeholder}
                </span>
                <span aria-hidden="true" style={{ fontSize: 10, color: '#737373' }}>
                    {open ? '▲' : '▼'}
                </span>
            </button>

            {open && (
                <div
                    className="mgmt-picker__menu"
                    style={menuPos ?? undefined}
                    role="listbox"
                    aria-label={ariaLabel}
                >
                    {searchable && (
                        <div className="mgmt-picker__search-wrap">
                            <input
                                ref={searchRef}
                                type="text"
                                className="mgmt-picker__search"
                                placeholder={searchPlaceholder}
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                            />
                        </div>
                    )}
                    <div className="mgmt-picker__list">
                        {visibleOptions.length > 0 ? (
                            visibleOptions.map((opt) => {
                                const isSelected = String(opt.value) === String(value)
                                return (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        role="option"
                                        disabled={Boolean(opt.disabled)}
                                        aria-selected={isSelected}
                                        className={`mgmt-picker__item${isSelected ? ' is-selected' : ''}`}
                                        onClick={() => {
                                            if (opt.disabled) return
                                            onChange(opt.value)
                                            closeMenu()
                                        }}
                                    >
                                        {opt.label}
                                    </button>
                                )
                            })
                        ) : (
                            <div className="mgmt-picker__empty">
                                Không có lựa chọn phù hợp.
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
