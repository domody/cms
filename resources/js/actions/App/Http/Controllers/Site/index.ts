import DashboardController from './DashboardController'
import PageController from './PageController'
import CollectionController from './CollectionController'
import CollectionEntryController from './CollectionEntryController'
import MediaPickerController from './MediaPickerController'
import MediaController from './MediaController'
import MediaFolderController from './MediaFolderController'
import HistoryController from './HistoryController'
import UserController from './UserController'
const Site = {
    DashboardController: Object.assign(DashboardController, DashboardController),
PageController: Object.assign(PageController, PageController),
CollectionController: Object.assign(CollectionController, CollectionController),
CollectionEntryController: Object.assign(CollectionEntryController, CollectionEntryController),
MediaPickerController: Object.assign(MediaPickerController, MediaPickerController),
MediaController: Object.assign(MediaController, MediaController),
MediaFolderController: Object.assign(MediaFolderController, MediaFolderController),
HistoryController: Object.assign(HistoryController, HistoryController),
UserController: Object.assign(UserController, UserController),
}

export default Site