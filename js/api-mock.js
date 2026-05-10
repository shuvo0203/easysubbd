const SUPABASE_URL = 'https://afbheddhzalracgsekli.supabase.co';
const SUPABASE_KEY = 'sb_secret_po0Ir-UXpQP-Zu_ye2fiLw_A2Bpnfot'; // updated from .env
const HEADERS = {
    'apikey': SUPABASE_KEY,
    'Authorization': 'Bearer ' + SUPABASE_KEY,
    'Content-Type': 'application/json'
};

const originalFetch = window.fetch;

// Mini Supabase SDK Wrapper to satisfy frontend code expecting supabase.from()
window.supabase = {
    from: (table) => ({
        update: (data) => ({
            eq: async (column, value) => {
                try {
                    const res = await window.fetch(`/api/${table}?${column}=${encodeURIComponent(value)}`, {
                        method: 'PATCH',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(data)
                    });
                    if (!res.ok) throw new Error(await res.text());
                    const responseData = await res.json().catch(() => null);
                    return { data: responseData, error: null };
                } catch (error) {
                    return { data: null, error };
                }
            }
        })
    })
};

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
        const bodyStr = options?.body;
        
        const jsonResponse = (data, status = 200) => {
            return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
        };

        const handleMock = async () => {
            console.log(`[Static Mock] Calling direct Supabase for ${method} ${pathname}`);
            
            if (pathname === '/api/health') return jsonResponse({ status: 'ok', database: 'supabase_static' });
            
            if (pathname === '/api/categories' && method === 'GET') {
                return jsonResponse([
                    { name: "Streaming Services", icon: "🎬" },
                    { name: "Educational Tools", icon: "📚" },
                    { name: "Premium Apps", icon: "🚀" },
                    { name: "Gaming", icon: "🎮" }
                ]);
            }
            
            if (pathname === '/api/products') {
                if (method === 'GET') {
                    try {
                        const res = await originalFetch(`${SUPABASE_URL}/rest/v1/products?select=*`, { headers: HEADERS });
                        if (!res.ok) throw new Error("Supabase error");
                        const data = await res.json();
                        const products = data.map(p => {
                            let parsedVariants = typeof p.variants === 'string' ? JSON.parse(p.variants) : (p.variants || []);
                            if (!Array.isArray(parsedVariants) && parsedVariants.isContainer) {
                                return { ...p, variants: parsedVariants.variants, category: parsedVariants.category, section: parsedVariants.section, order_index: parsedVariants.order_index, imageSize: parsedVariants.imageSize };
                            }
                            return { ...p, variants: parsedVariants, section: 'all_products', order_index: 0 };
                        });
                        return jsonResponse(products);
                    } catch (e) {
                        return jsonResponse({ error: e.message }, 500);
                    }
                } else if (method === 'POST') {
                    try {
                        const products = JSON.parse(bodyStr);
                        const toInsert = (Array.isArray(products) ? products : [products]).map(p => ({
                            id: p.id,
                            slug: p.slug || p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                            name: p.name,
                            price: parseFloat(p.price || 0),
                            "oldPrice": parseFloat(p.oldPrice || 0),
                            image: p.image,
                            description: p.description,
                            badge: p.badge,
                            rating: p.rating || 0,
                            variants: JSON.stringify({ isContainer: true, variants: p.variants || [], category: p.category, section: p.section || 'all_products', order_index: p.order_index || 0, imageSize: p.imageSize || '' })
                        }));
                        await originalFetch(`${SUPABASE_URL}/rest/v1/products?id=neq.non-existent-id`, { method: 'DELETE', headers: HEADERS });
                        await originalFetch(`${SUPABASE_URL}/rest/v1/products`, { method: 'POST', headers: { ...HEADERS, 'Prefer': 'return=minimal' }, body: JSON.stringify(toInsert) });
                        return jsonResponse({ success: true });
                    } catch (e) {
                        return jsonResponse({ error: e.message }, 500);
                    }
                }
            }

            if (pathname === '/api/slider') {
                if (method === 'GET') {
                    const res = await originalFetch(`${SUPABASE_URL}/rest/v1/slider_images?select=*`, { headers: HEADERS });
                    return res;
                } else if (method === 'POST') {
                    try {
                        const images = JSON.parse(bodyStr);
                        await originalFetch(`${SUPABASE_URL}/rest/v1/slider_images?id=neq.-1`, { method: 'DELETE', headers: HEADERS });
                        if (images.length > 0) {
                            await originalFetch(`${SUPABASE_URL}/rest/v1/slider_images`, { method: 'POST', headers: { ...HEADERS, 'Prefer': 'return=minimal' }, body: JSON.stringify(images.map(img => ({url: img.url}))) });
                        }
                        return jsonResponse({ success: true });
                    } catch (e) {
                        return jsonResponse({ error: e.message }, 500);
                    }
                }
            }
            
            if (pathname === '/api/users') {
                if (method === 'GET') {
                    return originalFetch(`${SUPABASE_URL}/rest/v1/users?select=*`, { headers: HEADERS });
                } else if (method === 'POST') {
                    try {
                        const user = JSON.parse(bodyStr);
                        await originalFetch(`${SUPABASE_URL}/rest/v1/users`, { method: 'POST', headers: { ...HEADERS, 'Prefer': 'return=minimal' }, body: JSON.stringify({ 
                            name: user.name, email: user.email || null, password: user.password, phone: user.phone || null,
                            ip_history: user.ip_history || [], total_spent: user.total_spent || 0, order_count: user.order_count || 1,
                            customer_tag: user.customer_tag || 'new', first_seen: user.first_seen || new Date().toISOString(),
                            last_seen: user.last_seen || new Date().toISOString()
                        }) });
                        return jsonResponse({ success: true });
                    } catch (e) {
                        return jsonResponse({ error: e.message }, 500);
                    }
                } else if (method === 'PATCH') {
                    try {
                        const user = JSON.parse(bodyStr);
                        const { email, phone, id, ...updateFields } = user;
                        let endpoint = `${SUPABASE_URL}/rest/v1/users?`;
                        if (id) endpoint += `id=eq.${encodeURIComponent(id)}`;
                        else if (email) endpoint += `email=eq.${encodeURIComponent(email)}`;
                        else if (phone) endpoint += `phone=eq.${encodeURIComponent(phone)}`;
                        
                        await originalFetch(endpoint, { method: 'PATCH', headers: HEADERS, body: JSON.stringify(updateFields) });
                        return jsonResponse({ success: true });
                    } catch(e) {
                        return jsonResponse({ error: e.message }, 500);
                    }
                }
            }
            
            if (pathname === '/api/orders') {
                if (method === 'GET') {
                    const email = parsedUrl.searchParams.get('email');
                    let query = `${SUPABASE_URL}/rest/v1/orders?select=*&order=date.desc`;
                    if (email) query += `&customer_email=eq.${encodeURIComponent(email)}`;
                    try {
                        const res = await originalFetch(query, { headers: HEADERS });
                        const data = await res.json();
                        const formatted = data.map(o => ({
                            id: o.id, date: o.date,
                            items: typeof o.items === 'string' ? JSON.parse(o.items) : (o.items || []),
                            total: o.total, tip: o.tip || 0, discount: o.discount || 0, status: o.status, paymentMethod: o.paymentMethod,
                            customer: { name: o.customer_name, email: o.customer_email, phone: o.customer_phone, whatsapp: o.customer_whatsapp || o.customer_phone, last4: o.customer_last4 || '' },
                            ip_address: o.ip_address, device_type: o.device_type,
                            confirmed_at: o.confirmed_at, delivered_at: o.delivered_at, abandoned_at: o.abandoned_at, pixel_purchase_fired: o.pixel_purchase_fired
                        }));
                        return jsonResponse(formatted);
                    } catch (e) {
                        return jsonResponse({ error: e.message }, 500);
                    }
                } else if (method === 'POST') {
                    try {
                        const order = JSON.parse(bodyStr);
                        const { id, date, items, total, status, paymentMethod, customer } = order;
                        
                        let isUpdate = false;
                        if (id) {
                            const existingRes = await originalFetch(`${SUPABASE_URL}/rest/v1/orders?select=*&id=eq.${id}`, { headers: HEADERS });
                            const existing = await existingRes.json();
                            isUpdate = existing && existing.length > 0;
                        }
                        
                        if (isUpdate) {
                            const updateFields = { status };
                            if ('ip_address' in order) updateFields.ip_address = order.ip_address;
                            if ('device_type' in order) updateFields.device_type = order.device_type;
                            if ('confirmed_at' in order) updateFields.confirmed_at = order.confirmed_at;
                            if ('delivered_at' in order) updateFields.delivered_at = order.delivered_at;
                            if ('abandoned_at' in order) updateFields.abandoned_at = order.abandoned_at;
                            if ('pixel_purchase_fired' in order) updateFields.pixel_purchase_fired = order.pixel_purchase_fired;
                            
                            await originalFetch(`${SUPABASE_URL}/rest/v1/orders?id=eq.${id}`, { method: 'PATCH', headers: HEADERS, body: JSON.stringify(updateFields) });
                            return jsonResponse({ success: true, id });
                        } else {
                            const insertResp = await originalFetch(`${SUPABASE_URL}/rest/v1/orders`, { method: 'POST', headers: { ...HEADERS, 'Prefer': 'return=representation' }, body: JSON.stringify({
                                date: date, items: JSON.stringify(items), total: total, tip: order.tip || 0, discount: order.discount || 0,
                                status: status, paymentMethod: paymentMethod, customer_name: customer.name, customer_email: customer.email,
                                customer_phone: customer.phone, customer_whatsapp: customer.whatsapp || customer.phone, customer_last4: customer.last4 || '',
                                ip_address: order.ip_address, device_type: order.device_type, 
                                confirmed_at: order.confirmed_at, delivered_at: order.delivered_at, abandoned_at: order.abandoned_at, pixel_purchase_fired: order.pixel_purchase_fired || false
                            }) });
                            const insertedData = await insertResp.json();
                            const newId = insertedData[0]?.id;
                            return jsonResponse({ success: true, id: newId });
                        }
                    } catch(e) {
                        return jsonResponse({ error: e.message }, 500);
                    }
                } else if (method === 'PATCH') {
                    try {
                        const updateFields = JSON.parse(bodyStr);
                        const id = url.searchParams ? url.searchParams.get('id') : new URL(url, window.location.origin).searchParams.get('id');
                        await originalFetch(`${SUPABASE_URL}/rest/v1/orders?id=eq.${id}`, { method: 'PATCH', headers: HEADERS, body: JSON.stringify(updateFields) });
                        return jsonResponse({ success: true });
                    } catch(e) {
                        return jsonResponse({ error: e.message }, 500);
                    }
                }
            }

            if (pathname === '/api/upload') {
                return jsonResponse({ error: "Image uploads are disabled. Please provide direct Image URLs." }, 400);
            }
            
            return jsonResponse({ error: "Not found in mock" }, 404);
        };

        try {
            const response = await originalFetch(url, options).catch(() => null);
            
            // If response is OK, check if it's actually JSON
            if (response && response.ok) {
                const contentType = response.headers.get('content-type');
                if (contentType && contentType.includes('application/json')) {
                    return response;
                }
                console.warn(`[Static Mock] Received non-JSON response (200 OK) for ${pathname}. Falling back to mock.`);
            }

            return handleMock();
        } catch (e) {
            console.error('[Static Mock] Fetch error:', e);
            return handleMock();
        }

    }
    
    return originalFetch(url, options);
};

console.log("Supabase Mock Backend Loaded for Static Pages!");
