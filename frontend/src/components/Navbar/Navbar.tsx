import "./Navbar.css";
import NavbarButtonsList from "./NavbarButtonsList/NavbarButtonsList";
import minLogoImg from "../../assets/img/logo-min.svg";
import { DashboardState } from "../../pages/DashboardPage";

interface NavbarProps {
    state: DashboardState;
    setState: (state: DashboardState) => void;
}

const Navbar = ({ state, setState }: NavbarProps) => {
    const mainBtnsData = [
        {
            icon: "icon-home",
            onClick: () => setState(DashboardState.Home),
            active: state === DashboardState.Home
        },
        {
            icon: "icon-videochat",
            onClick: () => setState(DashboardState.Room),
            active: state === DashboardState.Room
        }
    ];

    const bottomBtnsData = [
        {
            icon: "icon-bell"
        },
        {
            icon: "icon-moon",
            active: true
        }
    ];

    return (
        <nav className="nav ph-100">
            <div className="nav__content">
                <div className="nav__header">
                    <a href="#" className="nav-logo-link">
                        <img
                            src={minLogoImg}
                            alt="Min Logo"
                            className="nav-logo"
                        />
                    </a>

                    <hr className="nav__line" />

                    <NavbarButtonsList
                        className="nav-main"
                        btnPostfixClassName="nav-btn"
                        data={mainBtnsData}
                    />
                </div>

                <NavbarButtonsList
                    className="nav-footer"
                    btnPostfixClassName="nav-btn"
                    data={bottomBtnsData}
                />
            </div>
        </nav>
    );
};

export default Navbar;
