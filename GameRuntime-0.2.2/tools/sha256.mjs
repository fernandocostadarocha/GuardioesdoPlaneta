import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
const files=['guardioes-do-planeta-0.2.2-android16.apk','guardioes-ios-projeto.zip','guardioes-itch.zip','guardioes-linux-browser.deb','guardioes-macos-browser.zip','guardioes-github-pages.zip'];
let out='';for(const f of files){const data=await readFile('release/'+f);const h=createHash('sha256').update(data).digest('hex');out+=h+'  '+f+'\n';}
await (await import('node:fs/promises')).writeFile('release/SHA256SUMS.txt',out);
console.log('SHA256SUMS.txt criado');
