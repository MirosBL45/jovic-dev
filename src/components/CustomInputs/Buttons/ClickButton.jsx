"use client";

function ClickButton({ children, onClick, title, buttonStyle, disabled, type }) {
  // by default it has button class if nothing declared
  const combinedStyles = `${buttonStyle || "button buttonContact"} ${
    disabled ? "disabledButton" : ""
  }`;

  return (
    <button
      type={type}
      title={title}
      onClick={onClick}
      className={combinedStyles}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

export default ClickButton;
