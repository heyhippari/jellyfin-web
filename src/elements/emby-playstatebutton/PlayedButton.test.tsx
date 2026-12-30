import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import PlayedButton from '@/elements/emby-playstatebutton/PlayedButton';

vi.mock('@/lib/globalize', () => ({ default: { translate: (key: string) => key } }));

vi.mock('@/apps/modern/features/libraries/hooks/api/useTogglePlayed', () => ({
    useTogglePlayedMutation: () => ({
        // Simulate the per-call onSuccess option being invoked after success
        mutateAsync: async (_vars: unknown, options?: { onSuccess?: () => void }) => options?.onSuccess?.()
    })
}));

const renderButton = (queryClient: QueryClient, queryKey?: string[]) => render(
    <QueryClientProvider client={queryClient}>
        <PlayedButton itemId='1' itemType='Movie' isPlayed={false} queryKey={queryKey} />
    </QueryClientProvider>
);

describe('PlayedButton', () => {
    it('does not invalidate any queries without a queryKey', async () => {
        const queryClient = new QueryClient();
        const spy = vi.spyOn(queryClient, 'invalidateQueries');
        renderButton(queryClient);

        fireEvent.click(screen.getByRole('button'));
        await new Promise(resolve => setTimeout(resolve, 0));
        expect(spy).not.toHaveBeenCalled();
    });

    it('invalidates the given queryKey', async () => {
        const queryClient = new QueryClient();
        const spy = vi.spyOn(queryClient, 'invalidateQueries');
        renderButton(queryClient, ['Foo']);

        fireEvent.click(screen.getByRole('button'));
        await waitFor(() => expect(spy).toHaveBeenCalledWith({ queryKey: ['Foo'], type: 'all', refetchType: 'active' }));
    });
});
