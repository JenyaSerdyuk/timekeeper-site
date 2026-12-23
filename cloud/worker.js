// Entry of the test stand: the site's files plus the request handler, in one Worker.
// Why not Pages: a Pages project does not accept the rate limiter (LIMITER) in its configuration.
import {onRequestPost} from '../functions/api/requests.js';
import {onRequest as onPoll} from '../functions/api/poll.js';
const no=(status,extra={})=>Response.json({saved:false},{status,headers:{'Cache-Control':'no-store',...extra}});
export default{
 async fetch(request,env){
  const {pathname}=new URL(request.url);
  if(pathname==='/api/requests') return request.method==='POST'?onRequestPost({request,env}):no(405,{Allow:'POST'});
  if(pathname==='/api/poll') return onPoll({request,env});
  if(pathname.startsWith('/api/')) return no(404);
  return env.ASSETS.fetch(request);
 }
};
