export const STATUS_CONFIG = {
  pending: {
    label: "Pendiente",
    badgeClass: "badge-status badge-status-pending",
    selectClass: "",
  },
  in_progress: {
    label: "En progreso",
    badgeClass: "badge-status badge-status-in_progress",
    selectClass: "",
  },
  done: {
    label: "Completada",
    badgeClass: "badge-status badge-status-done",
    selectClass: "",
  },
};

export const PRIORITY_CONFIG = {
  low: {
    label: "Baja",
    badgeClass: "badge-priority badge-priority-low",
    icon: (
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
        <path d="M7 17V7M12 17V11M17 17v-3"/>
      </svg>
    ),
  },
  medium: {
    label: "Media",
    badgeClass: "badge-priority badge-priority-medium",
    icon: (
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
        <path d="M7 17V10M12 17V7M17 17V10"/>
      </svg>
    ),
  },
  high: {
    label: "Alta",
    badgeClass: "badge-priority badge-priority-high",
    icon: (
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
        <path d="M7 17V4M12 17V4M17 17V4"/>
      </svg>
    ),
  },
};

export const STATUS_OPTIONS = Object.entries(STATUS_CONFIG).map(
  ([value, { label }]) => ({ value, label })
);

export const PRIORITY_OPTIONS = Object.entries(PRIORITY_CONFIG).map(
  ([value, { label }]) => ({ value, label })
);

export const FILTER_TABS = [
  { value: "",            label: "Todas" },
  { value: "pending",     label: "Pendientes" },
  { value: "in_progress", label: "En progreso" },
  { value: "done",        label: "Completadas" },
];
