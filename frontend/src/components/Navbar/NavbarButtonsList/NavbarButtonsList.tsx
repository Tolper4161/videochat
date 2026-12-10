import ButtonIcon from "../../ButtonIcon/ButtonIcon";

interface NavbarButtonDataProps {
    icon: string;
    onClick?: () => void;
    active?: boolean;
}

interface NavbarButtonsListProps {
    className: string;
    btnPostfixClassName: string;
    data: NavbarButtonDataProps[];
}

const NavbarButtonsList = ({
    className,
    btnPostfixClassName,
    data
}: NavbarButtonsListProps) => {
    return (
        <ul className={`nav-btn-list ${className}`}>
            {data.map((btnData, index) => (
                <li
                    key={index}
                    className="nav-list-item btn-list-item"
                >
                    <ButtonIcon
                        icon={btnData.icon}
                        className={`${btnPostfixClassName} ${
                            btnData.active ? "nav-btn--active" : ""
                        }`}
                        onClick={btnData.onClick}
                    />
                </li>
            ))}
        </ul>
    );
};

export default NavbarButtonsList;