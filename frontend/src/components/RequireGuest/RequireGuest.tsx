import { Navigate } from 'react-router';

interface IRequireGuest {
    isAuth: boolean;
    children: React.ReactNode;
}

const RequireGuest = ({ isAuth, children }: IRequireGuest) => {
    if (isAuth) {
        return <Navigate to="/dashboard" replace />;
    }

    return children;
};

export default RequireGuest;
