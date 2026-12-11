let socket=null, pc=null, room=null;
const $=id=>document.getElementById(id);
function say(t){$("status").textContent=t}
function makePC(){
  pc=new RTCPeerConnection({iceServers:[{urls:"stun:stun.l.google.com:19302"}]});
  pc.ontrack=e=>{$("screen").srcObject=e.streams[0];say("Pantalla recibida.");};
  pc.onicecandidate=e=>{if(e.candidate)socket.emit("ice",e.candidate)};
  pc.onconnectionstatechange=()=>{if(pc && ["failed","disconnected"].includes(pc.connectionState))say("Conexión interrumpida.")};
}
$("connect").onclick=()=>{
  room=$("room").value.trim().toUpperCase();
  if(!/^[A-Z0-9]{8}$/.test(room))return say("El código debe tener 8 caracteres.");
  socket=io(); makePC();
  socket.on("connect",()=>socket.emit("join",{room,role:"viewer"}));
  socket.on("joined",()=>say("Esperando que la otra persona acepte y comparta su pantalla…"));
  socket.on("notice",say);
  socket.on("offer",async offer=>{
    if(!pc)makePC();
    await pc.setRemoteDescription(offer);
    const answer=await pc.createAnswer();await pc.setLocalDescription(answer);socket.emit("answer",answer);
  });
  socket.on("ice",c=>pc&&pc.addIceCandidate(c).catch(()=>{}));
  socket.on("peer-left",()=>say("La otra persona terminó la sesión."));
  $("connect").disabled=true;$("disconnect").disabled=false;
};
$("disconnect").onclick=()=>{
  if(socket)socket.disconnect();if(pc)pc.close();socket=null;pc=null;
  $("screen").srcObject=null;$("connect").disabled=false;$("disconnect").disabled=true;say("Desconectado.");
};
