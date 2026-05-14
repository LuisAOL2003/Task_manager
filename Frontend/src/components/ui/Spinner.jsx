export default function Spinner({ label = "Cargando…", size = "md" }) {
  const dim = size === "sm" ? "14px" : "20px";
  const border = size === "sm" ? "1.5px" : "2px";
  return (
    <span
      role="status"
      aria-label={label}
      style={{
        display: "inline-block",
        width: dim,
        height: dim,
        border: `${border} solid rgba(0,0,0,0.12)`,
        borderTopColor: "currentColor",
        borderRadius: "50%",
        animation: "spin 0.7s linear infinite",
      }}
    />
  );
}
