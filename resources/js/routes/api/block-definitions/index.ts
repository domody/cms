import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\BlockDefinitionController::sync
 * @see app/Http/Controllers/Api/BlockDefinitionController.php:46
 * @route '/api/block-definitions'
 */
export const sync = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: sync.url(options),
    method: 'put',
})

sync.definition = {
    methods: ["put"],
    url: '/api/block-definitions',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Api\BlockDefinitionController::sync
 * @see app/Http/Controllers/Api/BlockDefinitionController.php:46
 * @route '/api/block-definitions'
 */
sync.url = (options?: RouteQueryOptions) => {
    return sync.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\BlockDefinitionController::sync
 * @see app/Http/Controllers/Api/BlockDefinitionController.php:46
 * @route '/api/block-definitions'
 */
sync.put = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: sync.url(options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\Api\BlockDefinitionController::sync
 * @see app/Http/Controllers/Api/BlockDefinitionController.php:46
 * @route '/api/block-definitions'
 */
    const syncForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: sync.url({
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\BlockDefinitionController::sync
 * @see app/Http/Controllers/Api/BlockDefinitionController.php:46
 * @route '/api/block-definitions'
 */
        syncForm.put = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: sync.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    sync.form = syncForm
const blockDefinitions = {
    sync: Object.assign(sync, sync),
}

export default blockDefinitions