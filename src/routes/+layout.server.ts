import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ route }) => {
	return {
		showSidebar: route.id !== '/' && route.id !== '/login'
	};
};
