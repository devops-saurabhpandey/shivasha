import React from "react";
import "./components.css";

/**
 * SGDS primitives are intentionally framework-light React components.
 * They use prefixed class names and do not alter existing app styles globally.
 */

export function Button({
  children,
  variant = "primary",
  size = "default",
  type = "button",
  disabled = false,
  loading = false,
  className = "",
  ...props
}) {
  const classes = ["sgds-button", `sgds-button--${variant}`, `sgds-button--${size}`, className]
    .filter(Boolean).join(" ");
  return (
    <button
      {...props}
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
    >
      {loading ? <span className="sgds-button__spinner" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}

export function TextField({
  id,
  label,
  hint,
  error,
  className = "",
  ...props
}) {
  const inputId = id || props.name;
  const hintId = hint && inputId ? `${inputId}-hint` : undefined;
  const errorId = error && inputId ? `${inputId}-error` : undefined;
  const describedBy = [props["aria-describedby"], hintId, errorId].filter(Boolean).join(" ") || undefined;
  return (
    <div className={["sgds-field", className].filter(Boolean).join(" ")}>
      {label ? <label className="sgds-field__label" htmlFor={inputId}>{label}</label> : null}
      <input
        {...props}
        id={inputId}
        className="sgds-input"
        aria-invalid={error ? "true" : props["aria-invalid"]}
        aria-describedby={describedBy}
      />
      {hint ? <small className="sgds-field__hint" id={hintId}>{hint}</small> : null}
      {error ? <small className="sgds-field__error" id={errorId} role="alert">{error}</small> : null}
    </div>
  );
}

export function Card({ title, description, actions, children, className = "", ...props }) {
  return (
    <section {...props} className={["sgds-card", className].filter(Boolean).join(" ")}>
      {(title || description || actions) ? (
        <header className="sgds-card__header">
          <div>
            {title ? <h2 className="sgds-card__title">{title}</h2> : null}
            {description ? <p className="sgds-card__description">{description}</p> : null}
          </div>
          {actions ? <div className="sgds-card__actions">{actions}</div> : null}
        </header>
      ) : null}
      <div className="sgds-card__body">{children}</div>
    </section>
  );
}

const badgeVariants = new Set(["neutral", "success", "warning", "danger", "info"]);
export function Badge({ children, variant = "neutral", className = "", ...props }) {
  const safeVariant = badgeVariants.has(variant) ? variant : "neutral";
  return (
    <span {...props} className={["sgds-badge", `sgds-badge--${safeVariant}`, className].filter(Boolean).join(" ")}>
      {children}
    </span>
  );
}

const alertRoles = { success: "status", info: "status", warning: "alert", danger: "alert" };
export function Alert({ title, children, variant = "info", className = "", ...props }) {
  const safeVariant = alertRoles[variant] ? variant : "info";
  return (
    <div {...props} className={["sgds-alert", `sgds-alert--${safeVariant}`, className].filter(Boolean).join(" ")} role={alertRoles[safeVariant]}>
      {title ? <strong className="sgds-alert__title">{title}</strong> : null}
      <div>{children}</div>
    </div>
  );
}

export function DataTable({ columns = [], rows = [], getRowKey, emptyMessage = "No records found", caption }) {
  return (
    <div className="sgds-table-wrap">
      <table className="sgds-table">
        {caption ? <caption>{caption}</caption> : null}
        <thead>
          <tr>{columns.map((column) => <th key={column.key} scope="col">{column.header}</th>)}</tr>
        </thead>
        <tbody>
          {rows.length ? rows.map((row, rowIndex) => (
            <tr key={getRowKey ? getRowKey(row, rowIndex) : row.id ?? rowIndex}>
              {columns.map((column) => (
                <td key={column.key}>
                  {typeof column.render === "function" ? column.render(row, rowIndex) : row[column.key]}
                </td>
              ))}
            </tr>
          )) : (
            <tr><td className="sgds-table__empty" colSpan={Math.max(columns.length, 1)}>{emptyMessage}</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
