import pages from './pages'
import collections from './collections'
import blockDefinitions from './block-definitions'
const api = {
    pages: Object.assign(pages, pages),
collections: Object.assign(collections, collections),
blockDefinitions: Object.assign(blockDefinitions, blockDefinitions),
}

export default api