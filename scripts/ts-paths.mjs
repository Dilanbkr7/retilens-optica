// Permite que Node resuelva los imports sin extensión de app/ al probar el chat.
import {registerHooks} from 'node:module'
registerHooks({resolve(id,ctx,next){
 try{return next(id,ctx)}catch(e){if(id.startsWith('.'))return next(id+'.ts',ctx);throw e}
}})
