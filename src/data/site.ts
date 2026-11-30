export const site = {
  name: 'Red Apple Daycare',
  phone: '780-443-2789', telephone: '+17804432789', email: 'redapple.edmonton@gmail.com',
  address: 'Suite 101-8944 182 St NW, Edmonton, AB T5T 2E3',
  registration: 'https://web.timesavr.net/registration.php?cid=2974',
  registrationRedirect: 'https://web.kinderlogix.com/registration.php?cid=2974',
  tour: '/contact/#contact',
  formEndpoint: 'https://api.onbooking.ca/v1/submissions/9a30e56c-12ae-4c5c-b888-d8f99dedd39b',
  formMode: 'live',
  policy: '/wp-content/uploads/2025/03/Daycare-Policy-March-2025.pdf',
  consent: '/wp-content/uploads/2024/10/FIELD-TRIP-CONSENT-FORM-2024-1-4.pdf.pdf',
  attribution: 'https://theorderguys.com/website-design-edmonton/?utm_source=redappledaycareedmonton.ca&utm_medium=referral&utm_campaign=client_sites&utm_content=footer_credit',
};
export const navigation = [
  { label:'Home', href:'/' },
  { label:'About', href:'/about/', children:[{label:'About',href:'/about/'},{label:'Testimonials',href:'/testimonials/'}]},
  { label:'Programs', href:'/programs/', children:[{label:'Infants and Toddlers Program',href:'/infants-and-toddlers-program/'},{label:'Pre-School Program',href:'/pre-school-program/'},{label:'School Age Program',href:'/school-age-program/'}]},
  { label:'FAQ', href:'/faqs/' },{label:'Contact',href:'/#contact'},
  { label:'For Parents',href:'/for-parents/' },{label:'Policy',href:site.policy},
  { label:'Resources',href:'/resources/',children:[{label:'Family Support',href:'/family-support/'},{label:'Info & Referral',href:'/info-referral/'},{label:'Newcomers',href:'/newcomers/'},{label:'Parenting & Relationships',href:'/parenting-relationships/'},{label:'Pregnancy & Care',href:'/pregnancy-care/'}]},
  { label:'Blog',href:'/blog/' },{label:'Register',href:site.registration}
];
