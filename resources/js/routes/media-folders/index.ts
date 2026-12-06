import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults, validateParameters } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Site\MediaFolderController::store
 * @see app/Http/Controllers/Site/MediaFolderController.php:16
 * @param site - Default: '$site'
 * @route '/{site?}/media-folders'
 */
export const store = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/{site?}/media-folders',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Site\MediaFolderController::store
 * @see app/Http/Controllers/Site/MediaFolderController.php:16
 * @param site - Default: '$site'
 * @route '/{site?}/media-folders'
 */
store.url = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return store.definition.url
            .replace('{site?}', parsedArgs.site?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Site\MediaFolderController::store
 * @see app/Http/Controllers/Site/MediaFolderController.php:16
 * @param site - Default: '$site'
 * @route '/{site?}/media-folders'
 */
store.post = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Site\MediaFolderController::store
 * @see app/Http/Controllers/Site/MediaFolderController.php:16
 * @param site - Default: '$site'
 * @route '/{site?}/media-folders'
 */
    const storeForm = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Site\MediaFolderController::store
 * @see app/Http/Controllers/Site/MediaFolderController.php:16
 * @param site - Default: '$site'
 * @route '/{site?}/media-folders'
 */
        storeForm.post = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\Site\MediaFolderController::update
 * @see app/Http/Controllers/Site/MediaFolderController.php:21
 * @param site - Default: '$site'
 * @route '/{site?}/media-folders/{folder}'
 */
export const update = (args: { site?: string | number, folder: number | { id: number } } | [site: string | number, folder: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update.url(args, options),
    method: 'post',
})

update.definition = {
    methods: ["post"],
    url: '/{site?}/media-folders/{folder}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Site\MediaFolderController::update
 * @see app/Http/Controllers/Site/MediaFolderController.php:21
 * @param site - Default: '$site'
 * @route '/{site?}/media-folders/{folder}'
 */
update.url = (args: { site?: string | number, folder: number | { id: number } } | [site: string | number, folder: number | { id: number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    site: args[0],
                    folder: args[1],
                }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
            "site",
        ])

    const parsedArgs = {
                        site: args.site ?? '$site',
                                folder: typeof args.folder === 'object'
                ? args.folder.id
                : args.folder,
                }

    return update.definition.url
            .replace('{site?}', parsedArgs.site?.toString() ?? '')
            .replace('{folder}', parsedArgs.folder.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Site\MediaFolderController::update
 * @see app/Http/Controllers/Site/MediaFolderController.php:21
 * @param site - Default: '$site'
 * @route '/{site?}/media-folders/{folder}'
 */
update.post = (args: { site?: string | number, folder: number | { id: number } } | [site: string | number, folder: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Site\MediaFolderController::update
 * @see app/Http/Controllers/Site/MediaFolderController.php:21
 * @param site - Default: '$site'
 * @route '/{site?}/media-folders/{folder}'
 */
    const updateForm = (args: { site?: string | number, folder: number | { id: number } } | [site: string | number, folder: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Site\MediaFolderController::update
 * @see app/Http/Controllers/Site/MediaFolderController.php:21
 * @param site - Default: '$site'
 * @route '/{site?}/media-folders/{folder}'
 */
        updateForm.post = (args: { site?: string | number, folder: number | { id: number } } | [site: string | number, folder: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, options),
            method: 'post',
        })
    
    update.form = updateForm
/**
* @see \App\Http\Controllers\Site\MediaFolderController::destroy
 * @see app/Http/Controllers/Site/MediaFolderController.php:30
 * @param site - Default: '$site'
 * @route '/{site?}/media-folders/{folder}'
 */
export const destroy = (args: { site?: string | number, folder: number | { id: number } } | [site: string | number, folder: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/{site?}/media-folders/{folder}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Site\MediaFolderController::destroy
 * @see app/Http/Controllers/Site/MediaFolderController.php:30
 * @param site - Default: '$site'
 * @route '/{site?}/media-folders/{folder}'
 */
destroy.url = (args: { site?: string | number, folder: number | { id: number } } | [site: string | number, folder: number | { id: number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    site: args[0],
                    folder: args[1],
                }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
            "site",
        ])

    const parsedArgs = {
                        site: args.site ?? '$site',
                                folder: typeof args.folder === 'object'
                ? args.folder.id
                : args.folder,
                }

    return destroy.definition.url
            .replace('{site?}', parsedArgs.site?.toString() ?? '')
            .replace('{folder}', parsedArgs.folder.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Site\MediaFolderController::destroy
 * @see app/Http/Controllers/Site/MediaFolderController.php:30
 * @param site - Default: '$site'
 * @route '/{site?}/media-folders/{folder}'
 */
destroy.delete = (args: { site?: string | number, folder: number | { id: number } } | [site: string | number, folder: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\Site\MediaFolderController::destroy
 * @see app/Http/Controllers/Site/MediaFolderController.php:30
 * @param site - Default: '$site'
 * @route '/{site?}/media-folders/{folder}'
 */
    const destroyForm = (args: { site?: string | number, folder: number | { id: number } } | [site: string | number, folder: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Site\MediaFolderController::destroy
 * @see app/Http/Controllers/Site/MediaFolderController.php:30
 * @param site - Default: '$site'
 * @route '/{site?}/media-folders/{folder}'
 */
        destroyForm.delete = (args: { site?: string | number, folder: number | { id: number } } | [site: string | number, folder: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    destroy.form = destroyForm
const mediaFolders = {
    store: Object.assign(store, store),
update: Object.assign(update, update),
destroy: Object.assign(destroy, destroy),
}

export default mediaFolders