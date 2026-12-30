import type { UserDataChangedMessage } from '@jellyfin/sdk/lib/generated-client/models/user-data-changed-message';
import { OutboundWebSocketMessageType } from '@jellyfin/sdk/lib/websocket';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, type FC } from 'react';

import { EventType } from '@/constants/eventType';
import { useApi } from '@/hooks/useApi';
import Events from '@/utils/events';

/** Component that handles mapping events to query client actions. */
const QueryClientEventHandler: FC = () => {
    const queryClient = useQueryClient();
    const { api, user } = useApi();

    const clearQueries = useCallback(() => (
        queryClient.clear()
    ), [queryClient]);

    const invalidateItemQueries = useCallback(() => (
        queryClient.invalidateQueries({
            queryKey: ['User', user?.Id, 'Items']
        })
    ), [queryClient, user?.Id]);

    useEffect(() => {
        Events.on(document, EventType.LANGUAGE_CHANGE, clearQueries);

        return () => {
            Events.off(document, EventType.LANGUAGE_CHANGE, clearQueries);
        };
    }, [clearQueries]);

    useEffect(() => {
        Events.on(document, EventType.REFRESH_NEEDED, invalidateItemQueries);

        return () => {
            Events.off(document, EventType.REFRESH_NEEDED, invalidateItemQueries);
        };
    }, [invalidateItemQueries]);

    const onUserDataChanged = useCallback((message: UserDataChangedMessage) => {
        // Guid formatting may differ (dashes/casing), so normalize before comparing.
        const normalize = (id: string | undefined) => id?.replace(/-/g, '').toLowerCase();
        const messageUserId = normalize(message.Data?.UserId);
        if (!messageUserId || messageUserId !== normalize(user?.Id)) return;

        return invalidateItemQueries();
    }, [invalidateItemQueries, user?.Id]);

    useEffect(() => (
        api?.subscribe([OutboundWebSocketMessageType.UserDataChanged], onUserDataChanged)
    ), [api, onUserDataChanged]);

    return null;
};

export default QueryClientEventHandler;
