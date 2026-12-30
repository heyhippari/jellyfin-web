import { describe, expect, it, vi } from 'vitest';

import { getUpcomingEpisodesInfiniteQuery, getUpcomingEpisodesQuery } from '@/apps/modern/features/libraries/hooks/api/useUpcomingEpisodes';

const getUpcomingEpisodes = vi.fn();
vi.mock('@jellyfin/sdk/lib/utils/api/show-api', () => ({
    getShowApi: () => ({ getUpcomingEpisodes })
}));

vi.mock('@/hooks/useApi', () => ({ useApi: vi.fn() }));

describe('upcoming episodes queries', () => {
    it('shares the UpcomingEpisodes prefix and uses distinct keys', () => {
        const params = { userId: 'u', parentId: 'p', limit: 48 };
        const plain = getUpcomingEpisodesQuery(undefined, params).queryKey;
        const infinite = getUpcomingEpisodesInfiniteQuery(undefined, params).queryKey;
        expect(plain).toEqual(['UpcomingEpisodes', params]);
        expect(infinite).toEqual(['UpcomingEpisodes', 'Infinite', { userId: 'u', parentId: 'p' }]);
    });

    it('plain query honours limit and resolves to an array', async () => {
        getUpcomingEpisodes.mockResolvedValue({ data: { Items: [{ Id: 'a' }, { Id: 'b' }] } });
        const params = { userId: 'u', limit: 48 };
        const options = getUpcomingEpisodesQuery({} as never, params);
        const result = await (options.queryFn as (c: unknown) => Promise<unknown>)({ signal: undefined });
        expect(result).toEqual([{ Id: 'a' }, { Id: 'b' }]);
        expect(getUpcomingEpisodes.mock.calls[0][0]).toMatchObject({ limit: 48 });
    });
});
