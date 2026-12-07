import DashboardController from './DashboardController'
import SiteController from './SiteController'
import SiteMemberController from './SiteMemberController'
import SiteTokenController from './SiteTokenController'
import UserController from './UserController'
const Admin = {
    DashboardController: Object.assign(DashboardController, DashboardController),
SiteController: Object.assign(SiteController, SiteController),
SiteMemberController: Object.assign(SiteMemberController, SiteMemberController),
SiteTokenController: Object.assign(SiteTokenController, SiteTokenController),
UserController: Object.assign(UserController, UserController),
}

export default Admin