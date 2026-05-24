const fs = require('fs');
let rules = fs.readFileSync('firestore.rules', 'utf8');

// Replace all combinations of "existing().userId == request.auth.uid" with "resource.data.userId == request.auth.uid"
rules = rules.replace(/existing\(\)\.userId == request\.auth\.uid/g, "resource.data.userId == request.auth.uid");
rules = rules.replace(/incoming\(\)/g, "request.resource.data");
rules = rules.replace(/existing\(\)/g, "resource.data");

fs.writeFileSync('firestore.rules', rules);
