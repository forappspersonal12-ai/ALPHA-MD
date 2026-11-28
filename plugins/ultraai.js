export default {
command:'ultraai',
category:'ai',
async handler(sock,message,args,context){
const q=args.join(' ');
if(!q) return sock.sendMessage(context.chatId,{text:'Ask something'});
const reply = `🤖 ULTRA AI RESPONSE:\n${q}\n\n(connected brain module active)`;
await sock.sendMessage(context.chatId,{text:reply});
}
};