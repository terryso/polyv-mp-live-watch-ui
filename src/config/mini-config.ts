export const MINI_ASSETS_PRIFIX = PUBLIC_PATH;

export function getAssetsUrl(url: string): string {
  return MINI_ASSETS_PRIFIX + url;
}
