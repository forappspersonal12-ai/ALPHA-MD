export default {
command:'broadcast',
category:'owner',
ownerOnly:true,
async handler(sock,message,args,context){
const text=args.join(' ');
if(!text) return sock.sendMessage(context.chatId,{text:'Usage: .broadcast msg'});
const groups = await sock.groupFetchAllParticipating();
for(const id in groups){
await sock.sendMessage(id,{text:'📢 '+text});
}
await sock.sendMessage(context.chatId,{text:'Sent'});
}
};