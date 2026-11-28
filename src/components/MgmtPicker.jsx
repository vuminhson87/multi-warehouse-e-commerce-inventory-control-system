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
}) {
    const [open, setOpen] = useState(false)
    const pickerRef = useRef(null)
    const selected = options.find((opt) => String(opt.value) === String(value))

    useEffect(() => {
        if (!open) return undefined
        const handleOutsideClick = (event) => {
            if (pickerRef.current && !pickerRef.current.contains(event.target)) {
                setOpen(false)
            }
        }
        const handleEscape = (event) => {
            if (event.key === 'Escape') setOpen(false)
        }
        document.addEventListener('mousedown', handleOutsideClick)
        document.addEventListener('keydown', handleEscape)
        return () => {
            document.removeEventListener('mousedown', handleOutsideClick)
            document.removeEventListener('keydown', handleEscape)
        }
    }, [open])

    return (
        <div className="mgmt-picker" style={containerStyle} ref={pickerRef}>
            <button
                id={id}
                type="button"
                className="mgmt-picker__trigger"
                style={triggerStyle}
                disabled={disabled}
                aria-label={ariaLabel}
                aria-haspopup="listbox"
                aria-expanded={open}
                onClick={() => setOpen((prev) => !prev)}
            >
                <span className="mgmt-picker__label">
                    {selected?.label ?? placeholder}
                </span>
                <span aria-hidden="true" style={{ fontSize: 10, color: '#737373' }}>
                    {open ? '▲' : '▼'}
                </span>
            </button>

            {open && (
                <div className="mgmt-picker__menu" role="listbox" aria-label={ariaLabel}>
                    <div className="mgmt-picker__list">
                        {options.map((opt) => {
                            const isSelected = String(opt.value) === String(value)
                            return (
                                <button
                                    key={opt.value}
                                    type="button"
                                    role="option"
                                    aria-selected={isSelected}
                                    className={`mgmt-picker__item${isSelected ? ' is-selected' : ''}`}
                                    onClick={() => {
                                        onChange(opt.value)
                                        setOpen(false)
                                    }}
                                >
                                    {opt.label}
                                </button>
                            )
                        })}
                    </div>
                </div>
            )}
        </div>
    )
}
