import { Navigate } from 'react-router';

interface IRequireAuth {
    isAuth: boolean;
    children: React.ReactNode;
}

const RequireAuth = ({ isAuth, children }: IRequireAuth) => {
    if (!isAuth) {
        return <Navigate to="/login" replace />;
    }

    return children;
};

export default RequireAuth;
