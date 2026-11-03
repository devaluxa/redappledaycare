export interface ContactValues { name:string; email:string; subject:string; message:string; }
export interface ContactPayload {
  fields: Array<{id:string;label:string;type:string;value:string}>;
  pageUrl:string;
  timeOnPageMs:number;
}

export function contactPayload(values:ContactValues,page:string,elapsed:number):ContactPayload {
  const url=new URL(page);
  return {
    fields:[
      {id:'full_name',label:'Name',type:'text',value:values.name.trim()},
      {id:'email',label:'Email',type:'email',value:values.email.trim()},
      {id:'subject',label:'Subject',type:'text',value:values.subject.trim()},
      {id:'message',label:'Message',type:'textarea',value:values.message.trim()},
    ],
    // Do not transmit URL queries/fragments, which can contain unrelated personal data.
    pageUrl:url.origin+url.pathname,
    timeOnPageMs:Math.max(0,Math.round(elapsed)),
  };
}

export class ContactSubmissionError extends Error {
  readonly status:number;
  readonly retryAfterSeconds:number|null;
  constructor(status:number,retryAfterSeconds:number|null=null){
    super('The enquiry submission could not be confirmed.');
    this.name='ContactSubmissionError';this.status=status;this.retryAfterSeconds=retryAfterSeconds;
  }
}

/** Public submission route: no API secret, cookies, recipient address, or message storage. */
export async function sendContact(endpoint:string,payload:ContactPayload,key:string,fetcher:typeof fetch=fetch):Promise<void> {
  let response:Response;
  try {
    response=await fetcher(endpoint,{
      method:'POST',credentials:'omit',
      headers:{'Content-Type':'application/json','Idempotency-Key':key},
      body:JSON.stringify(payload),signal:AbortSignal.timeout(15000),
    });
  } catch { throw new ContactSubmissionError(0); }
  const retry=response.headers.get('Retry-After');
  const seconds=retry?(Number.isFinite(Number(retry))?Number(retry):Math.ceil((Date.parse(retry)-Date.now())/1000)):null;
  const retryAfter=seconds!==null&&Number.isFinite(seconds)?Math.max(1,seconds):null;
  if(!response.ok)throw new ContactSubmissionError(response.status,retryAfter);
  if(response.status===204)return;
  if(response.headers.get('Content-Type')?.includes('application/json')){
    let result:unknown;
    try{result=await response.json();}catch{throw new ContactSubmissionError(0);}
    if(result&&typeof result==='object'&&(('ok' in result&&result.ok===false)||('success' in result&&result.success===false)))throw new ContactSubmissionError(response.status);
  }
}

export function contactErrorMessage(error:unknown):string {
  if(error instanceof ContactSubmissionError){
    if(error.status===429)return error.retryAfterSeconds
      ?`Too many attempts. Please wait ${error.retryAfterSeconds} seconds before trying again, or call 780-443-2789.`
      :'Too many attempts. Please wait a few minutes before trying again, or call 780-443-2789.';
    if(error.status===400||error.status===422)return 'Please check your details and try again. Your entries are still here.';
  }
  return 'We couldn’t confirm your submission. Your entries are still here. Please try again or call 780-443-2789.';
}
