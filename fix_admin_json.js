const fs = require('fs');
let admin = fs.readFileSync('js/admin.js', 'utf8');
admin = admin.replace(/await res\.json\(\)/g, "await res.clone().json()");
admin = admin.replace(/await prodRes\.json\(\)/g, "await prodRes.clone().json()");
admin = admin.replace(/await orderRes\.json\(\)/g, "await orderRes.clone().json()");
admin = admin.replace(/await sliderRes\.json\(\)/g, "await sliderRes.clone().json()");
admin = admin.replace(/await usersRes\.json\(\)/g, "await usersRes.clone().json()");
fs.writeFileSync('js/admin.js', admin);
