
import { Navigate, useLocation } from 'react-router';

interface IRequireGuest {
    isAuth: boolean;
    children: React.ReactNode;
}

const RequireGuest = ({ isAuth, children }: IRequireGuest) => {
    const location = useLocation();

    if (isAuth) {
        const from = location.state?.from;

        return (
            <Navigate
                to={
                    from
                        ? `${from.pathname}${from.search}${from.hash}`
                        : "/dashboard"
                }
                replace
            />
        );
    }

    return children;
};

export default RequireGuest;
