import { describe, expect, it, vi } from 'vitest';

import { getMovieRecommendationsQuery } from '@/apps/modern/features/libraries/hooks/api/useMovieRecommendations';

vi.mock('@/hooks/useApi', () => ({ useApi: vi.fn() }));

describe('getMovieRecommendationsQuery', () => {
    it('includes all params in the key under the MovieRecommendations prefix', () => {
        const a = getMovieRecommendationsQuery(undefined, { userId: 'u', parentId: 'p', itemLimit: 6 }).queryKey;
        const b = getMovieRecommendationsQuery(undefined, { userId: 'u', parentId: 'p', itemLimit: 20 }).queryKey;
        expect(a[0]).toBe('MovieRecommendations');
        expect(a).not.toEqual(b);
    });
});
