import type { UserDataChangedMessage } from '@jellyfin/sdk/lib/generated-client/models/user-data-changed-message';
import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import QueryClientEventHandler from '@/components/QueryClientEventHandler';

type Handler = (message: UserDataChangedMessage) => void;

const mocks = vi.hoisted(() => ({ handlers: [] as unknown[] }));

vi.mock('@/hooks/useApi', () => ({
    useApi: () => ({
        user: { Id: 'abc123' },
        api: {
            subscribe: (_types: unknown, handler: unknown) => {
                mocks.handlers.push(handler);
                return () => undefined;
            }
        }
    })
}));

describe('QueryClientEventHandler', () => {
    it('only invalidates item queries for UserDataChanged of the current user', () => {
        const queryClient = new QueryClient();
        const spy = vi.spyOn(queryClient, 'invalidateQueries');

        render(
            <QueryClientProvider client={queryClient}>
                <QueryClientEventHandler />
            </QueryClientProvider>
        );

        const handler = mocks.handlers[mocks.handlers.length - 1] as Handler;

        handler({ Data: { UserId: 'other', UserDataList: [] } });
        handler({ Data: { UserDataList: [] } });
        expect(spy).not.toHaveBeenCalled();

        handler({ Data: { UserId: 'ABC-123', UserDataList: [] } });
        expect(spy).toHaveBeenCalledTimes(1);
        expect(spy).toHaveBeenCalledWith({ queryKey: ['User', 'abc123', 'Items'] });
    });
});
