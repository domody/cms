import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults, validateParameters } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Site\DashboardController::index
 * @see app/Http/Controllers/Site/DashboardController.php:24
 * @param site - Default: '$site'
 * @route '/{site?}/dashboard'
 */
export const index = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/{site?}/dashboard',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Site\DashboardController::index
 * @see app/Http/Controllers/Site/DashboardController.php:24
 * @param site - Default: '$site'
 * @route '/{site?}/dashboard'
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
* @see \App\Http\Controllers\Site\DashboardController::index
 * @see app/Http/Controllers/Site/DashboardController.php:24
 * @param site - Default: '$site'
 * @route '/{site?}/dashboard'
 */
index.get = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Site\DashboardController::index
 * @see app/Http/Controllers/Site/DashboardController.php:24
 * @param site - Default: '$site'
 * @route '/{site?}/dashboard'
 */
index.head = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Site\DashboardController::index
 * @see app/Http/Controllers/Site/DashboardController.php:24
 * @param site - Default: '$site'
 * @route '/{site?}/dashboard'
 */
    const indexForm = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Site\DashboardController::index
 * @see app/Http/Controllers/Site/DashboardController.php:24
 * @param site - Default: '$site'
 * @route '/{site?}/dashboard'
 */
        indexForm.get = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Site\DashboardController::index
 * @see app/Http/Controllers/Site/DashboardController.php:24
 * @param site - Default: '$site'
 * @route '/{site?}/dashboard'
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
const DashboardController = { index }

export default DashboardController