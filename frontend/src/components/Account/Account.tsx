import { useEffect, useRef, useState } from "react";
import ButtonIcon from "../ButtonIcon/ButtonIcon";
import "./Account.css";
import AccountContextMenu from "./AccountContextMenu/AccountContextMenu";
import AccountModalContainer from "../../containers/AccountModalContainer/AccountModalContainer";

export interface AccountProps {
    callbackSetIsAuth: (isAuth: boolean) => void;
    callbackLogout: () => Promise<unknown>;
    avatarImg: string;
    username: string;
    setUsername: (newUsername: string) => void;
}

const Account = ({
    callbackSetIsAuth,
    callbackLogout,
    avatarImg,
    username,
    setUsername
}: AccountProps) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                menuRef.current &&
                !menuRef.current.contains(event.target as Node)
            ) {
                setIsMenuOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const toggleMenu = () => {
        setIsMenuOpen(prev => !prev);
    };

    const closeMenu = () => {
        setIsMenuOpen(false);
    };

    const openModal = () => {
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
    };

    const handleSettings = () => {
        closeMenu();
        openModal();
    };

    const handleQuit = async () => {
        closeMenu();

        try {
            await callbackLogout();

            setUsername("");
            callbackSetIsAuth(false);
        } catch (error) {
            console.error("[LOGOUT] failed:", error);
        }
    };

    return (
        <div className="account">
            <div className="account__info">
                <img src={avatarImg} className="account__avatar" />
                <b className="account__username">{username}</b>
            </div>

            <div className="account-context-group" ref={menuRef}>
                <ButtonIcon
                    icon="icon-wheel"
                    className="account__btn"
                    onClick={toggleMenu}
                    disabled={isModalOpen}
                />

                <AccountContextMenu
                    isOpen={isMenuOpen}
                    closeCallback={closeMenu}
                    openCallback={handleSettings}
                    quitCallback={handleQuit}
                />
            </div>

            <AccountModalContainer
                isOpen={isModalOpen}
                closeCallback={() => setIsModalOpen(false)}
                setUsername={ setUsername }
            />
        </div>
    );
};

export default Account;
