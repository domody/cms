import LoginController from './LoginController'
import InviteController from './InviteController'
import PasswordResetController from './PasswordResetController'
const Auth = {
    LoginController: Object.assign(LoginController, LoginController),
InviteController: Object.assign(InviteController, InviteController),
PasswordResetController: Object.assign(PasswordResetController, PasswordResetController),
}

export default Auth