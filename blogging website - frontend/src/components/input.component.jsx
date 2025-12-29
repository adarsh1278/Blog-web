import { useState } from "react";

const InputBox = ({ name, type, id, value, placeholder, icon, disabled = false }) => {

    const [passwordVisible, setPasswordVisible] = useState(false);

    return (
        <div className="auth-input-wrapper">
            <i className={"fi " + icon + " auth-input-icon"}></i>
            <input
                name={name}
                type={type == "password" ? passwordVisible ? "text" : "password" : type}
                placeholder={placeholder}
                defaultValue={value}
                id={id}
                className="auth-input"
                disabled={disabled}
            />
            {
                type == "password" ?
                    <i className={"fi fi-rr-eye" + (!passwordVisible ? "-crossed" : "") + " auth-input-toggle"}
                        onClick={() => setPasswordVisible(currentVal => !currentVal)}
                    ></i>
                    : ""
            }
        </div>
    )
}

export default InputBox;
