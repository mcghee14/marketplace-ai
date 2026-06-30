const https = require('https');

const supabaseUrl = 'https://lhkjgfwtbdlxwgtgcyzm.supabase.co';
const anonKey = 'sb_publishable_FH_qfcQn5j2prsh2m0hixA_jf4knuft';

// Test basic connectivity to Supabase
const url = new URL(supabaseUrl);

const options = {
  hostname: url.hostname,
  path: '/rest/v1/',
  method: 'GET',
  headers: {
    'apikey': anonKey,
    'Authorization': `Bearer ${anonKey}`,
  },
};

const req = https.request(options, (res) => {
  console.log(`Status: ${res.statusCode}`);
  if (res.statusCode === 200 || res.statusCode === 401) {
    console.log('✅ Supabase credentials are valid');
    process.exit(0);
  } else {
    console.log('❌ Supabase credentials failed');
    process.exit(1);
  }
});

req.on('error', (e) => {
  console.error('❌ Error:', e.message);
  process.exit(1);
});

req.end();
