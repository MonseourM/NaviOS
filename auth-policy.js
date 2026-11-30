const AUTH_HOSTS=new Set(['accounts.google.com','login.microsoftonline.com','login.live.com','account.live.com','appleid.apple.com','idmsa.apple.com','www.facebook.com','github.com']);
function isAuthURL(value){try{const u=new URL(value);const h=u.hostname.toLowerCase();if(!AUTH_HOSTS.has(h))return false;if(h==='github.com')return /^\/(login|session|sessions|login\/oauth)(\/|$)/.test(u.pathname);if(h==='www.facebook.com')return /^\/(login|dialog\/oauth)(\/|\.|$)/.test(u.pathname);return true}catch{return false}}
export {isAuthURL};
