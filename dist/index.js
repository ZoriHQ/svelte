import { writable, readonly } from 'svelte/store';
import { onMount } from 'svelte';
// Create the Zori store
export function createZoriStore(config) {
    const isInitialized = writable(false);
    let scriptLoaded = false;
    const loadScript = () => {
        if (scriptLoaded || typeof window === 'undefined')
            return;
        // Initialize queue
        window.ZoriHQ = window.ZoriHQ || [];
        // Load script
        const script = document.createElement('script');
        script.src = 'https://cdn.zorihq.com/script.min.js';
        script.async = true;
        script.setAttribute('data-key', config.publishableKey);
        if (config.baseUrl) {
            script.setAttribute('data-base-url', config.baseUrl);
        }
        if (config.comebackThreshold !== undefined) {
            script.setAttribute('data-comeback-threshold', config.comebackThreshold.toString());
        }
        if (config.trackQuickSwitches !== undefined) {
            script.setAttribute('data-track-quick-switches', config.trackQuickSwitches.toString());
        }
        script.onload = () => {
            isInitialized.set(true);
        };
        document.head.appendChild(script);
        scriptLoaded = true;
    };
    const track = async (eventName, properties) => {
        const zori = window.ZoriHQ;
        if (!zori)
            return false;
        if (typeof zori.track === 'function') {
            return await zori.track(eventName, properties);
        }
        else {
            zori.push(['track', eventName, properties]);
            return true;
        }
    };
    const identify = async (userInfo) => {
        const zori = window.ZoriHQ;
        if (!zori)
            return false;
        if (typeof zori.identify === 'function') {
            return await zori.identify(userInfo);
        }
        else {
            zori.push(['identify', userInfo]);
            return true;
        }
    };
    const getVisitorId = async () => {
        const zori = window.ZoriHQ;
        if (!zori)
            return '';
        if (typeof zori.getVisitorId === 'function') {
            return await zori.getVisitorId();
        }
        return new Promise((resolve) => {
            zori.push(['getVisitorId', (id) => resolve(id)]);
        });
    };
    const getSessionId = () => {
        const zori = window.ZoriHQ;
        if (!zori || typeof zori.getSessionId !== 'function')
            return null;
        return zori.getSessionId();
    };
    const setConsent = (preferences) => {
        const zori = window.ZoriHQ;
        if (!zori)
            return false;
        if (typeof zori.setConsent === 'function') {
            return zori.setConsent(preferences);
        }
        else {
            zori.push(['setConsent', preferences]);
            return true;
        }
    };
    const optOut = () => {
        const zori = window.ZoriHQ;
        if (!zori)
            return false;
        if (typeof zori.optOut === 'function') {
            return zori.optOut();
        }
        else {
            zori.push(['optOut']);
            return true;
        }
    };
    const hasConsent = () => {
        const zori = window.ZoriHQ;
        if (!zori || typeof zori.hasConsent !== 'function')
            return true;
        return zori.hasConsent();
    };
    // Load script immediately
    if (typeof window !== 'undefined') {
        loadScript();
    }
    return {
        isInitialized: readonly(isInitialized),
        track,
        identify,
        getVisitorId,
        getSessionId,
        setConsent,
        optOut,
        hasConsent,
    };
}
// Global store instance (optional, for app-wide usage)
let globalStore = null;
export function initZori(config) {
    if (!globalStore) {
        globalStore = createZoriStore(config);
    }
    return globalStore;
}
export function getZori() {
    if (!globalStore) {
        throw new Error('Zori not initialized. Call initZori(config) first.');
    }
    return globalStore;
}
// Action: trackClick
export function trackClick(node, options = {}) {
    const handleClick = async () => {
        const store = getZori();
        await store.track(options.eventName || 'click', options.properties || {});
    };
    node.addEventListener('click', handleClick);
    return {
        destroy() {
            node.removeEventListener('click', handleClick);
        },
    };
}
// Helper: usePageView (for components)
export function usePageView(properties) {
    const store = getZori();
    onMount(() => {
        const unsubscribe = store.isInitialized.subscribe((initialized) => {
            if (initialized) {
                store.track('page_view', {
                    page_title: document.title,
                    page_path: window.location.pathname,
                    page_search: window.location.search,
                    page_hash: window.location.hash,
                    ...properties,
                });
                unsubscribe();
            }
        });
    });
}
// Helper: useTrackEvent (for components)
export function useTrackEvent(eventName, properties) {
    const store = getZori();
    onMount(() => {
        const unsubscribe = store.isInitialized.subscribe((initialized) => {
            if (initialized) {
                store.track(eventName, properties);
                unsubscribe();
            }
        });
    });
}
// Helper: useIdentify (for components)
export function useIdentify(userInfo) {
    const store = getZori();
    onMount(() => {
        if (!userInfo)
            return;
        const unsubscribe = store.isInitialized.subscribe((initialized) => {
            if (initialized) {
                store.identify(userInfo);
                unsubscribe();
            }
        });
    });
}
// Export default
export default {
    createZoriStore,
    initZori,
    getZori,
    trackClick,
    usePageView,
    useTrackEvent,
    useIdentify,
};
