export default {
command:'ai',
category:'ai',
async handler(sock,message,args,context){
const q=args.join(' ');
if(!q) return sock.sendMessage(context.chatId,{text:'Ask something'});
await sock.sendMessage(context.chatId,{text:'🤖 AI: '+q});
}
};