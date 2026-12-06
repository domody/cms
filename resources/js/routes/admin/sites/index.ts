import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
import members from './members'
import tokens from './tokens'
/**
* @see \App\Http\Controllers\Admin\SiteController::index
 * @see app/Http/Controllers/Admin/SiteController.php:19
 * @route '/admin/sites'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admin/sites',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\SiteController::index
 * @see app/Http/Controllers/Admin/SiteController.php:19
 * @route '/admin/sites'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\SiteController::index
 * @see app/Http/Controllers/Admin/SiteController.php:19
 * @route '/admin/sites'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\SiteController::index
 * @see app/Http/Controllers/Admin/SiteController.php:19
 * @route '/admin/sites'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\SiteController::index
 * @see app/Http/Controllers/Admin/SiteController.php:19
 * @route '/admin/sites'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\SiteController::index
 * @see app/Http/Controllers/Admin/SiteController.php:19
 * @route '/admin/sites'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\SiteController::index
 * @see app/Http/Controllers/Admin/SiteController.php:19
 * @route '/admin/sites'
 */
        indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    index.form = indexForm
/**
* @see \App\Http\Controllers\Admin\SiteController::create
 * @see app/Http/Controllers/Admin/SiteController.php:37
 * @route '/admin/sites/create'
 */
export const create = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})

create.definition = {
    methods: ["get","head"],
    url: '/admin/sites/create',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\SiteController::create
 * @see app/Http/Controllers/Admin/SiteController.php:37
 * @route '/admin/sites/create'
 */
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\SiteController::create
 * @see app/Http/Controllers/Admin/SiteController.php:37
 * @route '/admin/sites/create'
 */
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\SiteController::create
 * @see app/Http/Controllers/Admin/SiteController.php:37
 * @route '/admin/sites/create'
 */
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\SiteController::create
 * @see app/Http/Controllers/Admin/SiteController.php:37
 * @route '/admin/sites/create'
 */
    const createForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: create.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\SiteController::create
 * @see app/Http/Controllers/Admin/SiteController.php:37
 * @route '/admin/sites/create'
 */
        createForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: create.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\SiteController::create
 * @see app/Http/Controllers/Admin/SiteController.php:37
 * @route '/admin/sites/create'
 */
        createForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: create.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    create.form = createForm
/**
* @see \App\Http\Controllers\Admin\SiteController::store
 * @see app/Http/Controllers/Admin/SiteController.php:90
 * @route '/admin/sites'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/admin/sites',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\SiteController::store
 * @see app/Http/Controllers/Admin/SiteController.php:90
 * @route '/admin/sites'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\SiteController::store
 * @see app/Http/Controllers/Admin/SiteController.php:90
 * @route '/admin/sites'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\SiteController::store
 * @see app/Http/Controllers/Admin/SiteController.php:90
 * @route '/admin/sites'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\SiteController::store
 * @see app/Http/Controllers/Admin/SiteController.php:90
 * @route '/admin/sites'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\Admin\SiteController::show
 * @see app/Http/Controllers/Admin/SiteController.php:50
 * @route '/admin/sites/{site}'
 */
export const show = (args: { site: string | { slug: string } } | [site: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/admin/sites/{site}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\SiteController::show
 * @see app/Http/Controllers/Admin/SiteController.php:50
 * @route '/admin/sites/{site}'
 */
show.url = (args: { site: string | { slug: string } } | [site: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions) => {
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

    return show.definition.url
            .replace('{site}', parsedArgs.site.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\SiteController::show
 * @see app/Http/Controllers/Admin/SiteController.php:50
 * @route '/admin/sites/{site}'
 */
show.get = (args: { site: string | { slug: string } } | [site: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Admin\SiteController::show
 * @see app/Http/Controllers/Admin/SiteController.php:50
 * @route '/admin/sites/{site}'
 */
show.head = (args: { site: string | { slug: string } } | [site: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Admin\SiteController::show
 * @see app/Http/Controllers/Admin/SiteController.php:50
 * @route '/admin/sites/{site}'
 */
    const showForm = (args: { site: string | { slug: string } } | [site: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Admin\SiteController::show
 * @see app/Http/Controllers/Admin/SiteController.php:50
 * @route '/admin/sites/{site}'
 */
        showForm.get = (args: { site: string | { slug: string } } | [site: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Admin\SiteController::show
 * @see app/Http/Controllers/Admin/SiteController.php:50
 * @route '/admin/sites/{site}'
 */
        showForm.head = (args: { site: string | { slug: string } } | [site: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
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
* @see \App\Http\Controllers\Admin\SiteController::update
 * @see app/Http/Controllers/Admin/SiteController.php:95
 * @route '/admin/sites/{site}'
 */
export const update = (args: { site: string | { slug: string } } | [site: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update.url(args, options),
    method: 'post',
})

update.definition = {
    methods: ["post"],
    url: '/admin/sites/{site}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\SiteController::update
 * @see app/Http/Controllers/Admin/SiteController.php:95
 * @route '/admin/sites/{site}'
 */
update.url = (args: { site: string | { slug: string } } | [site: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions) => {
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

    return update.definition.url
            .replace('{site}', parsedArgs.site.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\SiteController::update
 * @see app/Http/Controllers/Admin/SiteController.php:95
 * @route '/admin/sites/{site}'
 */
update.post = (args: { site: string | { slug: string } } | [site: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Admin\SiteController::update
 * @see app/Http/Controllers/Admin/SiteController.php:95
 * @route '/admin/sites/{site}'
 */
    const updateForm = (args: { site: string | { slug: string } } | [site: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\SiteController::update
 * @see app/Http/Controllers/Admin/SiteController.php:95
 * @route '/admin/sites/{site}'
 */
        updateForm.post = (args: { site: string | { slug: string } } | [site: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, options),
            method: 'post',
        })
    
    update.form = updateForm
/**
* @see \App\Http\Controllers\Admin\SiteController::destroy
 * @see app/Http/Controllers/Admin/SiteController.php:100
 * @route '/admin/sites/{site}'
 */
export const destroy = (args: { site: string | { slug: string } } | [site: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/admin/sites/{site}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Admin\SiteController::destroy
 * @see app/Http/Controllers/Admin/SiteController.php:100
 * @route '/admin/sites/{site}'
 */
destroy.url = (args: { site: string | { slug: string } } | [site: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions) => {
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

    return destroy.definition.url
            .replace('{site}', parsedArgs.site.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\SiteController::destroy
 * @see app/Http/Controllers/Admin/SiteController.php:100
 * @route '/admin/sites/{site}'
 */
destroy.delete = (args: { site: string | { slug: string } } | [site: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\Admin\SiteController::destroy
 * @see app/Http/Controllers/Admin/SiteController.php:100
 * @route '/admin/sites/{site}'
 */
    const destroyForm = (args: { site: string | { slug: string } } | [site: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Admin\SiteController::destroy
 * @see app/Http/Controllers/Admin/SiteController.php:100
 * @route '/admin/sites/{site}'
 */
        destroyForm.delete = (args: { site: string | { slug: string } } | [site: string | { slug: string } ] | string | { slug: string }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    destroy.form = destroyForm
const sites = {
    index: Object.assign(index, index),
create: Object.assign(create, create),
store: Object.assign(store, store),
show: Object.assign(show, show),
update: Object.assign(update, update),
destroy: Object.assign(destroy, destroy),
members: Object.assign(members, members),
tokens: Object.assign(tokens, tokens),
}

export default sites