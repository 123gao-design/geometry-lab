// 在三角形内部插值各顶点的色阶，消除小波纹上逐格填色的棱角。
// 深度测试让旋转到水平方向时，较近的波峰自然遮挡后方的波谷。
export function waterMesh() {
  const canvas=document.createElement('canvas'), g=canvas.getContext('2d');
  let pixels,depth,tones,previousPalette;
  return function render(ctx,w,h,sx,sy,sz,values,stride,palette,slitWidth=null,walls=[]) {
    if(canvas.width!==w || canvas.height!==h || !pixels) {
      canvas.width=w;canvas.height=h;
      pixels=g.createImageData(w,h);depth=new Float32Array(w*h);
    }
    if(previousPalette!==palette) {
      previousPalette=palette;
      tones=palette.map(color=>color.match(/\d+/g).map(Number));
    }
    pixels.data.fill(0);depth.fill(-Infinity);
    const data=pixels.data;
    function triangle(a,b,c,material) {
      const ax=sx[a],ay=sy[a],bx=sx[b],by=sy[b],cx=sx[c],cy=sy[c];
      const det=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
      if(Math.abs(det)<.001)return;
      const left=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5)),right=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)-.5));
      const top=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5)),bottom=Math.min(h-1,Math.floor(Math.max(ay,by,cy)-.5));
      const ux=(cy-ay)/det,uy=(ax-cx)/det,vx=(ay-by)/det,vy=(bx-ax)/det;
      for(let y=top;y<=bottom;y++){
        let u=(left+.5-ax)*ux+(y+.5-ay)*uy,v=(left+.5-ax)*vx+(y+.5-ay)*vy;
        for(let x=left;x<=right;x++,u+=ux,v+=vx){
          if(u<-.00001 || v<-.00001 || u+v>1.00001)continue;
          const at=y*w+x, z=sz[a]+u*(sz[b]-sz[a])+v*(sz[c]-sz[a]);
          if(z<=depth[at])continue;
          depth[at]=z;
          const tone=Math.max(0,Math.min(tones.length-1,Math.round(values[a]+u*(values[b]-values[a])+v*(values[c]-values[a]))));
          const rgb=material || tones[tone], offset=at*4;
          data[offset]=rgb[0];data[offset+1]=rgb[1];data[offset+2]=rgb[2];data[offset+3]=255;
        }
      }
    }
    for(let j=0;j<stride-1;j++)for(let i=0;i<stride-1;i++){
      // 挡板两侧分别是入射场和透射场，只在缝口连接两张水面。
      if(slitWidth!==null && i===(stride-1)/2-1 && Math.abs(-1.5+3*(j+.5)/(stride-1))>slitWidth/2) continue;
      const a=j*stride+i,b=a+1,d=a+stride,c=d+1;
      triangle(a,b,c);triangle(a,c,d);
    }
    for(const {indices:[a,b,c,d],rgb} of walls) {
      triangle(a,b,c,rgb);triangle(a,c,d,rgb);
    }
    g.putImageData(pixels,0,0);ctx.drawImage(canvas,0,0);
  };
}
