export interface ButtonIconProps {
    className?: string;
    onClick?: () => void;
    icon: string;
    disabled?: boolean;
}

const ButtonIcon = ({
    className = "",
    onClick,
    icon,
    disabled = false
}: ButtonIconProps) => {
    return (
        <button
            className={`btn-icon icon ${icon} ${className}`}
            onClick={onClick}
            disabled={disabled}
        />
    );
};

export default ButtonIcon;
