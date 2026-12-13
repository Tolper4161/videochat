import "./ButtonLink.css";

interface ButtonLinkProps {
    className?: string,
    onClick?: (...args: any[]) => void;
    children: React.ReactNode;
}

const ButtonLink = ({ className, onClick, children }: ButtonLinkProps) => {
    return (
        <button
            className={ `btn-link ${ className || "" }` }
            onClick={ onClick }
        >
            { children }
        </button>
    );
};

export default ButtonLink;
