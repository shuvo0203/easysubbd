// js/api-mock.js - Removed secret keys from frontend to avoid "Forbidden use of secret API key" error.
(function() {
    const originalFetch = window.fetch;

    // Mini Supabase SDK Wrapper to satisfy frontend code expecting supabase.from()
    if (!window.supabase) window.supabase = {};
    
    // Ensure .from() exists for simple mocks
    if (!window.supabase.from) {
        window.supabase.from = (table) => ({
            select: (cols) => ({
                order: (col, opts) => ({
                    limit: (n) => ({
                        then: async (resolve) => {
                            try {
                                const res = await originalFetch(`/api/${table}`);
                                if (!res.ok) throw new Error(await res.text());
                                const data = await res.json();
                                resolve({ data: Array.isArray(data) ? data : [], error: null });
                            } catch (error) {
                                resolve({ data: null, error });
                            }
                        }
                    })
                }),
                eq: async (column, value) => {
                    try {
                        const res = await originalFetch(`/api/${table}?${column}=${encodeURIComponent(value)}`);
                        if (!res.ok) throw new Error(await res.text());
                        const data = await res.json();
                        return { data: Array.isArray(data) ? data : [], error: null };
                    } catch (error) {
                        return { data: null, error };
                    }
                }
            }),
            update: (data) => ({
                eq: async (column, value) => {
                    try {
                        const res = await originalFetch(`/api/${table}?${column}=${encodeURIComponent(value)}`, {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(data)
                        });
                        if (!res.ok) throw new Error(await res.text());
                        const responseData = await res.json().catch(() => null);
                        return { data: responseData, error: null };
                    } catch (error) {
                        return { data: null, error };
                    }
                }
            }),
            insert: (data) => ({
                select: () => ({
                    then: async (resolve) => {
                        try {
                            const res = await originalFetch(`/api/${table}`, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify(data)
                            });
                            if (!res.ok) throw new Error(await res.text());
                            const responseData = await res.json();
                            resolve({ data: [responseData], error: null });
                        } catch (error) {
                            resolve({ data: null, error });
                        }
                    }
                })
            })
        });
    }

    // Ensure .createClient exists to prevent crashes in Admin Panel if SDK fails
    if (!window.supabase.createClient) {
        window.supabase.createClient = () => window.supabase;
    }

    // Mock storage to prevent crashes in Admin Panel
    if (!window.supabase.storage) {
        window.supabase.storage = {
            from: (bucket) => ({
                list: async () => ({ data: [], error: null }),
                getPublicUrl: (name) => ({ data: { publicUrl: `/storage/${bucket}/${name}` } }),
                upload: async () => ({ data: { path: 'fallback' }, error: null }),
                remove: async () => ({ data: null, error: null })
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

