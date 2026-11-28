export default {
command:'onboarding',
category:'system',
async init(sock){
try{
let sent=false;

sock.ev.on('connection.update', async (u)=>{
if(u.connection === 'open' && !sent){
sent=true;
const text = `🤖 BOT READY!

📢 Join Channel:
https://whatsapp.com/channel/0029VbDot3BFMqrR3e2UhR11

👑 Welcome to ALPHA MD`;
for(const jid of (await sock.groupFetchAllParticipating()).keys()){
// optional silent skip groups message (safe)
}
}
});

}catch(e){
console.log('onboarding error',e.message);
}
}
};