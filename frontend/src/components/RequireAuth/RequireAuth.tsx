import { Navigate, useLocation } from 'react-router';

interface IRequireAuth {
    isAuth: boolean;
    children: React.ReactNode;
}

const RequireAuth = ({ isAuth, children }: IRequireAuth) => {
    const location = useLocation();

    if (!isAuth) {
        return (
            <Navigate
                to={`/login${location.search}`}
                replace
                state={{ from: location }}
            />
        );
    }

    return children;
};

export default RequireAuth;
