import { error } from '@sveltejs/kit';
import type { ObjectId } from 'mongodb';
import { db } from '#lib/mongo.server.ts';
import {
	defaultThemeSettings,
	type AccountThemeSettings,
	type ThemeSettings
} from '#lib/themes.ts';

type ThemePreferences = { revision: string; settings: ThemeSettings };
const users = () => db.collection<{ _id: ObjectId; theme_preferences?: ThemePreferences }>('user');

export async function getAccountThemes(userId: ObjectId): Promise<AccountThemeSettings> {
	const user = await users().findOne({ _id: userId }, { projection: { theme_preferences: 1 } });
	if (!user) error(404, 'User not found');
	const saved = user.theme_preferences;
	return {
		userId: userId.toHexString(),
		revision: saved?.revision ?? null,
		settings: saved?.settings ?? defaultThemeSettings()
	};
}

export async function saveAccountThemes(
	userId: ObjectId,
	revision: string | null,
	settings: ThemeSettings
): Promise<AccountThemeSettings> {
	const next = { revision: crypto.randomUUID(), settings };
	const filter =
		revision === null
			? { _id: userId, theme_preferences: { $exists: false } }
			: { _id: userId, 'theme_preferences.revision': revision };
	const result = await users().updateOne(filter, { $set: { theme_preferences: next } });
	if (result.matchedCount === 0) error(409, 'Theme settings changed. Reload and try again.');
	return { userId: userId.toHexString(), ...next };
}
