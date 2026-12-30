import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';

import { dataReferencesItem, invalidateItemReferences } from '@/utils/query/invalidateItemReferences';

const ID = 'aaaa1111bbbb2222cccc3333dddd4444';

describe('dataReferencesItem', () => {
    it('matches a single item', () => {
        expect(dataReferencesItem({ Id: ID }, ID)).toBe(true);
        expect(dataReferencesItem({ Id: 'other' }, ID)).toBe(false);
    });

    it('matches arrays, { Items } results and InfiniteData pages', () => {
        expect(dataReferencesItem([ { Id: 'x' }, { Id: ID } ], ID)).toBe(true);
        expect(dataReferencesItem({ Items: [ { Id: ID } ], TotalRecordCount: 1 }, ID)).toBe(true);
        expect(dataReferencesItem({
            pages: [ { Items: [ { Id: 'x' } ] }, { Items: [ { Id: ID } ] } ],
            pageParams: [ 0, 25 ]
        }, ID)).toBe(true);
        // arrays of results (e.g. movie recommendations)
        expect(dataReferencesItem([ { CategoryId: 'c', Items: [ { Id: ID } ] } ], ID)).toBe(true);
        // wrapped sections
        expect(dataReferencesItem([ { section: {}, items: [ { Id: ID } ] } ], ID)).toBe(true);
        expect(dataReferencesItem({ pages: [ { Items: [ { Id: 'x' } ] } ] }, ID)).toBe(false);
    });

    it.each([
        'PrimaryImageItemId',
        'ParentPrimaryImageItemId',
        'ParentThumbItemId',
        'ParentLogoItemId',
        'ParentBackdropItemId',
        'SeriesId',
        'AlbumId',
        'ChannelId'
    ])('matches items inheriting an image through %s', key => {
        expect(dataReferencesItem({ Items: [ { Id: 'x', [key]: ID } ] }, ID)).toBe(true);
    });

    it('does not match ParentId', () => {
        expect(dataReferencesItem({ Items: [ { Id: 'x', ParentId: ID } ] }, ID)).toBe(false);
    });

    it('matches nested items such as people and ignores formatting differences', () => {
        expect(dataReferencesItem({ Id: 'x', People: [ { Id: ID } ] }, ID)).toBe(true);
        expect(dataReferencesItem({ Id: 'AAAA1111-BBBB-2222-CCCC-3333DDDD4444' }, ID)).toBe(true);
    });

    it('handles primitives, null and empty data', () => {
        expect(dataReferencesItem(undefined, ID)).toBe(false);
        expect(dataReferencesItem(null, ID)).toBe(false);
        expect(dataReferencesItem('a', ID)).toBe(false);
        expect(dataReferencesItem([], ID)).toBe(false);
    });

    it('stops at the maximum depth', () => {
        let deep: unknown = { Id: ID };
        for (let i = 0; i < 10; i++) deep = { child: deep };
        expect(dataReferencesItem(deep, ID)).toBe(false);
    });
});

describe('invalidateItemReferences', () => {
    it('invalidates only the queries that reference the item', async () => {
        const queryClient = new QueryClient();
        const keys = {
            items: [ 'Items', {} ],
            upcoming: [ 'UpcomingEpisodes', {} ],
            suggestion: [ 'SuggestionSectionWithItems', 'p', {} ],
            userView: [ 'User', 'u', 'Views' ],
            other: [ 'Items', { other: true } ],
            timers: [ 'Timers' ]
        };
        queryClient.setQueryData(keys.items, { Items: [ { Id: ID } ] });
        queryClient.setQueryData(keys.upcoming, [ { Id: 'ep', SeriesId: ID } ]);
        queryClient.setQueryData(keys.suggestion, { pages: [ { Items: [ { Id: 'x', ParentThumbItemId: ID } ] } ] });
        queryClient.setQueryData(keys.userView, { Items: [ { Id: ID } ] });
        queryClient.setQueryData(keys.other, { Items: [ { Id: 'x' } ] });
        queryClient.setQueryData(keys.timers, []);

        await invalidateItemReferences(queryClient, ID);

        const invalidated = (key: unknown[]) => queryClient.getQueryState(key)?.isInvalidated;
        expect(invalidated(keys.items)).toBe(true);
        expect(invalidated(keys.upcoming)).toBe(true);
        expect(invalidated(keys.suggestion)).toBe(true);
        expect(invalidated(keys.userView)).toBe(true);
        expect(invalidated(keys.other)).toBe(false);
        expect(invalidated(keys.timers)).toBe(false);
    });
});
