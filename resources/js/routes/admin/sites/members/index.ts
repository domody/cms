import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\SiteMemberController::store
 * @see app/Http/Controllers/Admin/SiteMemberController.php:18
 * @route '/admin/sites/{site}/members'
 */
export const store = (args: { site: string | { slug: string } } | [site: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/admin/sites/{site}/members',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\SiteMemberController::store
 * @see app/Http/Controllers/Admin/SiteMemberController.php:18
 * @route '/admin/sites/{site}/members'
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
* @see \App\Http\Controllers\Admin\SiteMemberController::store
 * @see app/Http/Controllers/Admin/SiteMemberController.php:18
 * @route '/admin/sites/{site}/members'
 */
store.post = (args: { site: string | { slug: string } } | [site: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\SiteMemberController::store
 * @see app/Http/Controllers/Admin/SiteMemberController.php:18
 * @route '/admin/sites/{site}/members'
 */
    const storeForm = (args: { site: string | { slug: string } } | [site: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\SiteMemberController::store
 * @see app/Http/Controllers/Admin/SiteMemberController.php:18
 * @route '/admin/sites/{site}/members'
 */
        storeForm.post = (args: { site: string | { slug: string } } | [site: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\Admin\SiteMemberController::destroy
 * @see app/Http/Controllers/Admin/SiteMemberController.php:32
 * @route '/admin/sites/{site}/members/{user}'
 */
export const destroy = (args: { site: string | { slug: string }, user: number | { id: number } } | [site: string | { slug: string }, user: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/admin/sites/{site}/members/{user}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Admin\SiteMemberController::destroy
 * @see app/Http/Controllers/Admin/SiteMemberController.php:32
 * @route '/admin/sites/{site}/members/{user}'
 */
destroy.url = (args: { site: string | { slug: string }, user: number | { id: number } } | [site: string | { slug: string }, user: number | { id: number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    site: args[0],
                    user: args[1],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        site: typeof args.site === 'object'
                ? args.site.slug
                : args.site,
                                user: typeof args.user === 'object'
                ? args.user.id
                : args.user,
                }

    return destroy.definition.url
            .replace('{site}', parsedArgs.site.toString())
            .replace('{user}', parsedArgs.user.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\SiteMemberController::destroy
 * @see app/Http/Controllers/Admin/SiteMemberController.php:32
 * @route '/admin/sites/{site}/members/{user}'
 */
destroy.delete = (args: { site: string | { slug: string }, user: number | { id: number } } | [site: string | { slug: string }, user: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\Admin\SiteMemberController::destroy
 * @see app/Http/Controllers/Admin/SiteMemberController.php:32
 * @route '/admin/sites/{site}/members/{user}'
 */
    const destroyForm = (args: { site: string | { slug: string }, user: number | { id: number } } | [site: string | { slug: string }, user: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\SiteMemberController::destroy
 * @see app/Http/Controllers/Admin/SiteMemberController.php:32
 * @route '/admin/sites/{site}/members/{user}'
 */
        destroyForm.delete = (args: { site: string | { slug: string }, user: number | { id: number } } | [site: string | { slug: string }, user: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    destroy.form = destroyForm
const members = {
    store: Object.assign(store, store),
destroy: Object.assign(destroy, destroy),
}

export default members