import './DashboardPage.css';
import './panel.css';
import './mobile-nav.css';
import Sidebar from '../components/Sidebar/Sidebar';
import Navbar from '../components/Navbar/Navbar';
import Room from '../components/Room/Room';
import { logout } from '../api/auth';

interface DashboardPageProps {
    username: string;
    setUsername: (newUsername: string) => void;
    callbackSetIsAuth: (isAuth: boolean) => void
}

const DashboardPage = ({
    username,
    setUsername,
    callbackSetIsAuth
}: DashboardPageProps) => {
    return (
        <section className="dashboard">
            <Navbar />
            <Sidebar
                username={ username }
                setUsername={ setUsername }
                callbackSetIsAuth={ callbackSetIsAuth }
                callbackLogout={ async () => await logout() }
            />
            {/* <RoomOptions /> */}
            {/* <PageError code={ 500 } /> */}
            {/* <NoAccess isOwner={true} /> */}
            <Room />
        </section>
    );
};

export default DashboardPage;
