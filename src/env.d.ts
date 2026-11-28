declare module "virtual:advent-dev-state" {
	export interface AdventDevState {
		date: string | null;
		unlockAll: boolean;
	}
	export const devState: AdventDevState | null;
}
