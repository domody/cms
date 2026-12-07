import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults, validateParameters } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Site\MediaPickerController::index
 * @see app/Http/Controllers/Site/MediaPickerController.php:23
 * @param site - Default: '$site'
 * @route '/{site?}/media-picker'
 */
export const index = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/{site?}/media-picker',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Site\MediaPickerController::index
 * @see app/Http/Controllers/Site/MediaPickerController.php:23
 * @param site - Default: '$site'
 * @route '/{site?}/media-picker'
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
* @see \App\Http\Controllers\Site\MediaPickerController::index
 * @see app/Http/Controllers/Site/MediaPickerController.php:23
 * @param site - Default: '$site'
 * @route '/{site?}/media-picker'
 */
index.get = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Site\MediaPickerController::index
 * @see app/Http/Controllers/Site/MediaPickerController.php:23
 * @param site - Default: '$site'
 * @route '/{site?}/media-picker'
 */
index.head = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Site\MediaPickerController::index
 * @see app/Http/Controllers/Site/MediaPickerController.php:23
 * @param site - Default: '$site'
 * @route '/{site?}/media-picker'
 */
    const indexForm = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Site\MediaPickerController::index
 * @see app/Http/Controllers/Site/MediaPickerController.php:23
 * @param site - Default: '$site'
 * @route '/{site?}/media-picker'
 */
        indexForm.get = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Site\MediaPickerController::index
 * @see app/Http/Controllers/Site/MediaPickerController.php:23
 * @param site - Default: '$site'
 * @route '/{site?}/media-picker'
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
* @see \App\Http\Controllers\Site\MediaPickerController::store
 * @see app/Http/Controllers/Site/MediaPickerController.php:57
 * @param site - Default: '$site'
 * @route '/{site?}/media-picker'
 */
export const store = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/{site?}/media-picker',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Site\MediaPickerController::store
 * @see app/Http/Controllers/Site/MediaPickerController.php:57
 * @param site - Default: '$site'
 * @route '/{site?}/media-picker'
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
* @see \App\Http\Controllers\Site\MediaPickerController::store
 * @see app/Http/Controllers/Site/MediaPickerController.php:57
 * @param site - Default: '$site'
 * @route '/{site?}/media-picker'
 */
store.post = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Site\MediaPickerController::store
 * @see app/Http/Controllers/Site/MediaPickerController.php:57
 * @param site - Default: '$site'
 * @route '/{site?}/media-picker'
 */
    const storeForm = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Site\MediaPickerController::store
 * @see app/Http/Controllers/Site/MediaPickerController.php:57
 * @param site - Default: '$site'
 * @route '/{site?}/media-picker'
 */
        storeForm.post = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
const mediaPicker = {
    index: Object.assign(index, index),
store: Object.assign(store, store),
}

export default mediaPicker