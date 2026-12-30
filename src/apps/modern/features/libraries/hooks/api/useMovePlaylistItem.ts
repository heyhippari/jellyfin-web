import type { PlaylistApiMoveItemRequest } from '@jellyfin/sdk/lib/generated-client/api/playlist-api';
import { getPlaylistApi } from '@jellyfin/sdk/lib/utils/api/playlist-api';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { type JellyfinApiContext, useApi } from '@/hooks/useApi';
import { invalidateItemLists } from '@/utils/query/invalidateItemLists';

const fetchPlaylistsMoveItem = async (
    currentApi: JellyfinApiContext,
    requestParameters: PlaylistApiMoveItemRequest
) => {
    const { api, user } = currentApi;
    if (api && user?.Id) {
        const response = await getPlaylistApi(api).moveItem({
            ...requestParameters
        });
        return response.data;
    }
};

export const usePlaylistsMoveItemMutation = () => {
    const currentApi = useApi();
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (requestParameters: PlaylistApiMoveItemRequest) =>
            fetchPlaylistsMoveItem(currentApi, requestParameters ),
        onSuccess: (_data, { playlistId }) => {
            // Only mark lists of this playlist as stale (not awaited). Refetching an open list here would race with
            // the drag-reordered DOM, so it is refreshed on its next mount instead.
            void invalidateItemLists(queryClient, { parentId: playlistId, refetchType: 'none' });
        }
    });
};
