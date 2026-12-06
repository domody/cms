import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\SiteTokenController::store
 * @see app/Http/Controllers/Admin/SiteTokenController.php:29
 * @route '/admin/sites/{site}/tokens'
 */
export const store = (args: { site: string | { slug: string } } | [site: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/admin/sites/{site}/tokens',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\SiteTokenController::store
 * @see app/Http/Controllers/Admin/SiteTokenController.php:29
 * @route '/admin/sites/{site}/tokens'
 */
store.url = (args: { site: string | { slug: string } } | [site: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { site: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'slug' in args) {
            args = { site: args.slug }
        }
    
    if (Array.isArray(args)) {
        args = {
                    site: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        site: typeof args.site === 'object'
                ? args.site.slug
                : args.site,
                }

    return store.definition.url
            .replace('{site}', parsedArgs.site.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\SiteTokenController::store
 * @see app/Http/Controllers/Admin/SiteTokenController.php:29
 * @route '/admin/sites/{site}/tokens'
 */
store.post = (args: { site: string | { slug: string } } | [site: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\SiteTokenController::store
 * @see app/Http/Controllers/Admin/SiteTokenController.php:29
 * @route '/admin/sites/{site}/tokens'
 */
    const storeForm = (args: { site: string | { slug: string } } | [site: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\SiteTokenController::store
 * @see app/Http/Controllers/Admin/SiteTokenController.php:29
 * @route '/admin/sites/{site}/tokens'
 */
        storeForm.post = (args: { site: string | { slug: string } } | [site: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\Admin\SiteTokenController::destroy
 * @see app/Http/Controllers/Admin/SiteTokenController.php:43
 * @route '/admin/sites/{site}/tokens/{token}'
 */
export const destroy = (args: { site: string | { slug: string }, token: number | { id: number } } | [site: string | { slug: string }, token: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/admin/sites/{site}/tokens/{token}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Admin\SiteTokenController::destroy
 * @see app/Http/Controllers/Admin/SiteTokenController.php:43
 * @route '/admin/sites/{site}/tokens/{token}'
 */
destroy.url = (args: { site: string | { slug: string }, token: number | { id: number } } | [site: string | { slug: string }, token: number | { id: number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    site: args[0],
                    token: args[1],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        site: typeof args.site === 'object'
                ? args.site.slug
                : args.site,
                                token: typeof args.token === 'object'
                ? args.token.id
                : args.token,
                }

    return destroy.definition.url
            .replace('{site}', parsedArgs.site.toString())
            .replace('{token}', parsedArgs.token.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\SiteTokenController::destroy
 * @see app/Http/Controllers/Admin/SiteTokenController.php:43
 * @route '/admin/sites/{site}/tokens/{token}'
 */
destroy.delete = (args: { site: string | { slug: string }, token: number | { id: number } } | [site: string | { slug: string }, token: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\Admin\SiteTokenController::destroy
 * @see app/Http/Controllers/Admin/SiteTokenController.php:43
 * @route '/admin/sites/{site}/tokens/{token}'
 */
    const destroyForm = (args: { site: string | { slug: string }, token: number | { id: number } } | [site: string | { slug: string }, token: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\SiteTokenController::destroy
 * @see app/Http/Controllers/Admin/SiteTokenController.php:43
 * @route '/admin/sites/{site}/tokens/{token}'
 */
        destroyForm.delete = (args: { site: string | { slug: string }, token: number | { id: number } } | [site: string | { slug: string }, token: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    destroy.form = destroyForm
const tokens = {
    store: Object.assign(store, store),
destroy: Object.assign(destroy, destroy),
}

export default tokens