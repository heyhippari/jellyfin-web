import type { LibraryApiGetItemsRequest } from '@jellyfin/sdk/lib/generated-client/api/library-api';
import type { BaseItemKind } from '@jellyfin/sdk/lib/generated-client/models/base-item-kind';
import type { InvalidateQueryFilters, QueryClient, QueryKey } from '@tanstack/react-query';

// Not derived from the hooks that build these keys, so shared code does not import from src/apps.
/** Key prefix shared by every useItems/getItemsQuery key: ['Items', params]. */
const ITEMS_KEY_PREFIX = 'Items';
/** Key prefix of useGetItemsViewByType: ['User', userId, 'Items', parentId, 'ViewByType', viewType, { itemType, ... }] */
const USER_KEY_PREFIX = 'User';
const VIEW_BY_TYPE_SEGMENT = 'ViewByType';

interface InvalidateItemListsOptions {
    /** Lists of children of this parent (e.g. the contents of a playlist or collection). */
    parentId?: string;
    /** Lists that include any of these item types (e.g. the Playlists or Collections lists). */
    itemTypes?: BaseItemKind[];
    /**
     * Also match the library views (`['User', <any user>, 'Items', parentId, 'ViewByType', ...]`).
     * Set to false if `REFRESH_NEEDED` is triggered right after, since it already invalidates those.
     * Defaults to true.
     */
    includeViewByType?: boolean;
    /** Which matching queries are refetched. Defaults to 'active'; the rest are marked stale. */
    refetchType?: InvalidateQueryFilters['refetchType'];
}

const isRecord = (value: unknown): value is Record<string, unknown> => (
    typeof value === 'object' && value !== null
);

const matchesItemsList = (key: QueryKey, parentId?: string, itemTypes?: BaseItemKind[]) => {
    // Other ['Items', ...] keys (e.g. ['Items', id, 'Ancestors']) have a string segment instead of params.
    const params = key[1];
    if (key[0] !== ITEMS_KEY_PREFIX || !isRecord(params)) return false;

    const { parentId: listParentId, includeItemTypes } = params as LibraryApiGetItemsRequest;
    if (parentId && listParentId === parentId) return true;

    return !!itemTypes?.some(type => includeItemTypes?.includes(type));
};

const matchesViewByType = (key: QueryKey, parentId?: string, itemTypes?: BaseItemKind[]) => {
    if (key[0] !== USER_KEY_PREFIX || key[2] !== ITEMS_KEY_PREFIX || key[4] !== VIEW_BY_TYPE_SEGMENT) return false;
    if (parentId && key[3] === parentId) return true;

    const viewParams = key[6];
    const viewItemTypes = isRecord(viewParams) && Array.isArray(viewParams.itemType) ?
        viewParams.itemType as BaseItemKind[] :
        undefined;
    return !!itemTypes?.some(type => viewItemTypes?.includes(type));
};

/**
 * Invalidates the item lists that either show the children of `parentId` or request one of `itemTypes`:
 * - `['Items', params]` queries (see `useItems`)
 * - `['User', userId, 'Items', parentId, 'ViewByType', ...]` library views (see `useGetItemsViewByType`)
 * Any other query is left untouched. Only active queries refetch (unless `refetchType` is set); the rest are marked
 * stale.
 */
export const invalidateItemLists = (
    queryClient: QueryClient,
    { parentId, itemTypes, includeViewByType = true, refetchType }: InvalidateItemListsOptions
) => queryClient.invalidateQueries({
    refetchType,
    predicate: ({ queryKey }) => (
        matchesItemsList(queryKey, parentId, itemTypes)
        || (includeViewByType && matchesViewByType(queryKey, parentId, itemTypes))
    )
});
