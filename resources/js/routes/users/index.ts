import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults, validateParameters } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Site\UserController::index
 * @see app/Http/Controllers/Site/UserController.php:33
 * @param site - Default: '$site'
 * @route '/{site?}/users'
 */
export const index = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/{site?}/users',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Site\UserController::index
 * @see app/Http/Controllers/Site/UserController.php:33
 * @param site - Default: '$site'
 * @route '/{site?}/users'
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
* @see \App\Http\Controllers\Site\UserController::index
 * @see app/Http/Controllers/Site/UserController.php:33
 * @param site - Default: '$site'
 * @route '/{site?}/users'
 */
index.get = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Site\UserController::index
 * @see app/Http/Controllers/Site/UserController.php:33
 * @param site - Default: '$site'
 * @route '/{site?}/users'
 */
index.head = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Site\UserController::index
 * @see app/Http/Controllers/Site/UserController.php:33
 * @param site - Default: '$site'
 * @route '/{site?}/users'
 */
    const indexForm = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Site\UserController::index
 * @see app/Http/Controllers/Site/UserController.php:33
 * @param site - Default: '$site'
 * @route '/{site?}/users'
 */
        indexForm.get = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Site\UserController::index
 * @see app/Http/Controllers/Site/UserController.php:33
 * @param site - Default: '$site'
 * @route '/{site?}/users'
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
* @see \App\Http\Controllers\Site\UserController::create
 * @see app/Http/Controllers/Site/UserController.php:54
 * @param site - Default: '$site'
 * @route '/{site?}/users/create'
 */
export const create = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(args, options),
    method: 'get',
})

create.definition = {
    methods: ["get","head"],
    url: '/{site?}/users/create',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Site\UserController::create
 * @see app/Http/Controllers/Site/UserController.php:54
 * @param site - Default: '$site'
 * @route '/{site?}/users/create'
 */
create.url = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return create.definition.url
            .replace('{site?}', parsedArgs.site?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Site\UserController::create
 * @see app/Http/Controllers/Site/UserController.php:54
 * @param site - Default: '$site'
 * @route '/{site?}/users/create'
 */
create.get = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Site\UserController::create
 * @see app/Http/Controllers/Site/UserController.php:54
 * @param site - Default: '$site'
 * @route '/{site?}/users/create'
 */
create.head = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Site\UserController::create
 * @see app/Http/Controllers/Site/UserController.php:54
 * @param site - Default: '$site'
 * @route '/{site?}/users/create'
 */
    const createForm = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: create.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Site\UserController::create
 * @see app/Http/Controllers/Site/UserController.php:54
 * @param site - Default: '$site'
 * @route '/{site?}/users/create'
 */
        createForm.get = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: create.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Site\UserController::create
 * @see app/Http/Controllers/Site/UserController.php:54
 * @param site - Default: '$site'
 * @route '/{site?}/users/create'
 */
        createForm.head = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: create.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    create.form = createForm
/**
* @see \App\Http\Controllers\Site\UserController::store
 * @see app/Http/Controllers/Site/UserController.php:97
 * @param site - Default: '$site'
 * @route '/{site?}/users'
 */
export const store = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/{site?}/users',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Site\UserController::store
 * @see app/Http/Controllers/Site/UserController.php:97
 * @param site - Default: '$site'
 * @route '/{site?}/users'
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
* @see \App\Http\Controllers\Site\UserController::store
 * @see app/Http/Controllers/Site/UserController.php:97
 * @param site - Default: '$site'
 * @route '/{site?}/users'
 */
store.post = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Site\UserController::store
 * @see app/Http/Controllers/Site/UserController.php:97
 * @param site - Default: '$site'
 * @route '/{site?}/users'
 */
    const storeForm = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Site\UserController::store
 * @see app/Http/Controllers/Site/UserController.php:97
 * @param site - Default: '$site'
 * @route '/{site?}/users'
 */
        storeForm.post = (args?: { site?: string | number } | [site: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\Site\UserController::show
 * @see app/Http/Controllers/Site/UserController.php:66
 * @param site - Default: '$site'
 * @route '/{site?}/users/{user}'
 */
export const show = (args: { site?: string | number, user: string | number } | [site: string | number, user: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/{site?}/users/{user}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Site\UserController::show
 * @see app/Http/Controllers/Site/UserController.php:66
 * @param site - Default: '$site'
 * @route '/{site?}/users/{user}'
 */
show.url = (args: { site?: string | number, user: string | number } | [site: string | number, user: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    site: args[0],
                    user: args[1],
                }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
            "site",
        ])

    const parsedArgs = {
                        site: args.site ?? '$site',
                                user: args.user,
                }

    return show.definition.url
            .replace('{site?}', parsedArgs.site?.toString() ?? '')
            .replace('{user}', parsedArgs.user.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Site\UserController::show
 * @see app/Http/Controllers/Site/UserController.php:66
 * @param site - Default: '$site'
 * @route '/{site?}/users/{user}'
 */
show.get = (args: { site?: string | number, user: string | number } | [site: string | number, user: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Site\UserController::show
 * @see app/Http/Controllers/Site/UserController.php:66
 * @param site - Default: '$site'
 * @route '/{site?}/users/{user}'
 */
show.head = (args: { site?: string | number, user: string | number } | [site: string | number, user: string | number ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Site\UserController::show
 * @see app/Http/Controllers/Site/UserController.php:66
 * @param site - Default: '$site'
 * @route '/{site?}/users/{user}'
 */
    const showForm = (args: { site?: string | number, user: string | number } | [site: string | number, user: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Site\UserController::show
 * @see app/Http/Controllers/Site/UserController.php:66
 * @param site - Default: '$site'
 * @route '/{site?}/users/{user}'
 */
        showForm.get = (args: { site?: string | number, user: string | number } | [site: string | number, user: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Site\UserController::show
 * @see app/Http/Controllers/Site/UserController.php:66
 * @param site - Default: '$site'
 * @route '/{site?}/users/{user}'
 */
        showForm.head = (args: { site?: string | number, user: string | number } | [site: string | number, user: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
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
* @see \App\Http\Controllers\Site\UserController::update
 * @see app/Http/Controllers/Site/UserController.php:102
 * @param site - Default: '$site'
 * @route '/{site?}/users/{user}'
 */
export const update = (args: { site?: string | number, user: string | number } | [site: string | number, user: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update.url(args, options),
    method: 'post',
})

update.definition = {
    methods: ["post"],
    url: '/{site?}/users/{user}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Site\UserController::update
 * @see app/Http/Controllers/Site/UserController.php:102
 * @param site - Default: '$site'
 * @route '/{site?}/users/{user}'
 */
update.url = (args: { site?: string | number, user: string | number } | [site: string | number, user: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    site: args[0],
                    user: args[1],
                }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
            "site",
        ])

    const parsedArgs = {
                        site: args.site ?? '$site',
                                user: args.user,
                }

    return update.definition.url
            .replace('{site?}', parsedArgs.site?.toString() ?? '')
            .replace('{user}', parsedArgs.user.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Site\UserController::update
 * @see app/Http/Controllers/Site/UserController.php:102
 * @param site - Default: '$site'
 * @route '/{site?}/users/{user}'
 */
update.post = (args: { site?: string | number, user: string | number } | [site: string | number, user: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Site\UserController::update
 * @see app/Http/Controllers/Site/UserController.php:102
 * @param site - Default: '$site'
 * @route '/{site?}/users/{user}'
 */
    const updateForm = (args: { site?: string | number, user: string | number } | [site: string | number, user: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Site\UserController::update
 * @see app/Http/Controllers/Site/UserController.php:102
 * @param site - Default: '$site'
 * @route '/{site?}/users/{user}'
 */
        updateForm.post = (args: { site?: string | number, user: string | number } | [site: string | number, user: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, options),
            method: 'post',
        })
    
    update.form = updateForm
/**
* @see \App\Http\Controllers\Site\UserController::role
 * @see app/Http/Controllers/Site/UserController.php:110
 * @param site - Default: '$site'
 * @route '/{site?}/users/{user}/role'
 */
export const role = (args: { site?: string | number, user: string | number } | [site: string | number, user: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: role.url(args, options),
    method: 'post',
})

role.definition = {
    methods: ["post"],
    url: '/{site?}/users/{user}/role',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Site\UserController::role
 * @see app/Http/Controllers/Site/UserController.php:110
 * @param site - Default: '$site'
 * @route '/{site?}/users/{user}/role'
 */
role.url = (args: { site?: string | number, user: string | number } | [site: string | number, user: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    site: args[0],
                    user: args[1],
                }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
            "site",
        ])

    const parsedArgs = {
                        site: args.site ?? '$site',
                                user: args.user,
                }

    return role.definition.url
            .replace('{site?}', parsedArgs.site?.toString() ?? '')
            .replace('{user}', parsedArgs.user.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Site\UserController::role
 * @see app/Http/Controllers/Site/UserController.php:110
 * @param site - Default: '$site'
 * @route '/{site?}/users/{user}/role'
 */
role.post = (args: { site?: string | number, user: string | number } | [site: string | number, user: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: role.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Site\UserController::role
 * @see app/Http/Controllers/Site/UserController.php:110
 * @param site - Default: '$site'
 * @route '/{site?}/users/{user}/role'
 */
    const roleForm = (args: { site?: string | number, user: string | number } | [site: string | number, user: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: role.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Site\UserController::role
 * @see app/Http/Controllers/Site/UserController.php:110
 * @param site - Default: '$site'
 * @route '/{site?}/users/{user}/role'
 */
        roleForm.post = (args: { site?: string | number, user: string | number } | [site: string | number, user: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: role.url(args, options),
            method: 'post',
        })
    
    role.form = roleForm
/**
* @see \App\Http\Controllers\Site\UserController::password
 * @see app/Http/Controllers/Site/UserController.php:136
 * @param site - Default: '$site'
 * @route '/{site?}/users/{user}/password'
 */
export const password = (args: { site?: string | number, user: string | number } | [site: string | number, user: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: password.url(args, options),
    method: 'post',
})

password.definition = {
    methods: ["post"],
    url: '/{site?}/users/{user}/password',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Site\UserController::password
 * @see app/Http/Controllers/Site/UserController.php:136
 * @param site - Default: '$site'
 * @route '/{site?}/users/{user}/password'
 */
password.url = (args: { site?: string | number, user: string | number } | [site: string | number, user: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    site: args[0],
                    user: args[1],
                }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
            "site",
        ])

    const parsedArgs = {
                        site: args.site ?? '$site',
                                user: args.user,
                }

    return password.definition.url
            .replace('{site?}', parsedArgs.site?.toString() ?? '')
            .replace('{user}', parsedArgs.user.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Site\UserController::password
 * @see app/Http/Controllers/Site/UserController.php:136
 * @param site - Default: '$site'
 * @route '/{site?}/users/{user}/password'
 */
password.post = (args: { site?: string | number, user: string | number } | [site: string | number, user: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: password.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Site\UserController::password
 * @see app/Http/Controllers/Site/UserController.php:136
 * @param site - Default: '$site'
 * @route '/{site?}/users/{user}/password'
 */
    const passwordForm = (args: { site?: string | number, user: string | number } | [site: string | number, user: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: password.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Site\UserController::password
 * @see app/Http/Controllers/Site/UserController.php:136
 * @param site - Default: '$site'
 * @route '/{site?}/users/{user}/password'
 */
        passwordForm.post = (args: { site?: string | number, user: string | number } | [site: string | number, user: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: password.url(args, options),
            method: 'post',
        })
    
    password.form = passwordForm
/**
* @see \App\Http\Controllers\Site\UserController::destroy
 * @see app/Http/Controllers/Site/UserController.php:158
 * @param site - Default: '$site'
 * @route '/{site?}/users/{user}'
 */
export const destroy = (args: { site?: string | number, user: string | number } | [site: string | number, user: string | number ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/{site?}/users/{user}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Site\UserController::destroy
 * @see app/Http/Controllers/Site/UserController.php:158
 * @param site - Default: '$site'
 * @route '/{site?}/users/{user}'
 */
destroy.url = (args: { site?: string | number, user: string | number } | [site: string | number, user: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    site: args[0],
                    user: args[1],
                }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
            "site",
        ])

    const parsedArgs = {
                        site: args.site ?? '$site',
                                user: args.user,
                }

    return destroy.definition.url
            .replace('{site?}', parsedArgs.site?.toString() ?? '')
            .replace('{user}', parsedArgs.user.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Site\UserController::destroy
 * @see app/Http/Controllers/Site/UserController.php:158
 * @param site - Default: '$site'
 * @route '/{site?}/users/{user}'
 */
destroy.delete = (args: { site?: string | number, user: string | number } | [site: string | number, user: string | number ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\Site\UserController::destroy
 * @see app/Http/Controllers/Site/UserController.php:158
 * @param site - Default: '$site'
 * @route '/{site?}/users/{user}'
 */
    const destroyForm = (args: { site?: string | number, user: string | number } | [site: string | number, user: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Site\UserController::destroy
 * @see app/Http/Controllers/Site/UserController.php:158
 * @param site - Default: '$site'
 * @route '/{site?}/users/{user}'
 */
        destroyForm.delete = (args: { site?: string | number, user: string | number } | [site: string | number, user: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    destroy.form = destroyForm
const users = {
    index: Object.assign(index, index),
create: Object.assign(create, create),
store: Object.assign(store, store),
show: Object.assign(show, show),
update: Object.assign(update, update),
role: Object.assign(role, role),
password: Object.assign(password, password),
destroy: Object.assign(destroy, destroy),
}

export default users