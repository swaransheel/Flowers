const canvasEl = document.querySelector('#canvas');
const cleanBtn = document.querySelector('#cleanBtn');
const autoBtn = document.querySelector('#autoBtn');

let pointer = { x: 0.5, y: 0.5, clicked: false, vanishCanvas:false };

let renderer = new THREE.WebGLRenderer({
    canvas: canvasEl,
    alpha:true,
    antialias:true
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
renderer.setSize(window.innerWidth,window.innerHeight);

let sceneShader=new THREE.Scene();
let sceneBasic=new THREE.Scene();
let camera=new THREE.OrthographicCamera(-1,1,1,-1,0,10);
let clock=new THREE.Clock();

let renderTargets=[
    new THREE.WebGLRenderTarget(window.innerWidth,window.innerHeight),
    new THREE.WebGLRenderTarget(window.innerWidth,window.innerHeight)
];

let shaderMaterial=new THREE.ShaderMaterial({
uniforms:{
u_stop_time:{value:0},
u_stop_randomizer:{value:new THREE.Vector2()},
u_cursor:{value:new THREE.Vector2()},
u_ratio:{value:window.innerWidth/window.innerHeight},
u_texture:{value:null},
u_clean:{value:1}
},
vertexShader:document.getElementById('vertexShader').textContent,
fragmentShader:document.getElementById('fragmentShader').textContent,
transparent:true
});

let basicMaterial=new THREE.MeshBasicMaterial();
let plane=new THREE.PlaneGeometry(2,2);

sceneShader.add(new THREE.Mesh(plane,shaderMaterial));
sceneBasic.add(new THREE.Mesh(plane,basicMaterial));

function render(){
shaderMaterial.uniforms.u_clean.value=pointer.vanishCanvas?0:1;
shaderMaterial.uniforms.u_texture.value=renderTargets[0].texture;

if(pointer.clicked){
shaderMaterial.uniforms.u_cursor.value.set(pointer.x,1-pointer.y);
shaderMaterial.uniforms.u_stop_randomizer.value.set(Math.random(),Math.random());
shaderMaterial.uniforms.u_stop_time.value=0;
pointer.clicked=false;
}

shaderMaterial.uniforms.u_stop_time.value+=clock.getDelta();

renderer.setRenderTarget(renderTargets[1]);
renderer.render(sceneShader,camera);

basicMaterial.map=renderTargets[1].texture;

renderer.setRenderTarget(null);
renderer.render(sceneBasic,camera);

let temp=renderTargets[0];
renderTargets[0]=renderTargets[1];
renderTargets[1]=temp;

requestAnimationFrame(render);
}
render();

/* Interaction */
window.addEventListener('click',e=>{
if(e.target.tagName==="BUTTON")return;
pointer.x=e.pageX/window.innerWidth;
pointer.y=e.pageY/window.innerHeight;
pointer.clicked=true;
});

window.addEventListener('touchstart',e=>{
if(e.target.tagName==="BUTTON")return;
let t=e.touches[0];
pointer.x=t.pageX/window.innerWidth;
pointer.y=t.pageY/window.innerHeight;
pointer.clicked=true;
},{passive:true});

cleanBtn.onclick=()=>{
pointer.vanishCanvas=true;
setTimeout(()=>pointer.vanishCanvas=false,50);
};

autoBtn.onclick=()=>{
setInterval(()=>{
pointer.x=Math.random();
pointer.y=Math.random();
pointer.clicked=true;
},500);
};

window.addEventListener('resize',()=>{
renderer.setSize(window.innerWidth,window.innerHeight);
});
