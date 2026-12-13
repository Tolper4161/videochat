import './Auth.css';
import logoLargeImg from '../assets/img/logo-large.svg';
import RegisterContainer from '../containers/RegisterContainer/RegisterContainer';
import { Link } from 'react-router';

interface RegisterPageProps {
    callbackSetIsAuth: (isAuth: boolean) => void;
    callbackSetUsername: (username: string) => void;
}

const RegisterPage = ({
    callbackSetIsAuth,
    callbackSetUsername
}: RegisterPageProps) => {
    return (
        <section className="auth">
            <div className="auth__content">
                <div className="auth__left">
                    <h1 className="auth__title">Create New Account</h1>
                    <RegisterContainer
                        className="auth__form"
                        callbackSetIsAuth={callbackSetIsAuth}
                        callbackSetUsername={callbackSetUsername}
                    />
                    <span className="auth__">
                        Already have an account? <Link className="auth__link" to="/login">Sign in</Link>
                        
                    </span>
                </div>
                <div className="auth__right">
                    <img src={ logoLargeImg } alt="large logo" className="auth-logo" />
                </div>
            </div>
        </section>
    );
};

export default RegisterPage;
