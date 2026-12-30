import { beforeEach, describe, expect, it, vi } from 'vitest';

import itemContextMenu from '@/components/itemContextMenu';
import actionsheet from '@/components/actionSheet/actionSheet';
import { invalidateItemLists } from '@/utils/query/invalidateItemLists';
import { queryClient } from '@/utils/query/queryClient';

const mocks = vi.hoisted(() => ({
    removeItemFromPlaylist: vi.fn(),
    moveItem: vi.fn(),
    removeFromCollection: vi.fn()
}));

vi.mock('@/utils/query/invalidateItemLists', () => ({ invalidateItemLists: vi.fn() }));
vi.mock('@/utils/query/queryClient', () => ({ queryClient: { mock: true } }));
vi.mock('@/lib/globalize', () => ({ default: { translate: (key: string) => key } }));
vi.mock('@/lib/jellyfin-apiclient', () => ({
    ServerConnections: { getApiClient: vi.fn(), getApi: vi.fn(() => ({})) }
}));
vi.mock('@jellyfin/sdk/lib/utils/api/playlist-api', () => ({
    getPlaylistApi: () => ({ removeItemFromPlaylist: mocks.removeItemFromPlaylist, moveItem: mocks.moveItem })
}));
vi.mock('@jellyfin/sdk/lib/utils/api/collection-api', () => ({
    getCollectionApi: () => ({ removeFromCollection: mocks.removeFromCollection })
}));
vi.mock('@/components/actionSheet/actionSheet', () => ({ default: { show: vi.fn() } }));
vi.mock('@/components/playback/playbackmanager', () => ({
    playbackManager: { canPlay: () => false, canQueue: () => false, getCurrentPlayer: () => null }
}));
vi.mock('@/components/apphost', () => ({ appHost: { supports: () => false } }));
vi.mock('@/components/router/appRouter', () => ({ appRouter: {} }));
vi.mock('@/components/itemHelper', () => ({
    // Every capability check returns false so only the explicit playlist/collection commands remain
    default: new Proxy({}, { get: () => () => false }),
    canEditPlaylist: vi.fn()
}));
vi.mock('@/components/toast/toast', () => ({ default: vi.fn() }));
vi.mock('@/scripts/browser', () => ({ default: {} }));
vi.mock('@/scripts/clipboard', () => ({ copy: vi.fn() }));
vi.mock('@/scripts/settings/userSettings', () => ({}));
vi.mock('@/utils/dom', () => ({ default: {} }));

const item = { Id: 'item1', ServerId: 's', PlaylistItemId: 'entry1', PlaylistItemCount: 3 };

const run = async (command: string, options: Record<string, unknown>) => {
    vi.mocked(actionsheet.show).mockResolvedValue(command);
    return itemContextMenu.show({ item, user: { Policy: {} }, ...options });
};

describe('itemContextMenu cache invalidation', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mocks.removeItemFromPlaylist.mockResolvedValue({});
        mocks.moveItem.mockResolvedValue({});
        mocks.removeFromCollection.mockResolvedValue({});
    });

    it.each(['removefromplaylist', 'movetotop', 'movetobottom'])('%s invalidates the playlist contents', async command => {
        const result = await run(command, { playlistId: 'pl1', canEditPlaylist: true });
        expect(invalidateItemLists).toHaveBeenCalledWith(queryClient, { parentId: 'pl1' });
        expect(result).toMatchObject({ command, updated: true });
    });

    it('removefromcollection invalidates the collection contents', async () => {
        const result = await run('removefromcollection', { collectionId: 'col1' });
        expect(invalidateItemLists).toHaveBeenCalledWith(queryClient, { parentId: 'col1' });
        expect(result).toMatchObject({ command: 'removefromcollection', updated: true });
    });
});
