import { BaseItemKind } from '@jellyfin/sdk/lib/generated-client/models/base-item-kind';
import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';

import { invalidateItemLists } from '@/utils/query/invalidateItemLists';

const viewByTypeKey = (parentId: string | undefined, itemType: BaseItemKind[], userId = 'u1') => (
    [ 'User', userId, 'Items', parentId, 'ViewByType', 'playlists', { itemType, libraryViewSettings: {} } ]
);

const setup = () => {
    const queryClient = new QueryClient();
    const keys = {
        playlistContents: [ 'Items', { parentId: 'pl1' } ],
        otherPlaylistContents: [ 'Items', { parentId: 'pl2' } ],
        playlists: [ 'Items', { includeItemTypes: [ BaseItemKind.Playlist ] } ],
        movies: [ 'Items', { includeItemTypes: [ BaseItemKind.Movie ] } ],
        // string segment instead of params
        ancestors: [ 'Items', 'pl1', 'Ancestors' ],
        playlistView: viewByTypeKey('pl1', [ BaseItemKind.Audio ]),
        otherView: viewByTypeKey('lib1', [ BaseItemKind.Movie ]),
        playlistsTab: viewByTypeKey('lib1', [ BaseItemKind.Playlist ], 'u2'),
        collectionsTab: viewByTypeKey('lib1', [ BaseItemKind.BoxSet ]),
        noParentView: viewByTypeKey(undefined, [ BaseItemKind.Movie ]),
        // not a ViewByType key
        userItems: [ 'User', 'u1', 'Items', 'pl1', 'Other' ],
        unrelated: [ 'Timers' ]
    };
    Object.values(keys).forEach(queryKey => {
        queryClient.setQueryData(queryKey, {});
    });
    const invalidated = () => Object.entries(keys)
        .filter(([ , key ]) => queryClient.getQueryState(key)?.isInvalidated)
        .map(([ name ]) => name)
        .sort((a, b) => a.localeCompare(b));
    return { queryClient, invalidated };
};

describe('invalidateItemLists', () => {
    it('invalidates only lists and views of the parent', async () => {
        const { queryClient, invalidated } = setup();
        await invalidateItemLists(queryClient, { parentId: 'pl1' });
        expect(invalidated()).toEqual([ 'playlistContents', 'playlistView' ]);
    });

    it('invalidates lists and views of the given item types', async () => {
        const { queryClient, invalidated } = setup();
        await invalidateItemLists(queryClient, { itemTypes: [ BaseItemKind.Playlist ] });
        // any user id segment matches
        expect(invalidated()).toEqual([ 'playlists', 'playlistsTab' ]);
    });

    it('combines parent and item types', async () => {
        const { queryClient, invalidated } = setup();
        await invalidateItemLists(queryClient, { parentId: 'pl1', itemTypes: [ BaseItemKind.BoxSet ] });
        expect(invalidated()).toEqual([ 'collectionsTab', 'playlistContents', 'playlistView' ]);
    });

    it('skips the library views when disabled', async () => {
        const { queryClient, invalidated } = setup();
        await invalidateItemLists(queryClient, {
            parentId: 'pl1',
            itemTypes: [ BaseItemKind.Playlist ],
            includeViewByType: false
        });
        expect(invalidated()).toEqual([ 'playlistContents', 'playlists' ]);
    });

    it('does not match a missing parentId against a view without parent', async () => {
        const { queryClient, invalidated } = setup();
        await invalidateItemLists(queryClient, { parentId: undefined });
        expect(invalidated()).toEqual([]);
    });

    it('does not refetch with refetchType none', async () => {
        const { queryClient, invalidated } = setup();
        await invalidateItemLists(queryClient, { parentId: 'pl1', refetchType: 'none' });
        expect(invalidated()).toEqual([ 'playlistContents', 'playlistView' ]);
    });
});
