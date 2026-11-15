import "./AccountContextMenu.css";
import ButtonLink from "../../ButtonLink/ButtonLink";

export interface AccountContextMenuProps {
    isOpen: boolean;
    closeCallback: () => void;
    openCallback: () => void;
    quitCallback: () => void;
}

const AccountContextMenu = ({
    isOpen,
    closeCallback,
    openCallback,
    quitCallback
}: AccountContextMenuProps) => {

    const content = [
        {
            className: "color-white",
            text: "Settings",
            onClick: openCallback
        },
        {
            className: "color-red",
            text: "Quit",
            onClick: quitCallback
        }
    ];

    return (
        <ul
            className={`account-context-menu ${
                isOpen ? "" : "account-context-menu_closed"
            }`}
        >
            {content.map((itemData) => (
                <li className="account-context-item" key={itemData.text}>
                    <ButtonLink
                        className={ itemData?.className }
                        onClick={ itemData.onClick }
                    >
                        {itemData.text}
                    </ButtonLink>
                </li>
            ))}
        </ul>
    );
};

export default AccountContextMenu;
