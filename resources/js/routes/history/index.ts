import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults, validateParameters } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Site\HistoryController::index
 * @see app/Http/Controllers/Site/HistoryController.php:18
 * @param site - Default: '$site'
 * @route '/{site?}/history'
 */
export const index = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/{site?}/history',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Site\HistoryController::index
 * @see app/Http/Controllers/Site/HistoryController.php:18
 * @param site - Default: '$site'
 * @route '/{site?}/history'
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
* @see \App\Http\Controllers\Site\HistoryController::index
 * @see app/Http/Controllers/Site/HistoryController.php:18
 * @param site - Default: '$site'
 * @route '/{site?}/history'
 */
index.get = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Site\HistoryController::index
 * @see app/Http/Controllers/Site/HistoryController.php:18
 * @param site - Default: '$site'
 * @route '/{site?}/history'
 */
index.head = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Site\HistoryController::index
 * @see app/Http/Controllers/Site/HistoryController.php:18
 * @param site - Default: '$site'
 * @route '/{site?}/history'
 */
    const indexForm = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Site\HistoryController::index
 * @see app/Http/Controllers/Site/HistoryController.php:18
 * @param site - Default: '$site'
 * @route '/{site?}/history'
 */
        indexForm.get = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Site\HistoryController::index
 * @see app/Http/Controllers/Site/HistoryController.php:18
 * @param site - Default: '$site'
 * @route '/{site?}/history'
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
const history = {
    index: Object.assign(index, index),
}

export default history