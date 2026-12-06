import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\CollectionController::index
 * @see app/Http/Controllers/Api/CollectionController.php:16
 * @route '/api/collections/{key}'
 */
export const index = (args: { key: string | number } | [key: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/api/collections/{key}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\CollectionController::index
 * @see app/Http/Controllers/Api/CollectionController.php:16
 * @route '/api/collections/{key}'
 */
index.url = (args: { key: string | number } | [key: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { key: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    key: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        key: args.key,
                }

    return index.definition.url
            .replace('{key}', parsedArgs.key.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\CollectionController::index
 * @see app/Http/Controllers/Api/CollectionController.php:16
 * @route '/api/collections/{key}'
 */
index.get = (args: { key: string | number } | [key: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\CollectionController::index
 * @see app/Http/Controllers/Api/CollectionController.php:16
 * @route '/api/collections/{key}'
 */
index.head = (args: { key: string | number } | [key: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\CollectionController::index
 * @see app/Http/Controllers/Api/CollectionController.php:16
 * @route '/api/collections/{key}'
 */
    const indexForm = (args: { key: string | number } | [key: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\CollectionController::index
 * @see app/Http/Controllers/Api/CollectionController.php:16
 * @route '/api/collections/{key}'
 */
        indexForm.get = (args: { key: string | number } | [key: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\CollectionController::index
 * @see app/Http/Controllers/Api/CollectionController.php:16
 * @route '/api/collections/{key}'
 */
        indexForm.head = (args: { key: string | number } | [key: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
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
* @see \App\Http\Controllers\Api\CollectionController::show
 * @see app/Http/Controllers/Api/CollectionController.php:23
 * @route '/api/collections/{key}/{slug}'
 */
export const show = (args: { key: string | number, slug: string | number } | [key: string | number, slug: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/api/collections/{key}/{slug}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\CollectionController::show
 * @see app/Http/Controllers/Api/CollectionController.php:23
 * @route '/api/collections/{key}/{slug}'
 */
show.url = (args: { key: string | number, slug: string | number } | [key: string | number, slug: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    key: args[0],
                    slug: args[1],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        key: args.key,
                                slug: args.slug,
                }

    return show.definition.url
            .replace('{key}', parsedArgs.key.toString())
            .replace('{slug}', parsedArgs.slug.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\CollectionController::show
 * @see app/Http/Controllers/Api/CollectionController.php:23
 * @route '/api/collections/{key}/{slug}'
 */
show.get = (args: { key: string | number, slug: string | number } | [key: string | number, slug: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\CollectionController::show
 * @see app/Http/Controllers/Api/CollectionController.php:23
 * @route '/api/collections/{key}/{slug}'
 */
show.head = (args: { key: string | number, slug: string | number } | [key: string | number, slug: string | number ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\CollectionController::show
 * @see app/Http/Controllers/Api/CollectionController.php:23
 * @route '/api/collections/{key}/{slug}'
 */
    const showForm = (args: { key: string | number, slug: string | number } | [key: string | number, slug: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\CollectionController::show
 * @see app/Http/Controllers/Api/CollectionController.php:23
 * @route '/api/collections/{key}/{slug}'
 */
        showForm.get = (args: { key: string | number, slug: string | number } | [key: string | number, slug: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\CollectionController::show
 * @see app/Http/Controllers/Api/CollectionController.php:23
 * @route '/api/collections/{key}/{slug}'
 */
        showForm.head = (args: { key: string | number, slug: string | number } | [key: string | number, slug: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    show.form = showForm
const collections = {
    index: Object.assign(index, index),
show: Object.assign(show, show),
}

export default collections