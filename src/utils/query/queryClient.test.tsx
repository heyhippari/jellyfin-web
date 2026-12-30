import React, { type PropsWithChildren } from 'react';
import { QueryClientProvider, useQuery } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { queryClient } from '@/utils/query/queryClient';

const wrapper = ({ children }: PropsWithChildren) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

const unauthorized = () => Object.assign(new Error('Unauthorized'), { response: { status: 401 } });

describe('queryClient 401 handling', () => {
    afterEach(() => {
        queryClient.clear();
    });

    it('does not refetch in a loop when an observed query fails with 401', async () => {
        const queryFn = vi.fn().mockRejectedValue(unauthorized());
        const key = ['User', 'u1', 'Items'];
        queryClient.setQueryData(key, { secret: true });

        const { result } = renderHook(
            () => useQuery({ queryKey: key, queryFn, staleTime: 0 }),
            { wrapper }
        );

        await waitFor(() => expect(result.current.isError).toBe(true));
        // Give a potential refetch loop time to run
        await new Promise(resolve => setTimeout(resolve, 200));

        expect(queryFn).toHaveBeenCalledTimes(1);
        // The query stays cached in its error state, without the unauthorized data
        expect(queryClient.getQueryCache().find({ queryKey: key })).toBeDefined();
        expect(result.current.data).toBeUndefined();
        expect(result.current.isError).toBe(true);
    });

    it('removes an unobserved query that fails with 401', async () => {
        const queryFn = vi.fn().mockRejectedValue(unauthorized());
        const key = ['User', 'u2', 'Items'];

        await queryClient.query({ queryKey: key, queryFn }).catch(() => undefined);
        await waitFor(() => expect(queryClient.getQueryCache().find({ queryKey: key })).toBeUndefined());
        expect(queryFn).toHaveBeenCalledTimes(1);
    });

    it('keeps queries that fail with other errors', async () => {
        const queryFn = vi.fn().mockRejectedValue(Object.assign(new Error('x'), { status: 500 }));
        const key = ['User', 'u3', 'Items'];

        await queryClient.query({ queryKey: key, queryFn, retry: false }).catch(() => undefined);
        expect(queryClient.getQueryCache().find({ queryKey: key })).toBeDefined();
    });
});
