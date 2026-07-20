import "./Input.css";

const Input = ({
  type = "text",
  name,
  value,
  onChange,
  placeholder,
  icon,
  rightIcon,
  onRightIconClick,
}) => {
  return (
    <div className="custom-input-group">

      {icon && (
        <span className="input-icon">
          {icon}
        </span>
      )}

      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
      />

      {rightIcon && (
        <span
          className="right-icon"
          onClick={onRightIconClick}
        >
          {rightIcon}
        </span>
      )}

    </div>
  );
};

export default Input;