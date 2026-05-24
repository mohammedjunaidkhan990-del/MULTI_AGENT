export default function CircleProgress({ value = 0, max = 100, size = 100, stroke = 8, color = '#2D7DD2', label = '' }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(value / max, 1);
  const dash = pct * circ;

  return (
    <div className="circle-progress" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E9ECEF" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={color} strokeWidth={stroke}
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
        />
      </svg>
      <div className="circle-progress-label">
        <div className="circle-progress-value">{value}</div>
        {label && <div className="circle-progress-unit">{label}</div>}
      </div>
    </div>
  );
}
