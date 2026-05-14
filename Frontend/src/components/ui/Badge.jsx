import { STATUS_CONFIG } from "../../utils/constants.jsx";

export default function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status];
  if (!config) return null;
  return (
    <span className={config.badgeClass}>
      {config.label}
    </span>
  );
}
