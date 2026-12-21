const PATHS = { left: "M15 5l-7 7 7 7", right: "M9 5l7 7-7 7", up: "M5 15l7-7 7 7", down: "M5 9l7 7 7-7" };

export default function PanelButton({ direction, label, onClick }) {
    return (
    <button className="icon-btn" title={label} aria-label={label} onClick={onClick}>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path d={PATHS[direction]} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    </button>
    );
}