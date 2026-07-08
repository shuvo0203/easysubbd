const fs = require('fs');

let content = fs.readFileSync('js/script.js', 'utf8');

// Pattern 1: Order creation
content = content.replace(
/        if \(\!response\.ok\) \{\n            const errorData = await response\.json\(\)\.catch\(\(\)=>(\{\})\);\n            reportSystemError\('Order Creation Failed', errorData\.error \|\| 'API returned non-ok status', \{ order: newOrder \}\);\n            throw new Error\(errorData\.error \|\| 'Failed to sync order to server'\);\n        \}\n\n        const responseData = await response\.json\(\);/g,
`        let responseData = {};
        try { responseData = await response.json(); } catch(e) {}
        
        if (!response.ok) {
            reportSystemError('Order Creation Failed', responseData.error || 'API returned non-ok status', { order: newOrder });
            throw new Error(responseData.error || 'Failed to sync order to server');
        }`);

// Pattern 2: User account creation
content = content.replace(
/            if \(\!res\.ok\) \{\n                const errData = await res\.json\(\);\n                throw new Error\(errData\.error \|\| 'Failed to create account'\);\n            \}\n\n            const newUser = await res\.json\(\);/g,
`            let newUser = {};
            try { newUser = await res.json(); } catch(e) {}
            
            if (!res.ok) {
                throw new Error(newUser.error || 'Failed to create account');
            }`);

// Pattern 3: User login
content = content.replace(
/            if \(\!res\.ok\) \{\n                const errData = await res\.json\(\);\n                if \(errData\.error === 'Incorrect password'\) \{\n                    reportSystemError\('Login Failed: Wrong Password', \`Phone: \$\{identifier\}\`\);\n                \}\n                if \(errData\.error === 'No password set\. Please sign up to set a password\.'\) \{\n                    showToast\(errData\.error, 'error'\);\n                    toggleAuthMode\(\);\n                    return;\n                \}\n                throw new Error\(errData\.error \|\| 'Authentication failed'\);\n            \}\n\n            const user = await res\.json\(\);/g,
`            let user = {};
            try { user = await res.json(); } catch(e) {}
            
            if (!res.ok) {
                if (user.error === 'Incorrect password') {
                    reportSystemError('Login Failed: Wrong Password', \`Phone: \$\{identifier\}\`);
                }
                if (user.error === 'No password set. Please sign up to set a password.') {
                    showToast(user.error, 'error');
                    toggleAuthMode();
                    return;
                }
                throw new Error(user.error || 'Authentication failed');
            }`);

fs.writeFileSync('js/script.js', content);
console.log("Replaced JSON patterns in script.js");
