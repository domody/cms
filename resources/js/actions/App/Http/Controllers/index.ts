import Api from './Api'
import Auth from './Auth'
import HomeController from './HomeController'
import AccountController from './AccountController'
import Admin from './Admin'
import Site from './Site'
const Controllers = {
    Api: Object.assign(Api, Api),
Auth: Object.assign(Auth, Auth),
HomeController: Object.assign(HomeController, HomeController),
AccountController: Object.assign(AccountController, AccountController),
Admin: Object.assign(Admin, Admin),
Site: Object.assign(Site, Site),
}

export default Controllers