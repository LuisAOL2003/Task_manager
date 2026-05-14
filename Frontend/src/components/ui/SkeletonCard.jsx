export default function SkeletonCard() {
  return (
    <div
      className="task-card"
      aria-hidden="true"
      style={{ marginBottom: "10px" }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px", marginBottom: "10px" }}>
        <div className="skeleton" style={{ width: "55%", height: "18px" }} />
        <div className="skeleton" style={{ width: "80px", height: "20px", borderRadius: "99px" }} />
      </div>
      <div className="skeleton" style={{ width: "80%", height: "13px", marginBottom: "6px" }} />
      <div className="skeleton" style={{ width: "50%", height: "13px", marginBottom: "14px" }} />
      <div style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
        <div className="skeleton" style={{ width: "52px", height: "20px", borderRadius: "6px" }} />
        <div className="skeleton" style={{ width: "70px", height: "20px", borderRadius: "20px" }} />
        <div className="skeleton" style={{ width: "60px", height: "20px", borderRadius: "20px" }} />
      </div>
      <div style={{ borderTop: "0.5px solid #eef0f6", paddingTop: "10px", display: "flex", justifyContent: "space-between" }}>
        <div className="skeleton" style={{ width: "120px", height: "30px", borderRadius: "8px" }} />
        <div className="skeleton" style={{ width: "80px", height: "30px", borderRadius: "8px" }} />
      </div>
    </div>
  );
}
