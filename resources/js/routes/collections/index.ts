import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults, validateParameters } from './../../wayfinder'
import entries from './entries'
/**
* @see \App\Http\Controllers\Site\CollectionController::index
 * @see app/Http/Controllers/Site/CollectionController.php:19
 * @param site - Default: '$site'
 * @route '/{site?}/collections'
 */
export const index = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/{site?}/collections',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Site\CollectionController::index
 * @see app/Http/Controllers/Site/CollectionController.php:19
 * @param site - Default: '$site'
 * @route '/{site?}/collections'
 */
index.url = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { site: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    site: args[0],
                }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
            "site",
        ])

    const parsedArgs = {
                        site: args?.site ?? '$site',
                }

    return index.definition.url
            .replace('{site?}', parsedArgs.site?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Site\CollectionController::index
 * @see app/Http/Controllers/Site/CollectionController.php:19
 * @param site - Default: '$site'
 * @route '/{site?}/collections'
 */
index.get = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Site\CollectionController::index
 * @see app/Http/Controllers/Site/CollectionController.php:19
 * @param site - Default: '$site'
 * @route '/{site?}/collections'
 */
index.head = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Site\CollectionController::index
 * @see app/Http/Controllers/Site/CollectionController.php:19
 * @param site - Default: '$site'
 * @route '/{site?}/collections'
 */
    const indexForm = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Site\CollectionController::index
 * @see app/Http/Controllers/Site/CollectionController.php:19
 * @param site - Default: '$site'
 * @route '/{site?}/collections'
 */
        indexForm.get = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Site\CollectionController::index
 * @see app/Http/Controllers/Site/CollectionController.php:19
 * @param site - Default: '$site'
 * @route '/{site?}/collections'
 */
        indexForm.head = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    index.form = indexForm
/**
* @see \App\Http\Controllers\Site\CollectionController::show
 * @see app/Http/Controllers/Site/CollectionController.php:38
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}'
 */
export const show = (args: { site?: string | number, collection: string | { key: string } } | [site: string | number, collection: string | { key: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/{site?}/collections/{collection}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Site\CollectionController::show
 * @see app/Http/Controllers/Site/CollectionController.php:38
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}'
 */
show.url = (args: { site?: string | number, collection: string | { key: string } } | [site: string | number, collection: string | { key: string } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    site: args[0],
                    collection: args[1],
                }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
            "site",
        ])

    const parsedArgs = {
                        site: args.site ?? '$site',
                                collection: typeof args.collection === 'object'
                ? args.collection.key
                : args.collection,
                }

    return show.definition.url
            .replace('{site?}', parsedArgs.site?.toString() ?? '')
            .replace('{collection}', parsedArgs.collection.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Site\CollectionController::show
 * @see app/Http/Controllers/Site/CollectionController.php:38
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}'
 */
show.get = (args: { site?: string | number, collection: string | { key: string } } | [site: string | number, collection: string | { key: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Site\CollectionController::show
 * @see app/Http/Controllers/Site/CollectionController.php:38
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}'
 */
show.head = (args: { site?: string | number, collection: string | { key: string } } | [site: string | number, collection: string | { key: string } ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Site\CollectionController::show
 * @see app/Http/Controllers/Site/CollectionController.php:38
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}'
 */
    const showForm = (args: { site?: string | number, collection: string | { key: string } } | [site: string | number, collection: string | { key: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Site\CollectionController::show
 * @see app/Http/Controllers/Site/CollectionController.php:38
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}'
 */
        showForm.get = (args: { site?: string | number, collection: string | { key: string } } | [site: string | number, collection: string | { key: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Site\CollectionController::show
 * @see app/Http/Controllers/Site/CollectionController.php:38
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}'
 */
        showForm.head = (args: { site?: string | number, collection: string | { key: string } } | [site: string | number, collection: string | { key: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    show.form = showForm
/**
* @see \App\Http\Controllers\Site\CollectionController::create
 * @see app/Http/Controllers/Site/CollectionController.php:62
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/entries/create'
 */
export const create = (args: { site?: string | number, collection: string | { key: string } } | [site: string | number, collection: string | { key: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(args, options),
    method: 'get',
})

create.definition = {
    methods: ["get","head"],
    url: '/{site?}/collections/{collection}/entries/create',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Site\CollectionController::create
 * @see app/Http/Controllers/Site/CollectionController.php:62
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/entries/create'
 */
create.url = (args: { site?: string | number, collection: string | { key: string } } | [site: string | number, collection: string | { key: string } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    site: args[0],
                    collection: args[1],
                }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
            "site",
        ])

    const parsedArgs = {
                        site: args.site ?? '$site',
                                collection: typeof args.collection === 'object'
                ? args.collection.key
                : args.collection,
                }

    return create.definition.url
            .replace('{site?}', parsedArgs.site?.toString() ?? '')
            .replace('{collection}', parsedArgs.collection.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Site\CollectionController::create
 * @see app/Http/Controllers/Site/CollectionController.php:62
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/entries/create'
 */
create.get = (args: { site?: string | number, collection: string | { key: string } } | [site: string | number, collection: string | { key: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Site\CollectionController::create
 * @see app/Http/Controllers/Site/CollectionController.php:62
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/entries/create'
 */
create.head = (args: { site?: string | number, collection: string | { key: string } } | [site: string | number, collection: string | { key: string } ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Site\CollectionController::create
 * @see app/Http/Controllers/Site/CollectionController.php:62
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/entries/create'
 */
    const createForm = (args: { site?: string | number, collection: string | { key: string } } | [site: string | number, collection: string | { key: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: create.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Site\CollectionController::create
 * @see app/Http/Controllers/Site/CollectionController.php:62
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/entries/create'
 */
        createForm.get = (args: { site?: string | number, collection: string | { key: string } } | [site: string | number, collection: string | { key: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: create.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Site\CollectionController::create
 * @see app/Http/Controllers/Site/CollectionController.php:62
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/entries/create'
 */
        createForm.head = (args: { site?: string | number, collection: string | { key: string } } | [site: string | number, collection: string | { key: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: create.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    create.form = createForm
/**
* @see \App\Http\Controllers\Site\CollectionController::edit
 * @see app/Http/Controllers/Site/CollectionController.php:67
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/entries/{entry}/edit'
 */
export const edit = (args: { site?: string | number, collection: string | { key: string }, entry: number | { id: number } } | [site: string | number, collection: string | { key: string }, entry: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})

edit.definition = {
    methods: ["get","head"],
    url: '/{site?}/collections/{collection}/entries/{entry}/edit',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Site\CollectionController::edit
 * @see app/Http/Controllers/Site/CollectionController.php:67
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/entries/{entry}/edit'
 */
edit.url = (args: { site?: string | number, collection: string | { key: string }, entry: number | { id: number } } | [site: string | number, collection: string | { key: string }, entry: number | { id: number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    site: args[0],
                    collection: args[1],
                    entry: args[2],
                }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
            "site",
        ])

    const parsedArgs = {
                        site: args.site ?? '$site',
                                collection: typeof args.collection === 'object'
                ? args.collection.key
                : args.collection,
                                entry: typeof args.entry === 'object'
                ? args.entry.id
                : args.entry,
                }

    return edit.definition.url
            .replace('{site?}', parsedArgs.site?.toString() ?? '')
            .replace('{collection}', parsedArgs.collection.toString())
            .replace('{entry}', parsedArgs.entry.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Site\CollectionController::edit
 * @see app/Http/Controllers/Site/CollectionController.php:67
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/entries/{entry}/edit'
 */
edit.get = (args: { site?: string | number, collection: string | { key: string }, entry: number | { id: number } } | [site: string | number, collection: string | { key: string }, entry: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Site\CollectionController::edit
 * @see app/Http/Controllers/Site/CollectionController.php:67
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/entries/{entry}/edit'
 */
edit.head = (args: { site?: string | number, collection: string | { key: string }, entry: number | { id: number } } | [site: string | number, collection: string | { key: string }, entry: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Site\CollectionController::edit
 * @see app/Http/Controllers/Site/CollectionController.php:67
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/entries/{entry}/edit'
 */
    const editForm = (args: { site?: string | number, collection: string | { key: string }, entry: number | { id: number } } | [site: string | number, collection: string | { key: string }, entry: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: edit.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Site\CollectionController::edit
 * @see app/Http/Controllers/Site/CollectionController.php:67
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/entries/{entry}/edit'
 */
        editForm.get = (args: { site?: string | number, collection: string | { key: string }, entry: number | { id: number } } | [site: string | number, collection: string | { key: string }, entry: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: edit.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Site\CollectionController::edit
 * @see app/Http/Controllers/Site/CollectionController.php:67
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/entries/{entry}/edit'
 */
        editForm.head = (args: { site?: string | number, collection: string | { key: string }, entry: number | { id: number } } | [site: string | number, collection: string | { key: string }, entry: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: edit.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    edit.form = editForm
/**
* @see \App\Http\Controllers\Site\CollectionEntryController::reorder
 * @see app/Http/Controllers/Site/CollectionEntryController.php:51
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/reorder'
 */
export const reorder = (args: { site?: string | number, collection: string | { key: string } } | [site: string | number, collection: string | { key: string } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: reorder.url(args, options),
    method: 'post',
})

reorder.definition = {
    methods: ["post"],
    url: '/{site?}/collections/{collection}/reorder',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Site\CollectionEntryController::reorder
 * @see app/Http/Controllers/Site/CollectionEntryController.php:51
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/reorder'
 */
reorder.url = (args: { site?: string | number, collection: string | { key: string } } | [site: string | number, collection: string | { key: string } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    site: args[0],
                    collection: args[1],
                }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
            "site",
        ])

    const parsedArgs = {
                        site: args.site ?? '$site',
                                collection: typeof args.collection === 'object'
                ? args.collection.key
                : args.collection,
                }

    return reorder.definition.url
            .replace('{site?}', parsedArgs.site?.toString() ?? '')
            .replace('{collection}', parsedArgs.collection.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Site\CollectionEntryController::reorder
 * @see app/Http/Controllers/Site/CollectionEntryController.php:51
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/reorder'
 */
reorder.post = (args: { site?: string | number, collection: string | { key: string } } | [site: string | number, collection: string | { key: string } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: reorder.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Site\CollectionEntryController::reorder
 * @see app/Http/Controllers/Site/CollectionEntryController.php:51
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/reorder'
 */
    const reorderForm = (args: { site?: string | number, collection: string | { key: string } } | [site: string | number, collection: string | { key: string } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: reorder.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Site\CollectionEntryController::reorder
 * @see app/Http/Controllers/Site/CollectionEntryController.php:51
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/reorder'
 */
        reorderForm.post = (args: { site?: string | number, collection: string | { key: string } } | [site: string | number, collection: string | { key: string } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: reorder.url(args, options),
            method: 'post',
        })
    
    reorder.form = reorderForm
const collections = {
    index: Object.assign(index, index),
show: Object.assign(show, show),
create: Object.assign(create, create),
edit: Object.assign(edit, edit),
reorder: Object.assign(reorder, reorder),
entries: Object.assign(entries, entries),
}

export default collections