const labels = [
  ['FIRST NOTE', '12%', '17%'],
  ['DISTANT LIGHT', '68%', '15%'],
  ['SOFT RETURN', '47%', '47%'],
];

export function ConstellationLabels() {
  return (
    <div className="constellation-labels" aria-hidden="true">
      {labels.map(([label, left, top]) => (
        <span key={label} style={{ left, top }}>
          {label}
        </span>
      ))}
    </div>
  );
}
