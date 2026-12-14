import { itemHandlers } from '#lib/userItems.server.ts';

export const { GET, PATCH, DELETE } = itemHandlers('test_string');
