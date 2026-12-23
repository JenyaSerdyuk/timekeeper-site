import {onRequest} from '../functions/api/poll.js';
export default{ fetch:(request,env)=>new URL(request.url).pathname==='/api/poll'?onRequest({request,env}):Response.json({error:404},{status:404}) };
