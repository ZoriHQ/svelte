import { type Readable } from 'svelte/store';
import type { ZoriConfig, UserInfo, ZoriCoreAPI } from '@zorihq/types';
export type { ZoriConfig, ConsentPreferences, UserInfo } from '@zorihq/types';
export interface ZoriStore extends Omit<ZoriCoreAPI, 'getSessionId'> {
    isInitialized: Readable<boolean>;
    getSessionId: () => string | null;
}
export declare function createZoriStore(config: ZoriConfig): ZoriStore;
export declare function initZori(config: ZoriConfig): ZoriStore;
export declare function getZori(): ZoriStore;
export declare function trackClick(node: HTMLElement, options?: {
    eventName?: string;
    properties?: Record<string, any>;
}): {
    destroy(): void;
};
export declare function usePageView(properties?: Record<string, any>): void;
export declare function useTrackEvent(eventName: string, properties?: Record<string, any>): void;
export declare function useIdentify(userInfo: UserInfo | null): void;
declare const _default: {
    createZoriStore: typeof createZoriStore;
    initZori: typeof initZori;
    getZori: typeof getZori;
    trackClick: typeof trackClick;
    usePageView: typeof usePageView;
    useTrackEvent: typeof useTrackEvent;
    useIdentify: typeof useIdentify;
};
export default _default;
//# sourceMappingURL=index.d.ts.map