import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults, validateParameters } from './../../../../../wayfinder'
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
/**
* @see \App\Http\Controllers\Site\CollectionEntryController::store
 * @see app/Http/Controllers/Site/CollectionEntryController.php:22
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/entries'
 */
export const store = (args: { site?: string | number, collection: string | { key: string } } | [site: string | number, collection: string | { key: string } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/{site?}/collections/{collection}/entries',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Site\CollectionEntryController::store
 * @see app/Http/Controllers/Site/CollectionEntryController.php:22
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/entries'
 */
store.url = (args: { site?: string | number, collection: string | { key: string } } | [site: string | number, collection: string | { key: string } ], options?: RouteQueryOptions) => {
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

    return store.definition.url
            .replace('{site?}', parsedArgs.site?.toString() ?? '')
            .replace('{collection}', parsedArgs.collection.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Site\CollectionEntryController::store
 * @see app/Http/Controllers/Site/CollectionEntryController.php:22
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/entries'
 */
store.post = (args: { site?: string | number, collection: string | { key: string } } | [site: string | number, collection: string | { key: string } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Site\CollectionEntryController::store
 * @see app/Http/Controllers/Site/CollectionEntryController.php:22
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/entries'
 */
    const storeForm = (args: { site?: string | number, collection: string | { key: string } } | [site: string | number, collection: string | { key: string } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Site\CollectionEntryController::store
 * @see app/Http/Controllers/Site/CollectionEntryController.php:22
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/entries'
 */
        storeForm.post = (args: { site?: string | number, collection: string | { key: string } } | [site: string | number, collection: string | { key: string } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\Site\CollectionEntryController::update
 * @see app/Http/Controllers/Site/CollectionEntryController.php:27
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/entries/{entry}'
 */
export const update = (args: { site?: string | number, collection: string | { key: string }, entry: number | { id: number } } | [site: string | number, collection: string | { key: string }, entry: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update.url(args, options),
    method: 'post',
})

update.definition = {
    methods: ["post"],
    url: '/{site?}/collections/{collection}/entries/{entry}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Site\CollectionEntryController::update
 * @see app/Http/Controllers/Site/CollectionEntryController.php:27
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/entries/{entry}'
 */
update.url = (args: { site?: string | number, collection: string | { key: string }, entry: number | { id: number } } | [site: string | number, collection: string | { key: string }, entry: number | { id: number } ], options?: RouteQueryOptions) => {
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

    return update.definition.url
            .replace('{site?}', parsedArgs.site?.toString() ?? '')
            .replace('{collection}', parsedArgs.collection.toString())
            .replace('{entry}', parsedArgs.entry.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Site\CollectionEntryController::update
 * @see app/Http/Controllers/Site/CollectionEntryController.php:27
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/entries/{entry}'
 */
update.post = (args: { site?: string | number, collection: string | { key: string }, entry: number | { id: number } } | [site: string | number, collection: string | { key: string }, entry: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Site\CollectionEntryController::update
 * @see app/Http/Controllers/Site/CollectionEntryController.php:27
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/entries/{entry}'
 */
    const updateForm = (args: { site?: string | number, collection: string | { key: string }, entry: number | { id: number } } | [site: string | number, collection: string | { key: string }, entry: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Site\CollectionEntryController::update
 * @see app/Http/Controllers/Site/CollectionEntryController.php:27
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/entries/{entry}'
 */
        updateForm.post = (args: { site?: string | number, collection: string | { key: string }, entry: number | { id: number } } | [site: string | number, collection: string | { key: string }, entry: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, options),
            method: 'post',
        })
    
    update.form = updateForm
/**
* @see \App\Http\Controllers\Site\CollectionEntryController::destroy
 * @see app/Http/Controllers/Site/CollectionEntryController.php:34
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/entries/{entry}'
 */
export const destroy = (args: { site?: string | number, collection: string | { key: string }, entry: number | { id: number } } | [site: string | number, collection: string | { key: string }, entry: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/{site?}/collections/{collection}/entries/{entry}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Site\CollectionEntryController::destroy
 * @see app/Http/Controllers/Site/CollectionEntryController.php:34
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/entries/{entry}'
 */
destroy.url = (args: { site?: string | number, collection: string | { key: string }, entry: number | { id: number } } | [site: string | number, collection: string | { key: string }, entry: number | { id: number } ], options?: RouteQueryOptions) => {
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

    return destroy.definition.url
            .replace('{site?}', parsedArgs.site?.toString() ?? '')
            .replace('{collection}', parsedArgs.collection.toString())
            .replace('{entry}', parsedArgs.entry.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Site\CollectionEntryController::destroy
 * @see app/Http/Controllers/Site/CollectionEntryController.php:34
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/entries/{entry}'
 */
destroy.delete = (args: { site?: string | number, collection: string | { key: string }, entry: number | { id: number } } | [site: string | number, collection: string | { key: string }, entry: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\Site\CollectionEntryController::destroy
 * @see app/Http/Controllers/Site/CollectionEntryController.php:34
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/entries/{entry}'
 */
    const destroyForm = (args: { site?: string | number, collection: string | { key: string }, entry: number | { id: number } } | [site: string | number, collection: string | { key: string }, entry: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Site\CollectionEntryController::destroy
 * @see app/Http/Controllers/Site/CollectionEntryController.php:34
 * @param site - Default: '$site'
 * @route '/{site?}/collections/{collection}/entries/{entry}'
 */
        destroyForm.delete = (args: { site?: string | number, collection: string | { key: string }, entry: number | { id: number } } | [site: string | number, collection: string | { key: string }, entry: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    destroy.form = destroyForm
const CollectionEntryController = { reorder, store, update, destroy }

export default CollectionEntryController