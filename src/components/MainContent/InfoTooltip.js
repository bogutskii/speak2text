import React, { useState } from "react";

const InfoTooltip = ({ items, className = "", ariaLabel, children }) => {
  const [isPinned, setIsPinned] = useState(false);
  const contentItems = (Array.isArray(items) ? items : [items]).filter(Boolean);

  if (contentItems.length === 0 && !children) {
    return null;
  }

  return (
    <button
      type="button"
      className={`info-tooltip ${isPinned ? "is-open" : ""} ${className}`}
      aria-label={ariaLabel || contentItems.filter((item) => typeof item === "string").join(" ")}
      aria-expanded={isPinned}
      onClick={(event) => {
        event.stopPropagation();
        setIsPinned((currentValue) => !currentValue);
      }}
      onBlur={() => setIsPinned(false)}
      onMouseDown={(event) => event.stopPropagation()}
    >
      <span className="info-tooltip-icon" aria-hidden="true">
        i
      </span>
      <span
        className="info-tooltip-content"
        role="tooltip"
        onClick={(event) => event.stopPropagation()}
      >
        {contentItems.map((item, index) => (
          <span className="info-tooltip-line" key={index}>
            {item}
          </span>
        ))}
        {children}
      </span>
    </button>
  );
};

export default InfoTooltip;
