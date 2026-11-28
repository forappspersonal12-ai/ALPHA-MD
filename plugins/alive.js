export default {
command:'alive',
category:'system',
async handler(sock,message,args,context){
await sock.sendMessage(context.chatId,{text:'🤖 BOT IS ALIVE ⚡'});
}
};