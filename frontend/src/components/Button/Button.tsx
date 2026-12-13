import type React from 'react';
import './Button.css';

interface ButtonProps {
    className?: string;
    type?: "button" | "submit" | "reset";
    background?: string;
    icon?: string;
    onClick?: React.MouseEventHandler<HTMLButtonElement>;
    children: React.ReactNode;
    disabled?: boolean;
}

const Button = ({
    className="",
    type="button",
    background="blue-bg",
    icon="",
    onClick,
    children,
    disabled=false
} : ButtonProps) => {

    return (
        <button
            className={ `btn ${ icon ? "icon " + icon : "" } ${ background } ${ className }` }
            type={ type }
            onClick={ onClick }
            disabled={ disabled }
        >
            { children }
        </button>
    );
};

export default Button;
