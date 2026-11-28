export default {
command:'system',
category:'info',
async handler(sock,message,args,context){
await sock.sendMessage(context.chatId,{text:`Uptime: ${process.uptime()}`});
}};