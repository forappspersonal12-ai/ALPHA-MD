export default {
command:'restart',
ownerOnly:true,
category:'admin',
async handler(sock,message,args,context){
await sock.sendMessage(context.chatId,{text:'Restarting...'});
process.exit(1);
}};