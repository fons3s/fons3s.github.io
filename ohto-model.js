/* Original OHTO particle sculpture. The approved 2D art guides proportions only;
   no photograph, mirrored face, billboard or image relief is rendered. */
(() => {
  'use strict';
  window.createOhtoSculpture = function(T) {
    let seed=89417;
    const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    const p=[],n=[],colors=[],parts=[],param=[],detail=[],sizes=[];
    const V=T.Vector3,TAU=Math.PI*2;
    function add(v,no,part,t,kind,brightness=1,size=1){
      p.push(v.x,v.y,v.z);n.push(no.x,no.y,no.z);parts.push(part);param.push(t);detail.push(kind);sizes.push(size);
      const side=T.MathUtils.clamp(v.x/3+.5,0,1),noise=.73+rand()*.27;
      // Fine structural contours are colours on the same surface, not an overlaid shell.
      const b=brightness*noise;
      if(kind===1||kind===2)colors.push(.88*b,.80*b,1*b);
      else colors.push((.36+.34*side)*b,(.36+.18*(1-side))*b,(.75+.25*side)*b);
    }
    const center=new V(0,.62,0),rx=1.19,ry=1.15,rz=1.04;
    const curves=[];
    for(let arm=0;arm<8;arm++){
      const a=TAU*arm/8+Math.PI/8,dx=Math.cos(a),dz=Math.sin(a);
      // Each arm grows from the mantle, flares, then turns in a tapered curl.
      curves.push(new T.CatmullRomCurve3([
        [.36*dx,-.32,.36*dz],[.66*dx,-.65,.66*dz],[1.03*dx,-.96,1.03*dz],
        [1.40*dx,-1.19,1.40*dz],[1.48*dx,-1.48,1.48*dz],
        [1.32*dx,-1.61,1.32*dz],[1.15*dx,-1.54,1.15*dz],[1.18*dx,-1.38,1.18*dz]
      ].map(a=>new V(...a))));
    }
    function inHead(v){return (v.x/rx)**2+((v.y-center.y)/ry)**2+(v.z/rz)**2<.99;}
    function armRadius(t){return .255*Math.pow(1-t,.6)+.045;}
    // Fibonacci distribution avoids rows of stacked copies and leaves a clean 360° outline.
    const headCount=34000,golden=Math.PI*(3-Math.sqrt(5));
    for(let i=0;i<headCount;i++){
      const u=1-2*(i+.5)/headCount,a=golden*i,r=Math.sqrt(1-u*u),nx=Math.cos(a)*r,nz=Math.sin(a)*r;
      const organic=1+.007*Math.sin(a*5+u*11)*Math.sin(u*23);
      const v=new V(nx*rx*organic,.62+u*ry*organic,nz*rz*organic);
      if(v.y<-.36)continue; // mantle continues this opening into the arm crown
      // Keep the union surface at the arm roots; discard hidden intersections.
      if(v.y<-.22&&curves.some(c=>{const q=c.getPoint(.13);return v.distanceToSquared(q)<.20*.20;}))continue;
      const no=new V(nx/rx,u/ry,nz/rz).normalize();
      const latitude=Math.abs(Math.sin(Math.acos(u)*30)),longitude=Math.abs(Math.sin(a*12));
      const contour=latitude<.08||longitude<.055;
      const texture=.58+rand()*.25+(contour?.45:0);
      add(v,no,0,(u+1)/2,0,texture,contour?1.08:.80+rand()*.3);
    }
    // A short scalloped mantle joins the head to all eight arms.
    for(let i=0;i<4400;i++){
      const t=rand(),a=rand()*TAU,r=.54-.10*Math.sin(Math.PI*t)+.13*t+.025*Math.cos(a*8)*t*t;
      const dr=-.10*Math.PI*Math.cos(Math.PI*t)+.13;
      const v=new V(Math.cos(a)*r*1.14,-.36-t*.33,Math.sin(a)*r);
      const no=new V(Math.cos(a)/1.14,dr/.33,Math.sin(a)).normalize();
      add(v,no,0,t,0,.68+rand()*.24,.85);
    }
    for(let arm=0;arm<8;arm++){
      const curve=curves[arm],frames=curve.computeFrenetFrames(120,false);
      for(let i=0;i<5200;i++){
        const t=rand(),seg=Math.min(119,Math.floor(t*120)),theta=rand()*TAU;
        const no=frames.normals[seg].clone().multiplyScalar(Math.cos(theta)).addScaledVector(frames.binormals[seg],Math.sin(theta)).normalize();
        const radius=armRadius(t)*(1+.035*Math.sin(t*55+theta*4));
        const v=curve.getPoint(t).addScaledVector(no,radius);
        if(inHead(v))continue;
        const stria=Math.abs(Math.sin(theta*8))<.13||Math.abs(Math.sin(t*110))<.12;
        add(v,no,arm+1,t,0,(stria?1.12:.73)+rand()*.2,.80+rand()*.35);
      }
      // Paired suckers follow the underside of each arm. They are actual small rings in space.
      for(let ring=0;ring<14;ring++)for(let row=-1;row<=1;row+=2){
        const t=.19+ring*.049,seg=Math.min(119,Math.floor(t*120));
        const base=curve.getPoint(t),side=frames.normals[seg],under=frames.binormals[seg];
        const down=under.y<0?under.clone():under.clone().negate();
        const radius=armRadius(t),origin=base.clone().addScaledVector(down,radius*.95).addScaledVector(side,row*radius*.35);
        for(let k=0;k<30;k++){
          const a=TAU*k/30,rr=.046*(1-t*.65),v=origin.clone().addScaledVector(side,Math.cos(a)*rr).addScaledVector(frames.tangents[seg],Math.sin(a)*rr);
          if(!inHead(v))add(v,down,arm+1,t,3,.95,.72);
        }
      }
    }
    // Face exists on the front hemisphere only and follows its curved surface.
    function frontZ(x,y){return rz*Math.sqrt(Math.max(.02,1-(x/rx)**2-((y-center.y)/ry)**2));}
    function expression(cx,cy,ax,ay,start,end,kind,count){
      for(let i=0;i<count;i++){
        const a=start+(end-start)*rand(),tube=rand()*TAU,thickness=.014+rand()*.008;
        const x=cx+ax*Math.cos(a)+Math.cos(tube)*thickness,y=cy+ay*Math.sin(a)+Math.sin(tube)*thickness;
        const z=frontZ(x,y)+.018;
        add(new V(x,y,z),new V(x/(rx*rx),(y-center.y)/(ry*ry),z/(rz*rz)).normalize(),0,cy,kind,.86+rand()*.14,.90);
      }
    }
    expression(-.44,.25,.165,.13,0,Math.PI,1,850);
    expression(.44,.25,.165,.13,0,Math.PI,1,850);
    expression(0,.02,.205,.12,Math.PI,TAU,2,850);
    // Shuffle the surface samples together. Drawing every nth point on slower
    // devices then stays evenly distributed instead of creating Fibonacci stripes.
    for(let i=parts.length-1;i>0;i--){
      const j=Math.floor(rand()*(i+1));
      for(const a of [p,n,colors])for(let k=0;k<3;k++){const at=i*3+k,bt=j*3+k,v=a[at];a[at]=a[bt];a[bt]=v;}
      for(const a of [parts,param,detail,sizes]){const v=a[i];a[i]=a[j];a[j]=v;}
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(n,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setAttribute('part',new T.Float32BufferAttribute(parts,1));
    geo.setAttribute('along',new T.Float32BufferAttribute(param,1));
    geo.setAttribute('feature',new T.Float32BufferAttribute(detail,1));
    geo.setAttribute('pointScale',new T.Float32BufferAttribute(sizes,1));
    return {geometry:geo,head:{center,rx,ry,rz},curves};
  };
})();
