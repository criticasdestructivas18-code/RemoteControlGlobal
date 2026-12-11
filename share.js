let socket=null,pc=null,stream=null,room=null,accepted=false,peerReady=false;
const $=id=>document.getElementById(id);function say(t){$("status").textContent=t}
function makePC(){
 pc=new RTCPeerConnection({iceServers:[{urls:"stun:stun.l.google.com:19302"}]});
 pc.onicecandidate=e=>{if(e.candidate)socket.emit("ice",e.candidate)};
 pc.onconnectionstatechange=()=>{if(pc&&["failed","disconnected"].includes(pc.connectionState))say("Conexión interrumpida.")};
 if(stream)stream.getTracks().forEach(t=>pc.addTrack(t,stream));
}
async function offerIfReady(){
 if(!accepted||!peerReady||!stream||!socket)return;
 if(!pc)makePC();
 const offer=await pc.createOffer();await pc.setLocalDescription(offer);socket.emit("offer",offer);
}
$("accept").onclick=()=>{
 room=$("room").value.trim().toUpperCase();
 const server=$("server").value.trim().replace(/\/$/,"");
 if(!/^[A-Z0-9]{8}$/.test(room))return say("Introduce un código válido de 8 caracteres.");
 if(!/^https:\/\//.test(server))return say("Usa la dirección HTTPS de tu servidor Render.");
 accepted=true;
 $("accept").disabled=true;$("reject").disabled=true;$("sharebox").classList.remove("hidden");
 socket=io(server);
 socket.on("connect",()=>socket.emit("join",{room,role:"sharer"}));
 socket.on("joined",()=>say("Solicitud aceptada. Esperando al asistente; pulsa «Elegir pantalla y compartir» cuando estés listo."));
 socket.on("notice",say);
 socket.on("peer-ready",()=>{peerReady=true;say("Asistente conectado. Tú decides cuándo compartir la pantalla.");offerIfReady()});
 socket.on("answer",a=>pc&&pc.setRemoteDescription(a));
 socket.on("ice",c=>pc&&pc.addIceCandidate(c).catch(()=>{}));
 socket.on("peer-left",()=>say("El asistente se desconectó."));
};
$("reject").onclick=()=>{accepted=false;say("Solicitud rechazada. No se compartió ninguna información.");$("accept").disabled=true;$("reject").disabled=true;};
$("start").onclick=async()=>{
 if(!accepted||!socket)return;
 try{
  stream=await navigator.mediaDevices.getDisplayMedia({video:true,audio:false});
  makePC();$("stop").disabled=false;say("Compartiendo pantalla. Pulsa detener cuando quieras finalizar.");
  stream.getVideoTracks()[0].addEventListener("ended",stop);
  await offerIfReady();
 }catch(e){say("No se inició la transmisión. No se concedió permiso para compartir pantalla.");}
};
function stop(){
 if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;
 if(pc){pc.close();pc=null}if(socket){socket.disconnect();socket=null}
 $("stop").disabled=true;$("start").disabled=true;say("Transmisión detenida y sesión desconectada.");
}
$("stop").onclick=stop;
