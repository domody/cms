import PageController from './PageController'
import CollectionController from './CollectionController'
import BlockDefinitionController from './BlockDefinitionController'
const Api = {
    PageController: Object.assign(PageController, PageController),
CollectionController: Object.assign(CollectionController, CollectionController),
BlockDefinitionController: Object.assign(BlockDefinitionController, BlockDefinitionController),
}

export default Api