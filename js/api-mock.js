// js/api-mock.js - Removed secret keys from frontend to avoid "Forbidden use of secret API key" error.
(function() {
    const originalFetch = window.fetch;

    // Mini Supabase SDK Wrapper to satisfy frontend code expecting supabase.from()
    if (!window.supabase || !window.supabase.createClient) {
        window.supabase = {
            ...window.supabase,
            from: (table) => ({
                update: (data) => ({
                    eq: async (column, value) => {
                        try {
                            const res = await originalFetch(`/api/${table}?${column}=${encodeURIComponent(value)}`, {
                                method: 'PATCH',
                                headers: {
                                    'Content-Type': 'text/plain'
                                },
                                body: JSON.stringify(data)
                            });
                            if (!res.ok) throw new Error(await res.clone().text());
                            const responseData = await res.clone().json().catch(() => null);
                            return { data: responseData, error: null };
                        } catch (error) {
                            return { data: null, error };
                        }
                    }
                })
            })
        };
    }

    // Bypass mock in dev environment to use the real server.js proxy/API
    const isDev = window.location.hostname === 'localhost' || 
                  window.location.hostname.includes('aistudio') ||
                  window.location.hostname.includes('127.0.0.1') ||
                  window.location.hostname.includes('run.app');

    window.fetch = async function(url, options) {
        if (typeof url !== 'string') return originalFetch(url, options);
        
        // Parse URL
        let parsedUrl;
        try {
            parsedUrl = new URL(url, window.location.origin);
        } catch {
            return originalFetch(url, options);
        }
        
        const pathname = parsedUrl.pathname;
        
        // If it's an API call, decide whether to handle it
        if (pathname.startsWith('/api/')) {
            const method = options?.method || 'GET';
            
            // If we have a real backend (Node or Cloudflare), always use it.
            // If it fails, we fall back to a simple local mock only for non-destructive GETs
            // OR we just let it fail if it's a real API call.
            try {
                const response = await originalFetch(url, options);
                
                // If response is OK, we are good
                if (response.ok) {
                    return response;
                }
                
                // If it's a 404 or other error, we might want to check the mock for simple things
                // but we absolutely MUST NOT use secret keys here.
                return response;
            } catch (e) {
                console.error('[API Proxy] Fetch error:', e);
                throw e;
            }
        }
        
        return originalFetch(url, options);
    };

    console.log("Supabase Mock Backend Loaded (Proxy Mode)!");
})();

