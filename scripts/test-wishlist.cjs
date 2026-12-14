const assert = require('node:assert/strict');
const path = require('node:path');
const esbuild = require('esbuild');
const root = path.resolve(__dirname, '..');
const output = esbuild.buildSync({entryPoints:[path.join(root,'app/wishlist-model.ts')],bundle:true,format:'cjs',platform:'node',write:false});
const moduleResult = {exports:{}};
new Function('module','exports',output.outputFiles[0].text)(moduleResult,moduleResult.exports);
const {initialWish,wishResults,readWish} = moduleResult.exports;

// A development's cheapest two-bedroom home must not qualify a dearer three-bedroom home.
const brief = {...initialWish,countries:['Portugal'],budget:'350000',bedrooms:3};
assert.deepEqual(wishResults(brief),[]);
brief.budget = '500000';
assert.deepEqual(wishResults(brief).map(result=>result.project.name),['Nascente Living']);
brief.budget = '750000';
assert.equal(wishResults(brief).find(result=>result.project.name==='Poente Living').amount,550000);

// Missing features and rental permission remain explicitly unconfirmed.
brief.features = {seaView:'must'};
assert(wishResults(brief).every(result=>result.check.includes('Sea view')));
brief.purpose = 'Personal use and rental';
assert(wishResults(brief).every(result=>result.check.includes('Rental permission')));
assert(wishResults(initialWish).every(result=>result.project.category==='Residential development'));

// Local drafts are preferences, not trusted input or personal contact records.
const saved = readWish({role:'bad',budget:'0',bedrooms:99,features:{seaView:'must',hacked:'must'},countries:['Portugal','bad'],towns:['Consolação','Consolação'],email:'private@example.invalid'});
assert.equal(saved.role,'buyer');
assert.equal(saved.budget,'');
assert.equal(saved.bedrooms,0);
assert.deepEqual(saved.features,{seaView:'must'});
assert.deepEqual(saved.countries,['Portugal']);
assert.deepEqual(saved.towns,['Consolação']);
assert(!('email' in saved));
console.log('Wishlist: exact unit prices and bedrooms, unconfirmed requirements, catalogue scope and saved preference validation passed.');
