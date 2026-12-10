import { itemHandlers } from '#lib/userItems.server.ts';

export const { GET, PATCH, DELETE } = itemHandlers('pipeline');
