import test from 'node:test';import assert from 'node:assert/strict';
import {contactPayload,sendContact,ContactSubmissionError,contactErrorMessage} from '../src/lib/contact.ts';
import {site} from '../src/data/site.ts';
const values={name:' Local Preview ',email:' preview@example.com ',subject:'Synthetic test',message:'Synthetic test message'};
const payload=contactPayload(values,'http://127.0.0.1:4370/contact/?unrelated=private#contact',3456.6);

test('Red Apple endpoint and four-field JSON match the supplied route contract',()=>{
  assert.equal(site.formEndpoint,'https://api.onbooking.ca/v1/submissions/9a30e56c-12ae-4c5c-b888-d8f99dedd39b');
  assert.equal(site.formMode,'live');assert.equal(payload.pageUrl,'http://127.0.0.1:4370/contact/');assert.equal(payload.timeOnPageMs,3457);
  assert.deepEqual(payload.fields.map(f=>[f.id,f.label,f.type]),[['full_name','Name','text'],['email','Email','email'],['subject','Subject','text'],['message','Message','textarea']]);
  assert.equal(payload.fields[0].value,'Local Preview');assert.equal(payload.fields[1].value,'preview@example.com');
  assert.equal(contactPayload(values,'https://redappledaycareedmonton.ca/',-2).timeOnPageMs,0);
});
test('successful requests use POST JSON, omit cookies, and carry the caller’s retry key',async()=>{
  let calls=0;await sendContact(site.formEndpoint,payload,'same-retry-key',async(url,options)=>{
    calls++;assert.equal(url,site.formEndpoint);assert.equal(options.method,'POST');assert.equal(options.credentials,'omit');
    assert.equal(options.headers['Content-Type'],'application/json');assert.equal(options.headers['Idempotency-Key'],'same-retry-key');assert.deepEqual(JSON.parse(options.body),payload);
    return new Response(JSON.stringify({ok:true}),{status:201,headers:{'Content-Type':'application/json'}});
  });assert.equal(calls,1);
});
test('HTTP errors and rate limits never report a successful submission',async()=>{
  for(const status of [400,403,422,429,500,503]){
    await assert.rejects(sendContact(site.formEndpoint,payload,'key',async()=>new Response('{}',{status,headers:{'Retry-After':'30'}})),e=>e instanceof ContactSubmissionError&&e.status===status);
  }
  assert.match(contactErrorMessage(new ContactSubmissionError(429,30)),/wait 30 seconds/);
  assert.match(contactErrorMessage(new ContactSubmissionError(422)),/check your details/);
});
test('network failures and invalid success responses stay uncertain rather than claiming delivery',async()=>{
  await assert.rejects(sendContact(site.formEndpoint,payload,'key',async()=>{throw Error('offline')}),e=>e.status===0);
  for(const body of ['{"ok":false}','{"success":false}','{invalid'])await assert.rejects(sendContact(site.formEndpoint,payload,'key',async()=>new Response(body,{headers:{'Content-Type':'application/json'}})),ContactSubmissionError);
  assert.match(contactErrorMessage(new Error('offline')),/couldn’t confirm/);
  await sendContact(site.formEndpoint,payload,'key',async()=>new Response(null,{status:204}));
});
