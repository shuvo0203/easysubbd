const fs = require('fs');

let content = fs.readFileSync('js/script.js', 'utf8');
content = content.replace(/await res\.json\(\)/g, "await res.clone().json()");
content = content.replace(/await response\.json\(\)/g, "await response.clone().json()");
content = content.replace(/await sliderRes\.json\(\)/g, "await sliderRes.clone().json()");
content = content.replace(/await ipRes\.json\(\)/g, "await ipRes.clone().json()");
content = content.replace(/await usersRes\.json\(\)/g, "await usersRes.clone().json()");
content = content.replace(/await createRes\.json\(\)/g, "await createRes.clone().json()");

fs.writeFileSync('js/script.js', content);

let apiMock = fs.readFileSync('js/api-mock.js', 'utf8');
apiMock = apiMock.replace(/await res\.json\(\)/g, "await res.clone().json()");
apiMock = apiMock.replace(/await res\.text\(\)/g, "await res.clone().text()");
fs.writeFileSync('js/api-mock.js', apiMock);
