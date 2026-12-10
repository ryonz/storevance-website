const vm = require('node:vm');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const code = fs.readFileSync(require('node:path').join(__dirname, '../js/contact-refresh.js'), 'utf8');
async function run({ok=true, success=true, valid=true, sdk='available', hostname='storevance.com', company=''}={}) {
  const handlers={}, events=[], announcements=[], redirects=[];
  const field = value => ({value, validity:{typeMismatch:false}, setCustomValidity(){}, setAttribute(){}, removeAttribute(){}, addEventListener(){}, reportValidity(){}});
  const form={elements:{topic:field(''),email:field('test@example.com'),name:field('Test'),company:field(company),message:field('Test only'),botcheck:{checked:false}},
    action:'https://example.invalid',addEventListener:(name,fn)=>handlers[name]=fn,reportValidity:()=>valid,setAttribute(){},removeAttribute(){},reset(){this.didReset=true;}};
  const status={dataset:{},focus(){},set className(v){announcements.push(v);}};
  const dom={'inquiry-form':form,'inquiry-submit':{},'form-status':status,'email-error':{dataset:{}},'form-language':{}};
  const ctx={document:{getElementById:id=>dom[id],documentElement:{lang:'ja'}},location:{hostname,search:'',assign:url=>redirects.push(url)},URLSearchParams,AbortController,
    FormData:class { *[Symbol.iterator](){yield ['name','Test'];} },fetch:async()=>({ok,json:async()=>({success})}),
    setTimeout(fn,ms){if(ms===400)fn();return 1;},clearTimeout(){}};
  ctx.window=ctx;
  if(sdk!=='missing')ctx.oaiq=(...args)=>{if(sdk==='throws')throw Error('Pixel blocked');events.push(args);};
  vm.runInNewContext(code,ctx);
  await handlers.submit({preventDefault(){}});
  if(ok&&success&&valid)await handlers.submit({preventDefault(){}});
  return {events,announcements,redirects,reset:form.didReset};
}
(async()=>{
 const good=await run();
 assert.equal(good.events.length,1,'Repeated submission must not double-count');
 assert.equal(JSON.stringify(good.events[0]),JSON.stringify(['measure','custom',{type:'custom'},{custom_event_name:'contact'}]));
 assert.equal(good.redirects.length,1);
 for(const options of [{ok:false},{success:false},{valid:false},{hostname:'localhost'}])assert.equal((await run(options)).events.length,0);
 for(const sdk of ['missing','throws']){
  const result=await run({sdk});assert.equal(result.redirects.length,1);assert.equal(result.reset,true);assert.ok(!result.announcements.includes('form-status error'));
 }
 console.log('PASS: contact conversion fires once after confirmed success, excludes failure/invalid/preview, and tolerates blocked pixel');
})();
