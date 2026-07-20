import "./Button.css";

const Button = ({
  children,
  icon,
  type = "button",
  onClick,
  className = "",
  variant = "primary",
  disabled = false,
}) => {
  return (
    <button
      type={type}
      className={`custom-btn ${variant} ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {icon && <span className="btn-icon">{icon}</span>}
      {children}
    </button>
  );
};

export default Button;