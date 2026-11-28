export default {
command:'eval',
ownerOnly:true,
category:'dev',
async handler(sock,message,args,context){
try{
let r=eval(args.join(' '));
await sock.sendMessage(context.chatId,{text:String(r)});
}catch(e){
await sock.sendMessage(context.chatId,{text:e.message});
}
}};