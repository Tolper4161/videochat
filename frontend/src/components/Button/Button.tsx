import type React from 'react';
import './Button.css';

interface IButton {
    className?: string;
    type?: "button" | "submit" | "reset";
    background?: string;
    icon?: string;
    onClick?: React.MouseEventHandler<HTMLButtonElement>;
    children: React.ReactNode;
}

const Button = ({ className="", type="button", background="blue-bg", icon="", onClick, children } : IButton) => {


    return (
        <button
            className={ `btn ${ icon ? "icon " + icon : "" } ${ background } ${ className }` }
            type={ type }
            onClick={ onClick }
        >
            { children }
        </button>
    );
};

export default Button;
