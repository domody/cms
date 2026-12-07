import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults, validateParameters } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Site\MediaController::index
 * @see app/Http/Controllers/Site/MediaController.php:28
 * @param site - Default: '$site'
 * @route '/{site?}/media'
 */
export const index = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/{site?}/media',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Site\MediaController::index
 * @see app/Http/Controllers/Site/MediaController.php:28
 * @param site - Default: '$site'
 * @route '/{site?}/media'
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
* @see \App\Http\Controllers\Site\MediaController::index
 * @see app/Http/Controllers/Site/MediaController.php:28
 * @param site - Default: '$site'
 * @route '/{site?}/media'
 */
index.get = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Site\MediaController::index
 * @see app/Http/Controllers/Site/MediaController.php:28
 * @param site - Default: '$site'
 * @route '/{site?}/media'
 */
index.head = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Site\MediaController::index
 * @see app/Http/Controllers/Site/MediaController.php:28
 * @param site - Default: '$site'
 * @route '/{site?}/media'
 */
    const indexForm = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Site\MediaController::index
 * @see app/Http/Controllers/Site/MediaController.php:28
 * @param site - Default: '$site'
 * @route '/{site?}/media'
 */
        indexForm.get = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Site\MediaController::index
 * @see app/Http/Controllers/Site/MediaController.php:28
 * @param site - Default: '$site'
 * @route '/{site?}/media'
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
* @see \App\Http\Controllers\Site\MediaController::store
 * @see app/Http/Controllers/Site/MediaController.php:156
 * @param site - Default: '$site'
 * @route '/{site?}/media'
 */
export const store = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/{site?}/media',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Site\MediaController::store
 * @see app/Http/Controllers/Site/MediaController.php:156
 * @param site - Default: '$site'
 * @route '/{site?}/media'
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
* @see \App\Http\Controllers\Site\MediaController::store
 * @see app/Http/Controllers/Site/MediaController.php:156
 * @param site - Default: '$site'
 * @route '/{site?}/media'
 */
store.post = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Site\MediaController::store
 * @see app/Http/Controllers/Site/MediaController.php:156
 * @param site - Default: '$site'
 * @route '/{site?}/media'
 */
    const storeForm = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Site\MediaController::store
 * @see app/Http/Controllers/Site/MediaController.php:156
 * @param site - Default: '$site'
 * @route '/{site?}/media'
 */
        storeForm.post = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\Site\MediaController::bulkMove
 * @see app/Http/Controllers/Site/MediaController.php:243
 * @param site - Default: '$site'
 * @route '/{site?}/media/bulk-move'
 */
export const bulkMove = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: bulkMove.url(args, options),
    method: 'post',
})

bulkMove.definition = {
    methods: ["post"],
    url: '/{site?}/media/bulk-move',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Site\MediaController::bulkMove
 * @see app/Http/Controllers/Site/MediaController.php:243
 * @param site - Default: '$site'
 * @route '/{site?}/media/bulk-move'
 */
bulkMove.url = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return bulkMove.definition.url
            .replace('{site?}', parsedArgs.site?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Site\MediaController::bulkMove
 * @see app/Http/Controllers/Site/MediaController.php:243
 * @param site - Default: '$site'
 * @route '/{site?}/media/bulk-move'
 */
bulkMove.post = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: bulkMove.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Site\MediaController::bulkMove
 * @see app/Http/Controllers/Site/MediaController.php:243
 * @param site - Default: '$site'
 * @route '/{site?}/media/bulk-move'
 */
    const bulkMoveForm = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: bulkMove.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Site\MediaController::bulkMove
 * @see app/Http/Controllers/Site/MediaController.php:243
 * @param site - Default: '$site'
 * @route '/{site?}/media/bulk-move'
 */
        bulkMoveForm.post = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: bulkMove.url(args, options),
            method: 'post',
        })
    
    bulkMove.form = bulkMoveForm
/**
* @see \App\Http\Controllers\Site\MediaController::bulkDelete
 * @see app/Http/Controllers/Site/MediaController.php:262
 * @param site - Default: '$site'
 * @route '/{site?}/media/bulk-delete'
 */
export const bulkDelete = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: bulkDelete.url(args, options),
    method: 'post',
})

bulkDelete.definition = {
    methods: ["post"],
    url: '/{site?}/media/bulk-delete',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Site\MediaController::bulkDelete
 * @see app/Http/Controllers/Site/MediaController.php:262
 * @param site - Default: '$site'
 * @route '/{site?}/media/bulk-delete'
 */
bulkDelete.url = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return bulkDelete.definition.url
            .replace('{site?}', parsedArgs.site?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Site\MediaController::bulkDelete
 * @see app/Http/Controllers/Site/MediaController.php:262
 * @param site - Default: '$site'
 * @route '/{site?}/media/bulk-delete'
 */
bulkDelete.post = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: bulkDelete.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Site\MediaController::bulkDelete
 * @see app/Http/Controllers/Site/MediaController.php:262
 * @param site - Default: '$site'
 * @route '/{site?}/media/bulk-delete'
 */
    const bulkDeleteForm = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: bulkDelete.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Site\MediaController::bulkDelete
 * @see app/Http/Controllers/Site/MediaController.php:262
 * @param site - Default: '$site'
 * @route '/{site?}/media/bulk-delete'
 */
        bulkDeleteForm.post = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: bulkDelete.url(args, options),
            method: 'post',
        })
    
    bulkDelete.form = bulkDeleteForm
/**
* @see \App\Http\Controllers\Site\MediaController::update
 * @see app/Http/Controllers/Site/MediaController.php:178
 * @param site - Default: '$site'
 * @route '/{site?}/media/{media}'
 */
export const update = (args: { site?: string | number, media: number | { id: number } } | [site: string | number, media: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update.url(args, options),
    method: 'post',
})

update.definition = {
    methods: ["post"],
    url: '/{site?}/media/{media}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Site\MediaController::update
 * @see app/Http/Controllers/Site/MediaController.php:178
 * @param site - Default: '$site'
 * @route '/{site?}/media/{media}'
 */
update.url = (args: { site?: string | number, media: number | { id: number } } | [site: string | number, media: number | { id: number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    site: args[0],
                    media: args[1],
                }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
            "site",
        ])

    const parsedArgs = {
                        site: args.site ?? '$site',
                                media: typeof args.media === 'object'
                ? args.media.id
                : args.media,
                }

    return update.definition.url
            .replace('{site?}', parsedArgs.site?.toString() ?? '')
            .replace('{media}', parsedArgs.media.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Site\MediaController::update
 * @see app/Http/Controllers/Site/MediaController.php:178
 * @param site - Default: '$site'
 * @route '/{site?}/media/{media}'
 */
update.post = (args: { site?: string | number, media: number | { id: number } } | [site: string | number, media: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Site\MediaController::update
 * @see app/Http/Controllers/Site/MediaController.php:178
 * @param site - Default: '$site'
 * @route '/{site?}/media/{media}'
 */
    const updateForm = (args: { site?: string | number, media: number | { id: number } } | [site: string | number, media: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Site\MediaController::update
 * @see app/Http/Controllers/Site/MediaController.php:178
 * @param site - Default: '$site'
 * @route '/{site?}/media/{media}'
 */
        updateForm.post = (args: { site?: string | number, media: number | { id: number } } | [site: string | number, media: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, options),
            method: 'post',
        })
    
    update.form = updateForm
/**
* @see \App\Http\Controllers\Site\MediaController::replace
 * @see app/Http/Controllers/Site/MediaController.php:203
 * @param site - Default: '$site'
 * @route '/{site?}/media/{media}/replace'
 */
export const replace = (args: { site?: string | number, media: number | { id: number } } | [site: string | number, media: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: replace.url(args, options),
    method: 'post',
})

replace.definition = {
    methods: ["post"],
    url: '/{site?}/media/{media}/replace',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Site\MediaController::replace
 * @see app/Http/Controllers/Site/MediaController.php:203
 * @param site - Default: '$site'
 * @route '/{site?}/media/{media}/replace'
 */
replace.url = (args: { site?: string | number, media: number | { id: number } } | [site: string | number, media: number | { id: number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    site: args[0],
                    media: args[1],
                }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
            "site",
        ])

    const parsedArgs = {
                        site: args.site ?? '$site',
                                media: typeof args.media === 'object'
                ? args.media.id
                : args.media,
                }

    return replace.definition.url
            .replace('{site?}', parsedArgs.site?.toString() ?? '')
            .replace('{media}', parsedArgs.media.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Site\MediaController::replace
 * @see app/Http/Controllers/Site/MediaController.php:203
 * @param site - Default: '$site'
 * @route '/{site?}/media/{media}/replace'
 */
replace.post = (args: { site?: string | number, media: number | { id: number } } | [site: string | number, media: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: replace.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Site\MediaController::replace
 * @see app/Http/Controllers/Site/MediaController.php:203
 * @param site - Default: '$site'
 * @route '/{site?}/media/{media}/replace'
 */
    const replaceForm = (args: { site?: string | number, media: number | { id: number } } | [site: string | number, media: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: replace.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Site\MediaController::replace
 * @see app/Http/Controllers/Site/MediaController.php:203
 * @param site - Default: '$site'
 * @route '/{site?}/media/{media}/replace'
 */
        replaceForm.post = (args: { site?: string | number, media: number | { id: number } } | [site: string | number, media: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: replace.url(args, options),
            method: 'post',
        })
    
    replace.form = replaceForm
/**
* @see \App\Http\Controllers\Site\MediaController::destroy
 * @see app/Http/Controllers/Site/MediaController.php:226
 * @param site - Default: '$site'
 * @route '/{site?}/media/{media}'
 */
export const destroy = (args: { site?: string | number, media: number | { id: number } } | [site: string | number, media: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/{site?}/media/{media}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Site\MediaController::destroy
 * @see app/Http/Controllers/Site/MediaController.php:226
 * @param site - Default: '$site'
 * @route '/{site?}/media/{media}'
 */
destroy.url = (args: { site?: string | number, media: number | { id: number } } | [site: string | number, media: number | { id: number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    site: args[0],
                    media: args[1],
                }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
            "site",
        ])

    const parsedArgs = {
                        site: args.site ?? '$site',
                                media: typeof args.media === 'object'
                ? args.media.id
                : args.media,
                }

    return destroy.definition.url
            .replace('{site?}', parsedArgs.site?.toString() ?? '')
            .replace('{media}', parsedArgs.media.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Site\MediaController::destroy
 * @see app/Http/Controllers/Site/MediaController.php:226
 * @param site - Default: '$site'
 * @route '/{site?}/media/{media}'
 */
destroy.delete = (args: { site?: string | number, media: number | { id: number } } | [site: string | number, media: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\Site\MediaController::destroy
 * @see app/Http/Controllers/Site/MediaController.php:226
 * @param site - Default: '$site'
 * @route '/{site?}/media/{media}'
 */
    const destroyForm = (args: { site?: string | number, media: number | { id: number } } | [site: string | number, media: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Site\MediaController::destroy
 * @see app/Http/Controllers/Site/MediaController.php:226
 * @param site - Default: '$site'
 * @route '/{site?}/media/{media}'
 */
        destroyForm.delete = (args: { site?: string | number, media: number | { id: number } } | [site: string | number, media: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    destroy.form = destroyForm
const media = {
    index: Object.assign(index, index),
store: Object.assign(store, store),
bulkMove: Object.assign(bulkMove, bulkMove),
bulkDelete: Object.assign(bulkDelete, bulkDelete),
update: Object.assign(update, update),
replace: Object.assign(replace, replace),
destroy: Object.assign(destroy, destroy),
}

export default media