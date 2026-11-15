import './DashboardPage.css';
import './panel.css';
import './mobile-nav.css';
import Sidebar from '../components/Sidebar/Sidebar';
import Navbar from '../components/Navbar/Navbar';
import Room from '../components/Room/Room';
import { logout } from '../api/auth';

interface DashboardPageProps {
    callbackSetIsAuth: (isAuth: boolean) => void
}

const DashboardPage = ({ callbackSetIsAuth }: DashboardPageProps) => {
    return (
        <section className="dashboard">
            <Navbar />
            <Sidebar callbackSetIsAuth={ callbackSetIsAuth } callbackLogout={ async () => await logout() } />
            {/* <RoomOptions /> */}
            {/* <PageError code={ 500 } /> */}
            {/* <NoAccess isOwner={true} /> */}
            <Room />
        </section>
    );
};

export default DashboardPage;
