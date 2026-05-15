export async function onRequest(context) {
    const { request, params, env } = context;
    
    const SUPABASE_URL = env.SUPABASE_URL || 'https://afbheddhzalracgsekli.supabase.co';
    const SUPABASE_KEY = env.SUPABASE_KEY || 'sb_publishable_zbwrFdZFbViG-hPb0_ZOBg_NzUe-hUH';

    const HEADERS = {
        'apikey': SUPABASE_KEY,
        'Authorization': 'Bearer ' + SUPABASE_KEY,
        'Content-Type': 'application/json'
    };

    const corsHeaders = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
    };

    function jsonResponse(data, status = 200) {
        return new Response(JSON.stringify(data), {
            status,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }

    if (request.method === 'OPTIONS') {
        return new Response(null, { headers: corsHeaders });
    }

    const path = '/' + (params.path ? params.path.join('/') : '');
    const url = new URL(request.url);
    const method = request.method;
    const bodyStr = (method !== 'GET' && method !== 'HEAD') ? await request.text() : null;

    // /api/health
    if (path === '/health') {
        return jsonResponse({ status: 'ok', database: 'supabase_cf' });
    }

    // /api/categories
    if (path === '/categories' && method === 'GET') {
        return jsonResponse([
            { name: "Streaming Services", icon: "🎬" },
            { name: "Educational Tools", icon: "📚" },
            { name: "Premium Apps", icon: "🚀" },
            { name: "Gaming", icon: "🎮" }
        ]);
    }

    // /api/products
    if (path === '/products') {
        if (method === 'GET') {
            try {
                const res = await fetch(`${SUPABASE_URL}/rest/v1/products?select=*`, { headers: HEADERS });
                if (!res.ok) throw new Error("Supabase error: " + res.status);
                const data = await res.json();
                const products = data.map(p => {
                    let parsedVariants = typeof p.variants === 'string' ? JSON.parse(p.variants) : (p.variants || []);
                    if (!Array.isArray(parsedVariants) && parsedVariants.isContainer) {
                        return { ...p, variants: parsedVariants.variants, category: parsedVariants.category, section: parsedVariants.section, order_index: parsedVariants.order_index };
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
                    oldPrice: parseFloat(p.oldPrice || 0),
                    image: p.image,
                    description: p.description,
                    badge: p.badge,
                    rating: p.rating || 0,
                    variants: JSON.stringify({ isContainer: true, variants: p.variants || [], category: p.category, section: p.section || 'all_products', order_index: p.order_index || 0 })
                }));
                await fetch(`${SUPABASE_URL}/rest/v1/products?id=neq.non-existent-id`, { method: 'DELETE', headers: HEADERS });
                await fetch(`${SUPABASE_URL}/rest/v1/products`, { method: 'POST', headers: { ...HEADERS, 'Prefer': 'return=minimal' }, body: JSON.stringify(toInsert) });
                return jsonResponse({ success: true });
            } catch (e) {
                return jsonResponse({ error: e.message }, 500);
            }
        }
    }

    // /api/slider
    if (path === '/slider') {
        if (method === 'GET') {
            try {
                const res = await fetch(`${SUPABASE_URL}/rest/v1/slider_images?select=*`, { headers: HEADERS });
                const data = await res.json();
                return jsonResponse(data);
            } catch (e) {
                return jsonResponse({ error: e.message }, 500);
            }
        } else if (method === 'POST') {
            try {
                const images = JSON.parse(bodyStr);
                await fetch(`${SUPABASE_URL}/rest/v1/slider_images?id=neq.-1`, { method: 'DELETE', headers: HEADERS });
                if (images.length > 0) {
                    await fetch(`${SUPABASE_URL}/rest/v1/slider_images`, {
                        method: 'POST',
                        headers: { ...HEADERS, 'Prefer': 'return=minimal' },
                        body: JSON.stringify(images.map(img => ({ url: img.url })))
                    });
                }
                return jsonResponse({ success: true });
            } catch (e) {
                return jsonResponse({ error: e.message }, 500);
            }
        }
    }

    // /api/users
    if (path === '/users') {
        if (method === 'GET') {
            try {
                const res = await fetch(`${SUPABASE_URL}/rest/v1/users?select=*`, { headers: HEADERS });
                const data = await res.json();
                return jsonResponse(data);
            } catch (e) {
                return jsonResponse({ error: e.message }, 500);
            }
        } else if (method === 'POST') {
            try {
                const user = JSON.parse(bodyStr);
                await fetch(`${SUPABASE_URL}/rest/v1/users`, {
                    method: 'POST',
                    headers: { ...HEADERS, 'Prefer': 'return=minimal' },
                    body: JSON.stringify({ name: user.name, email: user.email || null, password: user.password, phone: user.phone || null })
                });
                return jsonResponse({ success: true });
            } catch (e) {
                return jsonResponse({ error: e.message }, 500);
            }
        }
    }

    // /api/orders
    if (path === '/orders') {
        if (method === 'GET') {
            const email = url.searchParams.get('email');
            const phone = url.searchParams.get('phone');
            let query = `${SUPABASE_URL}/rest/v1/orders?select=*&order=date.desc`;
            if (email) query += `&customer_email=eq.${encodeURIComponent(email)}`;
            if (phone) query += `&customer_phone=eq.${encodeURIComponent(phone)}`;

            try {
                const res = await fetch(query, { headers: HEADERS });
                const data = await res.json();
                const formatted = data.map(o => ({
                    id: o.id, date: o.date,
                    items: typeof o.items === 'string' ? JSON.parse(o.items) : (o.items || []),
                    total: o.total, tip: o.tip || 0, discount: o.discount || 0,
                    status: o.status, paymentMethod: o.paymentMethod,
                    customer: {
                        name: o.customer_name, email: o.customer_email,
                        phone: o.customer_phone, whatsapp: o.customer_whatsapp || o.customer_phone,
                        last4: o.customer_last4 || ''
                    },
                    ip_address: o.ip_address,
                    device_type: o.device_type,
                    abandoned_at: o.abandoned_at,
                    pixel_purchase_fired: o.pixel_purchase_fired,
                    delivered_at: o.delivered_at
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
                    const existingRes = await fetch(`${SUPABASE_URL}/rest/v1/orders?select=*&id=eq.${id}`, { headers: HEADERS });
                    const existing = await existingRes.json();
                    isUpdate = existing && existing.length > 0;
                }
                
                if (isUpdate) {
                    const updateFields = { status };
                    if ('ip_address' in order) updateFields.ip_address = order.ip_address;
                    if ('device_type' in order) updateFields.device_type = order.device_type;
                    if ('abandoned_at' in order) updateFields.abandoned_at = order.abandoned_at;
                    if ('pixel_purchase_fired' in order) updateFields.pixel_purchase_fired = order.pixel_purchase_fired;
                    if ('delivered_at' in order) updateFields.delivered_at = order.delivered_at;

                    const updateRes = await fetch(`${SUPABASE_URL}/rest/v1/orders?id=eq.${id}`, {
                        method: 'PATCH', headers: HEADERS, body: JSON.stringify(updateFields)
                    });
                    
                    if (!updateRes.ok) {
                        const errText = await updateRes.text();
                        if (errText.includes('column')) {
                            await fetch(`${SUPABASE_URL}/rest/v1/orders?id=eq.${id}`, {
                                method: 'PATCH', headers: HEADERS, body: JSON.stringify({ status: updateFields.status })
                            });
                        } else {
                            throw new Error(errText);
                        }
                    }
                    return jsonResponse({ success: true, id });
                } else {
                    const insertPayload = {
                        date, items: JSON.stringify(items), total,
                        tip: order.tip || 0, discount: order.discount || 0,
                        status, paymentMethod,
                        customer_name: customer.name, customer_email: customer.email,
                        customer_phone: customer.phone,
                        customer_whatsapp: customer.whatsapp || customer.phone,
                        customer_last4: customer.last4 || '',
                        ip_address: order.ip_address, device_type: order.device_type,
                        abandoned_at: order.abandoned_at,
                        pixel_purchase_fired: order.pixel_purchase_fired || false,
                        delivered_at: order.delivered_at
                    };

                    let insertResp = await fetch(`${SUPABASE_URL}/rest/v1/orders`, {
                        method: 'POST',
                        headers: { ...HEADERS, 'Prefer': 'return=representation' },
                        body: JSON.stringify(insertPayload)
                    });

                    if (!insertResp.ok) {
                        const errText = await insertResp.text();
                        if (errText.includes('column')) {
                            delete insertPayload.abandoned_at;
                            delete insertPayload.pixel_purchase_fired;
                            delete insertPayload.delivered_at;
                            insertResp = await fetch(`${SUPABASE_URL}/rest/v1/orders`, {
                                method: 'POST',
                                headers: { ...HEADERS, 'Prefer': 'return=representation' },
                                body: JSON.stringify(insertPayload)
                            });
                        }
                        if (!insertResp.ok) throw new Error(await insertResp.text());
                    }

                    const insertedData = await insertResp.json();
                    const newId = insertedData[0]?.id;
                    return jsonResponse({ success: true, id: newId });
                }
            } catch (e) {
                return jsonResponse({ error: e.message }, 500);
            }
        } else if (method === 'PATCH') {
            try {
                const updateFields = JSON.parse(bodyStr);
                const id = url.searchParams.get('id');
                const patchRes = await fetch(`${SUPABASE_URL}/rest/v1/orders?id=eq.${id}`, {
                    method: 'PATCH',
                    headers: HEADERS,
                    body: JSON.stringify(updateFields)
                });
                
                if (!patchRes.ok) {
                    const errText = await patchRes.text();
                    if (errText.includes('column')) {
                        const retryRes = await fetch(`${SUPABASE_URL}/rest/v1/orders?id=eq.${id}`, {
                            method: 'PATCH',
                            headers: HEADERS,
                            body: JSON.stringify({ status: updateFields.status })
                        });
                        if (!retryRes.ok) throw new Error(await retryRes.text());
                    } else {
                        throw new Error(errText);
                    }
                }
                return jsonResponse({ success: true });
            } catch (e) {
                return jsonResponse({ error: e.message }, 500);
            }
        }
    }

    // /api/logs
    if (path === '/logs') {
        if (method === 'GET') {
            try {
                const res = await fetch(`${SUPABASE_URL}/rest/v1/system_logs?select=*&order=created_at.desc&limit=50`, { headers: HEADERS });
                const data = await res.json();
                return jsonResponse(data);
            } catch (e) {
                return jsonResponse({ error: e.message }, 500);
            }
        } else if (method === 'POST') {
            try {
                const log = JSON.parse(bodyStr);
                await fetch(`${SUPABASE_URL}/rest/v1/system_logs`, {
                    method: 'POST',
                    headers: { ...HEADERS, 'Prefer': 'return=minimal' },
                    body: JSON.stringify({
                        type: log.type || 'info',
                        title: log.title || 'Log Entry',
                        message: log.message || '',
                        detail: log.detail || '',
                        metadata: JSON.stringify(log.metadata || {}),
                        created_at: new Date().toISOString()
                    })
                });
                return jsonResponse({ success: true });
            } catch (e) {
                return jsonResponse({ error: e.message }, 500);
            }
        }
    }

    // /api/upload-image
    if (path === '/upload-image' && method === 'POST') {
        // Mock proxying for Cloudflare Workers
        return jsonResponse({ success: true, result: { variants: ["https://via.placeholder.com/150"] } });
    }

    return jsonResponse({ error: "Not found" }, 404);
}
