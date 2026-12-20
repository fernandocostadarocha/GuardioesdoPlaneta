import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8');

test('versão 0.2.2 consistente em todos os metadados e empacotamentos',async()=>{
  const versionSource=await read('src/version.ts');
  const version=/APP_VERSION='([^']+)'/.exec(versionSource)?.[1];
  assert.ok(version,'APP_VERSION ausente');
  assert.match(version,/^\d+\.\d+\.\d+$/);

  const pkg=JSON.parse(await read('package.json'));
  assert.equal(pkg.version,version,'package.json');
  const lock=JSON.parse(await read('package-lock.json'));
  assert.equal(lock.version,version,'package-lock.json raiz');
  assert.equal(lock.packages[''].version,version,'package-lock.json pacote raiz');

  const layout=await read('website/layout.mjs');
  assert.ok(layout.includes(`VERSÃO ${version}`),'website/layout.mjs versão visual');
  assert.ok(layout.includes(`v${version}`),'website/layout.mjs rodapé');

  const changelog=await read('CHANGELOG.md');
  assert.ok(changelog.startsWith(`# ${version}\n`),'CHANGELOG.md deve começar com a versão atual');

  const browserPkg=await read('scripts/package-browser-desktop.mjs');
  assert.ok(browserPkg.includes(`Version: ${version}`),'pacote Debian');

  const android=await read('android/app/build.gradle');
  assert.ok(android.includes(`"${version}-android16"`),'Android moderno');
  assert.ok(android.includes(`"${version}-legacy"`),'Android legado');

  const ios=await read('ios/App/App.xcodeproj/project.pbxproj');
  const iosVersions=[...ios.matchAll(/MARKETING_VERSION = ([^;]+);/g)].map(m=>m[1]);
  assert.ok(iosVersions.length>0,'iOS MARKETING_VERSION ausente');
  assert.deepEqual([...new Set(iosVersions)],[version],'iOS MARKETING_VERSION');

  const nsis=await read('desktop/setup-windows.nsi');
  assert.ok(nsis.includes(`"DisplayVersion" "${version}"`),'instalador Windows');

  const launcher=await read('iniciar-jogo.cmd');
  assert.ok(launcher.includes(`versao ${version}`),'iniciar-jogo.cmd');
});
