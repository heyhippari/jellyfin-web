import type { QueryClient } from '@tanstack/react-query';

/**
 * Item properties that point at another item whose image a card can display
 * (see `getCardImageUrl` in cardbuilder/utils/url.ts and `getCardLogoUrl` in cardbuilder/Card/cardHelper.ts).
 * `ParentId` is intentionally absent since it is never used to pick an image.
 */
const IMAGE_REFERENCE_KEYS = [
    'Id',
    'PrimaryImageItemId',
    'ParentPrimaryImageItemId',
    'ParentThumbItemId',
    'ParentLogoItemId',
    'ParentBackdropItemId',
    'SeriesId',
    'AlbumId',
    'ChannelId'
] as const;

/** Properties that never contain items, skipped to keep the walk cheap. */
const SKIPPED_KEYS = new Set([ 'MediaSources', 'MediaStreams', 'Chapters', 'Trickplay', 'ImageTags', 'ProviderIds' ]);

/** Query data is `{ Items }` / `{ pages: [{ Items }] }` / `[{ Items }]` at most a few levels deep. */
const MAX_DEPTH = 6;

/** Guids are returned with and without dashes depending on the endpoint. */
const normalizeId = (id: string) => id.replace(/-/g, '').toLowerCase();

const referencesItem = (value: unknown, itemId: string, depth: number): boolean => {
    if (depth > MAX_DEPTH || typeof value !== 'object' || value === null) return false;

    if (Array.isArray(value)) {
        return value.some(entry => referencesItem(entry, itemId, depth + 1));
    }

    const record = value as Record<string, unknown>;
    for (const key of IMAGE_REFERENCE_KEYS) {
        const reference = record[key];
        if (typeof reference === 'string' && normalizeId(reference) === itemId) return true;
    }

    return Object.entries(record).some(([ key, entry ]) => (
        !SKIPPED_KEYS.has(key) && referencesItem(entry, itemId, depth + 1)
    ));
};

/**
 * Checks if cached query data references an item, either as an item itself or through one of the properties that
 * cards use to inherit images. Handles single items, arrays, `{ Items }` results, `InfiniteData` (`pages`) and any
 * wrapper object around them.
 */
export const dataReferencesItem = (data: unknown, itemId: string) => (
    referencesItem(data, normalizeId(itemId), 0)
);

/**
 * Invalidates every query whose cached data shows the item or an image inherited from it. Use this when an item's
 * images change. Only active queries refetch; the rest are marked stale.
 */
export const invalidateItemReferences = (queryClient: QueryClient, itemId: string) => (
    queryClient.invalidateQueries({
        predicate: ({ state }) => dataReferencesItem(state.data, itemId)
    })
);
