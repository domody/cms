import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults, validateParameters } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Site\PageController::index
 * @see app/Http/Controllers/Site/PageController.php:28
 * @param site - Default: '$site'
 * @route '/{site?}/pages'
 */
export const index = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/{site?}/pages',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Site\PageController::index
 * @see app/Http/Controllers/Site/PageController.php:28
 * @param site - Default: '$site'
 * @route '/{site?}/pages'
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
* @see \App\Http\Controllers\Site\PageController::index
 * @see app/Http/Controllers/Site/PageController.php:28
 * @param site - Default: '$site'
 * @route '/{site?}/pages'
 */
index.get = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Site\PageController::index
 * @see app/Http/Controllers/Site/PageController.php:28
 * @param site - Default: '$site'
 * @route '/{site?}/pages'
 */
index.head = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Site\PageController::index
 * @see app/Http/Controllers/Site/PageController.php:28
 * @param site - Default: '$site'
 * @route '/{site?}/pages'
 */
    const indexForm = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Site\PageController::index
 * @see app/Http/Controllers/Site/PageController.php:28
 * @param site - Default: '$site'
 * @route '/{site?}/pages'
 */
        indexForm.get = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Site\PageController::index
 * @see app/Http/Controllers/Site/PageController.php:28
 * @param site - Default: '$site'
 * @route '/{site?}/pages'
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
* @see \App\Http\Controllers\Site\PageController::show
 * @see app/Http/Controllers/Site/PageController.php:51
 * @param site - Default: '$site'
 * @route '/{site?}/pages/{page}'
 */
export const show = (args: { site?: string | number, page: string | { slug: string } } | [site: string | number, page: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/{site?}/pages/{page}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Site\PageController::show
 * @see app/Http/Controllers/Site/PageController.php:51
 * @param site - Default: '$site'
 * @route '/{site?}/pages/{page}'
 */
show.url = (args: { site?: string | number, page: string | { slug: string } } | [site: string | number, page: string | { slug: string } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    site: args[0],
                    page: args[1],
                }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
            "site",
        ])

    const parsedArgs = {
                        site: args.site ?? '$site',
                                page: typeof args.page === 'object'
                ? args.page.slug
                : args.page,
                }

    return show.definition.url
            .replace('{site?}', parsedArgs.site?.toString() ?? '')
            .replace('{page}', parsedArgs.page.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Site\PageController::show
 * @see app/Http/Controllers/Site/PageController.php:51
 * @param site - Default: '$site'
 * @route '/{site?}/pages/{page}'
 */
show.get = (args: { site?: string | number, page: string | { slug: string } } | [site: string | number, page: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Site\PageController::show
 * @see app/Http/Controllers/Site/PageController.php:51
 * @param site - Default: '$site'
 * @route '/{site?}/pages/{page}'
 */
show.head = (args: { site?: string | number, page: string | { slug: string } } | [site: string | number, page: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Site\PageController::show
 * @see app/Http/Controllers/Site/PageController.php:51
 * @param site - Default: '$site'
 * @route '/{site?}/pages/{page}'
 */
    const showForm = (args: { site?: string | number, page: string | { slug: string } } | [site: string | number, page: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Site\PageController::show
 * @see app/Http/Controllers/Site/PageController.php:51
 * @param site - Default: '$site'
 * @route '/{site?}/pages/{page}'
 */
        showForm.get = (args: { site?: string | number, page: string | { slug: string } } | [site: string | number, page: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Site\PageController::show
 * @see app/Http/Controllers/Site/PageController.php:51
 * @param site - Default: '$site'
 * @route '/{site?}/pages/{page}'
 */
        showForm.head = (args: { site?: string | number, page: string | { slug: string } } | [site: string | number, page: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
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
* @see \App\Http\Controllers\Site\PageController::edit
 * @see app/Http/Controllers/Site/PageController.php:94
 * @param site - Default: '$site'
 * @route '/{site?}/pages/{page}/edit'
 */
export const edit = (args: { site?: string | number, page: string | { slug: string } } | [site: string | number, page: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})

edit.definition = {
    methods: ["get","head"],
    url: '/{site?}/pages/{page}/edit',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Site\PageController::edit
 * @see app/Http/Controllers/Site/PageController.php:94
 * @param site - Default: '$site'
 * @route '/{site?}/pages/{page}/edit'
 */
edit.url = (args: { site?: string | number, page: string | { slug: string } } | [site: string | number, page: string | { slug: string } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    site: args[0],
                    page: args[1],
                }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
            "site",
        ])

    const parsedArgs = {
                        site: args.site ?? '$site',
                                page: typeof args.page === 'object'
                ? args.page.slug
                : args.page,
                }

    return edit.definition.url
            .replace('{site?}', parsedArgs.site?.toString() ?? '')
            .replace('{page}', parsedArgs.page.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Site\PageController::edit
 * @see app/Http/Controllers/Site/PageController.php:94
 * @param site - Default: '$site'
 * @route '/{site?}/pages/{page}/edit'
 */
edit.get = (args: { site?: string | number, page: string | { slug: string } } | [site: string | number, page: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Site\PageController::edit
 * @see app/Http/Controllers/Site/PageController.php:94
 * @param site - Default: '$site'
 * @route '/{site?}/pages/{page}/edit'
 */
edit.head = (args: { site?: string | number, page: string | { slug: string } } | [site: string | number, page: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Site\PageController::edit
 * @see app/Http/Controllers/Site/PageController.php:94
 * @param site - Default: '$site'
 * @route '/{site?}/pages/{page}/edit'
 */
    const editForm = (args: { site?: string | number, page: string | { slug: string } } | [site: string | number, page: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: edit.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Site\PageController::edit
 * @see app/Http/Controllers/Site/PageController.php:94
 * @param site - Default: '$site'
 * @route '/{site?}/pages/{page}/edit'
 */
        editForm.get = (args: { site?: string | number, page: string | { slug: string } } | [site: string | number, page: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: edit.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Site\PageController::edit
 * @see app/Http/Controllers/Site/PageController.php:94
 * @param site - Default: '$site'
 * @route '/{site?}/pages/{page}/edit'
 */
        editForm.head = (args: { site?: string | number, page: string | { slug: string } } | [site: string | number, page: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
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
* @see \App\Http\Controllers\Site\PageController::update
 * @see app/Http/Controllers/Site/PageController.php:136
 * @param site - Default: '$site'
 * @route '/{site?}/pages/{page}'
 */
export const update = (args: { site?: string | number, page: string | { slug: string } } | [site: string | number, page: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update.url(args, options),
    method: 'post',
})

update.definition = {
    methods: ["post"],
    url: '/{site?}/pages/{page}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Site\PageController::update
 * @see app/Http/Controllers/Site/PageController.php:136
 * @param site - Default: '$site'
 * @route '/{site?}/pages/{page}'
 */
update.url = (args: { site?: string | number, page: string | { slug: string } } | [site: string | number, page: string | { slug: string } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    site: args[0],
                    page: args[1],
                }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
            "site",
        ])

    const parsedArgs = {
                        site: args.site ?? '$site',
                                page: typeof args.page === 'object'
                ? args.page.slug
                : args.page,
                }

    return update.definition.url
            .replace('{site?}', parsedArgs.site?.toString() ?? '')
            .replace('{page}', parsedArgs.page.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Site\PageController::update
 * @see app/Http/Controllers/Site/PageController.php:136
 * @param site - Default: '$site'
 * @route '/{site?}/pages/{page}'
 */
update.post = (args: { site?: string | number, page: string | { slug: string } } | [site: string | number, page: string | { slug: string } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Site\PageController::update
 * @see app/Http/Controllers/Site/PageController.php:136
 * @param site - Default: '$site'
 * @route '/{site?}/pages/{page}'
 */
    const updateForm = (args: { site?: string | number, page: string | { slug: string } } | [site: string | number, page: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Site\PageController::update
 * @see app/Http/Controllers/Site/PageController.php:136
 * @param site - Default: '$site'
 * @route '/{site?}/pages/{page}'
 */
        updateForm.post = (args: { site?: string | number, page: string | { slug: string } } | [site: string | number, page: string | { slug: string } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, options),
            method: 'post',
        })
    
    update.form = updateForm
const pages = {
    index: Object.assign(index, index),
show: Object.assign(show, show),
edit: Object.assign(edit, edit),
update: Object.assign(update, update),
}

export default pages