export interface ButtonIconProps {
    className?: string;
    onClick?: (...args: any[]) => void;
    icon: string;
    disabled?: boolean;
}

const ButtonIcon = ({
    className="",
    onClick,
    icon,
    disabled=false
}: ButtonIconProps) => {
    return (
        <button
            className={ `btn-icon icon ${ icon } ${ className }` }
            onClick={ onClick }
            disabled={ disabled }
        ></button>
    );
};

export default ButtonIcon;
