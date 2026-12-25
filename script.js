const canvas=document.querySelector("#fx");
const ctx=canvas.getContext("2d");
const bigHeart=document.querySelector(".hero-heart");
const inviteBtn=document.querySelector("#inviteBtn");
const modalLayer=document.querySelector("#modalLayer");
const dialog=document.querySelector("#dialog");
const question=document.querySelector("#question");

let w,h,hearts=[],lastSpawn=0,lastFrame=0;
let tapCount=0,lastTap=0,exploding=false,noCount=0;
let moveX=20,moveY=20,moveVX=42,moveVY=30,moveLast=0;
let enteringFromBottom=false;

function resize(){
  const d=Math.min(devicePixelRatio||1,2);
  w=innerWidth;h=innerHeight;
  canvas.width=w*d;canvas.height=h*d;
  ctx.setTransform(d,0,0,d,0,0);
  moveX=Math.min(moveX,Math.max(0,w-inviteBtn.offsetWidth));
  if(!enteringFromBottom)
    moveY=Math.min(moveY,Math.max(0,h-inviteBtn.offsetHeight));
}
addEventListener("resize",resize);
resize();

function addHeart(X=Math.random()*w,Y=h+20,type="float"){
  const explosion=type==="explosion",clickBurst=type==="click";
  let vx,vy,size,life,gravity=0;

  if(explosion){
    const angle=Math.random()*Math.PI*2,speed=120+Math.random()*420;
    vx=Math.cos(angle)*speed;vy=Math.sin(angle)*speed;
    size=4+Math.random()*6;life=4.8+Math.random()*.4;gravity=35;
  }else if(clickBurst){
    vx=(Math.random()-.5)*300;vy=-80-Math.random()*280;
    size=4+Math.random()*5;life=1.5+Math.random();
  }else{
    vx=(Math.random()-.5)*45;vy=-45-Math.random()*80;
    size=5+Math.random()*7;life=6+Math.random()*2;
  }

  hearts.push({
    x:X,y:Y,vx,vy,size,life,maxLife:life,gravity,
    angle:Math.random()*6,spin:(Math.random()-.5)*2,
    hue:325+Math.random()*25
  });
}

function drawHeart(size){
  ctx.beginPath();
  ctx.moveTo(0,-size*.25);
  ctx.bezierCurveTo(-size*1.2,-size*1.7,-size*2,-size*.15,0,size*1.35);
  ctx.bezierCurveTo(size*2,-size*.15,size*1.2,-size*1.7,0,-size*.25);
  ctx.closePath();
}

function animate(time){
  const dt=lastFrame?Math.min((time-lastFrame)/1000,.05):1/60;
  lastFrame=time;
  ctx.clearRect(0,0,w,h);

  if(time-lastSpawn>130){addHeart();lastSpawn=time}
  hearts=hearts.filter(a=>a.life>0);

  for(const a of hearts){
    a.x+=a.vx*dt;a.y+=a.vy*dt;
    a.vy+=a.gravity*dt;a.angle+=a.spin*dt;a.life-=dt;
    ctx.save();
    ctx.translate(a.x,a.y);ctx.rotate(a.angle);
    ctx.globalAlpha=Math.max(0,a.life/a.maxLife);
    ctx.fillStyle=`hsl(${a.hue},100%,68%)`;
    ctx.strokeStyle=`hsl(${a.hue},100%,88%)`;
    ctx.lineWidth=Math.max(.7,a.size*.12);
    ctx.shadowColor=`hsl(${a.hue},100%,65%)`;ctx.shadowBlur=5;
    drawHeart(a.size);ctx.fill();ctx.stroke();ctx.restore();
  }

  const moveDt=moveLast?Math.min((time-moveLast)/1000,.05):0;
  moveLast=time;
  if(!inviteBtn.hidden){
    moveX+=moveVX*moveDt;moveY+=moveVY*moveDt;
    const maxX=Math.max(0,w-inviteBtn.offsetWidth);
    const maxY=Math.max(0,h-inviteBtn.offsetHeight);

    if(moveX<0||moveX>maxX){
      moveX=Math.max(0,Math.min(maxX,moveX));moveVX*=-1;
    }
    if(enteringFromBottom){
      if(moveY<=maxY){moveY=maxY;enteringFromBottom=false}
    }else if(moveY<0||moveY>maxY){
      moveY=Math.max(0,Math.min(maxY,moveY));moveVY*=-1;
    }

    inviteBtn.style.left=moveX+"px";
    inviteBtn.style.top=moveY+"px";
  }
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);

addEventListener("pointerdown",e=>{
  if(e.target.closest("#modalLayer,.invite-heart"))return;
  for(let i=0;i<16;i++)addHeart(e.clientX,e.clientY,"click");
});

function explodeBigHeart(){
  if(exploding)return;
  exploding=true;
  const r=bigHeart.getBoundingClientRect();
  for(let i=0;i<320;i++)
    addHeart(r.left+r.width/2,r.top+r.height/2,"explosion");
  bigHeart.classList.add("bursting");

  setTimeout(()=>{
    bigHeart.classList.remove("bursting");
    bigHeart.style.setProperty("--tap-scale",1);
    tapCount=0;lastTap=0;exploding=false;
  },5000);
}

function showBurstMessage(){
  const r=bigHeart.getBoundingClientRect();
  const message=document.createElement("div");
  message.className="burst-message";
  message.textContent="我来接你回家了";
  message.style.left=(r.left+r.width/2)+"px";
  message.style.top=(r.top+r.height/2)+"px";
  document.body.appendChild(message);
  message.addEventListener("animationend",()=>message.remove(),{once:true});
}

bigHeart.addEventListener("click",()=>{
  if(exploding)return;
  const now=Date.now();
  if(now-lastTap>2500)tapCount=0;
  tapCount++;lastTap=now;
  bigHeart.style.setProperty("--tap-scale",1+tapCount*.12);
  if(tapCount>=5)explodeBigHeart();
});

inviteBtn.addEventListener("click",()=>{
  noCount=0;
  question.textContent="愿意跟臭鸡毛一起回家吃饭吗？";
  dialog.style.left="";dialog.style.top="";dialog.style.transform="";
  modalLayer.classList.add("open");
  modalLayer.setAttribute("aria-hidden","false");
});

function moveDialogRandom(){
  dialog.style.transform="none";
  dialog.style.left="16px";dialog.style.top="16px";
  const margin=16;
  const maxX=Math.max(margin,innerWidth-dialog.offsetWidth-margin);
  const maxY=Math.max(margin,innerHeight-dialog.offsetHeight-margin);
  dialog.style.left=(margin+Math.random()*Math.max(0,maxX-margin))+"px";
  dialog.style.top=(margin+Math.random()*Math.max(0,maxY-margin))+"px";
}

document.querySelector("#noBtn").addEventListener("click",()=>{
  noCount++;
  question.textContent="真的".repeat(noCount)+"不愿意吗？";
  moveDialogRandom();
});

document.querySelector("#yesBtn").addEventListener("click",()=>{
  modalLayer.classList.remove("open");
  modalLayer.setAttribute("aria-hidden","true");
  inviteBtn.hidden=true;
  showBurstMessage();
  explodeBigHeart();

  setTimeout(()=>{
    const maxX=Math.max(0,w-inviteBtn.offsetWidth);
    moveX=Math.random()*maxX;
    moveY=h;
    moveVX=(Math.random()<.5?-1:1)*42;
    moveVY=-55;
    enteringFromBottom=true;
    inviteBtn.style.left=moveX+"px";
    inviteBtn.style.top=moveY+"px";
    inviteBtn.hidden=false;
  },1500);
});