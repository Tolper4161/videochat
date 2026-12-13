import './Auth.css';
import logoLargeImg from '../assets/img/logo-large.svg';
import LoginContainer from '../containers/LoginContainer/LoginContainer';
import { Link } from 'react-router';

interface LoginPageProps {
    callbackSetIsAuth: (isAuth: boolean) => void;
    callbackSetUsername: (username: string) => void;
}

const LoginPage = ({
    callbackSetIsAuth,
    callbackSetUsername
}: LoginPageProps) => {
    return (
        <section className="auth">
            <div className="auth__content">
                <div className="auth__left">
                    <h1 className="auth__title">Welcome Back</h1>
                    <LoginContainer
                        className="auth__form"
                        callbackSetIsAuth={ callbackSetIsAuth }
                        callbackSetUsername={callbackSetUsername}
                    />
                    <span className="auth__">
                        You haven’t an account yet? <Link className="auth__link" to="/register">Sign up</Link>
                    </span>
                </div>
                <div className="auth__right">
                    <img src={ logoLargeImg } alt="large logo" className="auth-logo" />
                </div>
            </div>
        </section>
    );
};

export default LoginPage;
