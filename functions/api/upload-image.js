export async function onRequestPost({ request }) {
  const SUPABASE_URL = 'https://afbheddhzalracgsekli.supabase.co';
  const SUPABASE_KEY = 'sb_secret_po0Ir-UXpQP-Zu_ye2fiLw_A2Bpnfot';

  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    
    if (!file) {
      throw new Error('No file provided');
    }

    const filename = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]/g, '_')}`;
    const fileArrayBuffer = await file.arrayBuffer();

    const response = await fetch(`${SUPABASE_URL}/storage/v1/object/product-images/${filename}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${SUPABASE_KEY}`,
        'apikey': SUPABASE_KEY,
        'Content-Type': file.type || 'application/octet-stream'
      },
      body: fileArrayBuffer
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || 'Supabase upload failed');
    }

    const imageUrl = `${SUPABASE_URL}/storage/v1/object/public/product-images/${filename}`;
    
    return new Response(JSON.stringify({ 
      success: true, 
      result: { 
        variants: [imageUrl] 
      } 
    }), {
      status: 200,
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json'
      }
    });

  } catch (error) {
    return new Response(JSON.stringify({ success: false, errors: [{ message: error.message }] }), {
      status: 500,
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json'
      }
    });
  }
}

export async function onRequestOptions() {
  return new Response(null, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    }
  });
}
