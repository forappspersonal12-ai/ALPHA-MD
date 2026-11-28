import fs from 'fs';
export default {
command:'help',
category:'system',
async handler(sock,message,args,context){
const files = fs.readdirSync('./plugins').filter(f=>f.endsWith('.js'));
await sock.sendMessage(context.chatId,{text:`📜 Commands: ${files.length}`});
}
};