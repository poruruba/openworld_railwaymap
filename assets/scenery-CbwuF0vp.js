import{a as e,n as t,s as n,t as r}from"./cells-ClXqT5qX.js";var i=1e3,a=1001,o=`srgb`;function s(e){return e<=.04045?1/12.92*e:((e+.055)/1.055)**2.4}function c(e){return e<=.0031308?e*12.92:1.055*e**(1/2.4)-.055}var l=class e{x;y;constructor(e=0,t=0){this.x=e,this.y=t}set(e,t){return this.x=e,this.y=t,this}copy(e){return this.x=e.x,this.y=e.y,this}clone(){return new e(this.x,this.y)}add(e){return this.x+=e.x,this.y+=e.y,this}sub(e){return this.x-=e.x,this.y-=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}length(){return Math.hypot(this.x,this.y)}distanceTo(e){return Math.hypot(this.x-e.x,this.y-e.y)}},u=class e{x;y;z;constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}fromBufferAttribute(e,t){let n=t*e.itemSize;return this.x=e.array[n],this.y=e.array[n+1],this.z=e.itemSize>2?e.array[n+2]:0,this}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}clone(){return new e(this.x,this.y,this.z)}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}divideScalar(e){return this.multiplyScalar(e===0?0:1/e)}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}normalize(){let e=this.length();return e>0?this.multiplyScalar(1/e):this}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}applyMatrix3(e){let t=e.elements,n=this.x,r=this.y,i=this.z;return this.x=t[0]*n+t[3]*r+t[6]*i,this.y=t[1]*n+t[4]*r+t[7]*i,this.z=t[2]*n+t[5]*r+t[8]*i,this}applyMatrix4(e){let t=e.elements,n=this.x,r=this.y,i=this.z,a=1/(t[3]*n+t[7]*r+t[11]*i+t[15]);return this.x=(t[0]*n+t[4]*r+t[8]*i+t[12])*a,this.y=(t[1]*n+t[5]*r+t[9]*i+t[13])*a,this.z=(t[2]*n+t[6]*r+t[10]*i+t[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=s*t+a*r-o*n,l=s*n+o*t-i*r,u=s*r+i*n-a*t,d=-i*t-a*n-o*r;return this.x=c*s+d*-i+l*-o-u*-a,this.y=l*s+d*-a+u*-i-c*-o,this.z=u*s+d*-o+c*-a-l*-i,this}},d=class e{r=1;g=1;b=1;constructor(e,t,n){e!==void 0&&(t!==void 0&&n!==void 0?this.setRGB(e,t,n):this.set(e))}set(t){if(t instanceof e)return this.copy(t);if(typeof t==`number`)return this.setHex(t);if(typeof t==`string`){let e=t.startsWith(`#`)?parseInt(t.slice(1),16):parseInt(t,16);if(!Number.isNaN(e))return this.setHex(e)}return this}setHex(e){let t=Math.floor(e);return this.r=s((t>>16&255)/255),this.g=s((t>>8&255)/255),this.b=s((t&255)/255),this}getHex(){let e=Math.max(0,Math.min(255,Math.round(c(this.r)*255))),t=Math.max(0,Math.min(255,Math.round(c(this.g)*255))),n=Math.max(0,Math.min(255,Math.round(c(this.b)*255)));return e<<16|t<<8|n}setRGB(e,t,n){return this.r=e,this.g=t,this.b=n,this}setHSL(e,t,n){let r=(e%1+1)%1,i,a,o;if(t===0)i=a=o=n;else{let e=n<.5?n*(1+t):n+t-n*t,s=2*n-e,c=t=>(t<0&&(t+=1),t>1&&--t,t<1/6?s+(e-s)*6*t:t<.5?e:t<2/3?s+(e-s)*(2/3-t)*6:s);i=c(r+1/3),a=c(r),o=c(r-1/3)}return this.r=i,this.g=a,this.b=o,this}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}clone(){let t=new e;return t.r=this.r,t.g=this.g,t.b=this.b,t}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}},f=class e{_x;_y;_z;_order;_onChange=null;constructor(e=0,t=0,n=0,r=`XYZ`){this._x=e,this._y=t,this._z=n,this._order=r}get x(){return this._x}set x(e){this._x!==e&&(this._x=e,this._onChange?.())}get y(){return this._y}set y(e){this._y!==e&&(this._y=e,this._onChange?.())}get z(){return this._z}set z(e){this._z!==e&&(this._z=e,this._onChange?.())}get order(){return this._order}set order(e){this._order!==e&&(this._order=e,this._onChange?.())}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,r&&(this._order=r),this._onChange?.(),this}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChange?.(),this}clone(){return new e(this._x,this._y,this._z,this._order)}},p=class e{_x;_y;_z;_w;_onChange=null;constructor(e=0,t=0,n=0,r=1){this._x=e,this._y=t,this._z=n,this._w=r}get x(){return this._x}set x(e){this._x=e,this._onChange?.()}get y(){return this._y}set y(e){this._y=e,this._onChange?.()}get z(){return this._z}set z(e){this._z=e,this._onChange?.()}get w(){return this._w}set w(e){this._w=e,this._onChange?.()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChange?.(),this}identity(){return this.set(0,0,0,1)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._w=e._w,this._onChange?.(),this}clone(){return new e(this._x,this._y,this._z,this._w)}setFromEuler(e,t=!0){let n=e.x*.5,r=e.y*.5,i=e.z*.5,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);switch(e.order){case`XYZ`:this._x=o*s*l+a*c*u,this._y=a*c*l-o*s*u,this._z=a*s*u+o*c*l,this._w=a*s*l-o*c*u;break;case`YXZ`:this._x=o*s*l+a*c*u,this._y=a*c*l-o*s*u,this._z=a*s*u-o*c*l,this._w=a*s*l+o*c*u;break;case`ZXY`:this._x=o*s*l-a*c*u,this._y=a*c*l+o*s*u,this._z=a*s*u+o*c*l,this._w=a*s*l-o*c*u;break;case`ZYX`:this._x=o*s*l-a*c*u,this._y=a*c*l+o*s*u,this._z=a*s*u-o*c*l,this._w=a*s*l+o*c*u;break;case`YZX`:this._x=o*s*l+a*c*u,this._y=a*c*l+o*s*u,this._z=a*s*u-o*c*l,this._w=a*s*l-o*c*u;break;case`XZY`:this._x=o*s*l-a*c*u,this._y=a*c*l-o*s*u,this._z=a*s*u+o*c*l,this._w=a*s*l+o*c*u}return t&&this._onChange?.(),this}setFromAxisAngle(e,t){let n=t*.5,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChange?.(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-6?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=0):(this._x=0,this._y=-e.z,this._z=e.y,this._w=0)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}setFromRotationMatrix(e,t=!0){let n=e.elements,r=n[0],i=n[4],a=n[8],o=n[1],s=n[5],c=n[9],l=n[2],u=n[6],d=n[10],f=r+s+d;if(f>0){let e=.5/Math.sqrt(f+1);this._w=.25/e,this._x=(u-c)*e,this._y=(a-l)*e,this._z=(o-i)*e}else if(r>s&&r>d){let e=2*Math.sqrt(1+r-s-d);this._w=(u-c)/e,this._x=.25*e,this._y=(i+o)/e,this._z=(a+l)/e}else if(s>d){let e=2*Math.sqrt(1+s-r-d);this._w=(a-l)/e,this._x=(i+o)/e,this._y=.25*e,this._z=(c+u)/e}else{let e=2*Math.sqrt(1+d-r-s);this._w=(o-i)/e,this._x=(a+l)/e,this._y=(c+u)/e,this._z=.25*e}return t&&this._onChange?.(),this}normalize(){let e=Math.hypot(this._x,this._y,this._z,this._w);if(e===0)this._x=0,this._y=0,this._z=0,this._w=1;else{let t=1/e;this._x*=t,this._y*=t,this._z*=t,this._w*=t}return this._onChange?.(),this}},m=class{elements=new Float32Array([1,0,0,0,1,0,0,0,1]);getNormalMatrix(e){let t=e.elements,n=this.elements,r=t[0],i=t[1],a=t[2],o=t[4],s=t[5],c=t[6],l=t[8],u=t[9],d=t[10],f=d*s-c*u,p=-d*o+c*l,m=u*o-s*l,h=r*f+i*p+a*m;if(Math.abs(h)<1e-12)return n[0]=1,n[1]=0,n[2]=0,n[3]=0,n[4]=1,n[5]=0,n[6]=0,n[7]=0,n[8]=1,this;let g=1/h;return n[0]=f*g,n[1]=p*g,n[2]=m*g,n[3]=(-d*i+a*u)*g,n[4]=(d*r-a*l)*g,n[5]=(-u*r+i*l)*g,n[6]=(c*i-a*s)*g,n[7]=(-c*r+a*o)*g,n[8]=(s*r-i*o)*g,this}},h=new p,g=class e{elements=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);identity(){let e=this.elements;return e[0]=1,e[4]=0,e[8]=0,e[12]=0,e[1]=0,e[5]=1,e[9]=0,e[13]=0,e[2]=0,e[6]=0,e[10]=1,e[14]=0,e[3]=0,e[7]=0,e[11]=0,e[15]=1,this}copy(e){return this.elements.set(e.elements),this}clone(){return new e().copy(this)}setPosition(e,t,n){let r=this.elements;return e instanceof u?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}makeTranslation(e,t,n){return this.identity(),this.elements[12]=e,this.elements[13]=t,this.elements[14]=n,this}makeScale(e,t,n){return this.identity(),this.elements[0]=e,this.elements[5]=t,this.elements[10]=n,this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);this.identity();let r=this.elements;return r[5]=t,r[9]=-n,r[6]=n,r[10]=t,this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);this.identity();let r=this.elements;return r[0]=t,r[8]=n,r[2]=-n,r[10]=t,this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);this.identity();let r=this.elements;return r[0]=t,r[4]=-n,r[1]=n,r[5]=t,this}makeRotationFromQuaternion(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=e.w,o=n+n,s=r+r,c=i+i,l=n*o,u=n*s,d=n*c,f=r*s,p=r*c,m=i*c,h=a*o,g=a*s,_=a*c;return t[0]=1-(f+m),t[4]=u-_,t[8]=d+g,t[12]=0,t[1]=u+_,t[5]=1-(l+m),t[9]=p-h,t[13]=0,t[2]=d-g,t[6]=p+h,t[10]=1-(l+f),t[14]=0,t[3]=0,t[7]=0,t[11]=0,t[15]=1,this}makeRotationFromEuler(e){return h.setFromEuler(e,!1),this.makeRotationFromQuaternion(h)}compose(e,t,n){let r=this.elements,i=t.x,a=t.y,o=t.z,s=t.w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){return _(this.elements,e.elements,t.elements),this}invert(){return y(this.elements,this.elements),this}makePerspective(e,t,n,r){let i=1/Math.tan(e*Math.PI/360),a=1/(n-r),o=this.elements;return o[0]=i/t,o[4]=0,o[8]=0,o[12]=0,o[1]=0,o[5]=i,o[9]=0,o[13]=0,o[2]=0,o[6]=0,o[10]=(r+n)*a,o[14]=2*r*n*a,o[3]=0,o[7]=0,o[11]=-1,o[15]=0,this}makeOrthographic(e,t,n,r,i,a){let o=1/(t-e),s=1/(n-r),c=1/(a-i),l=this.elements;return l[0]=2*o,l[4]=0,l[8]=0,l[12]=-(t+e)*o,l[1]=0,l[5]=2*s,l[9]=0,l[13]=-(n+r)*s,l[2]=0,l[6]=0,l[10]=-2*c,l[14]=-(a+i)*c,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}lookAt(e,t,n){let r=e.x-t.x,i=e.y-t.y,a=e.z-t.z,o=Math.hypot(r,i,a);o===0&&(a=1,o=1),r/=o,i/=o,a/=o;let s=n.y*a-n.z*i,c=n.z*r-n.x*a,l=n.x*i-n.y*r,u=Math.hypot(s,c,l);u===0&&(r+=1e-4,o=Math.hypot(r,i,a)||1,r/=o,i/=o,a/=o,s=n.y*a-n.z*i,c=n.z*r-n.x*a,l=n.x*i-n.y*r,u=Math.hypot(s,c,l)||1),s/=u,c/=u,l/=u;let d=i*l-a*c,f=a*s-r*l,p=r*c-i*s,m=this.elements;return m[0]=s,m[4]=d,m[8]=r,m[12]=0,m[1]=c,m[5]=f,m[9]=i,m[13]=0,m[2]=l,m[6]=p,m[10]=a,m[14]=0,m[3]=0,m[7]=0,m[11]=0,m[15]=1,this}};function _(e,t,n){v(e,0,t,n)}function v(e,t,n,r){let i=n[0],a=n[1],o=n[2],s=n[3],c=n[4],l=n[5],u=n[6],d=n[7],f=n[8],p=n[9],m=n[10],h=n[11],g=n[12],_=n[13],v=n[14],y=n[15],b=r[0],x=r[1],S=r[2],C=r[3];e[t+0]=i*b+c*x+f*S+g*C,e[t+1]=a*b+l*x+p*S+_*C,e[t+2]=o*b+u*x+m*S+v*C,e[t+3]=s*b+d*x+h*S+y*C,b=r[4],x=r[5],S=r[6],C=r[7],e[t+4]=i*b+c*x+f*S+g*C,e[t+5]=a*b+l*x+p*S+_*C,e[t+6]=o*b+u*x+m*S+v*C,e[t+7]=s*b+d*x+h*S+y*C,b=r[8],x=r[9],S=r[10],C=r[11],e[t+8]=i*b+c*x+f*S+g*C,e[t+9]=a*b+l*x+p*S+_*C,e[t+10]=o*b+u*x+m*S+v*C,e[t+11]=s*b+d*x+h*S+y*C,b=r[12],x=r[13],S=r[14],C=r[15],e[t+12]=i*b+c*x+f*S+g*C,e[t+13]=a*b+l*x+p*S+_*C,e[t+14]=o*b+u*x+m*S+v*C,e[t+15]=s*b+d*x+h*S+y*C}function y(e,t){let n=t[0],r=t[1],i=t[2],a=t[3],o=t[4],s=t[5],c=t[6],l=t[7],u=t[8],d=t[9],f=t[10],p=t[11],m=t[12],h=t[13],g=t[14],_=t[15],v=d*g*l-h*f*l+h*c*p-s*g*p-d*c*_+s*f*_,y=m*f*l-u*g*l-m*c*p+o*g*p+u*c*_-o*f*_,b=u*h*l-m*d*l+m*s*p-o*h*p-u*s*_+o*d*_,x=m*d*c-u*h*c-m*s*f+o*h*f+u*s*g-o*d*g,S=n*v+r*y+i*b+a*x;if(Math.abs(S)<1e-14){e.fill(0),e[0]=e[5]=e[10]=e[15]=1;return}let C=1/S;e[0]=v*C,e[1]=(h*f*a-d*g*a-h*i*p+r*g*p+d*i*_-r*f*_)*C,e[2]=(s*g*a-h*c*a+h*i*l-r*g*l-s*i*_+r*c*_)*C,e[3]=(d*c*a-s*f*a-d*i*l+r*f*l+s*i*p-r*c*p)*C,e[4]=y*C,e[5]=(u*g*a-m*f*a+m*i*p-n*g*p-u*i*_+n*f*_)*C,e[6]=(m*c*a-o*g*a-m*i*l+n*g*l+o*i*_-n*c*_)*C,e[7]=(o*f*a-u*c*a+u*i*l-n*f*l-o*i*p+n*c*p)*C,e[8]=b*C,e[9]=(m*d*a-u*h*a-m*r*p+n*h*p+u*r*_-n*d*_)*C,e[10]=(o*h*a-m*s*a+m*r*l-n*h*l-o*r*_+n*s*_)*C,e[11]=(u*s*a-o*d*a-u*r*l+n*d*l+o*r*p-n*s*p)*C,e[12]=x*C,e[13]=(u*h*i-m*d*i+m*r*f-n*h*f-u*r*g+n*d*g)*C,e[14]=(m*s*i-o*h*i-m*r*c+n*h*c+o*r*g-n*s*g)*C,e[15]=(o*d*i-u*s*i+u*r*c-n*d*c-o*r*f+n*s*f)*C}var b=class e{center;radius;constructor(e=new u,t=-1){this.center=e,this.radius=t}clone(){return new e(this.center.clone(),this.radius)}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}};function x(e,t){let n=e[0],r=e[1],i=e[2],a=e[3],o=e[4],s=e[5],c=e[6],l=e[7],u=e[8],d=e[9],f=e[10],p=e[11],m=e[12],h=e[13],g=e[14],_=e[15],v=(e,n,r,i,a)=>{let o=1/(Math.hypot(n,r,i)||1);t[e]=n*o,t[e+1]=r*o,t[e+2]=i*o,t[e+3]=a*o};v(0,a-n,l-o,p-u,_-m),v(4,a+n,l+o,p+u,_+m),v(8,a-r,l-s,p-d,_-h),v(12,a+r,l+s,p+d,_+h),v(16,a-i,l-c,p-f,_-g),v(20,a+i,l+c,p+f,_+g)}function S(e,t,n,r,i){for(let a=0;a<24;a+=4)if(e[a]*t+e[a+1]*n+e[a+2]*r+e[a+3]<-i)return!1;return!0}var C=1,w=class e{array;itemSize;normalized;version=0;constructor(e,t,n=!1){this.array=e,this.itemSize=t,this.normalized=n}get count(){return this.array.length/this.itemSize|0}set needsUpdate(e){e&&this.version++}getX(e){return this.array[e*this.itemSize]}getY(e){return this.array[e*this.itemSize+1]}getZ(e){return this.array[e*this.itemSize+2]}setX(e,t){return this.array[e*this.itemSize]=t,this}setY(e,t){return this.array[e*this.itemSize+1]=t,this}setZ(e,t){return this.array[e*this.itemSize+2]=t,this}setXY(e,t,n){let r=e*this.itemSize;return this.array[r]=t,this.array[r+1]=n,this}setXYZ(e,t,n,r){let i=e*this.itemSize;return this.array[i]=t,this.array[i+1]=n,this.array[i+2]=r,this}clone(){let t=this.array.constructor;return new e(new t(this.array),this.itemSize,this.normalized)}},T=class extends w{constructor(e,t,n=!1){super(e instanceof Float32Array?e:new Float32Array(e),t,n)}},E=new g,D=new m,O=new u,k=class e{id=C++;attributes={};index=null;groups=[];boundingSphere=null;_layoutVersion=1;_disposedVersion=0;_onDispose=null;setAttribute(e,t){return this.attributes[e]=t,this._layoutVersion++,this}getAttribute(e){return this.attributes[e]}deleteAttribute(e){return delete this.attributes[e],this._layoutVersion++,this}setIndex(e){if(e===null)this.index=null;else if(e instanceof w)this.index=e;else if(e instanceof Uint16Array||e instanceof Uint32Array)this.index=new w(e,1);else{let t=0;for(let n=0;n<e.length;n++)e[n]>t&&(t=e[n]);this.index=new w(t>65535?new Uint32Array(e):new Uint16Array(e),1)}return this._layoutVersion++,this}getIndex(){return this.index}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups.length=0}applyMatrix4(e){let t=this.attributes.position;if(t){let n=t.array;for(let t=0;t<n.length;t+=3)O.set(n[t],n[t+1],n[t+2]).applyMatrix4(e),n[t]=O.x,n[t+1]=O.y,n[t+2]=O.z;t.version++}let n=this.attributes.normal;if(n&&n.array instanceof Float32Array){D.getNormalMatrix(e);let t=n.array;for(let e=0;e<t.length;e+=3)O.set(t[e],t[e+1],t[e+2]).applyMatrix3(D).normalize(),t[e]=O.x,t[e+1]=O.y,t[e+2]=O.z;n.version++}return this.boundingSphere&&this.computeBoundingSphere(),this}applyQuaternion(e){return this.applyMatrix4(E.makeRotationFromQuaternion(e))}translate(e,t,n){return this.applyMatrix4(E.makeTranslation(e,t,n))}rotateX(e){return this.applyMatrix4(E.makeRotationX(e))}rotateY(e){return this.applyMatrix4(E.makeRotationY(e))}rotateZ(e){return this.applyMatrix4(E.makeRotationZ(e))}scale(e,t,n){return this.applyMatrix4(E.makeScale(e,t,n))}computeVertexNormals(){let e=this.attributes.position;if(!e)return this;let t=e.array,n=new Float32Array(t.length),r=(e,r,i)=>{let a=t[e],o=t[e+1],s=t[e+2],c=t[r]-a,l=t[r+1]-o,u=t[r+2]-s,d=t[i]-a,f=t[i+1]-o,p=t[i+2]-s,m=l*p-u*f,h=u*d-c*p,g=c*f-l*d;n[e]+=m,n[e+1]+=h,n[e+2]+=g,n[r]+=m,n[r+1]+=h,n[r+2]+=g,n[i]+=m,n[i+1]+=h,n[i+2]+=g};if(this.index){let e=this.index.array;for(let t=0;t+2<e.length;t+=3)r(e[t]*3,e[t+1]*3,e[t+2]*3)}else for(let e=0;e+8<t.length;e+=9)r(e,e+3,e+6);for(let e=0;e<n.length;e+=3){let t=Math.hypot(n[e],n[e+1],n[e+2]);if(t>1e-10){let r=1/t;n[e]*=r,n[e+1]*=r,n[e+2]*=r}else n[e+1]=1}return this.setAttribute(`normal`,new w(n,3)),this}computeBoundingSphere(){let e=this.attributes.position;if(this.boundingSphere||=new b,!e||e.count===0)return this.boundingSphere.center.set(0,0,0),this.boundingSphere.radius=0,this.boundingSphere;let t=e.array,n=1/0,r=1/0,i=1/0,a=-1/0,o=-1/0,s=-1/0;for(let e=0;e<t.length;e+=3){let c=t[e],l=t[e+1],u=t[e+2];c<n&&(n=c),c>a&&(a=c),l<r&&(r=l),l>o&&(o=l),u<i&&(i=u),u>s&&(s=u)}let c=(n+a)*.5,l=(r+o)*.5,u=(i+s)*.5,d=0;for(let e=0;e<t.length;e+=3){let n=t[e]-c,r=t[e+1]-l,i=t[e+2]-u,a=n*n+r*r+i*i;a>d&&(d=a)}return this.boundingSphere.center.set(c,l,u),this.boundingSphere.radius=Math.sqrt(d),this.boundingSphere}toNonIndexed(){if(!this.index)return this.clone();let t=new e,n=this.index.array;for(let[e,r]of Object.entries(this.attributes)){let i=r.itemSize,a=r.array.constructor,o=new a(n.length*i),s=r.array;for(let e=0;e<n.length;e++){let t=n[e]*i,r=e*i;for(let e=0;e<i;e++)o[r+e]=s[t+e]}t.setAttribute(e,new w(o,i,r.normalized))}for(let e of this.groups)t.addGroup(e.start,e.count,e.materialIndex);return this.boundingSphere&&(t.boundingSphere=this.boundingSphere.clone()),t}clone(){let t=new e;for(let[e,n]of Object.entries(this.attributes))t.setAttribute(e,n.clone());this.index&&t.setIndex(this.index.clone());for(let e of this.groups)t.addGroup(e.start,e.count,e.materialIndex);return this.boundingSphere&&(t.boundingSphere=this.boundingSphere.clone()),t}dispose(){this._disposedVersion++,this._onDispose?.(this)}},A=class extends k{constructor(e=1,t=1,n=1,r=1){super();let i=Math.max(1,Math.floor(n)),a=Math.max(1,Math.floor(r)),o=(i+1)*(a+1),s=new Float32Array(o*3),c=new Float32Array(o*3),l=new Float32Array(o*2),u=0,d=0;for(let n=0;n<=a;n++){let r=n/a,o=(.5-r)*t;for(let t=0;t<=i;t++){let n=t/i;s[u]=(n-.5)*e,s[u+1]=o,s[u+2]=0,c[u]=0,c[u+1]=0,c[u+2]=1,u+=3,l[d++]=n,l[d++]=1-r}}let f=new(o>65535?Uint32Array:Uint16Array)(i*a*6),p=0;for(let e=0;e<a;e++)for(let t=0;t<i;t++){let n=e*(i+1)+t,r=n+i+1,a=r+1,o=n+1;f[p++]=n,f[p++]=r,f[p++]=o,f[p++]=r,f[p++]=a,f[p++]=o}this.setAttribute(`position`,new w(s,3)),this.setAttribute(`normal`,new w(c,3)),this.setAttribute(`uv`,new w(l,2)),this.setIndex(new w(f,1)),this.computeBoundingSphere()}},j=class extends k{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super();let o=[],s=[],c=[],l=[],u=0,d=(e,t,n,r,i,a,d,f,p,m)=>{let h=[0,0,0];h[n]=f>0?1:-1;for(let l=0;l<=m;l++){let u=l/m;for(let l=0;l<=p;l++){let m=l/p,g=[0,0,0];g[e]=(m-.5)*a*r,g[t]=(u-.5)*d*i,g[n]=f,o.push(g[0],g[1],g[2]),s.push(h[0],h[1],h[2]),c.push(m,1-u)}}for(let e=0;e<m;e++)for(let t=0;t<p;t++){let n=u+e*(p+1)+t,r=n+(p+1),i=r+1,a=n+1;l.push(n,r,a,r,i,a)}u+=(p+1)*(m+1)},f=e*.5,p=t*.5,m=n*.5;d(2,1,0,-1,-1,n,t,f,a,i),d(2,1,0,1,-1,n,t,-f,a,i),d(0,2,1,1,1,e,n,p,r,a),d(0,2,1,1,-1,e,n,-p,r,a),d(0,1,2,1,-1,e,t,m,r,i),d(0,1,2,-1,-1,e,t,-m,r,i),this.setAttribute(`position`,new T(o,3)),this.setAttribute(`normal`,new T(s,3)),this.setAttribute(`uv`,new T(c,2)),this.setIndex(l),this.computeBoundingSphere()}},M=class extends k{constructor(e=1,t=16,n=12,r=0,i=Math.PI*2,a=0,o=Math.PI){super();let s=Math.max(3,Math.floor(t)),c=Math.max(2,Math.floor(n)),l=[],u=[],d=[],f=[];for(let t=0;t<=c;t++){let n=t/c,f=a+n*o,p=Math.sin(f),m=Math.cos(f);for(let t=0;t<=s;t++){let a=t/s,o=r+a*i,c=-Math.cos(o)*p,f=m,h=Math.sin(o)*p;l.push(c*e,f*e,h*e),u.push(c,f,h),d.push(a,1-n)}}for(let e=0;e<c;e++)for(let t=0;t<s;t++){let n=e*(s+1)+t+1,r=e*(s+1)+t,i=(e+1)*(s+1)+t,l=(e+1)*(s+1)+t+1;(e!==0||a>0)&&f.push(n,r,l),(e!==c-1||a+o<Math.PI)&&f.push(r,i,l)}this.setAttribute(`position`,new T(l,3)),this.setAttribute(`normal`,new T(u,3)),this.setAttribute(`uv`,new T(d,2)),this.setIndex(f),this.computeBoundingSphere()}},N={triangulateShape(e,t=[]){let n=e.length;if(n<3)return[];let r=0;for(let t=0,i=n-1;t<n;i=t++)r+=(e[i].x-e[t].x)*(e[i].y+e[t].y);let i=r>0,a=[];for(let e=0;e<n;e++)a.push(i?e:n-1-e);let o=(e,t,n)=>(t.x-e.x)*(n.y-e.y)-(t.y-e.y)*(n.x-e.x),s=(e,t,n,r)=>o(t,n,e)>=-1e-9&&o(n,r,e)>=-1e-9&&o(r,t,e)>=-1e-9,c=[],l=a.length*a.length+10;for(;a.length>3&&l-->0;){let t=a.length,n=!1;for(let r=0;r<t;r++){let i=a[(r+t-1)%t],l=a[r],u=a[(r+1)%t],d=e[i],f=e[l],p=e[u];if(o(d,f,p)<=1e-10)continue;let m=!1;for(let n=0;n<t;n++){let t=a[n];if(t!==i&&t!==l&&t!==u&&s(e[t],d,f,p)){m=!0;break}}if(!m){c.push([i,l,u]),a.splice(r,1),n=!0;break}}n||(c.push([a[0],a[1],a[2]]),a.splice(1,1))}return a.length===3&&c.push([a[0],a[1],a[2]]),c}};function P(e){if(e.length===0)return new k;let t=e[0].index!==null,n=Object.keys(e[0].attributes),r=new k;for(let t of n){let n=e[0].attributes[t],i=0;for(let n of e)i+=n.attributes[t].array.length;let a=n.array.constructor,o=new a(i),s=0;for(let n of e){let e=n.attributes[t].array;o.set(e,s),s+=e.length}r.setAttribute(t,new w(o,n.itemSize,n.normalized))}if(t){let t=0,n=0;for(let r of e)t+=r.index?r.index.count:r.attributes.position.count,n+=r.attributes.position.count;let i=new(n>65535?Uint32Array:Uint16Array)(t),a=0,o=0;for(let t of e){if(t.index){let e=t.index.array;for(let t=0;t<e.length;t++)i[a++]=e[t]+o}else{let e=t.attributes.position.count;for(let t=0;t<e;t++)i[a++]=o+t}o+=t.attributes.position.count}r.setIndex(new w(i,1))}return r.computeBoundingSphere(),r}var ee=1,te=1,ne=class{id=ee++;image;wrapS=a;wrapT=a;repeat=new l(1,1);offset=new l(0,0);anisotropy=1;colorSpace=``;channel=0;flipY=!0;version=1;_disposedVersion=0;_onDispose=null;isDataTexture=!1;isCanvasTexture=!1;data=null;width=0;height=0;constructor(e=null){this.image=e,e&&(this.width=e.width||0,this.height=e.height||0)}set needsUpdate(e){e&&this.version++}dispose(){this._disposedVersion++,this._onDispose?.(this)}},re=class extends ne{constructor(e){super(e),this.isCanvasTexture=!0,this.version=1}},ie=class{id=te++;kind=`standard`;color=new d(16777215);map=null;emissive=new d(0);emissiveMap=null;emissiveIntensity=1;roughness=.85;metalness=0;roughnessMap=null;metalnessMap=null;clearcoat=0;clearcoatMap=null;clearcoatRoughness=.08;bumpMap=null;bumpScale=1;aoMap=null;aoMapIntensity=1;envMapIntensity=1;vertexColors=!1;flatShading=!1;transparent=!1;opacity=1;alphaTest=0;alphaToCoverage=!1;side=0;depthWrite=!0;blending=1;fog=!0;polygonOffset=!1;polygonOffsetFactor=0;polygonOffsetUnits=0;visible=!0;carPaintShell=!1;personOutfit=null;version=1;isMeshStandardMaterial=!1;isMeshPhysicalMaterial=!1;isMeshBasicMaterial=!1;isLineBasicMaterial=!1;isShaderMaterial=!1;constructor(e){e&&(e.color!==void 0&&this.color.set(e.color),e.map!==void 0&&(this.map=e.map),e.emissive!==void 0&&this.emissive.set(e.emissive),e.emissiveMap!==void 0&&(this.emissiveMap=e.emissiveMap),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.roughnessMap!==void 0&&(this.roughnessMap=e.roughnessMap),e.metalnessMap!==void 0&&(this.metalnessMap=e.metalnessMap),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatMap!==void 0&&(this.clearcoatMap=e.clearcoatMap),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.bumpMap!==void 0&&(this.bumpMap=e.bumpMap),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.aoMap!==void 0&&(this.aoMap=e.aoMap),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.vertexColors!==void 0&&(this.vertexColors=e.vertexColors),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.transparent!==void 0&&(this.transparent=e.transparent),e.opacity!==void 0&&(this.opacity=e.opacity),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.side!==void 0&&(this.side=e.side),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.blending!==void 0&&(this.blending=e.blending),e.fog!==void 0&&(this.fog=e.fog),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.visible!==void 0&&(this.visible=e.visible),e.carPaintShell!==void 0&&(this.carPaintShell=e.carPaintShell),e.personOutfit!==void 0&&(this.personOutfit=e.personOutfit))}set needsUpdate(e){e&&this.version++}dispose(){this.version++}},F=class extends ie{kind=`standard`;constructor(e){super(e),this.isMeshStandardMaterial=!0}},ae=class extends ie{kind=`basic`;constructor(e){super(e),this.isMeshBasicMaterial=!0}},oe=class extends ie{kind=`line`;constructor(e){super(e),this.isLineBasicMaterial=!0}},se=class extends ie{kind=`shader`;uniforms;vertexShader;fragmentShader;constructor(e){super(e),this.isShaderMaterial=!0,this.uniforms=e?.uniforms??{},this.vertexShader=e?.vertexShader??``,this.fragmentShader=e?.fragmentShader??``}},ce=1,le=new u(0,1,0),ue=new g,I=class e{static DEFAULT_UP=new u(0,1,0);id=ce++;name=``;parent=null;children=[];position=new u;rotation=new f;quaternion=new p;scale=new u(1,1,1);matrix=new g;matrixWorld=new g;visible=!0;castShadow=!1;receiveShadow=!1;frustumCulled=!0;renderOrder=0;userData={};_px=NaN;_py=NaN;_pz=NaN;_qx=0;_qy=0;_qz=0;_qw=1;_sx=1;_sy=1;_sz=1;_rotDirty=!0;_worldDirty=!0;_sceneRoot=null;constructor(){this.rotation._onChange=()=>{this.quaternion.setFromEuler(this.rotation,!1),this._rotDirty=!0},this.quaternion._onChange=()=>{this._rotDirty=!0}}copyBase(e,t){if(this.name=e.name,this.position.copy(e.position),this.rotation.copy(e.rotation),this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.userData={...e.userData},t)for(let t of e.children)this.add(t.clone(!0));return this}clone(t=!0){return new e().copyBase(this,t)}add(...e){for(let t of e){if(!t||t===this)continue;t.parent&&t.parent.remove(t),t.parent=this,this.children.push(t),t._worldDirty=!0;let e=this._sceneRoot??(this instanceof pe?this:null);e&&(t._propagateSceneRoot(e),e._structureVersion++)}return this}remove(...e){for(let t of e){let e=this.children.indexOf(t);if(e>=0){this.children.splice(e,1),t.parent=null;let n=t._sceneRoot;n&&(t._propagateSceneRoot(null),n._structureVersion++)}}return this}_propagateSceneRoot(e){this._sceneRoot=e;for(let t=0;t<this.children.length;t++)this.children[t]._propagateSceneRoot(e)}traverse(e){e(this);let t=this.children;for(let n=0;n<t.length;n++)t[n].traverse(e)}lookAt(e,t,n){let r=e instanceof u?e:new u(e,t,n);this instanceof me?ue.lookAt(this.position,r,le):ue.lookAt(r,this.position,le),this.quaternion.setFromRotationMatrix(ue,!0)}updateMatrix(){let e=this.position,t=this.quaternion,n=this.scale;return this._rotDirty||e.x!==this._px||e.y!==this._py||e.z!==this._pz||n.x!==this._sx||n.y!==this._sy||n.z!==this._sz||t.x!==this._qx||t.y!==this._qy||t.z!==this._qz||t.w!==this._qw?(this.matrix.compose(e,t,n),this._px=e.x,this._py=e.y,this._pz=e.z,this._qx=t.x,this._qy=t.y,this._qz=t.z,this._qw=t.w,this._sx=n.x,this._sy=n.y,this._sz=n.z,this._rotDirty=!1,this._worldDirty=!0,!0):!1}updateMatrixWorld(e=!1){let t=this.updateMatrix(),n=e||t||this._worldDirty;n&&(this.parent===null?this.matrixWorld.elements.set(this.matrix.elements):_(this.matrixWorld.elements,this.parent.matrixWorld.elements,this.matrix.elements),this._worldDirty=!1);let r=this.children;for(let e=0;e<r.length;e++)r[e].updateMatrixWorld(n)}},de=class e extends I{isGroup=!0;clone(t=!0){return new e().copyBase(this,t)}},fe=class{color;near;far;constructor(e,t=1,n=1e3){this.color=new d(e),this.near=t,this.far=n}},pe=class extends I{isScene=!0;fog=null;environment=null;environmentIntensity=.5;_structureVersion=1;constructor(){super(),this._sceneRoot=this}},me=class extends I{isCamera=!0;projectionMatrix=new g;matrixWorldInverse=new g;near=.1;far=2e3;updateMatrixWorld(e=!1){super.updateMatrixWorld(e),y(this.matrixWorldInverse.elements,this.matrixWorld.elements)}},he=class extends me{fov;aspect;constructor(e=60,t=1,n=.1,r=2e3){super(),this.fov=e,this.aspect=t,this.near=n,this.far=r,this.updateProjectionMatrix()}updateProjectionMatrix(){this.projectionMatrix.makePerspective(this.fov,this.aspect,this.near,this.far)}},ge=class extends me{left;right;top;bottom;constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}updateProjectionMatrix(){this.projectionMatrix.makeOrthographic(this.left,this.right,this.top,this.bottom,this.near,this.far)}},L=class e extends I{isMesh=!0;geometry;material;boundingSphere=null;constructor(e,t){super(),this.geometry=e,this.material=t}clone(t=!0){let n=new e(this.geometry,this.material).copyBase(this,t);return this.boundingSphere&&(n.boundingSphere=this.boundingSphere.clone()),n}},_e=class extends L{isInstancedMesh=!0;count;instanceMatrix;instanceColor=null;constructor(e,t,n){super(e,t),this.count=n;let r=new Float32Array(n*16);for(let e=0;e<n;e++){let t=e*16;r[t]=r[t+5]=r[t+10]=r[t+15]=1}let i={array:r,version:1,set needsUpdate(e){e&&this.version++},get needsUpdate(){return!1}};this.instanceMatrix=i,this.frustumCulled=!1}setMatrixAt(e,t){this.instanceMatrix.array.set(t.elements,e*16),this.instanceMatrix.version++}setColorAt(e,t){if(!this.instanceColor){let e=new Float32Array(this.count*3);e.fill(1),this.instanceColor={array:e,version:1,set needsUpdate(e){e&&this.version++},get needsUpdate(){return!1}}}let n=e*3;this.instanceColor.array[n]=t.r,this.instanceColor.array[n+1]=t.g,this.instanceColor.array[n+2]=t.b,this.instanceColor.version++}_onDispose=null;dispose(){this._onDispose?.(this)}},ve=class extends I{isPoints=!0;geometry;material;constructor(e,t){super(),this.geometry=e,this.material=t}},ye=class extends I{isLineSegments=!0;geometry;material;constructor(e,t){super(),this.geometry=e,this.material=t}},be=class extends I{isLight=!0;color;intensity;constructor(e=16777215,t=1){super(),this.color=new d(e),this.intensity=t}},xe=class extends be{isDirectionalLight=!0;target=new I;shadow={mapSize:new l(1024,1024),camera:new ge(-75,75,75,-75,1,420),bias:-4e-4,normalBias:.06,map:null};constructor(e=16777215,t=1){super(e,t)}},Se=class extends be{isHemisphereLight=!0;groundColor;constructor(e=16777215,t=4473924,n=1){super(e,n),this.groundColor=new d(t)}},Ce=class extends be{isSpotLight=!0;target=new I;distance;angle;penumbra;decay;constructor(e=16777215,t=1,n=0,r=Math.PI/3,i=0,a=2){super(e,t),this.distance=n,this.angle=r,this.penumbra=i,this.decay=a}},we=class extends be{isPointLight=!0;distance;decay;constructor(e=16777215,t=1,n=0,r=2){super(e,t),this.distance=n,this.decay=r}},R={MAP_READ:1,MAP_WRITE:2,COPY_SRC:4,COPY_DST:8,INDEX:16,VERTEX:32,UNIFORM:64,STORAGE:128,INDIRECT:256},z={COPY_SRC:1,COPY_DST:2,TEXTURE_BINDING:4,STORAGE_BINDING:8,RENDER_ATTACHMENT:16},B={VERTEX:1,FRAGMENT:2,COMPUTE:4};function Te(e){try{return new URLSearchParams(window.location.search).get(e)===`1`}catch{return!1}}var Ee=typeof navigator<`u`?navigator.userAgent:``,De=typeof navigator<`u`?navigator.platform:``,Oe=typeof navigator<`u`&&navigator.maxTouchPoints||0,ke=typeof navigator<`u`?navigator.deviceMemory:void 0,Ae=/iPhone|iPad|iPod/i.test(Ee)||De===`MacIntel`&&Oe>1;Ae||/Android|Mobile/i.test(Ee);var je=Ae||ke!==void 0&&ke<=4||Te(`lowmem`),Me=je?1024:8192,Ne=1024,Pe=2048,Fe=4096,Ie=8192,Le=`
vec3 rrtAndOdtFit(vec3 v) {
  vec3 a = v * (v + 0.0245786) - 0.000090537;
  vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081;
  return a / b;
}
vec3 acesToneMap(vec3 color) {
  const mat3 ACESInputMat = mat3(
    0.59719, 0.07600, 0.02840,
    0.35458, 0.90834, 0.13383,
    0.04823, 0.01566, 0.83777
  );
  const mat3 ACESOutputMat = mat3(
     1.60475, -0.10208, -0.00327,
    -0.53108,  1.10813, -0.07276,
    -0.07367, -0.00605,  1.07602
  );
  color /= 0.6;
  color = ACESInputMat * color;
  color = rrtAndOdtFit(color);
  color = ACESOutputMat * color;
  return clamp(color, 0.0, 1.0);
}
vec3 linearToSrgb(vec3 c) {
  vec3 lo = c * 12.92;
  vec3 hi = 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055;
  return mix(lo, hi, step(vec3(0.0031308), c));
}
`;function Re(e){let t=e===`instanced`,n=e===`skinned`;return`#version 300 es
precision highp float;

layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aUv;
layout(location = 3) in vec2 aUv1;
layout(location = 4) in vec4 aColor;
${n?`
layout(location = 5) in vec4 aSkinIndex;
layout(location = 6) in vec4 aSkinWeight;
uniform mat4 uBones[24];
`:``}
${t?`
layout(location = 7) in vec4 aInstCol0;
layout(location = 8) in vec4 aInstCol1;
layout(location = 9) in vec4 aInstCol2;
layout(location = 10) in vec4 aInstCol3;
layout(location = 11) in vec3 aInstColor;
`:``}

uniform mat4 uViewProj;
uniform mat4 uView;
uniform mat4 uModel;
uniform vec4 uUvTransform; // xy = repeat, zw = offset

out vec3 vWorldPos;
out vec3 vNormal;
out vec2 vUv;
out vec2 vUv1;
out vec4 vColor;
out float vViewDepth;

void main() {
  vec4 localPos = vec4(aPosition, 1.0);
  vec3 localNor = aNormal;
${n?`
  ivec4 bi = ivec4(aSkinIndex);
  mat4 skinMat =
    uBones[bi.x] * aSkinWeight.x +
    uBones[bi.y] * aSkinWeight.y +
    uBones[bi.z] * aSkinWeight.z +
    uBones[bi.w] * aSkinWeight.w;
  localPos = skinMat * localPos;
  localNor = mat3(skinMat) * localNor;
`:``}
${t?`
  mat4 worldMat = uModel * mat4(aInstCol0, aInstCol1, aInstCol2, aInstCol3);
`:`
  mat4 worldMat = uModel;
`}
  vec4 wp = worldMat * localPos;
  vWorldPos = wp.xyz;
  mat3 nm = mat3(worldMat);
  // Inverse-transpose for orthogonal rotation + non-uniform scale (R * S^-1 = nm[i] / |nm[i]|^2), safe at zero-scale bones
  vec3 sx = vec3(dot(nm[0], nm[0]), dot(nm[1], nm[1]), dot(nm[2], nm[2]));
  vec3 invS2 = 1.0 / max(sx, vec3(1e-8));
  mat3 norMat = mat3(nm[0] * invS2.x, nm[1] * invS2.y, nm[2] * invS2.z);
  vec3 wn = norMat * localNor;
  float wnl = length(wn);
  vNormal = wnl > 1e-6 ? wn / wnl : vec3(0.0, 1.0, 0.0);

  vUv = aUv * uUvTransform.xy + uUvTransform.zw;
  vUv1 = aUv1;
  vColor = aColor${t?` * vec4(aInstColor, 1.0)`:``};

  vec4 vp = uView * wp;
  vViewDepth = -vp.z;
  gl_Position = uViewProj * wp;
}
`}var ze=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
precision highp sampler2DArrayShadow;

in vec3 vWorldPos;
in vec3 vNormal;
in vec2 vUv;
in vec2 vUv1;
in vec4 vColor;
in float vViewDepth;

// Material uniforms
uniform int uFlags;
uniform vec4 uBaseColor;       // rgb = linear color, a = opacity
uniform vec4 uEmissive;        // rgb = emissive * intensity, a = alphaTest
uniform vec4 uPbrParams;       // x = roughness, y = metalness, z = clearcoat, w = clearcoatRoughness
uniform vec4 uDetailParams;    // x = bumpScale, y = aoIntensity, z = envIntensity, w = exposure

// Texture units (bound to 1x1 defaults when unused -> zero shader recompilation)
uniform sampler2D uMap;           // unit 0
uniform sampler2D uEmissiveMap;   // unit 1
uniform sampler2D uCrmMap;        // unit 2 (R=clearcoat, G=roughness, B=metalness)
uniform sampler2D uBumpAoMap;     // unit 3 (grayscale grain for bump + ao)
uniform sampler2D uPersonMask;    // unit 4
uniform sampler2D uPersonOver;    // unit 5
uniform sampler2DArrayShadow uShadowMap; // unit 6

// People outfit recoloring uniforms
uniform vec4 uPersonTop;
uniform vec4 uPersonBottom;
uniform vec2 uPersonRef;

// Scene lighting uniforms
uniform vec3 uCamPos;
uniform vec3 uSunDir;          // normalized direction TOWARD the sun
uniform vec3 uSunColor;        // linear color * intensity
uniform vec3 uHemiSky;         // linear color * intensity
uniform vec3 uHemiGround;      // linear color * intensity
uniform vec3 uSkyTop;          // analytical IBL zenith color
uniform vec3 uSkyHorizon;      // analytical IBL horizon color
uniform vec4 uFogColorNear;    // rgb = linear fog color, w = fog near
uniform float uFogFar;

// Dynamic local lights (player car headlight + explosion blast light)
uniform vec4 uSpotPosRange;    // xyz = pos, w = distance
uniform vec4 uSpotDirCos;      // xyz = normalized forward dir, w = cos(angle)
uniform vec4 uSpotColorPen;    // rgb = color * intensity, w = penumbra cos inner
uniform float uSpotDecay;
uniform vec4 uPointPosRange;   // xyz = pos, w = distance
uniform vec4 uPointColorDecay; // rgb = color * intensity, w = decay

// Cascaded Shadow Map uniforms
uniform int uCascadeCount;
uniform vec4 uCascadeSplits;      // far depth of cascade 0..3
uniform vec4 uShadowBiases;       // normalBias per cascade
uniform vec4 uShadowDepthBiases;  // NDC depth bias per cascade
uniform mat4 uShadowMats[4];

out vec4 fragColor;

${Le}

const float PI = 3.14159265;

float distGGX(float NdotH, float rough) {
  float a = rough * rough;
  float a2 = a * a;
  float d = NdotH * NdotH * (a2 - 1.0) + 1.0;
  return a2 / max(PI * d * d, 1e-5);
}

float geomSmith(float NdotV, float NdotL, float rough) {
  float r = rough + 1.0;
  float k = (r * r) * 0.125;
  float gv = NdotV / (NdotV * (1.0 - k) + k);
  float gl = NdotL / (NdotL * (1.0 - k) + k);
  return gv * gl;
}

vec3 fresnelSchlick(float cosT, vec3 F0) {
  float t = clamp(1.0 - cosT, 0.0, 1.0);
  float t2 = t * t;
  return F0 + (1.0 - F0) * (t2 * t2 * t);
}

vec3 fresnelSchlickRoughness(float cosT, vec3 F0, float rough) {
  float t = clamp(1.0 - cosT, 0.0, 1.0);
  float t2 = t * t;
  return F0 + (max(vec3(1.0 - rough), F0) - F0) * (t2 * t2 * t);
}

// Physical Three.js distance attenuation: 1 / max(d^decay, 0.01) * smooth range cutoff
float physDistanceAtten(float dist, float range, float decay) {
  float atten = 1.0 / max(pow(dist, max(decay, 0.01)), 0.01);
  if (range > 0.0) {
    float r = dist / range;
    float r2 = r * r;
    float win = clamp(1.0 - r2 * r2, 0.0, 1.0);
    atten *= win * win;
  }
  return atten;
}

vec3 evalDirectPBR(vec3 N, vec3 V, vec3 L, float NdotV, float NdotL, vec3 albedo, vec3 F0, float rough, float metal, float clearcoat, float ccRough, vec3 radiance) {
  vec3 H = normalize(V + L);
  float NdotH = max(dot(N, H), 0.0);
  float HdotV = max(dot(H, V), 0.0);
  vec3 F = fresnelSchlick(HdotV, F0);
  float D = distGGX(NdotH, rough);
  float G = geomSmith(NdotV, NdotL, rough);
  vec3 spec = (D * G * F) / max(4.0 * NdotV * NdotL, 0.001);
  vec3 kD = (1.0 - F) * (1.0 - metal);
  vec3 outCol = (kD * albedo / PI + spec) * radiance;
  if (clearcoat > 0.01) {
    float ccD = distGGX(NdotH, max(ccRough, 0.05));
    float ccF = 0.04 + 0.96 * pow(1.0 - HdotV, 5.0);
    outCol += vec3(clearcoat * ccD * ccF * 0.25) * radiance;
  }
  return outCol;
}

float sampleCascade(int cIdx, vec3 worldPos, vec3 N, float NdotL) {
  float nBias = uShadowBiases[cIdx] * (1.0 - 0.5 * clamp(NdotL, 0.0, 1.0));
  vec4 sc = uShadowMats[cIdx] * vec4(worldPos + N * nBias, 1.0);
  vec3 proj = sc.xyz / sc.w * 0.5 + 0.5;
  if (proj.x < 0.002 || proj.x > 0.998 || proj.y < 0.002 || proj.y > 0.998 || proj.z < 0.0 || proj.z > 0.999) return 1.0;
  float layer = float(cIdx);
  vec2 texel = 1.0 / vec2(textureSize(uShadowMap, 0).xy);
  float slopeScale = 1.0 + 2.0 * (1.0 - clamp(NdotL, 0.0, 1.0));
  float refZ = proj.z - uShadowDepthBiases[cIdx] * slopeScale;
  float s = 0.0;
  s += texture(uShadowMap, vec4(proj.xy + vec2(-0.7, -0.3) * texel, layer, refZ));
  s += texture(uShadowMap, vec4(proj.xy + vec2( 0.7,  0.3) * texel, layer, refZ));
  s += texture(uShadowMap, vec4(proj.xy + vec2(-0.3,  0.7) * texel, layer, refZ));
  s += texture(uShadowMap, vec4(proj.xy + vec2( 0.3, -0.7) * texel, layer, refZ));
  return s * 0.25;
}

float computeShadow(vec3 worldPos, vec3 N, float NdotL) {
  if (uCascadeCount <= 0) return 1.0;
  int cIdx = uCascadeCount - 1;
  for (int i = 0; i < 4; i++) {
    if (i >= uCascadeCount) break;
    if (vViewDepth < uCascadeSplits[i]) {
      cIdx = i;
      break;
    }
  }
  if (vViewDepth > uCascadeSplits[uCascadeCount - 1]) return 1.0;
  float sh = sampleCascade(cIdx, worldPos, N, NdotL);
  if (cIdx < uCascadeCount - 1) {
    float splitFar = uCascadeSplits[cIdx];
    float blendStart = splitFar * 0.88;
    if (vViewDepth > blendStart) {
      float f = smoothstep(blendStart, splitFar, vViewDepth);
      sh = mix(sh, sampleCascade(cIdx + 1, worldPos, N, NdotL), f);
    }
  } else {
    float maxFar = uCascadeSplits[uCascadeCount - 1];
    if (vViewDepth > maxFar * 0.88) {
      sh = mix(sh, 1.0, smoothstep(maxFar * 0.88, maxFar, vViewDepth));
    }
  }
  return sh;
}

vec3 evalAnalyticalSkyIBL(vec3 R, float rough) {
  float y = clamp(R.y, -1.0, 1.0);
  vec3 sky = mix(uSkyHorizon, uSkyTop, pow(clamp(y, 0.0, 1.0), 0.55));
  vec3 ground = uHemiGround * 0.45;
  vec3 env = mix(ground, sky, smoothstep(-0.18 - rough * 0.35, 0.18 + rough * 0.35, y));
  float sDot = max(dot(R, uSunDir), 0.0);
  float specPow = mix(96.0, 6.0, rough * rough);
  env += uSunColor * pow(sDot, specPow) * mix(0.28, 0.03, rough);
  return env;
}

void main() {
  int flags = uFlags;
  vec4 texCol = texture(uMap, vUv);
  vec4 diffuse = vec4(uBaseColor.rgb * texCol.rgb, uBaseColor.a * texCol.a);

  bool carLining = false;
  if ((flags & 2) != 0) {
    // CarKit shell: centered MSAA alpha-to-coverage ramp across window/arch cutouts while keeping TINT_A=0.6 body panels 100% opaque
    float cov = 1.0;
    if (uEmissive.a > 0.0) {
      if ((flags & ${Ie}) != 0) {
        cov = clamp((texCol.a - uEmissive.a) / max(fwidth(texCol.a), 1e-4) + 0.5, 0.0, 1.0);
        if (cov == 0.0) discard;
      } else if (texCol.a < uEmissive.a) {
        discard;
      }
    }
    float paintMask = clamp((1.0 - texCol.a) * 2.5, 0.0, 1.0);
    carLining = vColor.a < 0.5;
    diffuse.rgb = carLining ? vColor.rgb : texCol.rgb * mix(vec3(1.0), vColor.rgb, paintMask);
    diffuse.a = cov;
  } else {
    if ((flags & 1) != 0) {
      // Preserve vertex alpha (critical for CarKit transparent RGBA glass windows!)
      diffuse *= vColor;
    }
    if (uEmissive.a > 0.0) {
      if ((flags & ${Ie}) != 0) {
        diffuse.a = clamp((diffuse.a - uEmissive.a) / max(fwidth(diffuse.a), 1e-4) + 0.5, 0.0, 1.0);
        if (diffuse.a == 0.0) discard;
      } else if (diffuse.a < uEmissive.a) {
        discard;
      }
    }
  }

  if ((flags & 4) != 0) {
    vec4 pm = texture(uPersonMask, vUv);
    float pl = dot(diffuse.rgb, vec3(0.3333));
    diffuse.rgb = mix(diffuse.rgb, uPersonTop.rgb * min(pl / max(uPersonRef.x, 1e-4), 2.2), pm.r * uPersonTop.a);
    diffuse.rgb = mix(diffuse.rgb, uPersonBottom.rgb * min(pl / max(uPersonRef.y, 1e-4), 2.2), pm.g * uPersonBottom.a);
    vec4 po = texture(uPersonOver, vUv);
    diffuse.rgb = mix(diffuse.rgb, po.rgb * (0.86 + 0.3 * pl), po.a);
  }

  vec3 color;
  if ((flags & 512) != 0) {
    color = diffuse.rgb;
  } else {
    // Geometric flat normal already faces the camera; only flip smooth vNormal on backfaces
    vec3 N = ((flags & 64) != 0)
      ? normalize(cross(dFdx(vWorldPos), dFdy(vWorldPos)))
      : (gl_FrontFacing ? normalize(vNormal) : -normalize(vNormal));

    vec2 detailUv = ((flags & ${Pe}) != 0) ? vUv1 : vUv;
    if ((flags & 16) != 0) {
      float h = texture(uBumpAoMap, detailUv).r;
      vec3 dp1 = dFdx(vWorldPos);
      vec3 dp2 = dFdy(vWorldPos);
      float dh1 = dFdx(h);
      float dh2 = dFdy(h);
      vec3 r1 = cross(dp2, N);
      vec3 r2 = cross(N, dp1);
      float det = dot(dp1, r1);
      if (abs(det) > 1e-6) {
        vec3 surfGrad = sign(det) * (dh1 * r1 + dh2 * r2);
        N = normalize(abs(det) * N - uDetailParams.x * 0.08 * surfGrad);
      }
    }

    float rough = uPbrParams.x;
    float metal = uPbrParams.y;
    float clearcoat = uPbrParams.z;
    float ccRough = uPbrParams.w;

    if ((flags & 8) != 0) {
      vec3 crm = texture(uCrmMap, vUv).rgb;
      clearcoat *= crm.r;
      rough *= crm.g;
      metal *= crm.b;
    }
    if (carLining) {
      rough = 0.92;
      metal = 0.0;
      clearcoat = 0.0;
    }
    rough = clamp(rough, 0.06, 1.0);
    metal = clamp(metal, 0.0, 1.0);

    vec3 V = normalize(uCamPos - vWorldPos);
    float NdotV = max(dot(N, V), 0.001);
    vec3 F0 = mix(vec3(0.04), diffuse.rgb, metal);

    // 1. Direct Sun / Moon light with CSM shadows
    vec3 L = uSunDir;
    float NdotL = max(dot(N, L), 0.0);
    float shadow = ((flags & 256) != 0 && NdotL > 0.0)
      ? computeShadow(vWorldPos, N, NdotL)
      : 1.0;

    vec3 Lo = vec3(0.0);
    if (NdotL > 0.0) {
      Lo += evalDirectPBR(N, V, L, NdotV, NdotL, diffuse.rgb, F0, rough, metal, clearcoat, ccRough, uSunColor * (shadow * NdotL));
    }

    // 2. Player car headlight SpotLight (physical 1 / d^decay attenuation + GGX specular)
    if (uSpotPosRange.w > 0.0 && (uSpotColorPen.r + uSpotColorPen.g + uSpotColorPen.b) > 0.001) {
      vec3 toLight = uSpotPosRange.xyz - vWorldPos;
      float dist = length(toLight);
      if (dist < uSpotPosRange.w) {
        vec3 sL = toLight / max(dist, 0.001);
        float cosTheta = dot(-sL, uSpotDirCos.xyz);
        if (cosTheta > uSpotDirCos.w) {
          float spotCone = smoothstep(uSpotDirCos.w, uSpotColorPen.w, cosTheta);
          float atten = physDistanceAtten(dist, uSpotPosRange.w, uSpotDecay);
          float sNdotL = max(dot(N, sL), 0.0);
          if (sNdotL > 0.0) {
            Lo += evalDirectPBR(N, V, sL, NdotV, sNdotL, diffuse.rgb, F0, rough, metal, clearcoat, ccRough, uSpotColorPen.rgb * (spotCone * atten * sNdotL));
          }
        }
      }
    }

    // 3. Explosion blast PointLight (physical 1 / d^decay attenuation + GGX specular)
    if (uPointPosRange.w > 0.0 && (uPointColorDecay.r + uPointColorDecay.g + uPointColorDecay.b) > 0.001) {
      vec3 toP = uPointPosRange.xyz - vWorldPos;
      float dist = length(toP);
      if (dist < uPointPosRange.w) {
        vec3 pL = toP / max(dist, 0.001);
        float atten = physDistanceAtten(dist, uPointPosRange.w, uPointColorDecay.w);
        float pNdotL = max(dot(N, pL), 0.0);
        if (pNdotL > 0.0) {
          Lo += evalDirectPBR(N, V, pL, NdotV, pNdotL, diffuse.rgb, F0, rough, metal, clearcoat, ccRough, uPointColorDecay.rgb * (atten * pNdotL));
        }
      }
    }

    // 4. Hemisphere ambient + Roughness-attenuated Analytical Sky IBL reflection
    float ao = 1.0;
    if ((flags & 32) != 0) {
      ao = mix(1.0, texture(uBumpAoMap, detailUv).r, uDetailParams.y);
    }
    vec3 hemiCol = mix(uHemiGround, uHemiSky, N.y * 0.5 + 0.5);
    vec3 Fenv = fresnelSchlickRoughness(NdotV, F0, rough);
    vec3 kDenv = (1.0 - Fenv) * (1.0 - metal);
    vec3 ambient = kDenv * (diffuse.rgb / PI) * hemiCol * ao;

    if (uDetailParams.z > 0.001) {
      vec3 R = reflect(-V, N);
      vec3 envSpec = evalAnalyticalSkyIBL(R, rough) * Fenv * mix(0.95, 0.12, rough) * uDetailParams.z;
      if (clearcoat > 0.01) {
        float ccFres = 0.04 + 0.96 * pow(1.0 - NdotV, 5.0);
        envSpec += evalAnalyticalSkyIBL(R, ccRough) * (clearcoat * ccFres * uDetailParams.z * 0.95);
      }
      ambient += envSpec * ao;
    }

    // 5. Emissive
    vec3 em = uEmissive.rgb;
    if ((flags & ${Fe}) != 0) {
      em *= texture(uEmissiveMap, vUv).rgb;
    }

    color = Lo + ambient + em;
  }

  // Distance fog (exact smoothstep matching Three.js THREE.Fog)
  if ((flags & 128) != 0) {
    float fogFactor = smoothstep(uFogColorNear.w, uFogFar, vViewDepth);
    color = mix(color, uFogColorNear.rgb, fogFactor);
  }

  if ((flags & ${Ne}) != 0) {
    color = linearToSrgb(acesToneMap(color * uDetailParams.w));
  }

  fragColor = vec4(color, diffuse.a);
}
`;function Be(e){let t=e===`instanced`,n=e===`skinned`;return`#version 300 es
precision highp float;

layout(location = 0) in vec3 aPosition;
layout(location = 2) in vec2 aUv;
${n?`
layout(location = 5) in vec4 aSkinIndex;
layout(location = 6) in vec4 aSkinWeight;
uniform mat4 uBones[24];
`:``}
${t?`
layout(location = 7) in vec4 aInstCol0;
layout(location = 8) in vec4 aInstCol1;
layout(location = 9) in vec4 aInstCol2;
layout(location = 10) in vec4 aInstCol3;
`:``}

uniform mat4 uLightVP;
uniform mat4 uModel;
uniform vec4 uUvTransform;

out vec2 vUv;

void main() {
  vec4 localPos = vec4(aPosition, 1.0);
${n?`
  ivec4 bi = ivec4(aSkinIndex);
  mat4 skinMat =
    uBones[bi.x] * aSkinWeight.x +
    uBones[bi.y] * aSkinWeight.y +
    uBones[bi.z] * aSkinWeight.z +
    uBones[bi.w] * aSkinWeight.w;
  localPos = skinMat * localPos;
`:``}
${t?`
  mat4 worldMat = uModel * mat4(aInstCol0, aInstCol1, aInstCol2, aInstCol3);
`:`
  mat4 worldMat = uModel;
`}
  vUv = aUv * uUvTransform.xy + uUvTransform.zw;
  gl_Position = uLightVP * (worldMat * localPos);
}
`}var Ve=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
in vec2 vUv;
uniform float uAlphaTest;
uniform highp sampler2D uMap;
void main() {
  if (uAlphaTest > 0.0) {
    if (texture(uMap, vUv).a < uAlphaTest) discard;
  }
}
`,He=`#version 300 es
precision highp float;
layout(location = 0) in vec3 aPosition;
uniform mat4 uViewProj;
uniform mat4 uModel;
out vec3 vDir;
void main() {
  vDir = normalize(aPosition);
  gl_Position = uViewProj * (uModel * vec4(aPosition, 1.0));
}
`,Ue=`#version 300 es
precision highp float;
uniform vec3 top;
uniform vec3 horizon;
uniform vec3 sunDir;
uniform vec3 sunColor;
uniform float stars;
uniform float time;
uniform float cover;
uniform vec3 cloudColor;
uniform float moon;
uniform int uToneMapInline;
uniform float uExposure;

in vec3 vDir;
out vec4 fragColor;

${Le}

float hash(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719))) * 43758.5453); }
float hash2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash2(i), hash2(i + vec2(1.0, 0.0)), f.x),
    mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}
float fbm(vec2 p){
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 5; i++) { s += a * noise(p); p = p * 2.03 + vec2(17.0, 9.0); a *= 0.5; }
  return s;
}

void main() {
  vec3 d = normalize(vDir);
  float h = clamp(d.y, 0.0, 1.0);
  vec3 col = mix(horizon, top, pow(h, 0.55));

  float cloud = 0.0, thick = 0.0;
  if (d.y > 0.0) {
    vec2 uv = d.xz / (d.y + 0.14) * 1.15 + vec2(time * 0.006, time * 0.0025);
    float n = fbm(uv);
    float edge = mix(0.66, 0.26, cover);
    cloud = smoothstep(edge, edge + 0.2, n) * smoothstep(0.0, 0.1, d.y);
    thick = smoothstep(edge + 0.1, edge + 0.45, n);
  }

  float s = max(dot(d, sunDir), 0.0);
  float veil = 1.0 - cloud * 0.92;
  if (moon > 0.5) {
    vec3 r = normalize(cross(sunDir, vec3(0.0, 1.0, 0.0)));
    vec3 u = cross(r, sunDir);
    vec2 q = vec2(dot(d, r), dot(d, u)) / 0.05;
    float disc = smoothstep(0.99870, 0.99895, s);
    float maria = smoothstep(0.42, 0.7, fbm(q * 2.6 + 3.0));
    col += sunColor * (disc * (0.98 - maria * 0.4) + pow(s, 140.0) * 0.12 + pow(s, 10.0) * 0.04) * veil;
  } else {
    float disc = smoothstep(0.99925, 0.99950, s);
    col += sunColor * (disc * 7.0 + pow(s, 260.0) * 1.2 + pow(s, 12.0) * 0.28) * veil;
  }

  vec3 g = floor(d * 220.0);
  float st = step(0.9975, hash(g)) * stars * smoothstep(0.02, 0.3, d.y);
  col += vec3(st) * (1.0 - cloud);

  vec3 cc = cloudColor * (1.0 - thick * 0.38) + sunColor * pow(s, 24.0) * 0.35;
  col = mix(col, cc, cloud * 0.93);

  if (d.y < 0.0) col = mix(horizon, horizon * 0.6, clamp(-d.y * 4.0, 0.0, 1.0));
  if (uToneMapInline != 0) col = linearToSrgb(acesToneMap(col * uExposure));
  fragColor = vec4(col, 1.0);
}
`,We=`#version 300 es
precision highp float;
layout(location = 0) in vec3 aPosition;
layout(location = 4) in vec3 aColor;
layout(location = 2) in float aSize;
layout(location = 3) in float aAlpha;
uniform mat4 uViewProj;
uniform mat4 uView;
uniform mat4 uModel;
uniform float uPixelScale;
out vec3 vC;
out float vA;
void main() {
  vC = aColor;
  vA = aAlpha;
  vec4 wp = uModel * vec4(aPosition, 1.0);
  vec4 mv = uView * wp;
  gl_Position = uViewProj * wp;
  gl_PointSize = aSize * 300.0 * uPixelScale / max(1.0, -mv.z);
}
`,Ge=`#version 300 es
precision highp float;
precision highp int;
in vec3 vC;
in float vA;
uniform int uToneMapInline;
uniform float uExposure;
out vec4 fragColor;
${Le}
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  vec3 c = uToneMapInline != 0 ? linearToSrgb(acesToneMap(vC * uExposure)) : vC;
  fragColor = vec4(c, smoothstep(0.5, 0.15, d) * vA);
}
`,Ke=`#version 300 es
precision highp float;
layout(location = 0) in vec3 aPosition;
uniform mat4 uViewProj;
uniform mat4 uModel;
void main() {
  gl_Position = uViewProj * (uModel * vec4(aPosition, 1.0));
}
`,qe=`#version 300 es
precision highp float;
precision highp int;
uniform vec4 uColor;
uniform int uToneMapInline;
uniform float uExposure;
out vec4 fragColor;
${Le}
void main() {
  vec3 c = uToneMapInline != 0 ? linearToSrgb(acesToneMap(uColor.rgb * uExposure)) : uColor.rgb;
  fragColor = vec4(c, uColor.a);
}
`,Je=`#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 p = vec2((gl_VertexID == 1) ? 3.0 : -1.0, (gl_VertexID == 2) ? 3.0 : -1.0);
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}
`,Ye=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
in vec2 vUv;
uniform highp sampler2D uDepth;
uniform vec2 uFullTexel;   // 1.0 / full framebuffer size (consistent radius at any aoScale)
uniform vec4 uProjParams;  // x = near, y = far, z = tanHalfFov * aspect, w = tanHalfFov
uniform int uSamples;
out vec4 fragColor;

float linDepthTexel(ivec2 p, ivec2 maxP) {
  float d = texelFetch(uDepth, clamp(p, ivec2(0), maxP), 0).r;
  float z = d * 2.0 - 1.0;
  float near = uProjParams.x, far = uProjParams.y;
  return (2.0 * near * far) / max(far + near - z * (far - near), 1e-4);
}

void main() {
  ivec2 dim = textureSize(uDepth, 0);
  ivec2 maxP = dim - ivec2(1);
  ivec2 p0 = clamp(ivec2(vUv * vec2(dim)), ivec2(1), max(maxP - ivec2(1), ivec2(1)));
  float z0 = linDepthTexel(p0, maxP);
  if (z0 > 240.0) { fragColor = vec4(1.0); return; }

  float worldPerPx = max(z0 * uProjParams.w * 2.0 * uFullTexel.y, 1e-4);
  // Deadzone rejects planar precision noise (even 16-bit depth) while preserving mid-range crevice AO
  float bias = 0.018 + 0.0015 * z0 + 0.00015 * z0 * z0;

  float angle = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 3.14159265;
  float radiusPx = clamp(48.0 / max(z0, 1.5), 3.0, 24.0);
  float occ = 0.0;
  int n = max(uSamples / 2, 4);
  for (int i = 0; i < 6; i++) {
    if (i >= n) break;
    float a = angle + float(i) * (3.14159265 / float(n));
    float rad = radiusPx * (float(i) + 0.5) / float(n);
    ivec2 dp = ivec2(round(vec2(cos(a), sin(a)) * rad));
    if (dp.x == 0 && dp.y == 0) dp = ivec2(1, 0);
    float zPos = linDepthTexel(p0 + dp, maxP);
    float zNeg = linDepthTexel(p0 - dp, maxP);
    float maxDiff = max(abs(zPos - z0), abs(zNeg - z0));
    float rangeFade = smoothstep(2.2, 0.25, maxDiff);
    float dz = z0 - 0.5 * (zPos + zNeg);
    float armWorld = length(vec2(dp)) * worldPerPx;
    float crease = clamp((dz - bias) / max(armWorld, 0.04), 0.0, 1.0);
    occ += crease * rangeFade;
  }
  float ao = clamp(1.0 - (occ / float(n)) * 1.45, 0.48, 1.0);
  fragColor = vec4(ao, ao, ao, 1.0);
}
`,Xe=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
in vec2 vUv;
uniform highp sampler2D uSrc;
uniform vec2 uTexel; // 1.0 / full framebuffer size
out vec4 fragColor;
void main() {
  // 4 bilinear taps at +-1.0 full-res texel cover 100% of each 4x4 full-res block (zero strobe flicker!)
  vec3 c = (
    texture(uSrc, vUv + vec2(-1.0, -1.0) * uTexel).rgb +
    texture(uSrc, vUv + vec2( 1.0, -1.0) * uTexel).rgb +
    texture(uSrc, vUv + vec2(-1.0,  1.0) * uTexel).rgb +
    texture(uSrc, vUv + vec2( 1.0,  1.0) * uTexel).rgb
  ) * 0.25;
  float lum = max(c.r, max(c.g, c.b));
  float soft = smoothstep(0.95, 1.45, lum);
  fragColor = vec4(c * soft, 1.0);
}
`,Ze=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
in vec2 vUv;
uniform highp sampler2D uSrc;
uniform vec2 uDir;
out vec4 fragColor;
void main() {
  vec3 c = texture(uSrc, vUv).rgb * 0.227027;
  c += texture(uSrc, vUv + uDir * 1.384615).rgb * 0.316216;
  c += texture(uSrc, vUv - uDir * 1.384615).rgb * 0.316216;
  c += texture(uSrc, vUv + uDir * 3.230769).rgb * 0.070270;
  c += texture(uSrc, vUv - uDir * 3.230769).rgb * 0.070270;
  fragColor = vec4(c, 1.0);
}
`,Qe=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
in vec2 vUv;
uniform highp sampler2D uScene;
uniform highp sampler2D uBloom;
uniform highp sampler2D uAo;
uniform vec2 uAoTexel;
uniform float uBloomStrength;
uniform float uAoEnabled;
uniform float uExposure;
out vec4 fragColor;
${Le}
void main() {
  vec3 hdr = texture(uScene, vUv).rgb;
  if (uAoEnabled > 0.5) {
    // 4-tap rotated-grid bilinear denoise smooths interleaved-noise AO in zero extra passes
    float ao = (
      texture(uAo, vUv + vec2(-0.5, -0.5) * uAoTexel).r +
      texture(uAo, vUv + vec2( 0.5, -0.5) * uAoTexel).r +
      texture(uAo, vUv + vec2(-0.5,  0.5) * uAoTexel).r +
      texture(uAo, vUv + vec2( 0.5,  0.5) * uAoTexel).r
    ) * 0.25;
    hdr *= mix(1.0, ao, 0.85);
  }
  hdr += texture(uBloom, vUv).rgb * uBloomStrength;
  vec3 mapped = linearToSrgb(acesToneMap(hdr * uExposure));
  fragColor = vec4(mapped, 1.0);
}
`,$e=new Float32Array(16),et=new Float32Array(24),tt=new Float32Array(24),nt=new Float32Array(16),rt=new Float32Array(16),it=new Float32Array(16),at=new g,V=new u,ot=new u(0,1,0),st=new u(1,0,0),H=new u,U=new u,ct=new u,lt=new Float32Array(8),ut=new Float32Array(8),dt=new Float32Array(8),ft=new Float32Array(8),pt=new Float32Array(8),mt=new Float32Array(8),ht={vao:null,count:0},gt=(e,t)=>e.sortKey-t.sortKey,_t=(e,t)=>e.obj.renderOrder-t.obj.renderOrder||t.depth-e.depth;function vt(e){let t=e;for(;t;){if(!t.visible)return!1;t=t.parent}return!0}function yt(e,t){return t instanceof Float32Array?e.FLOAT:t instanceof Uint16Array?e.UNSIGNED_SHORT:t instanceof Int16Array?e.SHORT:t instanceof Uint8Array?e.UNSIGNED_BYTE:t instanceof Int8Array?e.BYTE:t instanceof Uint32Array?e.UNSIGNED_INT:e.FLOAT}var bt=class{backend=`webgl2`;domElement;gl;capabilities;shadowMap={enabled:!0,type:2};toneMapping=4;toneMappingExposure=.95;postConfig={enabled:!1,aoScale:0,bloomStrength:.32,reflections:!1};shadowConfig={enabled:!0,mapSize:1024,cascades:null};info={render:{calls:0,triangles:0},memory:{geometries:0,textures:0},programs:[]};pixelRatio=1;cssW=1;cssH=1;fbW=1;fbH=1;anisoExt=null;hasHalfFloatFbo=!1;defaultMsaa=!1;msaaActive=!1;pbrProgs;pbrProgList=[];shadowProgs;skyProg;pointsProg;linesProg;ssaoProg;bloomExtractProg;bloomBlurProg;compositeProg;emptyVao;whiteTex;blackTex;crmDefaultTex;clearTex;dummyShadowArray;geoCache=new Map;texCache=new Map;instBufCache=new Map;shadowFbo=null;shadowArrayTex=null;shadowTexSize=0;shadowLayers=0;shadowMatsFlat=new Float32Array(64);cascadeSplits=new Float32Array(4);cascadeBiases=new Float32Array(4);cascadeDepthBiases=new Float32Array(4);shadowFocusX=0;shadowFocusZ=0;shadowLowRange2=1/0;msaaFbo=null;msaaColorRb=null;msaaDepthRb=null;sceneFbo=null;sceneColorTex=null;sceneDepthTex=null;aoFbo=null;aoTex=null;bloomFboA=null;bloomTexA=null;bloomFboB=null;bloomTexB=null;postW=0;postH=0;postAoW=0;postAoH=0;cachedSceneId=-1;cachedStructVer=-1;flatMeshes=[];flatPoints=[];flatLines=[];flatSky=null;sunLight=null;hemiLight=null;spotLight=null;pointLight=null;opaqueQueue=[];transparentQueue=[];shadowQueue=[];drawPool=[];poolIdx=0;skyTop=[.18,.45,.8];skyHor=[.72,.85,.94];curProg=null;curVao=null;curSide=-1;curBlend=-1;curDepthWrite=null;curDepthTest=null;curPolyOffset=null;curPolyFactor=NaN;curPolyUnits=NaN;curAlphaToCov=null;curTex=Array(10).fill(null);contextLost=!1;scratchCanvas=null;constructor(e){this.domElement=e.canvas;let t=e.canvas.getContext(`webgl2`,{antialias:e.antialias??!0,alpha:!1,depth:!0,stencil:!1,powerPreference:e.powerPreference??`high-performance`,preserveDrawingBuffer:!1});if(!t)throw Error(`WebGL2 is required`);this.gl=t,e.canvas.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),this.contextLost=!0}),e.canvas.addEventListener(`webglcontextrestored`,()=>{this.contextLost=!1}),this.anisoExt=t.getExtension(`EXT_texture_filter_anisotropic`);let n=t.getExtension(`EXT_color_buffer_float`),r=t.getExtension(`EXT_color_buffer_half_float`);this.hasHalfFloatFbo=!!(n||r),t.getExtension(`OES_texture_float_linear`),this.capabilities={maxTextureSize:Math.min(Me,t.getParameter(t.MAX_TEXTURE_SIZE)),maxAnisotropy:this.anisoExt?t.getParameter(this.anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT):1,maxSamples:t.getParameter(t.MAX_SAMPLES)||0},this.defaultMsaa=(t.getParameter(t.SAMPLES)||0)>0,t.vertexAttrib3f(1,0,1,0),t.vertexAttrib4f(4,1,1,1,1),t.vertexAttrib3f(11,1,1,1),this.emptyVao=t.createVertexArray(),this.createFallbackTextures(),this.compileCorePrograms(),t.enable(t.DEPTH_TEST),t.depthFunc(t.LEQUAL),t.enable(t.CULL_FACE),t.cullFace(t.BACK),t.clearColor(.5,.7,.9,1)}getContext(){return this.gl}setPixelRatio(e){this.pixelRatio=Math.max(.5,e)}setSize(e,t,n=!0){this.cssW=Math.max(1,e),this.cssH=Math.max(1,t);let r=Math.max(1,Math.round(this.cssW*this.pixelRatio)),i=Math.max(1,Math.round(this.cssH*this.pixelRatio));(this.fbW!==r||this.fbH!==i)&&(this.fbW=r,this.fbH=i,this.domElement.width=r,this.domElement.height=i),n&&(this.domElement.style.width=`${this.cssW}px`,this.domElement.style.height=`${this.cssH}px`)}createFallbackTextures(){let e=this.gl;e.activeTexture(e.TEXTURE0+9);let t=t=>{let n=e.createTexture();return e.bindTexture(e.TEXTURE_2D,n),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array(t)),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),n};this.whiteTex=t([255,255,255,255]),this.blackTex=t([0,0,0,255]),this.crmDefaultTex=t([255,255,255,255]),this.clearTex=t([0,0,0,0]);let n=e.createTexture();e.bindTexture(e.TEXTURE_2D_ARRAY,n),e.texStorage3D(e.TEXTURE_2D_ARRAY,1,e.DEPTH_COMPONENT24,1,1,1),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(e.TEXTURE_2D_ARRAY,e.TEXTURE_COMPARE_FUNC,e.LEQUAL),this.dummyShadowArray=n,this.curTex.fill(null)}linkProgram(e,t){let n=this.gl,r=(e,t)=>{let r=n.createShader(e);if(n.shaderSource(r,t),n.compileShader(r),!n.getShaderParameter(r,n.COMPILE_STATUS)){let e=n.getShaderInfoLog(r);throw n.deleteShader(r),Error(`Shader compile failed: ${e}\n${t.slice(0,600)}`)}return r},i=r(n.VERTEX_SHADER,e),a=r(n.FRAGMENT_SHADER,t),o=n.createProgram();if(n.attachShader(o,i),n.attachShader(o,a),n.linkProgram(o),n.deleteShader(i),n.deleteShader(a),!n.getProgramParameter(o,n.LINK_STATUS)){let e=n.getProgramInfoLog(o);throw n.deleteProgram(o),Error(`Program link failed: ${e}`)}let s={program:o,uniforms:new Map};return this.info.programs.push(s),s}uloc(e,t){let n=e.uniforms.get(t);return n===void 0&&(n=this.gl.getUniformLocation(e.program,t),e.uniforms.set(t,n)),n}compileCorePrograms(){this.pbrProgs={static:this.linkProgram(Re(`static`),ze),instanced:this.linkProgram(Re(`instanced`),ze),skinned:this.linkProgram(Re(`skinned`),ze)},this.pbrProgList=[this.pbrProgs.static,this.pbrProgs.instanced,this.pbrProgs.skinned],this.shadowProgs={static:this.linkProgram(Be(`static`),Ve),instanced:this.linkProgram(Be(`instanced`),Ve),skinned:this.linkProgram(Be(`skinned`),Ve)},this.skyProg=this.linkProgram(He,Ue),this.pointsProg=this.linkProgram(We,Ge),this.linesProg=this.linkProgram(Ke,qe),this.ssaoProg=this.linkProgram(Je,Ye),this.bloomExtractProg=this.linkProgram(Je,Xe),this.bloomBlurProg=this.linkProgram(Je,Ze),this.compositeProg=this.linkProgram(Je,Qe);let e=this.gl;for(let t=0;t<this.pbrProgList.length;t++){let n=this.pbrProgList[t];e.useProgram(n.program),e.uniform1i(this.uloc(n,`uMap`),0),e.uniform1i(this.uloc(n,`uEmissiveMap`),1),e.uniform1i(this.uloc(n,`uCrmMap`),2),e.uniform1i(this.uloc(n,`uBumpAoMap`),3),e.uniform1i(this.uloc(n,`uPersonMask`),4),e.uniform1i(this.uloc(n,`uPersonOver`),5),e.uniform1i(this.uloc(n,`uShadowMap`),6)}for(let t of[this.shadowProgs.static,this.shadowProgs.instanced,this.shadowProgs.skinned])e.useProgram(t.program),e.uniform1i(this.uloc(t,`uMap`),0);e.useProgram(this.ssaoProg.program),e.uniform1i(this.uloc(this.ssaoProg,`uDepth`),0),e.useProgram(this.bloomExtractProg.program),e.uniform1i(this.uloc(this.bloomExtractProg,`uSrc`),0),e.useProgram(this.bloomBlurProg.program),e.uniform1i(this.uloc(this.bloomBlurProg,`uSrc`),0),e.useProgram(this.compositeProg.program),e.uniform1i(this.uloc(this.compositeProg,`uScene`),0),e.uniform1i(this.uloc(this.compositeProg,`uBloom`),1),e.uniform1i(this.uloc(this.compositeProg,`uAo`),2),e.useProgram(null)}useProg(e){this.curProg!==e.program&&(this.gl.useProgram(e.program),this.curProg=e.program)}bindVao(e){this.curVao!==e&&(this.gl.bindVertexArray(e),this.curVao=e)}bindTex2D(e,t){this.curTex[e]!==t&&(this.gl.activeTexture(this.gl.TEXTURE0+e),this.gl.bindTexture(this.gl.TEXTURE_2D,t),this.curTex[e]=t)}setSide(e){if(this.curSide===e)return;let t=this.gl;e===2?t.disable(t.CULL_FACE):(t.enable(t.CULL_FACE),t.cullFace(e===1?t.FRONT:t.BACK)),this.curSide=e}setBlend(e,t){let n=e?t===2?2:1:0;if(this.curBlend===n)return;let r=this.gl;n===0?r.disable(r.BLEND):(r.enable(r.BLEND),n===2?r.blendFunc(r.SRC_ALPHA,r.ONE):r.blendFunc(r.SRC_ALPHA,r.ONE_MINUS_SRC_ALPHA)),this.curBlend=n}setDepthWrite(e){this.curDepthWrite!==e&&(this.gl.depthMask(e),this.curDepthWrite=e)}setDepthTest(e){this.curDepthTest!==e&&(e?this.gl.enable(this.gl.DEPTH_TEST):this.gl.disable(this.gl.DEPTH_TEST),this.curDepthTest=e)}setPolygonOffset(e,t=0,n=0){let r=this.gl;e!==this.curPolyOffset&&(e?r.enable(r.POLYGON_OFFSET_FILL):r.disable(r.POLYGON_OFFSET_FILL),this.curPolyOffset=e),e&&(t!==this.curPolyFactor||n!==this.curPolyUnits)&&(r.polygonOffset(t,n),this.curPolyFactor=t,this.curPolyUnits=n)}setAlphaToCoverage(e){let t=e&&this.msaaActive;this.curAlphaToCov!==t&&(t?this.gl.enable(this.gl.SAMPLE_ALPHA_TO_COVERAGE):this.gl.disable(this.gl.SAMPLE_ALPHA_TO_COVERAGE),this.curAlphaToCov=t)}resetStateCache(){this.curProg=null,this.curVao=null,this.curSide=-1,this.curBlend=-1,this.curDepthWrite=null,this.curDepthTest=null,this.curPolyOffset=null,this.curPolyFactor=NaN,this.curPolyUnits=NaN,this.curAlphaToCov=null,this.curTex.fill(null)}syncTexture(e,t){if(!e)return t;let n=this.gl,r=this.texCache.get(e.id);if(r&&r.disposedVersion!==e._disposedVersion&&(n.deleteTexture(r.glTex),this.texCache.delete(e.id),r=void 0),r||(r={glTex:n.createTexture(),version:-1,disposedVersion:e._disposedVersion},this.texCache.set(e.id,r),e._onDispose=e=>{let t=this.texCache.get(e.id);t&&(n.deleteTexture(t.glTex),this.texCache.delete(e.id),this.info.memory.textures=this.texCache.size)},this.info.memory.textures=this.texCache.size),r.version!==e.version){n.activeTexture(n.TEXTURE0+9),n.bindTexture(n.TEXTURE_2D,r.glTex),this.curTex[9]=r.glTex;let i=e.colorSpace===`srgb`?n.SRGB8_ALPHA8:n.RGBA8;if(e.isDataTexture&&e.data)n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,+!!e.flipY),n.texImage2D(n.TEXTURE_2D,0,i,e.width,e.height,0,n.RGBA,n.UNSIGNED_BYTE,e.data),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MAG_FILTER,n.NEAREST),r.version=e.version;else if(e.image){let a=e.image,o=a.naturalWidth||a.width,s=a.naturalHeight||a.height;if(o>0&&s>0){let t=this.capabilities.maxTextureSize,c=a,l=!1;if(o>t||s>t){let e=t/Math.max(o,s),n=Math.max(1,Math.round(o*e)),r=Math.max(1,Math.round(s*e));this.scratchCanvas||=document.createElement(`canvas`);let i=this.scratchCanvas;i.width=n,i.height=r,i.getContext(`2d`).drawImage(a,0,0,n,r),c=i,l=!0}n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,+!!e.flipY),n.texImage2D(n.TEXTURE_2D,0,i,n.RGBA,n.UNSIGNED_BYTE,c),n.generateMipmap(n.TEXTURE_2D),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR_MIPMAP_LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MAG_FILTER,n.LINEAR),this.anisoExt&&e.anisotropy>1&&n.texParameterf(n.TEXTURE_2D,this.anisoExt.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(e.anisotropy,this.capabilities.maxAnisotropy)),r.version=e.version,l&&this.scratchCanvas&&(this.scratchCanvas.width=0,this.scratchCanvas.height=0),e.isCanvasTexture&&a instanceof HTMLCanvasElement&&(a.width=0,a.height=0)}else return t}else return t;n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,e.wrapS===1e3?n.REPEAT:n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,e.wrapT===1e3?n.REPEAT:n.CLAMP_TO_EDGE)}return r.glTex}deleteGeoGpu(e){let t=this.gl;t.deleteVertexArray(e.vao);for(let n=0;n<e.attrList.length;n++)t.deleteBuffer(e.attrList[n].buf);e.indexBuf&&t.deleteBuffer(e.indexBuf)}bindGeoAttributes(e,t,n,r){let i=r?e.DYNAMIC_DRAW:e.STATIC_DRAW,a=n.layoutVersion!==t._layoutVersion,o=(o,s)=>{let c=t.attributes[o];if(!c){a&&e.disableVertexAttribArray(s);return}let l=n.buffers.get(o),u=!1;l||(l={name:o,loc:s,buf:e.createBuffer(),attr:c,version:-1,byteLength:0},n.buffers.set(o,l),n.attrList.push(l),u=!0);let d=l.attr!==c;if(u||d||l.version!==c.version){e.bindBuffer(e.ARRAY_BUFFER,l.buf);let t=c.array.byteLength;r&&!d&&l.byteLength===t&&t>0?e.bufferSubData(e.ARRAY_BUFFER,0,c.array):(e.bufferData(e.ARRAY_BUFFER,c.array,i),l.byteLength=t),l.attr=c,l.version=c.version,(u||a||d)&&(e.enableVertexAttribArray(s),e.vertexAttribPointer(s,c.itemSize,yt(e,c.array),c.normalized,0,0))}else a&&(e.bindBuffer(e.ARRAY_BUFFER,l.buf),e.enableVertexAttribArray(s),e.vertexAttribPointer(s,c.itemSize,yt(e,c.array),c.normalized,0,0))};if(o(`position`,0),o(`normal`,1),o(t.attributes.size?`size`:`uv`,2),o(t.attributes.alpha?`alpha`:`uv1`,3),o(`color`,4),o(`skinIndex`,5),o(`skinWeight`,6),a){let r=0;for(let i=0;i<n.attrList.length;i++){let a=n.attrList[i];t.attributes[a.name]?n.attrList[r++]=a:(e.deleteBuffer(a.buf),n.buffers.delete(a.name))}n.attrList.length=r}if(t.index){n.indexBuf||=e.createBuffer();let o=n.indexAttr!==t.index;if((o||n.indexVersion!==t.index.version||a)&&(e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,n.indexBuf),o||n.indexVersion!==t.index.version)){let a=t.index.array.byteLength;r&&!o&&n.indexByteLength===a&&a>0?e.bufferSubData(e.ELEMENT_ARRAY_BUFFER,0,t.index.array):(e.bufferData(e.ELEMENT_ARRAY_BUFFER,t.index.array,i),n.indexByteLength=a),n.indexAttr=t.index,n.indexVersion=t.index.version}n.indexType=t.index.array instanceof Uint32Array?e.UNSIGNED_INT:e.UNSIGNED_SHORT,n.indexCount=t.index.count}else n.indexBuf&&a&&(e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,null),e.deleteBuffer(n.indexBuf),n.indexBuf=null,n.indexVersion=-1,n.indexByteLength=0),n.indexAttr=null,n.indexCount=0;n.vertexCount=t.attributes.position?t.attributes.position.count:0,n.layoutVersion=t._layoutVersion}syncGeometry(e,t=!1){let n=this.gl,r=this.geoCache.get(e.id);if(r&&r.disposedVersion!==e._disposedVersion&&(this.deleteGeoGpu(r),this.geoCache.delete(e.id),r=void 0),!r){let i=n.createVertexArray();return r={vao:i,attrList:[],buffers:new Map,indexBuf:null,indexAttr:null,indexVersion:-1,indexByteLength:0,indexType:n.UNSIGNED_SHORT,indexCount:0,vertexCount:0,layoutVersion:-1,disposedVersion:e._disposedVersion},this.geoCache.set(e.id,r),e._onDispose=e=>{let t=this.geoCache.get(e.id);t&&(this.deleteGeoGpu(t),this.geoCache.delete(e.id),this.info.memory.geometries=this.geoCache.size)},this.info.memory.geometries=this.geoCache.size,this.bindVao(i),this.bindGeoAttributes(n,e,r,t),r}let i=r.layoutVersion!==e._layoutVersion||e.index!==null&&r.indexVersion!==e.index.version;if(!i){let t=r.attrList;for(let n=0;n<t.length;n++){let r=t[n],a=e.attributes[r.name];if(!a||r.attr!==a||r.version!==a.version){i=!0;break}}}return i&&(this.bindVao(r.vao),this.bindGeoAttributes(n,e,r,t)),r}prepareInstancedDraw(e,t,n){let r=this.gl,i=e.count,a=this.instBufCache.get(e.id);if(a&&(a.geoId!==e.geometry.id||a.geoDisp!==e.geometry._disposedVersion||a.geoLayout!==e.geometry._layoutVersion)&&(r.deleteVertexArray(a.vao),r.deleteBuffer(a.matBuf),a.colBuf&&r.deleteBuffer(a.colBuf),this.instBufCache.delete(e.id),a=void 0),!a){let n=r.createVertexArray(),o=r.createBuffer();a={vao:n,geoId:e.geometry.id,geoDisp:e.geometry._disposedVersion,geoLayout:e.geometry._layoutVersion,matBuf:o,colBuf:null,spheres:new Float32Array(i*4),spheresVer:-1,spheresGeoId:-1,spheresWorldX:NaN,spheresWorldY:NaN,spheresWorldZ:NaN,scratchMat:new Float32Array(i*16),scratchCol:null},this.instBufCache.set(e.id,a),e._onDispose=e=>{let t=this.instBufCache.get(e.id);t&&(r.deleteVertexArray(t.vao),r.deleteBuffer(t.matBuf),t.colBuf&&r.deleteBuffer(t.colBuf),this.instBufCache.delete(e.id))},this.bindVao(n);let s=e.geometry,c=(e,n)=>{let i=s.attributes[e],a=t.buffers.get(e);!i||!a?r.disableVertexAttribArray(n):(r.bindBuffer(r.ARRAY_BUFFER,a.buf),r.enableVertexAttribArray(n),r.vertexAttribPointer(n,i.itemSize,yt(r,i.array),i.normalized,0,0))};c(`position`,0),c(`normal`,1),c(`uv`,2),c(`uv1`,3),c(`color`,4),t.indexBuf&&r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,t.indexBuf),r.bindBuffer(r.ARRAY_BUFFER,o),r.bufferData(r.ARRAY_BUFFER,i*64,r.STREAM_DRAW);for(let e=0;e<4;e++){let t=7+e;r.enableVertexAttribArray(t),r.vertexAttribPointer(t,4,r.FLOAT,!1,64,e*16),r.vertexAttribDivisor(t,1)}r.disableVertexAttribArray(11)}e.instanceColor&&!a.colBuf&&(a.colBuf=r.createBuffer(),a.scratchCol=new Float32Array(i*3),this.bindVao(a.vao),r.bindBuffer(r.ARRAY_BUFFER,a.colBuf),r.bufferData(r.ARRAY_BUFFER,i*12,r.STREAM_DRAW),r.enableVertexAttribArray(11),r.vertexAttribPointer(11,3,r.FLOAT,!1,12,0),r.vertexAttribDivisor(11,1));let o=e.matrixWorld.elements;if(a.spheresVer!==e.instanceMatrix.version||a.spheresGeoId!==e.geometry.id||a.spheresWorldX!==o[12]||a.spheresWorldY!==o[13]||a.spheresWorldZ!==o[14]){let t=e.geometry.boundingSphere??e.geometry.computeBoundingSphere(),n=t.center.x,r=t.center.y,s=t.center.z,c=t.radius,l=e.instanceMatrix.array,u=a.spheres,d=Math.sqrt(Math.max(o[0]*o[0]+o[1]*o[1]+o[2]*o[2],o[4]*o[4]+o[5]*o[5]+o[6]*o[6],o[8]*o[8]+o[9]*o[9]+o[10]*o[10]));for(let e=0;e<i;e++){let t=e*16,i=l[t],a=l[t+1],f=l[t+2],p=l[t+4],m=l[t+5],h=l[t+6],g=l[t+8],_=l[t+9],v=l[t+10],y=i*n+p*r+g*s+l[t+12],b=a*n+m*r+_*s+l[t+13],x=f*n+h*r+v*s+l[t+14],S=e*4;u[S]=o[0]*y+o[4]*b+o[8]*x+o[12],u[S+1]=o[1]*y+o[5]*b+o[9]*x+o[13],u[S+2]=o[2]*y+o[6]*b+o[10]*x+o[14];let C=Math.sqrt(Math.max(i*i+a*a+f*f,p*p+m*m+h*h,g*g+_*_+v*v));u[S+3]=c*C*d+.5}a.spheresVer=e.instanceMatrix.version,a.spheresGeoId=e.geometry.id,a.spheresWorldX=o[12],a.spheresWorldY=o[13],a.spheresWorldZ=o[14]}let s=e.instanceMatrix.array,c=a.scratchMat,l=e.instanceColor?e.instanceColor.array:null,u=a.scratchCol,d=a.spheres,f=0;for(let e=0;e<i;e++){let t=e*4;if(!S(n,d[t],d[t+1],d[t+2],d[t+3]))continue;let r=e*16,i=f*16;for(let e=0;e<16;e++)c[i+e]=s[r+e];if(l&&u){let t=e*3,n=f*3;u[n]=l[t],u[n+1]=l[t+1],u[n+2]=l[t+2]}f++}return f>0&&(r.bindBuffer(r.ARRAY_BUFFER,a.matBuf),r.bufferData(r.ARRAY_BUFFER,c,r.STREAM_DRAW,0,f*16),a.colBuf&&u&&(r.bindBuffer(r.ARRAY_BUFFER,a.colBuf),r.bufferData(r.ARRAY_BUFFER,u,r.STREAM_DRAW,0,f*3))),ht.vao=a.vao,ht.count=f,ht}ensureShadowTargets(e,t){if(this.shadowFbo&&this.shadowTexSize===e&&this.shadowLayers===t)return;let n=this.gl;this.shadowFbo&&n.deleteFramebuffer(this.shadowFbo),this.shadowArrayTex&&n.deleteTexture(this.shadowArrayTex),n.activeTexture(n.TEXTURE0+9);let r=n.createTexture();n.bindTexture(n.TEXTURE_2D_ARRAY,r),n.texStorage3D(n.TEXTURE_2D_ARRAY,1,n.DEPTH_COMPONENT24,e,e,t),n.texParameteri(n.TEXTURE_2D_ARRAY,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D_ARRAY,n.TEXTURE_MAG_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D_ARRAY,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D_ARRAY,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D_ARRAY,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(n.TEXTURE_2D_ARRAY,n.TEXTURE_COMPARE_FUNC,n.LEQUAL),n.bindTexture(n.TEXTURE_2D_ARRAY,null),this.shadowFbo=n.createFramebuffer(),this.shadowArrayTex=r,this.shadowTexSize=e,this.shadowLayers=t,this.curTex[9]=null}freePostTargets(){let e=this.gl;this.msaaFbo&&=(e.deleteFramebuffer(this.msaaFbo),null),this.msaaColorRb&&=(e.deleteRenderbuffer(this.msaaColorRb),null),this.msaaDepthRb&&=(e.deleteRenderbuffer(this.msaaDepthRb),null),this.sceneFbo&&=(e.deleteFramebuffer(this.sceneFbo),null),this.sceneColorTex&&=(e.deleteTexture(this.sceneColorTex),null),this.sceneDepthTex&&=(e.deleteTexture(this.sceneDepthTex),null),this.aoFbo&&=(e.deleteFramebuffer(this.aoFbo),null),this.aoTex&&=(e.deleteTexture(this.aoTex),null),this.bloomFboA&&=(e.deleteFramebuffer(this.bloomFboA),null),this.bloomTexA&&=(e.deleteTexture(this.bloomTexA),null),this.bloomFboB&&=(e.deleteFramebuffer(this.bloomFboB),null),this.bloomTexB&&=(e.deleteTexture(this.bloomTexB),null),this.postW=this.postH=this.postAoW=this.postAoH=0,this.msaaActive=!1}ensurePostTargets(e,t,n){let r=n>0?Math.max(1,Math.round(e*n)):0,i=n>0?Math.max(1,Math.round(t*n)):0;if(this.sceneFbo&&this.postW===e&&this.postH===t&&this.postAoW===r&&this.postAoH===i)return!0;let a=this.gl;this.freePostTargets(),a.activeTexture(a.TEXTURE0+9);let o=(e,t,n,r,i)=>{let o=a.createTexture();return a.bindTexture(a.TEXTURE_2D,o),a.texImage2D(a.TEXTURE_2D,0,n,e,t,0,r,i,null),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,a.LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MAG_FILTER,a.LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_S,a.CLAMP_TO_EDGE),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_T,a.CLAMP_TO_EDGE),o},s=this.hasHalfFloatFbo?a.RGBA16F:a.RGBA8,c=this.hasHalfFloatFbo?a.HALF_FLOAT:a.UNSIGNED_BYTE,l=(n,r)=>{this.sceneColorTex=o(e,t,n,a.RGBA,r);let i=a.createTexture();return a.bindTexture(a.TEXTURE_2D,i),a.texImage2D(a.TEXTURE_2D,0,a.DEPTH_COMPONENT24,e,t,0,a.DEPTH_COMPONENT,a.UNSIGNED_INT,null),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,a.NEAREST),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MAG_FILTER,a.NEAREST),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_S,a.CLAMP_TO_EDGE),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_T,a.CLAMP_TO_EDGE),this.sceneDepthTex=i,this.sceneFbo=a.createFramebuffer(),a.bindFramebuffer(a.FRAMEBUFFER,this.sceneFbo),a.framebufferTexture2D(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0,a.TEXTURE_2D,this.sceneColorTex,0),a.framebufferTexture2D(a.FRAMEBUFFER,a.DEPTH_ATTACHMENT,a.TEXTURE_2D,this.sceneDepthTex,0),a.checkFramebufferStatus(a.FRAMEBUFFER)===a.FRAMEBUFFER_COMPLETE};if(!l(s,c)&&(this.freePostTargets(),s=a.RGBA8,c=a.UNSIGNED_BYTE,!l(s,c)))return this.freePostTargets(),a.bindFramebuffer(a.FRAMEBUFFER,null),this.curTex.fill(null),!1;let u=0;if(this.capabilities.maxSamples>=2){let e=a.getInternalformatParameter(a.RENDERBUFFER,s,a.SAMPLES),t=a.getInternalformatParameter(a.RENDERBUFFER,a.DEPTH_COMPONENT24,a.SAMPLES);if(e&&t)for(let n=0;n<e.length;n++){let r=e[n];if(r>=2&&r<=4&&r>u){for(let e=0;e<t.length;e++)if(t[e]===r){u=r;break}}}}if(u>=2){let n=a.createFramebuffer(),r=a.createRenderbuffer(),i=a.createRenderbuffer();a.bindRenderbuffer(a.RENDERBUFFER,r),a.renderbufferStorageMultisample(a.RENDERBUFFER,u,s,e,t),a.bindRenderbuffer(a.RENDERBUFFER,i),a.renderbufferStorageMultisample(a.RENDERBUFFER,u,a.DEPTH_COMPONENT24,e,t),a.bindFramebuffer(a.FRAMEBUFFER,n),a.framebufferRenderbuffer(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0,a.RENDERBUFFER,r),a.framebufferRenderbuffer(a.FRAMEBUFFER,a.DEPTH_ATTACHMENT,a.RENDERBUFFER,i),a.checkFramebufferStatus(a.FRAMEBUFFER)===a.FRAMEBUFFER_COMPLETE?(this.msaaFbo=n,this.msaaColorRb=r,this.msaaDepthRb=i,this.msaaActive=!0):(a.deleteFramebuffer(n),a.deleteRenderbuffer(r),a.deleteRenderbuffer(i),this.msaaActive=!1),a.bindRenderbuffer(a.RENDERBUFFER,null)}r>0&&i>0&&(this.aoTex=o(r,i,a.R8,a.RED,a.UNSIGNED_BYTE),this.aoFbo=a.createFramebuffer(),a.bindFramebuffer(a.FRAMEBUFFER,this.aoFbo),a.framebufferTexture2D(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0,a.TEXTURE_2D,this.aoTex,0),a.checkFramebufferStatus(a.FRAMEBUFFER)!==a.FRAMEBUFFER_COMPLETE&&(a.deleteFramebuffer(this.aoFbo),a.deleteTexture(this.aoTex),this.aoFbo=null,this.aoTex=null));let d=Math.max(1,e>>2),f=Math.max(1,t>>2);return this.bloomTexA=o(d,f,s,a.RGBA,c),this.bloomFboA=a.createFramebuffer(),a.bindFramebuffer(a.FRAMEBUFFER,this.bloomFboA),a.framebufferTexture2D(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0,a.TEXTURE_2D,this.bloomTexA,0),this.bloomTexB=o(d,f,s,a.RGBA,c),this.bloomFboB=a.createFramebuffer(),a.bindFramebuffer(a.FRAMEBUFFER,this.bloomFboB),a.framebufferTexture2D(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0,a.TEXTURE_2D,this.bloomTexB,0),a.bindFramebuffer(a.FRAMEBUFFER,null),a.bindTexture(a.TEXTURE_2D,null),this.curTex.fill(null),this.postW=e,this.postH=t,this.postAoW=r,this.postAoH=i,!0}rebuildSceneLists(e){this.flatMeshes.length=0,this.flatPoints.length=0,this.flatLines.length=0,this.flatSky=null,this.sunLight=null,this.hemiLight=null,this.spotLight=null,this.pointLight=null,e.traverse(e=>{if(e instanceof xe)this.sunLight||=e;else if(e instanceof Se)this.hemiLight||=e;else if(e instanceof Ce)this.spotLight||=e;else if(e instanceof we)this.pointLight||=e;else if(e instanceof ve)this.flatPoints.push(e);else if(e instanceof ye)this.flatLines.push(e);else if(e instanceof L){let t=e.material;!Array.isArray(t)&&t.isShaderMaterial&&e.renderOrder<0?this.flatSky=e:this.flatMeshes.push(e)}}),this.cachedSceneId=e.id,this.cachedStructVer=e._structureVersion}allocDrawItem(e,t,n,r,i,a,o,s,c,l,u,d){let f=this.drawPool[this.poolIdx],p=(e.renderOrder+100)*1e9+o*1e7+n.id*1e3+(t.id&1023);return f?(f.obj=e,f.geo=t,f.mat=n,f.start=r,f.count=i,f.mode=a,f.modeId=o,f.sortKey=p,f.depth=s,f.sx=c,f.sy=l,f.sz=u,f.sr=d):(f={obj:e,geo:t,mat:n,start:r,count:i,mode:a,modeId:o,sortKey:p,depth:s,sx:c,sy:l,sz:u,sr:d},this.drawPool.push(f)),this.poolIdx++,f}computeShadowCascades(e){let t=this.sunLight;if(!this.shadowMap.enabled||!this.shadowConfig.enabled||!t||t.intensity<.01)return 0;let n=t.matrixWorld.elements,r=t.target.matrixWorld.elements;V.set(n[12]-r[12],n[13]-r[13],n[14]-r[14]).normalize(),V.lengthSq()<1e-4&&V.set(.3,.9,.2).normalize();let i=Math.abs(V.y)>.98?st:ot;H.crossVectors(i,V).normalize(),U.crossVectors(V,H).normalize();let a=this.shadowConfig.cascades,o=this.shadowConfig.mapSize;if(!a||a.length===0){let e=t.shadow.camera,n=Math.max(Math.abs(e.right),Math.abs(e.top),75),i=n*2/o,a=r[12],s=r[13],c=r[14];this.shadowFocusX=a,this.shadowFocusZ=c,this.shadowLowRange2=(n*1.45)**2;let l=H.x*a+H.y*s+H.z*c,u=U.x*a+U.y*s+U.z*c,d=Math.round(l/i)*i-l,f=Math.round(u/i)*i-u,p=a+V.x*240,m=s+V.y*240,h=c+V.z*240;return this.buildLightViewMatrix(nt,p,m,h),at.makeOrthographic(d-n,d+n,f+n,f-n,1,560),rt.set(at.elements),_(this.shadowMatsFlat.subarray(0,16),rt,nt),this.cascadeSplits[0]=n*1.15,this.cascadeBiases[0]=Math.max(.04,i*1.2),this.cascadeDepthBiases[0]=(.03+i*1.5)/559,1}let s=Math.min(a.length,4),c=e,l=(c.fov||62)*Math.PI/180,u=Math.tan(l*.5),d=c.aspect||this.cssW/Math.max(1,this.cssH),f=e.matrixWorld.elements,p=e.near;for(let e=0;e<s;e++){let t=a[e],n=p;p=t,this.cascadeSplits[e]=t;let r=n*u,i=r*d,s=t*u,c=s*d;lt[0]=-i,lt[1]=i,lt[2]=-i,lt[3]=i,lt[4]=-c,lt[5]=c,lt[6]=-c,lt[7]=c,ut[0]=-r,ut[1]=-r,ut[2]=r,ut[3]=r,ut[4]=-s,ut[5]=-s,ut[6]=s,ut[7]=s,dt[0]=-n,dt[1]=-n,dt[2]=-n,dt[3]=-n,dt[4]=-t,dt[5]=-t,dt[6]=-t,dt[7]=-t;let l=0,m=0,h=0;for(let e=0;e<8;e++){let t=lt[e],n=ut[e],r=dt[e],i=f[0]*t+f[4]*n+f[8]*r+f[12],a=f[1]*t+f[5]*n+f[9]*r+f[13],o=f[2]*t+f[6]*n+f[10]*r+f[14];ft[e]=i,pt[e]=a,mt[e]=o,l+=i,m+=a,h+=o}l*=.125,m*=.125,h*=.125;let g=0;for(let e=0;e<8;e++){let t=Math.hypot(ft[e]-l,pt[e]-m,mt[e]-h);t>g&&(g=t)}g=Math.ceil(g*2)*.5;let v=g*2/o,y=H.x*l+H.y*m+H.z*h,b=U.x*l+U.y*m+U.z*h,x=Math.round(y/v)*v-y,S=Math.round(b/v)*v-b,C=l+V.x*(g+420),w=m+V.y*(g+420),T=h+V.z*(g+420),E=g*2+650;this.buildLightViewMatrix(nt,C,w,T),at.makeOrthographic(x-g,x+g,S+g,S-g,1,E),rt.set(at.elements),_(this.shadowMatsFlat.subarray(e*16,e*16+16),rt,nt),this.cascadeBiases[e]=Math.max(.02,v*1.2),this.cascadeDepthBiases[e]=(.03+v*1.5)/(E-1)}return s}buildLightViewMatrix(e,t,n,r){let i=H.x,a=H.y,o=H.z,s=U.x,c=U.y,l=U.z,u=V.x,d=V.y,f=V.z;e[0]=i,e[4]=a,e[8]=o,e[12]=-(i*t+a*n+o*r),e[1]=s,e[5]=c,e[9]=l,e[13]=-(s*t+c*n+l*r),e[2]=u,e[6]=d,e[10]=f,e[14]=-(u*t+d*n+f*r),e[3]=0,e[7]=0,e[11]=0,e[15]=1}render(e,t){if(this.contextLost)return;let n=this.gl;this.info.render.calls=0,this.info.render.triangles=0,e.updateMatrixWorld(!1),t.updateMatrixWorld(!1),(this.cachedSceneId!==e.id||this.cachedStructVer!==e._structureVersion)&&this.rebuildSceneLists(e),_($e,t.projectionMatrix.elements,t.matrixWorldInverse.elements),x($e,et);let r=t.matrixWorld.elements[12],i=t.matrixWorld.elements[13],a=t.matrixWorld.elements[14];if(this.flatSky&&this.flatSky.material instanceof se){let e=this.flatSky.material.uniforms,t=e.top?.value,n=e.horizon?.value;t&&(this.skyTop[0]=t.r,this.skyTop[1]=t.g,this.skyTop[2]=t.b),n&&(this.skyHor[0]=n.r,this.skyHor[1]=n.g,this.skyHor[2]=n.b)}this.opaqueQueue.length=0,this.transparentQueue.length=0,this.shadowQueue.length=0,this.poolIdx=0;let o=this.flatMeshes,s=this.computeShadowCascades(t),c=s>1?(this.cascadeSplits[s-2]*1.15)**2:this.shadowLowRange2;for(let e=0;e<o.length;e++){let t=o[e];if(!vt(t))continue;let n=t.geometry;if(!n.attributes.position||n.attributes.position.count===0)continue;let l=t.isInstancedMesh===!0,u=t.isSkinnedMesh===!0,d=l?`instanced`:u?`skinned`:`static`,f=l?1:u?2:0,p=t.matrixWorld.elements,m=p[12],h=p[13],g=p[14],_=1e9,v=!0;if(t.frustumCulled){let e=t.boundingSphere??n.boundingSphere??n.computeBoundingSphere();m=p[0]*e.center.x+p[4]*e.center.y+p[8]*e.center.z+p[12],h=p[1]*e.center.x+p[5]*e.center.y+p[9]*e.center.z+p[13],g=p[2]*e.center.x+p[6]*e.center.y+p[10]*e.center.z+p[14];let r=p[0]*p[0]+p[1]*p[1]+p[2]*p[2],i=p[4]*p[4]+p[5]*p[5]+p[6]*p[6],a=p[8]*p[8]+p[9]*p[9]+p[10]*p[10];_=e.radius*Math.sqrt(Math.max(r,i,a)),v=S(et,m,h,g,_)}let b=(m-r)**2+(h-i)**2+(g-a)**2,x=Array.isArray(t.material)?t.material:null,C=n.groups,w=!u||(s===1?(m-this.shadowFocusX)**2+(g-this.shadowFocusZ)**2<this.shadowLowRange2:b<c*1.4),T=s>0&&t.castShadow&&w;if(u&&(v||T)){let e=t;e.skeleton&&(y(it,p),e._hasNonIdentityBind?e.skeleton.update(it,e.bindMatrix.elements,e.bindMatrixInverse.elements):e.skeleton.update(it))}let E=(e,r,i)=>{if(e&&e.visible){if(v){let a=this.allocDrawItem(t,n,e,r,i,d,f,b,m,h,g,_);e.transparent?this.transparentQueue.push(a):this.opaqueQueue.push(a)}T&&!e.transparent&&this.shadowQueue.push(this.allocDrawItem(t,n,e,r,i,d,f,b,m,h,g,_))}};if(x&&C.length>0)for(let e=0;e<C.length;e++){let t=C[e];E(x[t.materialIndex],t.start,t.count)}else E(x?x[0]:t.material,0,n.index?n.index.count:n.attributes.position.count)}this.opaqueQueue.sort(gt),this.transparentQueue.sort(_t),this.resetStateCache(),s>0&&this.renderShadowPass(s,c);let l=this.postConfig.enabled;l?l=this.ensurePostTargets(this.fbW,this.fbH,this.postConfig.aoScale):this.sceneFbo&&this.freePostTargets(),l?n.bindFramebuffer(n.FRAMEBUFFER,this.msaaActive?this.msaaFbo:this.sceneFbo):(n.bindFramebuffer(n.FRAMEBUFFER,null),this.msaaActive=this.defaultMsaa),n.viewport(0,0,this.fbW,this.fbH),this.setDepthTest(!0),this.setDepthWrite(!0),this.setBlend(!1,0),this.setAlphaToCoverage(!1),n.clear(n.COLOR_BUFFER_BIT|n.DEPTH_BUFFER_BIT),this.flatSky&&vt(this.flatSky)&&this.renderSky(this.flatSky,!l),n.activeTexture(n.TEXTURE0+6),n.bindTexture(n.TEXTURE_2D_ARRAY,s>0&&this.shadowArrayTex?this.shadowArrayTex:this.dummyShadowArray),this.uploadScenePbrUniforms(e,t,s),this.renderMeshQueue(this.opaqueQueue,e.environmentIntensity,!l),this.renderMeshQueue(this.transparentQueue,e.environmentIntensity,!l),this.setAlphaToCoverage(!1),this.renderLines(!l),this.renderPoints(t,!l),l&&(this.msaaActive&&this.msaaFbo&&this.sceneFbo&&(n.bindFramebuffer(n.READ_FRAMEBUFFER,this.msaaFbo),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,this.sceneFbo),n.blitFramebuffer(0,0,this.fbW,this.fbH,0,0,this.fbW,this.fbH,n.COLOR_BUFFER_BIT,n.NEAREST),this.aoFbo&&this.postAoW>0&&n.blitFramebuffer(0,0,this.fbW,this.fbH,0,0,this.fbW,this.fbH,n.DEPTH_BUFFER_BIT,n.NEAREST),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null)),this.renderPostProcess(t))}renderShadowPass(e,t){let n=this.gl,r=this.shadowConfig.mapSize;this.ensureShadowTargets(r,e),n.activeTexture(n.TEXTURE0+6),n.bindTexture(n.TEXTURE_2D_ARRAY,null),n.bindFramebuffer(n.FRAMEBUFFER,this.shadowFbo),n.viewport(0,0,r,r),n.colorMask(!1,!1,!1,!1),this.setDepthTest(!0),this.setDepthWrite(!0),this.setBlend(!1,0),this.setAlphaToCoverage(!1),this.setPolygonOffset(!0,2.2,3);let i=this.shadowQueue;i.sort(gt);for(let r=0;r<e;r++){n.framebufferTextureLayer(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,this.shadowArrayTex,0,r),n.clear(n.DEPTH_BUFFER_BIT);let a=this.shadowMatsFlat.subarray(r*16,r*16+16);x(a,tt);let o=e>1&&r===e-1,s=null,c=-1;for(let e=0;e<i.length;e++){let r=i[e];if(o&&r.mode===`skinned`&&r.depth>=t)continue;let l=r.obj;if(l.frustumCulled&&!S(tt,r.sx,r.sy,r.sz,r.sr))continue;let u=this.syncGeometry(r.geo),d=null,f=0;if(r.mode===`instanced`){let e=this.prepareInstancedDraw(l,u,tt);if(e.count===0)continue;d=e.vao,f=e.count}let p=this.shadowProgs[r.mode];s!==r.mode&&(this.useProg(p),n.uniformMatrix4fv(this.uloc(p,`uLightVP`),!1,a),s=r.mode,c=-1),this.setSide(r.mat.side===2?2:0),n.uniformMatrix4fv(this.uloc(p,`uModel`),!1,l.matrixWorld.elements);let m=r.mat.alphaTest>0&&r.mat.map?r.mat.alphaTest:0;if(m>0){c!==m&&(n.uniform1f(this.uloc(p,`uAlphaTest`),m),c=m);let e=r.mat.map;n.uniform4f(this.uloc(p,`uUvTransform`),e.repeat.x,e.repeat.y,e.offset.x,e.offset.y),this.bindTex2D(0,this.syncTexture(e,this.whiteTex))}else c!==0&&(n.uniform1f(this.uloc(p,`uAlphaTest`),0),c=0);if(r.mode===`skinned`){let e=l.skeleton;if(e){let t=Math.min(e.bones.length,24)*16;n.uniformMatrix4fv(this.uloc(p,`uBones[0]`),!1,e.boneMatrices,0,t)}this.bindVao(u.vao),this.drawRange(u,r.start,r.count,0)}else r.mode===`instanced`?(this.bindVao(d),this.drawRange(u,r.start,r.count,f)):(this.bindVao(u.vao),this.drawRange(u,r.start,r.count,0))}}n.colorMask(!0,!0,!0,!0),this.setPolygonOffset(!1),n.bindFramebuffer(n.FRAMEBUFFER,null)}renderSky(e,t){let n=this.gl,r=e.material,i=this.skyProg;this.useProg(i),this.setSide(1),this.setDepthWrite(!1),this.setDepthTest(!0),this.setBlend(!1,0),this.setPolygonOffset(!1),n.uniformMatrix4fv(this.uloc(i,`uViewProj`),!1,$e),n.uniformMatrix4fv(this.uloc(i,`uModel`),!1,e.matrixWorld.elements);let a=r.uniforms,o=e=>{let t=a[e]?.value;t&&n.uniform3f(this.uloc(i,e),t.r,t.g,t.b)},s=e=>{let t=a[e]?.value;t&&n.uniform3f(this.uloc(i,e),t.x,t.y,t.z)},c=e=>{let t=a[e]?.value;t!==void 0&&n.uniform1f(this.uloc(i,e),t)};o(`top`),o(`horizon`),o(`sunColor`),o(`cloudColor`),s(`sunDir`),c(`stars`),c(`time`),c(`cover`),c(`moon`),n.uniform1i(this.uloc(i,`uToneMapInline`),+!!t),n.uniform1f(this.uloc(i,`uExposure`),this.toneMappingExposure);let l=this.syncGeometry(e.geometry);this.bindVao(l.vao);let u=e.geometry.index?e.geometry.index.count:e.geometry.attributes.position.count;this.drawRange(l,0,u,0),this.setDepthWrite(!0)}uploadScenePbrUniforms(e,t,n){let r=this.gl,i=t.matrixWorld.elements,a=this.sunLight,o=this.hemiLight,s=this.spotLight,c=this.pointLight,l=e.fog;if(a){let e=a.matrixWorld.elements,t=a.target.matrixWorld.elements;V.set(e[12]-t[12],e[13]-t[13],e[14]-t[14]).normalize()}else V.set(.3,.9,.2).normalize();let u=0,d=0,f=0,p=0,m=0,h=0,g=-1,_=1,v=1,y=2,b=0,x=0,S=0;if(s&&s.visible&&s.intensity>.01){let e=s.matrixWorld.elements,t=s.target.matrixWorld.elements;u=e[12],d=e[13],f=e[14],ct.set(t[12]-u,t[13]-d,t[14]-f).normalize(),m=ct.x,h=ct.y,g=ct.z,p=s.distance>0?s.distance:70,_=Math.cos(s.angle),v=Math.cos(s.angle*(1-s.penumbra)),y=s.decay??2,b=s.color.r*s.intensity,x=s.color.g*s.intensity,S=s.color.b*s.intensity}let C=0,w=0,T=0,E=0,D=0,O=0,k=0,A=1.6;if(c&&c.visible&&c.intensity>.01){let e=c.matrixWorld.elements;C=e[12],w=e[13],T=e[14],E=c.distance>0?c.distance:60,D=c.color.r*c.intensity,O=c.color.g*c.intensity,k=c.color.b*c.intensity,A=c.decay??1.6}for(let e=0;e<this.pbrProgList.length;e++){let s=this.pbrProgList[e];this.useProg(s),r.uniformMatrix4fv(this.uloc(s,`uViewProj`),!1,$e),r.uniformMatrix4fv(this.uloc(s,`uView`),!1,t.matrixWorldInverse.elements),r.uniform3f(this.uloc(s,`uCamPos`),i[12],i[13],i[14]),r.uniform3f(this.uloc(s,`uSunDir`),V.x,V.y,V.z),a?r.uniform3f(this.uloc(s,`uSunColor`),a.color.r*a.intensity,a.color.g*a.intensity,a.color.b*a.intensity):r.uniform3f(this.uloc(s,`uSunColor`),2.5,2.4,2.2),o?(r.uniform3f(this.uloc(s,`uHemiSky`),o.color.r*o.intensity,o.color.g*o.intensity,o.color.b*o.intensity),r.uniform3f(this.uloc(s,`uHemiGround`),o.groundColor.r*o.intensity,o.groundColor.g*o.intensity,o.groundColor.b*o.intensity)):(r.uniform3f(this.uloc(s,`uHemiSky`),.8,.9,1),r.uniform3f(this.uloc(s,`uHemiGround`),.5,.48,.45)),r.uniform3f(this.uloc(s,`uSkyTop`),this.skyTop[0],this.skyTop[1],this.skyTop[2]),r.uniform3f(this.uloc(s,`uSkyHorizon`),this.skyHor[0],this.skyHor[1],this.skyHor[2]),l?(r.uniform4f(this.uloc(s,`uFogColorNear`),l.color.r,l.color.g,l.color.b,l.near),r.uniform1f(this.uloc(s,`uFogFar`),l.far)):(r.uniform4f(this.uloc(s,`uFogColorNear`),.7,.8,.9,1e6),r.uniform1f(this.uloc(s,`uFogFar`),2e6)),r.uniform4f(this.uloc(s,`uSpotPosRange`),u,d,f,p),r.uniform4f(this.uloc(s,`uSpotDirCos`),m,h,g,_),r.uniform4f(this.uloc(s,`uSpotColorPen`),b,x,S,v),r.uniform1f(this.uloc(s,`uSpotDecay`),y),r.uniform4f(this.uloc(s,`uPointPosRange`),C,w,T,E),r.uniform4f(this.uloc(s,`uPointColorDecay`),D,O,k,A),r.uniform1i(this.uloc(s,`uCascadeCount`),n),r.uniform4fv(this.uloc(s,`uCascadeSplits`),this.cascadeSplits),r.uniform4fv(this.uloc(s,`uShadowBiases`),this.cascadeBiases),r.uniform4fv(this.uloc(s,`uShadowDepthBiases`),this.cascadeDepthBiases),r.uniformMatrix4fv(this.uloc(s,`uShadowMats[0]`),!1,this.shadowMatsFlat)}}computeMatFlags(e,t,n,r){let i=0;return(e.vertexColors||n)&&(i|=1),e.carPaintShell&&(i|=2),e.personOutfit&&(i|=4),(e.roughnessMap||e.metalnessMap||e.clearcoatMap)&&(i|=8),e.bumpMap&&(i|=16),e.aoMap&&(i|=32),(e.bumpMap&&e.bumpMap.channel===1||e.aoMap&&e.aoMap.channel===1)&&(i|=Pe),e.flatShading&&(i|=64),e.fog&&(i|=128),t&&(i|=256),e.isMeshBasicMaterial&&(i|=512),r&&(i|=Ne),e.emissiveMap&&(i|=Fe),e.alphaToCoverage&&this.msaaActive&&(i|=Ie),i}renderMeshQueue(e,t,n){let r=this.gl,i=this.postConfig.reflections?t*1.25:0,a=this.toneMappingExposure,o=-1,s=-1,c=null;for(let t=0;t<e.length;t++){let l=e[t],u=l.obj,d=this.syncGeometry(l.geo),f=null,p=0,m=!1;if(l.mode===`instanced`){let e=u,t=this.prepareInstancedDraw(e,d,et);if(t.count===0)continue;f=t.vao,p=t.count,m=e.instanceColor!==null}let h=l.mat,g=this.pbrProgs[l.mode];c!==g&&(this.useProg(g),c=g,o=-1,s=-1);let _=this.computeMatFlags(h,u.receiveShadow,m,n);if(o!==h.id){o=h.id,s=_,this.setSide(h.side),this.setBlend(h.transparent,h.blending),this.setDepthWrite(h.depthWrite),this.setPolygonOffset(h.polygonOffset,h.polygonOffsetFactor,h.polygonOffsetUnits),this.setAlphaToCoverage(h.alphaToCoverage),r.uniform1i(this.uloc(g,`uFlags`),_),r.uniform4f(this.uloc(g,`uBaseColor`),h.color.r,h.color.g,h.color.b,h.opacity),r.uniform4f(this.uloc(g,`uEmissive`),h.emissive.r*h.emissiveIntensity,h.emissive.g*h.emissiveIntensity,h.emissive.b*h.emissiveIntensity,h.alphaTest),r.uniform4f(this.uloc(g,`uPbrParams`),h.roughness,h.metalness,h.clearcoat,h.clearcoatRoughness),r.uniform4f(this.uloc(g,`uDetailParams`),h.bumpScale,h.aoMapIntensity,h.envMapIntensity*i,a),h.map?(r.uniform4f(this.uloc(g,`uUvTransform`),h.map.repeat.x,h.map.repeat.y,h.map.offset.x,h.map.offset.y),this.bindTex2D(0,this.syncTexture(h.map,this.whiteTex))):(r.uniform4f(this.uloc(g,`uUvTransform`),1,1,0,0),this.bindTex2D(0,this.whiteTex)),this.bindTex2D(1,h.emissiveMap?this.syncTexture(h.emissiveMap,this.blackTex):this.blackTex);let e=h.roughnessMap??h.metalnessMap??h.clearcoatMap;this.bindTex2D(2,e?this.syncTexture(e,this.crmDefaultTex):this.crmDefaultTex);let t=h.bumpMap??h.aoMap;if(this.bindTex2D(3,t?this.syncTexture(t,this.whiteTex):this.whiteTex),h.personOutfit){let e=h.personOutfit;this.bindTex2D(4,this.syncTexture(e.mask,this.blackTex)),this.bindTex2D(5,this.syncTexture(e.overlay,this.clearTex)),r.uniform4f(this.uloc(g,`uPersonTop`),e.top.x,e.top.y,e.top.z,e.top.w),r.uniform4f(this.uloc(g,`uPersonBottom`),e.bottom.x,e.bottom.y,e.bottom.z,e.bottom.w),r.uniform2f(this.uloc(g,`uPersonRef`),e.ref.x,e.ref.y)}}else s!==_&&(s=_,r.uniform1i(this.uloc(g,`uFlags`),_));if(r.uniformMatrix4fv(this.uloc(g,`uModel`),!1,u.matrixWorld.elements),l.mode===`skinned`){let e=u.skeleton;if(e){let t=Math.min(e.bones.length,24)*16;r.uniformMatrix4fv(this.uloc(g,`uBones[0]`),!1,e.boneMatrices,0,t)}this.bindVao(d.vao),this.drawRange(d,l.start,l.count,0)}else l.mode===`instanced`?(this.bindVao(f),this.drawRange(d,l.start,l.count,p)):(this.bindVao(d.vao),this.drawRange(d,l.start,l.count,0))}}drawRange(e,t,n,r){let i=this.gl;if(!(n<=0)){if(e.indexCount>0){let a=t*(e.indexType===i.UNSIGNED_INT?4:2);r>0?(i.drawElementsInstanced(i.TRIANGLES,n,e.indexType,a,r),this.info.render.triangles+=(n/3|0)*r):(i.drawElements(i.TRIANGLES,n,e.indexType,a),this.info.render.triangles+=n/3|0)}else r>0?(i.drawArraysInstanced(i.TRIANGLES,t,n,r),this.info.render.triangles+=(n/3|0)*r):(i.drawArrays(i.TRIANGLES,t,n),this.info.render.triangles+=n/3|0);this.info.render.calls++}}renderLines(e){if(this.flatLines.length===0)return;let t=this.gl,n=this.linesProg;this.useProg(n),this.setDepthTest(!0),this.setDepthWrite(!1),this.setPolygonOffset(!1),t.uniformMatrix4fv(this.uloc(n,`uViewProj`),!1,$e),t.uniform1i(this.uloc(n,`uToneMapInline`),+!!e),t.uniform1f(this.uloc(n,`uExposure`),this.toneMappingExposure);for(let e=0;e<this.flatLines.length;e++){let r=this.flatLines[e];if(!vt(r))continue;let i=r.material;this.setBlend(i.transparent,i.blending),t.uniformMatrix4fv(this.uloc(n,`uModel`),!1,r.matrixWorld.elements),t.uniform4f(this.uloc(n,`uColor`),i.color.r,i.color.g,i.color.b,i.opacity);let a=this.syncGeometry(r.geometry,!0);a.vertexCount>0&&(this.bindVao(a.vao),t.drawArrays(t.LINES,0,a.vertexCount),this.info.render.calls++)}this.setDepthWrite(!0)}renderPoints(e,t){if(this.flatPoints.length===0)return;let n=this.gl,r=this.pointsProg;this.useProg(r),this.setDepthTest(!0),this.setDepthWrite(!1),this.setPolygonOffset(!1),n.uniformMatrix4fv(this.uloc(r,`uViewProj`),!1,$e),n.uniformMatrix4fv(this.uloc(r,`uView`),!1,e.matrixWorldInverse.elements),n.uniform1f(this.uloc(r,`uPixelScale`),this.pixelRatio),n.uniform1i(this.uloc(r,`uToneMapInline`),+!!t),n.uniform1f(this.uloc(r,`uExposure`),this.toneMappingExposure);for(let e=0;e<this.flatPoints.length;e++){let t=this.flatPoints[e];if(!vt(t))continue;this.setBlend(t.material.transparent,t.material.blending),n.uniformMatrix4fv(this.uloc(r,`uModel`),!1,t.matrixWorld.elements);let i=this.syncGeometry(t.geometry,!0);i.vertexCount>0&&(this.bindVao(i.vao),n.drawArrays(n.POINTS,0,i.vertexCount),this.info.render.calls++)}this.setDepthWrite(!0)}renderPostProcess(e){let t=this.gl;this.setDepthTest(!1),this.setDepthWrite(!1),this.setBlend(!1,0),this.setSide(2),this.setPolygonOffset(!1),this.setAlphaToCoverage(!1),this.bindVao(this.emptyVao);let n=!!(this.aoFbo&&this.aoTex&&this.postAoW>0);if(n){t.bindFramebuffer(t.FRAMEBUFFER,this.aoFbo),t.viewport(0,0,this.postAoW,this.postAoH);let n=this.ssaoProg;this.useProg(n),this.bindTex2D(0,this.sceneDepthTex);let r=e,i=Math.tan((r.fov||62)*Math.PI/360),a=r.aspect||this.fbW/Math.max(1,this.fbH);t.uniform2f(this.uloc(n,`uFullTexel`),1/this.fbW,1/this.fbH),t.uniform4f(this.uloc(n,`uProjParams`),e.near,e.far,i*a,i),t.uniform1i(this.uloc(n,`uSamples`),this.postConfig.aoScale<.7?6:8),t.drawArrays(t.TRIANGLES,0,3),this.info.render.calls++}let r=Math.max(1,this.fbW>>2),i=Math.max(1,this.fbH>>2);t.bindFramebuffer(t.FRAMEBUFFER,this.bloomFboA),t.viewport(0,0,r,i),this.useProg(this.bloomExtractProg),this.bindTex2D(0,this.sceneColorTex),t.uniform2f(this.uloc(this.bloomExtractProg,`uTexel`),1/this.fbW,1/this.fbH),t.drawArrays(t.TRIANGLES,0,3),this.info.render.calls++,t.bindFramebuffer(t.FRAMEBUFFER,this.bloomFboB),this.useProg(this.bloomBlurProg),this.bindTex2D(0,this.bloomTexA),t.uniform2f(this.uloc(this.bloomBlurProg,`uDir`),1.5/r,0),t.drawArrays(t.TRIANGLES,0,3),this.info.render.calls++,t.bindFramebuffer(t.FRAMEBUFFER,this.bloomFboA),this.bindTex2D(0,this.bloomTexB),t.uniform2f(this.uloc(this.bloomBlurProg,`uDir`),0,1.5/i),t.drawArrays(t.TRIANGLES,0,3),this.info.render.calls++,t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,this.fbW,this.fbH);let a=this.compositeProg;this.useProg(a),this.bindTex2D(0,this.sceneColorTex),this.bindTex2D(1,this.bloomTexA),this.bindTex2D(2,n?this.aoTex:this.whiteTex),t.uniform2f(this.uloc(a,`uAoTexel`),n?1/this.postAoW:0,n?1/this.postAoH:0),t.uniform1f(this.uloc(a,`uBloomStrength`),this.postConfig.bloomStrength),t.uniform1f(this.uloc(a,`uAoEnabled`),+!!n),t.uniform1f(this.uloc(a,`uExposure`),this.toneMappingExposure),t.drawArrays(t.TRIANGLES,0,3),this.info.render.calls++}dispose(){let e=this.gl;this.freePostTargets(),this.shadowFbo&&=(e.deleteFramebuffer(this.shadowFbo),null),this.shadowArrayTex&&=(e.deleteTexture(this.shadowArrayTex),null);for(let e of this.geoCache.values())this.deleteGeoGpu(e);this.geoCache.clear();for(let t of this.texCache.values())e.deleteTexture(t.glTex);this.texCache.clear();for(let t of this.instBufCache.values())e.deleteVertexArray(t.vao),e.deleteBuffer(t.matBuf),t.colBuf&&e.deleteBuffer(t.colBuf);this.instBufCache.clear();for(let t of this.info.programs)e.deleteProgram(t.program);this.info.programs.length=0,e.deleteVertexArray(this.emptyVao),e.deleteTexture(this.whiteTex),e.deleteTexture(this.blackTex),e.deleteTexture(this.crmDefaultTex),e.deleteTexture(this.clearTex),e.deleteTexture(this.dummyShadowArray)}},xt=`
fn rrtAndOdtFit(v: vec3f) -> vec3f {
  let a = v * (v + vec3f(0.0245786)) - vec3f(0.000090537);
  let b = v * (0.983729 * v + vec3f(0.4329510)) + vec3f(0.238081);
  return a / b;
}
fn acesToneMap(colIn: vec3f) -> vec3f {
  let ACESInputMat = mat3x3f(
    vec3f(0.59719, 0.07600, 0.02840),
    vec3f(0.35458, 0.90834, 0.13383),
    vec3f(0.04823, 0.01566, 0.83777)
  );
  let ACESOutputMat = mat3x3f(
    vec3f( 1.60475, -0.10208, -0.00327),
    vec3f(-0.53108,  1.10813, -0.07276),
    vec3f(-0.07367, -0.00605,  1.07602)
  );
  var c = colIn / 0.6;
  c = ACESInputMat * c;
  c = rrtAndOdtFit(c);
  c = ACESOutputMat * c;
  return clamp(c, vec3f(0.0), vec3f(1.0));
}
fn linearToSrgb(c: vec3f) -> vec3f {
  let lo = c * 12.92;
  let hi = 1.055 * pow(max(c, vec3f(0.0)), vec3f(1.0 / 2.4)) - vec3f(0.055);
  return select(lo, hi, c >= vec3f(0.0031308));
}
`,St=`
struct SceneUniforms {
  viewProj: mat4x4f,
  view: mat4x4f,
  camPos: vec4f,             // xyz = camPos, w = exposure
  sunDir: vec4f,             // xyz = sunDir, w = envBase
  sunColor: vec4f,           // xyz = sunColor * int, w = cascadeCount
  hemiSky: vec4f,            // xyz = hemiSky, w = fogFar
  hemiGround: vec4f,         // xyz = hemiGround, w = pixelScale
  skyTop: vec4f,             // xyz = skyTop, w = viewportW
  skyHorizon: vec4f,         // xyz = skyHorizon, w = viewportH
  fogColorNear: vec4f,       // xyz = fogColor, w = fogNear
  spotPosRange: vec4f,       // xyz = pos, w = range
  spotDirCos: vec4f,         // xyz = dir, w = cosAngle
  spotColorPen: vec4f,       // xyz = color * int, w = penCos
  pointPosRange: vec4f,      // xyz = pos, w = range
  pointColorDecay: vec4f,    // xyz = color * int, w = pointDecay
  spotMisc: vec4f,           // x = spotDecay, y = shadowMapSize, z = 0, w = 0
  cascadeSplits: vec4f,
  shadowBiases: vec4f,
  shadowDepthBiases: vec4f,
  shadowMats: array<mat4x4f, 4>,
};

struct DrawData {
  model: mat4x4f,
  baseColor: vec4f,          // rgb, opacity
  emissive: vec4f,           // rgb * int, alphaTest
  pbrParams: vec4f,          // rough, metal, clearcoat, ccRough
  detailParams: vec4f,       // bumpScale, aoInt, envInt, unused
  uvTransform: vec4f,        // repeat.xy, offset.xy
  personTop: vec4f,
  personBottom: vec4f,
  personRef: vec2f,
  flags: u32,
  boneOffset: u32,
};
`,Ct=`
struct CullParams {
  planes: array<vec4f, 6>,
  totalCount: u32,
  slotIndex: u32,
  visOffset: u32,
  _pad: u32,
};

@group(0) @binding(0) var<uniform> uCull: CullParams;
@group(0) @binding(1) var<storage, read> uSpheres: array<vec4f>;
@group(0) @binding(2) var<storage, read_write> uVisIndices: array<u32>;
@group(0) @binding(3) var<storage, read_write> uIndirect: array<atomic<u32>>;

@compute @workgroup_size(64)
fn csMain(@builtin(global_invocation_id) gid: vec3u) {
  let idx = gid.x;
  if (idx >= uCull.totalCount) { return; }
  let s = uSpheres[idx];
  let center = s.xyz;
  let r = s.w;
  for (var i = 0u; i < 6u; i = i + 1u) {
    let p = uCull.planes[i];
    if (dot(p.xyz, center) + p.w < -r) {
      return;
    }
  }
  let outSlot = atomicAdd(&uIndirect[uCull.slotIndex * 5u + 1u], 1u);
  uVisIndices[uCull.visOffset + outSlot] = idx;
}
`;function wt(e){let t=e===`instanced`,n=e===`skinned`;return`
${St}
${xt}

@group(0) @binding(0) var<uniform> uScene: SceneUniforms;
@group(0) @binding(1) var uShadowMap: texture_depth_2d_array;
@group(0) @binding(2) var uShadowSampler: sampler_comparison;

@group(1) @binding(0) var<storage, read> uDraws: array<DrawData>;
@group(1) @binding(1) var<storage, read> uBones: array<mat4x4f>;

@group(2) @binding(0) var uMap: texture_2d<f32>;
@group(2) @binding(1) var uMapSampler: sampler;
@group(2) @binding(2) var uEmissiveMap: texture_2d<f32>;
@group(2) @binding(3) var uCrmMap: texture_2d<f32>;
@group(2) @binding(4) var uBumpAoMap: texture_2d<f32>;
@group(2) @binding(5) var uPersonMask: texture_2d<f32>;
@group(2) @binding(6) var uPersonOver: texture_2d<f32>;
@group(2) @binding(7) var uRepeatSampler: sampler;
@group(2) @binding(8) var uClampSampler: sampler;
${t?`
struct InstSlotUniform {
  drawIdx: u32,
  visOffset: u32,
  hasInstCol: u32,
  _pad: u32,
};
@group(3) @binding(0) var<storage, read> uInstMats: array<mat4x4f>;
@group(3) @binding(1) var<storage, read> uInstCols: array<vec4f>;
@group(3) @binding(2) var<storage, read> uVisIndices: array<u32>;
@group(3) @binding(3) var<uniform> uInstSlot: InstSlotUniform;
`:``}

struct VertIn {
  @location(0) aPosition: vec3f,
  @location(1) aNormal: vec3f,
  @location(2) aUv: vec2f,
  @location(3) aUv1: vec2f,
  @location(4) aColor: vec4f,
${n?`
  @location(5) aSkinIndex: vec4f,
  @location(6) aSkinWeight: vec4f,
`:``}
};

struct VertOut {
  @builtin(position) pos: vec4f,
  @location(0) worldPos: vec3f,
  @location(1) normal: vec3f,
  @location(2) uv: vec2f,
  @location(3) uv1: vec2f,
  @location(4) color: vec4f,
  @location(5) viewDepth: f32,
  @location(6) @interpolate(flat) drawIdx: u32,
};

@vertex
fn vsMain(inp: VertIn, @builtin(instance_index) instIdx: u32) -> VertOut {
${t?`
  let drawIdx = uInstSlot.drawIdx;
  let draw = uDraws[drawIdx];
  let actualInst = uVisIndices[uInstSlot.visOffset + instIdx];
  let instMat = uInstMats[actualInst];
  let worldMat = draw.model * instMat;
  let instCol = select(vec4f(1.0), uInstCols[actualInst], uInstSlot.hasInstCol != 0u);
`:`
  let drawIdx = instIdx;
  let draw = uDraws[drawIdx];
  let worldMat = draw.model;
`}
  var localPos = vec4f(inp.aPosition, 1.0);
  var localNor = inp.aNormal;
${n?`
  let bo = draw.boneOffset;
  let b0 = uBones[bo + u32(inp.aSkinIndex.x)];
  let b1 = uBones[bo + u32(inp.aSkinIndex.y)];
  let b2 = uBones[bo + u32(inp.aSkinIndex.z)];
  let b3 = uBones[bo + u32(inp.aSkinIndex.w)];
  let skinMat = b0 * inp.aSkinWeight.x + b1 * inp.aSkinWeight.y + b2 * inp.aSkinWeight.z + b3 * inp.aSkinWeight.w;
  localPos = skinMat * localPos;
  localNor = (mat3x3f(skinMat[0].xyz, skinMat[1].xyz, skinMat[2].xyz)) * localNor;
`:``}
  let wp = worldMat * localPos;
  let nm = mat3x3f(worldMat[0].xyz, worldMat[1].xyz, worldMat[2].xyz);
  let sx = vec3f(dot(nm[0], nm[0]), dot(nm[1], nm[1]), dot(nm[2], nm[2]));
  let invS2 = vec3f(1.0) / max(sx, vec3f(1e-8));
  let norMat = mat3x3f(nm[0] * invS2.x, nm[1] * invS2.y, nm[2] * invS2.z);
  let wn = norMat * localNor;
  let wnl = length(wn);

  var out: VertOut;
  out.worldPos = wp.xyz;
  out.normal = select(vec3f(0.0, 1.0, 0.0), wn / wnl, wnl > 1e-6);
  out.uv = inp.aUv * draw.uvTransform.xy + draw.uvTransform.zw;
  out.uv1 = inp.aUv1;
  out.color = inp.aColor${t?` * instCol`:``};
  let vp = uScene.view * wp;
  out.viewDepth = -vp.z;
  out.pos = uScene.viewProj * wp;
  out.drawIdx = drawIdx;
  return out;
}

const PI: f32 = 3.14159265;

fn distGGX(NdotH: f32, rough: f32) -> f32 {
  let a = rough * rough;
  let a2 = a * a;
  let d = NdotH * NdotH * (a2 - 1.0) + 1.0;
  return a2 / max(PI * d * d, 1e-5);
}

fn geomSmith(NdotV: f32, NdotL: f32, rough: f32) -> f32 {
  let r = rough + 1.0;
  let k = (r * r) * 0.125;
  let gv = NdotV / (NdotV * (1.0 - k) + k);
  let gl = NdotL / (NdotL * (1.0 - k) + k);
  return gv * gl;
}

fn fresnelSchlick(cosT: f32, F0: vec3f) -> vec3f {
  let t = clamp(1.0 - cosT, 0.0, 1.0);
  let t2 = t * t;
  return F0 + (vec3f(1.0) - F0) * (t2 * t2 * t);
}

fn fresnelSchlickRoughness(cosT: f32, F0: vec3f, rough: f32) -> vec3f {
  let t = clamp(1.0 - cosT, 0.0, 1.0);
  let t2 = t * t;
  return F0 + (max(vec3f(1.0 - rough), F0) - F0) * (t2 * t2 * t);
}

fn physDistanceAtten(dist: f32, range: f32, decay: f32) -> f32 {
  var atten = 1.0 / max(pow(dist, max(decay, 0.01)), 0.01);
  if (range > 0.0) {
    let r = dist / range;
    let r2 = r * r;
    let win = clamp(1.0 - r2 * r2, 0.0, 1.0);
    atten *= win * win;
  }
  return atten;
}

fn evalDirectPBR(N: vec3f, V: vec3f, L: vec3f, NdotV: f32, NdotL: f32, albedo: vec3f, F0: vec3f, rough: f32, metal: f32, clearcoat: f32, ccRough: f32, radiance: vec3f) -> vec3f {
  let H = normalize(V + L);
  let NdotH = max(dot(N, H), 0.0);
  let HdotV = max(dot(H, V), 0.0);
  let F = fresnelSchlick(HdotV, F0);
  let D = distGGX(NdotH, rough);
  let G = geomSmith(NdotV, NdotL, rough);
  let spec = (D * G * F) / max(4.0 * NdotV * NdotL, 0.001);
  let kD = (vec3f(1.0) - F) * (1.0 - metal);
  var outCol = (kD * albedo / PI + spec) * radiance;
  if (clearcoat > 0.01) {
    let ccD = distGGX(NdotH, max(ccRough, 0.05));
    let ccF = 0.04 + 0.96 * pow(1.0 - HdotV, 5.0);
    outCol += vec3f(clearcoat * ccD * ccF * 0.25) * radiance;
  }
  return outCol;
}

fn sampleCascade(cIdx: i32, worldPos: vec3f, N: vec3f, NdotL: f32) -> f32 {
  let nBias = uScene.shadowBiases[cIdx] * (1.0 - 0.5 * clamp(NdotL, 0.0, 1.0));
  let sc = uScene.shadowMats[cIdx] * vec4f(worldPos + N * nBias, 1.0);
  let invW = 1.0 / sc.w;
  let uv = vec2f(sc.x * invW * 0.5 + 0.5, 0.5 - sc.y * invW * 0.5);
  let z = sc.z * invW;
  if (uv.x < 0.002 || uv.x > 0.998 || uv.y < 0.002 || uv.y > 0.998 || z < 0.0 || z > 0.999) {
    return 1.0;
  }
  let texel = vec2f(1.0 / max(uScene.spotMisc.y, 1.0));
  let slopeScale = 1.0 + 2.0 * (1.0 - clamp(NdotL, 0.0, 1.0));
  let refZ = clamp(z - uScene.shadowDepthBiases[cIdx] * slopeScale, 0.0, 1.0);
  var s = 0.0;
  s += textureSampleCompareLevel(uShadowMap, uShadowSampler, uv + vec2f(-0.7, -0.3) * texel, cIdx, refZ);
  s += textureSampleCompareLevel(uShadowMap, uShadowSampler, uv + vec2f( 0.7,  0.3) * texel, cIdx, refZ);
  s += textureSampleCompareLevel(uShadowMap, uShadowSampler, uv + vec2f(-0.3,  0.7) * texel, cIdx, refZ);
  s += textureSampleCompareLevel(uShadowMap, uShadowSampler, uv + vec2f( 0.3, -0.7) * texel, cIdx, refZ);
  return s * 0.25;
}

fn computeShadow(worldPos: vec3f, viewDepth: f32, N: vec3f, NdotL: f32) -> f32 {
  let cCount = i32(uScene.sunColor.w);
  if (cCount <= 0) { return 1.0; }
  var cIdx = cCount - 1;
  for (var i = 0; i < 4; i = i + 1) {
    if (i >= cCount) { break; }
    if (viewDepth < uScene.cascadeSplits[i]) {
      cIdx = i;
      break;
    }
  }
  let lastFar = uScene.cascadeSplits[cCount - 1];
  if (viewDepth > lastFar) { return 1.0; }
  var sh = sampleCascade(cIdx, worldPos, N, NdotL);
  if (cIdx < cCount - 1) {
    let splitFar = uScene.cascadeSplits[cIdx];
    let blendStart = splitFar * 0.88;
    if (viewDepth > blendStart) {
      let f = smoothstep(blendStart, splitFar, viewDepth);
      sh = mix(sh, sampleCascade(cIdx + 1, worldPos, N, NdotL), f);
    }
  } else {
    if (viewDepth > lastFar * 0.88) {
      sh = mix(sh, 1.0, smoothstep(lastFar * 0.88, lastFar, viewDepth));
    }
  }
  return sh;
}

fn evalAnalyticalSkyIBL(R: vec3f, rough: f32) -> vec3f {
  let y = clamp(R.y, -1.0, 1.0);
  let sky = mix(uScene.skyHorizon.xyz, uScene.skyTop.xyz, pow(clamp(y, 0.0, 1.0), 0.55));
  let ground = uScene.hemiGround.xyz * 0.45;
  var env = mix(ground, sky, smoothstep(-0.18 - rough * 0.35, 0.18 + rough * 0.35, y));
  let sDot = max(dot(R, uScene.sunDir.xyz), 0.0);
  let specPow = mix(96.0, 6.0, rough * rough);
  env += uScene.sunColor.xyz * pow(sDot, specPow) * mix(0.28, 0.03, rough);
  return env;
}

@fragment
fn fsMain(inp: VertOut, @builtin(front_facing) isFront: bool) -> @location(0) vec4f {
  let draw = uDraws[inp.drawIdx];
  let flags = draw.flags;

  // Evaluate ALL implicit-derivative textureSample & dpdx/dpdy/fwidth in strict uniform control flow
  let texCol = textureSample(uMap, uMapSampler, inp.uv);
  let emTex = textureSample(uEmissiveMap, uRepeatSampler, inp.uv).rgb;
  let crmTex = textureSample(uCrmMap, uRepeatSampler, inp.uv).rgb;
  let detailUv = select(inp.uv, inp.uv1, (flags & ${Pe}u) != 0u);
  let bumpAoVal = textureSample(uBumpAoMap, uRepeatSampler, detailUv).r;
  let pm = textureSample(uPersonMask, uClampSampler, inp.uv);
  let po = textureSample(uPersonOver, uClampSampler, inp.uv);

  let dp1 = dpdx(inp.worldPos);
  let dp2 = dpdy(inp.worldPos);
  let dh1 = dpdx(bumpAoVal);
  let dh2 = dpdy(bumpAoVal);
  let fwTexA = fwidth(texCol.a);
  let rawDiffuse = vec4f(draw.baseColor.rgb * texCol.rgb, draw.baseColor.a * texCol.a);
  let vcDiffuse = rawDiffuse * select(vec4f(1.0), inp.color, (flags & 1u) != 0u);
  let fwDiffA = fwidth(vcDiffuse.a);

  var diffuse = rawDiffuse;
  var carLining = false;

  if ((flags & 2u) != 0u) {
    var cov = 1.0;
    if (draw.emissive.a > 0.0) {
      if ((flags & ${Ie}u) != 0u) {
        cov = clamp((texCol.a - draw.emissive.a) / max(fwTexA, 1e-4) + 0.5, 0.0, 1.0);
        if (cov == 0.0) { discard; }
      } else if (texCol.a < draw.emissive.a) {
        discard;
      }
    }
    let paintMask = clamp((1.0 - texCol.a) * 2.5, 0.0, 1.0);
    carLining = inp.color.a < 0.5;
    diffuse = vec4f(
      select(texCol.rgb * mix(vec3f(1.0), inp.color.rgb, paintMask), inp.color.rgb, carLining),
      cov
    );
  } else {
    diffuse = vcDiffuse;
    if (draw.emissive.a > 0.0) {
      if ((flags & ${Ie}u) != 0u) {
        diffuse.a = clamp((diffuse.a - draw.emissive.a) / max(fwDiffA, 1e-4) + 0.5, 0.0, 1.0);
        if (diffuse.a == 0.0) { discard; }
      } else if (diffuse.a < draw.emissive.a) {
        discard;
      }
    }
  }

  if ((flags & 4u) != 0u) {
    let pl = dot(diffuse.rgb, vec3f(0.3333));
    diffuse = vec4f(
      mix(diffuse.rgb, draw.personTop.rgb * min(pl / max(draw.personRef.x, 1e-4), 2.2), pm.r * draw.personTop.a),
      diffuse.a
    );
    diffuse = vec4f(
      mix(diffuse.rgb, draw.personBottom.rgb * min(pl / max(draw.personRef.y, 1e-4), 2.2), pm.g * draw.personBottom.a),
      diffuse.a
    );
    diffuse = vec4f(
      mix(diffuse.rgb, po.rgb * (0.86 + 0.3 * pl), po.a),
      diffuse.a
    );
  }

  var color: vec3f;
  if ((flags & 512u) != 0u) {
    color = diffuse.rgb;
  } else {
    // WebGPU framebuffer Y points downward, so cross(dp2, dp1) faces the camera!
    let flatN = cross(dp2, dp1);
    let flatLen = length(flatN);
    let smoothN = select(-normalize(inp.normal), normalize(inp.normal), isFront);
    var N = select(smoothN, select(smoothN, flatN / flatLen, flatLen > 1e-7), (flags & 64u) != 0u);

    if ((flags & 16u) != 0u) {
      let r1 = cross(dp2, N);
      let r2 = cross(N, dp1);
      let det = dot(dp1, r1);
      if (abs(det) > 1e-6) {
        let surfGrad = sign(det) * (dh1 * r1 + dh2 * r2);
        N = normalize(abs(det) * N - draw.detailParams.x * 0.08 * surfGrad);
      }
    }

    var rough = draw.pbrParams.x;
    var metal = draw.pbrParams.y;
    var clearcoat = draw.pbrParams.z;
    let ccRough = draw.pbrParams.w;

    if ((flags & 8u) != 0u) {
      clearcoat *= crmTex.r;
      rough *= crmTex.g;
      metal *= crmTex.b;
    }
    if (carLining) {
      rough = 0.92;
      metal = 0.0;
      clearcoat = 0.0;
    }
    rough = clamp(rough, 0.06, 1.0);
    metal = clamp(metal, 0.0, 1.0);

    let V = normalize(uScene.camPos.xyz - inp.worldPos);
    let NdotV = max(dot(N, V), 0.001);
    let F0 = mix(vec3f(0.04), diffuse.rgb, metal);

    // 1. Direct Sun / Moon light with hardware CSM
    let L = uScene.sunDir.xyz;
    let NdotL = max(dot(N, L), 0.0);
    var shadow = 1.0;
    if ((flags & 256u) != 0u && NdotL > 0.0) {
      shadow = computeShadow(inp.worldPos, inp.viewDepth, N, NdotL);
    }

    var Lo = vec3f(0.0);
    if (NdotL > 0.0) {
      Lo += evalDirectPBR(N, V, L, NdotV, NdotL, diffuse.rgb, F0, rough, metal, clearcoat, ccRough, uScene.sunColor.xyz * (shadow * NdotL));
    }

    // 2. Player car headlight SpotLight
    if (uScene.spotPosRange.w > 0.0 && (uScene.spotColorPen.r + uScene.spotColorPen.g + uScene.spotColorPen.b) > 0.001) {
      let toLight = uScene.spotPosRange.xyz - inp.worldPos;
      let dist = length(toLight);
      if (dist < uScene.spotPosRange.w) {
        let sL = toLight / max(dist, 0.001);
        let cosTheta = dot(-sL, uScene.spotDirCos.xyz);
        if (cosTheta > uScene.spotDirCos.w) {
          let spotCone = smoothstep(uScene.spotDirCos.w, uScene.spotColorPen.w, cosTheta);
          let atten = physDistanceAtten(dist, uScene.spotPosRange.w, uScene.spotMisc.x);
          let sNdotL = max(dot(N, sL), 0.0);
          if (sNdotL > 0.0) {
            Lo += evalDirectPBR(N, V, sL, NdotV, sNdotL, diffuse.rgb, F0, rough, metal, clearcoat, ccRough, uScene.spotColorPen.rgb * (spotCone * atten * sNdotL));
          }
        }
      }
    }

    // 3. Explosion blast PointLight
    if (uScene.pointPosRange.w > 0.0 && (uScene.pointColorDecay.r + uScene.pointColorDecay.g + uScene.pointColorDecay.b) > 0.001) {
      let toP = uScene.pointPosRange.xyz - inp.worldPos;
      let dist = length(toP);
      if (dist < uScene.pointPosRange.w) {
        let pL = toP / max(dist, 0.001);
        let atten = physDistanceAtten(dist, uScene.pointPosRange.w, uScene.pointColorDecay.w);
        let pNdotL = max(dot(N, pL), 0.0);
        if (pNdotL > 0.0) {
          Lo += evalDirectPBR(N, V, pL, NdotV, pNdotL, diffuse.rgb, F0, rough, metal, clearcoat, ccRough, uScene.pointColorDecay.rgb * (atten * pNdotL));
        }
      }
    }

    // 4. Hemisphere ambient + Analytical Sky IBL reflection
    var ao = 1.0;
    if ((flags & 32u) != 0u) {
      ao = mix(1.0, bumpAoVal, draw.detailParams.y);
    }
    let hemiCol = mix(uScene.hemiGround.xyz, uScene.hemiSky.xyz, N.y * 0.5 + 0.5);
    let Fenv = fresnelSchlickRoughness(NdotV, F0, rough);
    let kDenv = (vec3f(1.0) - Fenv) * (1.0 - metal);
    var ambient = kDenv * (diffuse.rgb / PI) * hemiCol * ao;

    let envScale = draw.detailParams.z * uScene.sunDir.w;
    if (envScale > 0.001) {
      let R = reflect(-V, N);
      var envSpec = evalAnalyticalSkyIBL(R, rough) * Fenv * mix(0.95, 0.12, rough) * envScale;
      if (clearcoat > 0.01) {
        let ccFres = 0.04 + 0.96 * pow(1.0 - NdotV, 5.0);
        envSpec += evalAnalyticalSkyIBL(R, ccRough) * (clearcoat * ccFres * envScale * 0.95);
      }
      ambient += envSpec * ao;
    }

    // 5. Emissive
    var em = draw.emissive.rgb;
    if ((flags & ${Fe}u) != 0u) {
      em *= emTex;
    }

    color = Lo + ambient + em;
  }

  // Distance fog
  if ((flags & 128u) != 0u) {
    let fogFactor = smoothstep(uScene.fogColorNear.w, uScene.hemiSky.w, inp.viewDepth);
    color = mix(color, uScene.fogColorNear.rgb, fogFactor);
  }

  if ((flags & ${Ne}u) != 0u) {
    color = linearToSrgb(acesToneMap(color * uScene.camPos.w));
  }

  return vec4f(color, diffuse.a);
}
`}function Tt(e){let t=e===`instanced`,n=e===`skinned`;return`
${St}

struct ShadowPassUniforms {
  lightVP: mat4x4f,
};

@group(0) @binding(0) var<uniform> uShadow: ShadowPassUniforms;
@group(1) @binding(0) var<storage, read> uDraws: array<DrawData>;
@group(1) @binding(1) var<storage, read> uBones: array<mat4x4f>;
@group(2) @binding(0) var uMap: texture_2d<f32>;
@group(2) @binding(1) var uMapSampler: sampler;
${t?`
struct InstSlotUniform {
  drawIdx: u32,
  visOffset: u32,
  hasInstCol: u32,
  _pad: u32,
};
@group(3) @binding(0) var<storage, read> uInstMats: array<mat4x4f>;
@group(3) @binding(1) var<storage, read> uInstCols: array<vec4f>;
@group(3) @binding(2) var<storage, read> uVisIndices: array<u32>;
@group(3) @binding(3) var<uniform> uInstSlot: InstSlotUniform;
`:``}

struct VertIn {
  @location(0) aPosition: vec3f,
  @location(1) aNormal: vec3f,
  @location(2) aUv: vec2f,
  @location(3) aUv1: vec2f,
  @location(4) aColor: vec4f,
${n?`
  @location(5) aSkinIndex: vec4f,
  @location(6) aSkinWeight: vec4f,
`:``}
};

struct VertOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
  @location(1) @interpolate(flat) alphaTest: f32,
};

@vertex
fn vsMain(inp: VertIn, @builtin(instance_index) instIdx: u32) -> VertOut {
${t?`
  let drawIdx = uInstSlot.drawIdx;
  let draw = uDraws[drawIdx];
  let actualInst = uVisIndices[uInstSlot.visOffset + instIdx];
  let worldMat = draw.model * uInstMats[actualInst];
`:`
  let draw = uDraws[instIdx];
  let worldMat = draw.model;
`}
  var localPos = vec4f(inp.aPosition, 1.0);
${n?`
  let bo = draw.boneOffset;
  let b0 = uBones[bo + u32(inp.aSkinIndex.x)];
  let b1 = uBones[bo + u32(inp.aSkinIndex.y)];
  let b2 = uBones[bo + u32(inp.aSkinIndex.z)];
  let b3 = uBones[bo + u32(inp.aSkinIndex.w)];
  let skinMat = b0 * inp.aSkinWeight.x + b1 * inp.aSkinWeight.y + b2 * inp.aSkinWeight.z + b3 * inp.aSkinWeight.w;
  localPos = skinMat * localPos;
`:``}
  var out: VertOut;
  out.pos = uShadow.lightVP * (worldMat * localPos);
  out.uv = inp.aUv * draw.uvTransform.xy + draw.uvTransform.zw;
  out.alphaTest = draw.emissive.a;
  return out;
}

@fragment
fn fsMain(inp: VertOut) {
  let a = textureSample(uMap, uMapSampler, inp.uv).a;
  if (inp.alphaTest > 0.0 && a < inp.alphaTest) {
    discard;
  }
}
`}var Et=`
${xt}

struct SkyUniforms {
  viewProj: mat4x4f,
  model: mat4x4f,
  top: vec4f,        // rgb, stars
  horizon: vec4f,    // rgb, time
  sunDir: vec4f,     // xyz, cover
  sunColor: vec4f,   // rgb, moon
  cloudColor: vec4f, // rgb, exposure
  flags: vec4f,      // x = toneMapInline
};

@group(0) @binding(0) var<uniform> uSky: SkyUniforms;

struct VertIn {
  @location(0) aPosition: vec3f,
  @location(1) aNormal: vec3f,
  @location(2) aUv: vec2f,
  @location(3) aUv1: vec2f,
  @location(4) aColor: vec4f,
};

struct VertOut {
  @builtin(position) pos: vec4f,
  @location(0) dir: vec3f,
};

@vertex
fn vsMain(inp: VertIn) -> VertOut {
  var out: VertOut;
  out.dir = normalize(inp.aPosition);
  out.pos = uSky.viewProj * (uSky.model * vec4f(inp.aPosition, 1.0));
  return out;
}

fn hash3(p: vec3f) -> f32 { return fract(sin(dot(p, vec3f(12.9898, 78.233, 37.719))) * 43758.5453); }
fn hash2(p: vec2f) -> f32 { return fract(sin(dot(p, vec2f(127.1, 311.7))) * 43758.5453); }
fn noise(p: vec2f) -> f32 {
  let i = floor(p);
  var f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash2(i), hash2(i + vec2f(1.0, 0.0)), f.x),
    mix(hash2(i + vec2f(0.0, 1.0)), hash2(i + vec2f(1.0, 1.0)), f.x),
    f.y
  );
}
fn fbm(pIn: vec2f) -> f32 {
  var p = pIn;
  var a = 0.5;
  var s = 0.0;
  for (var i = 0; i < 5; i = i + 1) {
    s += a * noise(p);
    p = p * 2.03 + vec2f(17.0, 9.0);
    a *= 0.5;
  }
  return s;
}

@fragment
fn fsMain(inp: VertOut) -> @location(0) vec4f {
  let d = normalize(inp.dir);
  let h = clamp(d.y, 0.0, 1.0);
  var col = mix(uSky.horizon.rgb, uSky.top.rgb, pow(h, 0.55));

  let stars = uSky.top.w;
  let time = uSky.horizon.w;
  let cover = uSky.sunDir.w;
  let moon = uSky.sunColor.w;
  let exposure = uSky.cloudColor.w;
  let sunDir = uSky.sunDir.xyz;

  var cloud = 0.0;
  var thick = 0.0;
  if (d.y > 0.0) {
    let uv = d.xz / (d.y + 0.14) * 1.15 + vec2f(time * 0.006, time * 0.0025);
    let n = fbm(uv);
    let edge = mix(0.66, 0.26, cover);
    cloud = smoothstep(edge, edge + 0.2, n) * smoothstep(0.0, 0.1, d.y);
    thick = smoothstep(edge + 0.1, edge + 0.45, n);
    let lit = mix(uSky.cloudColor.rgb, uSky.cloudColor.rgb * 0.55, thick * (0.4 + 0.5 * cover));
    col = mix(col, lit, cloud * 0.92);
  }

  let s = max(dot(d, sunDir), 0.0);
  let sunVis = (1.0 - cloud * 0.85) * (1.0 - cover * 0.85);
  col += uSky.sunColor.rgb * (pow(s, 600.0) * 3.0 + pow(s, 24.0) * 0.45) * sunVis;

  let moonDir = normalize(vec3f(-sunDir.x, max(0.35, -sunDir.y), -sunDir.z));
  let m = max(dot(d, moonDir), 0.0);
  let moonVis = stars * (1.0 - cloud * 0.9);
  let phase = 1.0 - abs(moon - 0.5) * 2.0;
  let disc = smoothstep(0.9994, 0.9997, m);
  if (disc > 0.0) {
    let right = normalize(cross(moonDir, vec3f(0.0, 1.0, 0.0)));
    let up = cross(right, moonDir);
    let p = vec2f(dot(d - moonDir, right), dot(d - moonDir, up)) / 0.032;
    let z = sqrt(max(0.0, 1.0 - dot(p, p)));
    let a = moon * 6.2831853;
    let toSun = vec3f(sin(a), 0.0, -cos(a));
    let litM = smoothstep(-0.08, 0.12, dot(vec3f(p, z), toSun));
    col += vec3f(1.5, 1.55, 1.7) * disc * (0.06 + 0.94 * litM) * moonVis;
  }
  col += vec3f(0.45, 0.55, 0.75) * pow(m, 40.0) * 0.35 * phase * moonVis;

  if (stars > 0.01 && d.y > 0.02) {
    let cell = floor(d * 260.0);
    let r = hash3(cell);
    if (r > 0.996) {
      let b = (r - 0.996) * 250.0 * stars * smoothstep(0.02, 0.25, d.y) * (1.0 - cloud);
      col += vec3f(0.85, 0.9, 1.0) * b;
    }
  }

  if (uSky.flags.x > 0.5) {
    col = linearToSrgb(acesToneMap(col * exposure));
  }
  return vec4f(col, 1.0);
}
`,Dt=`
${xt}

struct PointsUniforms {
  viewProj: mat4x4f,
  view: mat4x4f,
  model: mat4x4f,
  params: vec4f, // x = pixelScale, y = invFbW, z = invFbH, w = exposure
  flags: vec4f,  // x = toneMapInline
};

@group(0) @binding(0) var<uniform> uPts: PointsUniforms;

struct PtInstIn {
  @location(0) aPosition: vec3f,
  @location(1) aSize: f32,
  @location(2) aColor: vec3f,
  @location(3) aAlpha: f32,
};

struct VertOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
  @location(1) color: vec3f,
  @location(2) alpha: f32,
};

@vertex
fn vsMain(inp: PtInstIn, @builtin(vertex_index) vid: u32) -> VertOut {
  var corners = array<vec2f, 6>(
    vec2f(-0.5, -0.5), vec2f( 0.5, -0.5), vec2f( 0.5,  0.5),
    vec2f(-0.5, -0.5), vec2f( 0.5,  0.5), vec2f(-0.5,  0.5)
  );
  let corner = corners[vid];
  let wp = uPts.model * vec4f(inp.aPosition, 1.0);
  let mv = uPts.view * wp;
  var clip = uPts.viewProj * wp;
  let ptPx = inp.aSize * 300.0 * uPts.params.x / max(1.0, -mv.z);
  let offsetNdc = corner * vec2f(ptPx * 2.0 * uPts.params.y, ptPx * 2.0 * uPts.params.z);
  clip = vec4f(clip.xy + offsetNdc * clip.w, clip.z, clip.w);

  var out: VertOut;
  out.pos = clip;
  out.uv = corner + vec2f(0.5);
  out.color = inp.aColor;
  out.alpha = inp.aAlpha;
  return out;
}

@fragment
fn fsMain(inp: VertOut) -> @location(0) vec4f {
  let d = length(inp.uv - vec2f(0.5));
  if (d > 0.5 || inp.alpha <= 0.001) { discard; }
  var c = inp.color;
  if (uPts.flags.x > 0.5) {
    c = linearToSrgb(acesToneMap(c * uPts.params.w));
  }
  return vec4f(c, smoothstep(0.5, 0.15, d) * inp.alpha);
}
`,Ot=`
${xt}

struct LineUniforms {
  viewProj: mat4x4f,
  model: mat4x4f,
  color: vec4f,
  flags: vec4f, // x = toneMapInline, y = exposure
};

@group(0) @binding(0) var<uniform> uLine: LineUniforms;

@vertex
fn vsMain(@location(0) aPosition: vec3f) -> @builtin(position) vec4f {
  return uLine.viewProj * (uLine.model * vec4f(aPosition, 1.0));
}

@fragment
fn fsMain() -> @location(0) vec4f {
  var c = uLine.color.rgb;
  if (uLine.flags.x > 0.5) {
    c = linearToSrgb(acesToneMap(c * uLine.flags.y));
  }
  return vec4f(c, uLine.color.a);
}
`;function kt(e){return`
struct SsaoUniforms {
  fullTexel: vec2f,
  aoSize: vec2f,
  projParams: vec4f, // x = near, y = far, z = tanHalfFov * aspect, w = tanHalfFov
  samples: u32,
  _p0: u32,
  _p1: u32,
  _p2: u32,
};

@group(0) @binding(0) var<uniform> uAo: SsaoUniforms;
@group(0) @binding(1) var uDepth: ${e?`texture_depth_multisampled_2d`:`texture_depth_2d`};
@group(0) @binding(2) var uAoOut: texture_storage_2d<rgba8unorm, write>;

fn linDepthTexel(p: vec2i, maxP: vec2i) -> f32 {
  let d = textureLoad(uDepth, clamp(p, vec2i(0), maxP), 0);
  let near = uAo.projParams.x;
  let far = uAo.projParams.y;
  // WebGPU clip Z is [0, 1] directly -> linear depth = (n * f) / (f - d * (f - n))
  return (near * far) / max(far - d * (far - near), 1e-4);
}

@compute @workgroup_size(8, 8)
fn csMain(@builtin(global_invocation_id) gid: vec3u) {
  let outDim = textureDimensions(uAoOut);
  if (gid.x >= outDim.x || gid.y >= outDim.y) { return; }

  let depthDim = vec2i(textureDimensions(uDepth));
  let maxP = depthDim - vec2i(1);
  let uv = (vec2f(gid.xy) + vec2f(0.5)) / vec2f(outDim);
  let p0 = clamp(vec2i(uv * vec2f(depthDim)), vec2i(1), max(maxP - vec2i(1), vec2i(1)));

  let z0 = linDepthTexel(p0, maxP);
  if (z0 > 240.0) {
    textureStore(uAoOut, vec2i(gid.xy), vec4f(1.0));
    return;
  }

  let worldPerPx = max(z0 * uAo.projParams.w * 2.0 * uAo.fullTexel.y, 1e-4);
  let bias = 0.018 + 0.0015 * z0 + 0.00015 * z0 * z0;
  let angle = fract(52.9829189 * fract(dot(vec2f(gid.xy), vec2f(0.06711056, 0.00583715)))) * 3.14159265;
  let radiusPx = clamp(48.0 / max(z0, 1.5), 3.0, 24.0);

  var occ = 0.0;
  let n = max(uAo.samples / 2u, 4u);
  for (var i = 0u; i < 6u; i = i + 1u) {
    if (i >= n) { break; }
    let a = angle + f32(i) * (3.14159265 / f32(n));
    let rad = radiusPx * (f32(i) + 0.5) / f32(n);
    var dp = vec2i(round(vec2f(cos(a), sin(a)) * rad));
    if (dp.x == 0 && dp.y == 0) { dp = vec2i(1, 0); }
    let zPos = linDepthTexel(p0 + dp, maxP);
    let zNeg = linDepthTexel(p0 - dp, maxP);
    let maxDiff = max(abs(zPos - z0), abs(zNeg - z0));
    let rangeFade = smoothstep(2.2, 0.25, maxDiff);
    let dz = z0 - 0.5 * (zPos + zNeg);
    let armWorld = length(vec2f(dp)) * worldPerPx;
    let crease = clamp((dz - bias) / max(armWorld, 0.04), 0.0, 1.0);
    occ += crease * rangeFade;
  }

  let ao = clamp(1.0 - (occ / f32(n)) * 1.45, 0.48, 1.0);
  textureStore(uAoOut, vec2i(gid.xy), vec4f(ao, ao, ao, 1.0));
}
`}var At=`
struct BloomExtUniforms {
  fullTexel: vec2f,
  _pad: vec2f,
};

@group(0) @binding(0) var<uniform> uExt: BloomExtUniforms;
@group(0) @binding(1) var uSrc: texture_2d<f32>;
@group(0) @binding(2) var uLinSampler: sampler;
@group(0) @binding(3) var uDst: texture_storage_2d<rgba16float, write>;

@compute @workgroup_size(8, 8)
fn csMain(@builtin(global_invocation_id) gid: vec3u) {
  let dim = textureDimensions(uDst);
  if (gid.x >= dim.x || gid.y >= dim.y) { return; }
  let uv = (vec2f(gid.xy) + vec2f(0.5)) / vec2f(dim);
  let t = uExt.fullTexel;
  let c = (
    textureSampleLevel(uSrc, uLinSampler, uv + vec2f(-1.0, -1.0) * t, 0.0).rgb +
    textureSampleLevel(uSrc, uLinSampler, uv + vec2f( 1.0, -1.0) * t, 0.0).rgb +
    textureSampleLevel(uSrc, uLinSampler, uv + vec2f(-1.0,  1.0) * t, 0.0).rgb +
    textureSampleLevel(uSrc, uLinSampler, uv + vec2f( 1.0,  1.0) * t, 0.0).rgb
  ) * 0.25;
  let lum = max(c.r, max(c.g, c.b));
  let soft = smoothstep(0.95, 1.45, lum);
  textureStore(uDst, vec2i(gid.xy), vec4f(c * soft, 1.0));
}
`,jt=`
struct BlurUniforms {
  dir: vec2f,
  _pad: vec2f,
};

@group(0) @binding(0) var<uniform> uBlur: BlurUniforms;
@group(0) @binding(1) var uSrc: texture_2d<f32>;
@group(0) @binding(2) var uLinSampler: sampler;
@group(0) @binding(3) var uDst: texture_storage_2d<rgba16float, write>;

@compute @workgroup_size(8, 8)
fn csMain(@builtin(global_invocation_id) gid: vec3u) {
  let dim = textureDimensions(uDst);
  if (gid.x >= dim.x || gid.y >= dim.y) { return; }
  let uv = (vec2f(gid.xy) + vec2f(0.5)) / vec2f(dim);
  let d = uBlur.dir;
  var c = textureSampleLevel(uSrc, uLinSampler, uv, 0.0).rgb * 0.227027;
  c += textureSampleLevel(uSrc, uLinSampler, uv + d * 1.384615, 0.0).rgb * 0.316216;
  c += textureSampleLevel(uSrc, uLinSampler, uv - d * 1.384615, 0.0).rgb * 0.316216;
  c += textureSampleLevel(uSrc, uLinSampler, uv + d * 3.230769, 0.0).rgb * 0.070270;
  c += textureSampleLevel(uSrc, uLinSampler, uv - d * 3.230769, 0.0).rgb * 0.070270;
  textureStore(uDst, vec2i(gid.xy), vec4f(c, 1.0));
}
`,Mt=`
${xt}

struct CompositeUniforms {
  aoTexel: vec2f,
  bloomStrength: f32,
  aoEnabled: f32,
  exposure: f32,
  _p0: f32,
  _p1: f32,
  _p2: f32,
};

@group(0) @binding(0) var<uniform> uComp: CompositeUniforms;
@group(0) @binding(1) var uScene: texture_2d<f32>;
@group(0) @binding(2) var uBloom: texture_2d<f32>;
@group(0) @binding(3) var uAo: texture_2d<f32>;
@group(0) @binding(4) var uLinSampler: sampler;

struct VertOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
};

@vertex
fn vsMain(@builtin(vertex_index) vid: u32) -> VertOut {
  let x = select(-1.0, 3.0, vid == 1u);
  let y = select(-1.0, 3.0, vid == 2u);
  var out: VertOut;
  out.pos = vec4f(x, y, 0.0, 1.0);
  // WebGPU texture v=0 is top (p.y=+1), v=1 is bottom (p.y=-1)
  out.uv = vec2f(x * 0.5 + 0.5, 0.5 - y * 0.5);
  return out;
}

@fragment
fn fsMain(inp: VertOut) -> @location(0) vec4f {
  var hdr = textureSample(uScene, uLinSampler, inp.uv).rgb;
  let aoSample = (
    textureSample(uAo, uLinSampler, inp.uv + vec2f(-0.5, -0.5) * uComp.aoTexel).r +
    textureSample(uAo, uLinSampler, inp.uv + vec2f( 0.5, -0.5) * uComp.aoTexel).r +
    textureSample(uAo, uLinSampler, inp.uv + vec2f(-0.5,  0.5) * uComp.aoTexel).r +
    textureSample(uAo, uLinSampler, inp.uv + vec2f( 0.5,  0.5) * uComp.aoTexel).r
  ) * 0.25;
  if (uComp.aoEnabled > 0.5) {
    hdr *= mix(1.0, aoSample, 0.85);
  }
  hdr += textureSample(uBloom, uLinSampler, inp.uv).rgb * uComp.bloomStrength;
  let mapped = linearToSrgb(acesToneMap(hdr * uComp.exposure));
  return vec4f(mapped, 1.0);
}
`,Nt=`
@group(0) @binding(0) var uSrc: texture_2d<f32>;
@group(0) @binding(1) var uLinSampler: sampler;

struct VertOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
};

@vertex
fn vsMain(@builtin(vertex_index) vid: u32) -> VertOut {
  let x = select(-1.0, 3.0, vid == 1u);
  let y = select(-1.0, 3.0, vid == 2u);
  var out: VertOut;
  out.pos = vec4f(x, y, 0.0, 1.0);
  out.uv = vec2f(x * 0.5 + 0.5, 0.5 - y * 0.5);
  return out;
}

@fragment
fn fsLinear(inp: VertOut) -> @location(0) vec4f {
  return textureSample(uSrc, uLinSampler, inp.uv);
}

fn linToSrgb4(c: vec4f) -> vec4f {
  let lo = c.rgb * 12.92;
  let hi = 1.055 * pow(max(c.rgb, vec3f(0.0)), vec3f(1.0 / 2.4)) - vec3f(0.055);
  return vec4f(select(lo, hi, c.rgb >= vec3f(0.0031308)), c.a);
}

// Samples rgba8unorm-srgb view (hardware linearizes & averages!) and re-encodes to rgba8unorm storage
@fragment
fn fsSrgb(inp: VertOut) -> @location(0) vec4f {
  return linToSrgb4(textureSample(uSrc, uLinSampler, inp.uv));
}
`,Pt=48,Ft=192,It=656,Lt=224,Rt=256,zt=16,Bt=16,Vt=new Float32Array(16),Ht=new Float32Array(16),Ut=new Float32Array(24),Wt=[new Float32Array(24),new Float32Array(24),new Float32Array(24),new Float32Array(24)],Gt=new Float32Array(16),Kt=new Float32Array(16),qt=new Float32Array(16),Jt=new Float32Array(16),Yt=new g,W=new u,Xt=new u(0,1,0),Zt=new u(1,0,0),G=new u,K=new u,Qt=new u,$t=new Float32Array(8),en=new Float32Array(8),tn=new Float32Array(8),nn=new Float32Array(8),rn=new Float32Array(8),an=new Float32Array(8),on=(e,t)=>e.sortKey-t.sortKey,sn=(e,t)=>e.obj.renderOrder-t.obj.renderOrder||t.depth-e.depth;function cn(e){let t=e;for(;t;){if(!t.visible)return!1;t=t.parent}return!0}function ln(e,t,n=0){for(let r=0;r<16;r++)e[n+r]=t[r];e[n+2]=.5*(t[2]+t[3]),e[n+6]=.5*(t[6]+t[7]),e[n+10]=.5*(t[10]+t[11]),e[n+14]=.5*(t[14]+t[15])}function un(e){return e+3&-4}function dn(e){let t=new Uint8Array(e.buffer,e.byteOffset,e.byteLength);if(!(t.byteLength&3))return t;let n=new Uint8Array(un(t.byteLength));return n.set(t),n}function fn(e){if(!e||!e.normalized)return{scale:1,signed:!1};let t=e.array;return t instanceof Int8Array?{scale:1/127,signed:!0}:t instanceof Uint8Array||t instanceof Uint8ClampedArray?{scale:1/255,signed:!1}:t instanceof Int16Array?{scale:1/32767,signed:!0}:t instanceof Uint16Array?{scale:1/65535,signed:!1}:t instanceof Int32Array?{scale:1/2147483647,signed:!0}:t instanceof Uint32Array?{scale:1/4294967295,signed:!1}:{scale:1,signed:!1}}var pn=class e{backend=`webgpu`;domElement;capabilities;shadowMap={enabled:!0,type:2};toneMapping=4;toneMappingExposure=.95;postConfig={enabled:!1,aoScale:0,bloomStrength:.32,reflections:!1};shadowConfig={enabled:!0,mapSize:1024,cascades:null};info={render:{calls:0,triangles:0},memory:{geometries:0,textures:0},programs:[]};device;ctx;canvasFormat;hdrFormat=`rgba16float`;uAlign;antialias;pixelRatio=1;cssW=1;cssH=1;fbW=1;fbH=1;msaaSamples=4;deviceLost=!1;pbrMods;shadowMods;skyMod;pointsMod;linesMod;compMod;mipMod;sceneBgl;shadowPassBgl;drawBoneBgl;matBgl;instBgl;cullBgl;skyBgl;pointsBgl;linesBgl;ssaoMsaaBgl;ssaoSingleBgl;bloomBgl;compBgl;mipBgl;pbrLayouts;shadowLayouts;skyLayout;pointsLayout;linesLayout;pbrPipeCache=new Map;shadowPipeCache=new Map;skyPipeCache=new Map;pointsPipeCache=new Map;linesPipeCache=new Map;compPipe;mipLinPipe;mipSrgbPipe;cullPipe;ssaoMsaaPipe;ssaoSinglePipe;bloomExtPipe;bloomBlurPipe;sampRepeatAniso;sampClampAniso;sampRepeatLin;sampClampLin;sampNearestClamp;sampShadowCmp;whiteTex;whiteView;blackTex;blackView;clearTex;clearView;dummyShadowTex;dummyShadowView;sceneUniformBuf;sceneUniformCpu=new Float32Array(It/4);sceneBg;sceneBgShadowView=null;drawStorageCap=2048;drawStorageBuf;drawRawBuf=new ArrayBuffer(2048*Ft);drawF32=new Float32Array(this.drawRawBuf);drawU32=new Uint32Array(this.drawRawBuf);boneStorageCap=2048;boneStorageBuf;boneCpu=new Float32Array(32768);drawBoneBg;shadowPassUniformBuf;shadowPassBg;cullParamsCap=Rt;cullParamsBuf;cullParamsCpu;cullParamsF32;cullParamsU32;skyUniformBuf;skyUniformCpu=new Float32Array(Lt/4);skyBg;pointsUniformBuf;pointsUniformCpu;pointsBg;linesUniformBuf;linesUniformCpu;linesBg;ssaoUniformBuf;ssaoUniformRaw=new ArrayBuffer(48);ssaoUniformF32=new Float32Array(this.ssaoUniformRaw);ssaoUniformU32=new Uint32Array(this.ssaoUniformRaw);bloomExtUniformBuf;bloomExtUniformCpu=new Float32Array(4);bloomBlurUniformBuf;bloomBlurUniformCpu;compUniformBuf;compUniformCpu=new Float32Array(8);shadowArrayTex=null;shadowArrayView=null;shadowLayerViews=[];shadowTexSize=0;shadowLayers=0;shadowMatsZo=new Float32Array(64);cascadeSplits=new Float32Array(4);cascadeBiases=new Float32Array(4);cascadeDepthBiases=new Float32Array(4);shadowFocusX=0;shadowFocusZ=0;shadowLowRange2=1/0;tgtW=0;tgtH=0;tgtHdr=!1;tgtMsaa=1;tgtAoW=0;tgtAoH=0;msaaColorTex=null;msaaColorView=null;depthTex=null;depthView=null;sceneColorTex=null;sceneColorView=null;aoTex=null;aoSampleView=null;aoStorageView=null;bloomTexA=null;bloomViewA=null;bloomTexB=null;bloomViewB=null;ssaoBg=null;bloomExtBg=null;bloomBlurHBg=null;bloomBlurVBg=null;compBg=null;geoCache=new Map;texCache=new Map;matBgCache=new Map;instCache=new Map;pointsCache=new Map;linesCache=new Map;cachedSceneId=-1;cachedStructVer=-1;flatMeshes=[];flatPoints=[];flatLines=[];flatSky=null;sunLight=null;hemiLight=null;spotLight=null;pointLight=null;opaqueQueue=[];transparentQueue=[];shadowQueue=[];drawPool=[];poolIdx=0;cullJobs=[];activeInstsSet=new Set;skyTop=[.18,.45,.8];skyHor=[.72,.85,.94];scratchCanvas=null;pendingMips=[];constructor(e,t,n){this.domElement=e.canvas,this.device=t,this.canvasFormat=n,this.antialias=e.antialias??!0,this.msaaSamples=this.antialias?4:1,this.uAlign=Math.max(256,t.limits.minUniformBufferOffsetAlignment||256),this.fbW=Math.max(1,e.canvas.width||1),this.fbH=Math.max(1,e.canvas.height||1),this.cssW=this.fbW,this.cssH=this.fbH,this.bloomBlurUniformCpu=new Float32Array(2*this.uAlign/4),this.capabilities={maxTextureSize:Math.min(Me,t.limits.maxTextureDimension2D||4096),maxAnisotropy:8,maxSamples:4},t.lost.then(e=>{this.deviceLost=!0,console.warn(`[WebGPURenderer] Device lost:`,e?.reason,e?.message)})}static async create(t,n=!1){let r=navigator.gpu;if(!r)throw Error(`WebGPU not supported`);let i=t.powerPreference===`low-power`?`low-power`:`high-performance`,a=await r.requestAdapter({powerPreference:i});if(!a&&n&&(a=await r.requestAdapter({forceFallbackAdapter:!0})),!a)throw Error(`No WebGPU adapter available`);if(!n&&a.info?.isFallbackAdapter)throw Error(`Only CPU fallback WebGPU adapter available; preferring hardware WebGL2`);let o=await a.requestDevice(),s=r.getPreferredCanvasFormat(),c=new e(t,o,s);o.pushErrorScope(`validation`),await c.initResources();let l=await o.popErrorScope();if(l)throw o.destroy(),Error(`WebGPU validation failed during init: ${l.message}`);let u=t.canvas.getContext(`webgpu`);if(!u)throw o.destroy(),Error(`Failed to acquire WebGPU canvas context`);return c.ctx=u,c.configureCanvas(),c}getContext(){return this.ctx}setPixelRatio(e){this.pixelRatio=Math.max(.5,e)}setSize(e,t,n=!0){this.cssW=Math.max(1,e),this.cssH=Math.max(1,t);let r=Math.max(1,Math.round(this.cssW*this.pixelRatio)),i=Math.max(1,Math.round(this.cssH*this.pixelRatio));(this.fbW!==r||this.fbH!==i)&&(this.fbW=r,this.fbH=i,this.domElement.width=r,this.domElement.height=i,this.ctx&&this.configureCanvas()),n&&(this.domElement.style.width=`${this.cssW}px`,this.domElement.style.height=`${this.cssH}px`)}configureCanvas(){this.ctx.configure({device:this.device,format:this.canvasFormat,alphaMode:`opaque`,usage:z.RENDER_ATTACHMENT})}async initResources(){let e=this.device;this.sampRepeatAniso=e.createSampler({addressModeU:`repeat`,addressModeV:`repeat`,magFilter:`linear`,minFilter:`linear`,mipmapFilter:`linear`,maxAnisotropy:8}),this.sampClampAniso=e.createSampler({addressModeU:`clamp-to-edge`,addressModeV:`clamp-to-edge`,magFilter:`linear`,minFilter:`linear`,mipmapFilter:`linear`,maxAnisotropy:8}),this.sampRepeatLin=e.createSampler({addressModeU:`repeat`,addressModeV:`repeat`,magFilter:`linear`,minFilter:`linear`,mipmapFilter:`linear`}),this.sampClampLin=e.createSampler({addressModeU:`clamp-to-edge`,addressModeV:`clamp-to-edge`,magFilter:`linear`,minFilter:`linear`,mipmapFilter:`linear`}),this.sampNearestClamp=e.createSampler({addressModeU:`clamp-to-edge`,addressModeV:`clamp-to-edge`,magFilter:`nearest`,minFilter:`nearest`}),this.sampShadowCmp=e.createSampler({addressModeU:`clamp-to-edge`,addressModeV:`clamp-to-edge`,magFilter:`linear`,minFilter:`linear`,compare:`less-equal`});let t=t=>{let n=e.createTexture({size:[1,1],format:`rgba8unorm`,usage:z.TEXTURE_BINDING|z.COPY_DST});return e.queue.writeTexture({texture:n},new Uint8Array(t),{bytesPerRow:4},[1,1]),{tex:n,view:n.createView()}},n=t([255,255,255,255]);this.whiteTex=n.tex,this.whiteView=n.view;let r=t([0,0,0,255]);this.blackTex=r.tex,this.blackView=r.view;let i=t([0,0,0,0]);this.clearTex=i.tex,this.clearView=i.view,this.dummyShadowTex=e.createTexture({size:[1,1,1],format:`depth24plus`,usage:z.TEXTURE_BINDING|z.RENDER_ATTACHMENT}),this.dummyShadowView=this.dummyShadowTex.createView({dimension:`2d-array`,baseArrayLayer:0,arrayLayerCount:1}),this.sceneBgl=e.createBindGroupLayout({entries:[{binding:0,visibility:B.VERTEX|B.FRAGMENT,buffer:{type:`uniform`}},{binding:1,visibility:B.FRAGMENT,texture:{sampleType:`depth`,viewDimension:`2d-array`}},{binding:2,visibility:B.FRAGMENT,sampler:{type:`comparison`}}]}),this.shadowPassBgl=e.createBindGroupLayout({entries:[{binding:0,visibility:B.VERTEX,buffer:{type:`uniform`,hasDynamicOffset:!0}}]}),this.drawBoneBgl=e.createBindGroupLayout({entries:[{binding:0,visibility:B.VERTEX|B.FRAGMENT,buffer:{type:`read-only-storage`}},{binding:1,visibility:B.VERTEX,buffer:{type:`read-only-storage`}}]}),this.matBgl=e.createBindGroupLayout({entries:[{binding:0,visibility:B.FRAGMENT,texture:{sampleType:`float`}},{binding:1,visibility:B.FRAGMENT,sampler:{type:`filtering`}},{binding:2,visibility:B.FRAGMENT,texture:{sampleType:`float`}},{binding:3,visibility:B.FRAGMENT,texture:{sampleType:`float`}},{binding:4,visibility:B.FRAGMENT,texture:{sampleType:`float`}},{binding:5,visibility:B.FRAGMENT,texture:{sampleType:`float`}},{binding:6,visibility:B.FRAGMENT,texture:{sampleType:`float`}},{binding:7,visibility:B.FRAGMENT,sampler:{type:`filtering`}},{binding:8,visibility:B.FRAGMENT,sampler:{type:`filtering`}}]}),this.instBgl=e.createBindGroupLayout({entries:[{binding:0,visibility:B.VERTEX,buffer:{type:`read-only-storage`}},{binding:1,visibility:B.VERTEX,buffer:{type:`read-only-storage`}},{binding:2,visibility:B.VERTEX,buffer:{type:`read-only-storage`}},{binding:3,visibility:B.VERTEX,buffer:{type:`uniform`,hasDynamicOffset:!0}}]}),this.cullBgl=e.createBindGroupLayout({entries:[{binding:0,visibility:B.COMPUTE,buffer:{type:`uniform`,hasDynamicOffset:!0}},{binding:1,visibility:B.COMPUTE,buffer:{type:`read-only-storage`}},{binding:2,visibility:B.COMPUTE,buffer:{type:`storage`}},{binding:3,visibility:B.COMPUTE,buffer:{type:`storage`}}]}),this.skyBgl=e.createBindGroupLayout({entries:[{binding:0,visibility:B.VERTEX|B.FRAGMENT,buffer:{type:`uniform`}}]}),this.pointsBgl=e.createBindGroupLayout({entries:[{binding:0,visibility:B.VERTEX|B.FRAGMENT,buffer:{type:`uniform`,hasDynamicOffset:!0}}]}),this.linesBgl=e.createBindGroupLayout({entries:[{binding:0,visibility:B.VERTEX|B.FRAGMENT,buffer:{type:`uniform`,hasDynamicOffset:!0}}]}),this.ssaoMsaaBgl=e.createBindGroupLayout({entries:[{binding:0,visibility:B.COMPUTE,buffer:{type:`uniform`}},{binding:1,visibility:B.COMPUTE,texture:{sampleType:`depth`,multisampled:!0}},{binding:2,visibility:B.COMPUTE,storageTexture:{access:`write-only`,format:`rgba8unorm`}}]}),this.ssaoSingleBgl=e.createBindGroupLayout({entries:[{binding:0,visibility:B.COMPUTE,buffer:{type:`uniform`}},{binding:1,visibility:B.COMPUTE,texture:{sampleType:`depth`,multisampled:!1}},{binding:2,visibility:B.COMPUTE,storageTexture:{access:`write-only`,format:`rgba8unorm`}}]}),this.bloomBgl=e.createBindGroupLayout({entries:[{binding:0,visibility:B.COMPUTE,buffer:{type:`uniform`,hasDynamicOffset:!0}},{binding:1,visibility:B.COMPUTE,texture:{sampleType:`float`}},{binding:2,visibility:B.COMPUTE,sampler:{type:`filtering`}},{binding:3,visibility:B.COMPUTE,storageTexture:{access:`write-only`,format:`rgba16float`}}]}),this.compBgl=e.createBindGroupLayout({entries:[{binding:0,visibility:B.FRAGMENT,buffer:{type:`uniform`}},{binding:1,visibility:B.FRAGMENT,texture:{sampleType:`float`}},{binding:2,visibility:B.FRAGMENT,texture:{sampleType:`float`}},{binding:3,visibility:B.FRAGMENT,texture:{sampleType:`float`}},{binding:4,visibility:B.FRAGMENT,sampler:{type:`filtering`}}]}),this.mipBgl=e.createBindGroupLayout({entries:[{binding:0,visibility:B.FRAGMENT,texture:{sampleType:`float`}},{binding:1,visibility:B.FRAGMENT,sampler:{type:`filtering`}}]}),this.pbrLayouts={static:e.createPipelineLayout({bindGroupLayouts:[this.sceneBgl,this.drawBoneBgl,this.matBgl]}),instanced:e.createPipelineLayout({bindGroupLayouts:[this.sceneBgl,this.drawBoneBgl,this.matBgl,this.instBgl]}),skinned:e.createPipelineLayout({bindGroupLayouts:[this.sceneBgl,this.drawBoneBgl,this.matBgl]})},this.shadowLayouts={static:e.createPipelineLayout({bindGroupLayouts:[this.shadowPassBgl,this.drawBoneBgl,this.matBgl]}),instanced:e.createPipelineLayout({bindGroupLayouts:[this.shadowPassBgl,this.drawBoneBgl,this.matBgl,this.instBgl]}),skinned:e.createPipelineLayout({bindGroupLayouts:[this.shadowPassBgl,this.drawBoneBgl,this.matBgl]})},this.skyLayout=e.createPipelineLayout({bindGroupLayouts:[this.skyBgl]}),this.pointsLayout=e.createPipelineLayout({bindGroupLayouts:[this.pointsBgl]}),this.linesLayout=e.createPipelineLayout({bindGroupLayouts:[this.linesBgl]}),this.pbrMods={static:e.createShaderModule({code:wt(`static`)}),instanced:e.createShaderModule({code:wt(`instanced`)}),skinned:e.createShaderModule({code:wt(`skinned`)})},this.shadowMods={static:e.createShaderModule({code:Tt(`static`)}),instanced:e.createShaderModule({code:Tt(`instanced`)}),skinned:e.createShaderModule({code:Tt(`skinned`)})},this.skyMod=e.createShaderModule({code:Et}),this.pointsMod=e.createShaderModule({code:Dt}),this.linesMod=e.createShaderModule({code:Ot}),this.compMod=e.createShaderModule({code:Mt}),this.mipMod=e.createShaderModule({code:Nt});let a=e.createShaderModule({code:Ct}),o=e.createShaderModule({code:kt(!0)}),s=e.createShaderModule({code:kt(!1)}),c=e.createShaderModule({code:At}),l=e.createShaderModule({code:jt}),[u,d,f,p,m,h,g,_]=await Promise.all([e.createComputePipelineAsync({layout:e.createPipelineLayout({bindGroupLayouts:[this.cullBgl]}),compute:{module:a,entryPoint:`csMain`}}),e.createComputePipelineAsync({layout:e.createPipelineLayout({bindGroupLayouts:[this.ssaoMsaaBgl]}),compute:{module:o,entryPoint:`csMain`}}),e.createComputePipelineAsync({layout:e.createPipelineLayout({bindGroupLayouts:[this.ssaoSingleBgl]}),compute:{module:s,entryPoint:`csMain`}}),e.createComputePipelineAsync({layout:e.createPipelineLayout({bindGroupLayouts:[this.bloomBgl]}),compute:{module:c,entryPoint:`csMain`}}),e.createComputePipelineAsync({layout:e.createPipelineLayout({bindGroupLayouts:[this.bloomBgl]}),compute:{module:l,entryPoint:`csMain`}}),e.createRenderPipelineAsync({layout:e.createPipelineLayout({bindGroupLayouts:[this.compBgl]}),vertex:{module:this.compMod,entryPoint:`vsMain`},fragment:{module:this.compMod,entryPoint:`fsMain`,targets:[{format:this.canvasFormat}]},primitive:{topology:`triangle-list`,cullMode:`none`}}),e.createRenderPipelineAsync({layout:e.createPipelineLayout({bindGroupLayouts:[this.mipBgl]}),vertex:{module:this.mipMod,entryPoint:`vsMain`},fragment:{module:this.mipMod,entryPoint:`fsLinear`,targets:[{format:`rgba8unorm`}]},primitive:{topology:`triangle-list`,cullMode:`none`}}),e.createRenderPipelineAsync({layout:e.createPipelineLayout({bindGroupLayouts:[this.mipBgl]}),vertex:{module:this.mipMod,entryPoint:`vsMain`},fragment:{module:this.mipMod,entryPoint:`fsSrgb`,targets:[{format:`rgba8unorm`}]},primitive:{topology:`triangle-list`,cullMode:`none`}})]);this.cullPipe=u,this.ssaoMsaaPipe=d,this.ssaoSinglePipe=f,this.bloomExtPipe=p,this.bloomBlurPipe=m,this.compPipe=h,this.mipLinPipe=g,this.mipSrgbPipe=_,this.info.programs.push(u,d,f,p,m,h,g,_),this.sceneUniformBuf=e.createBuffer({size:It,usage:R.UNIFORM|R.COPY_DST}),this.drawStorageBuf=e.createBuffer({size:this.drawStorageCap*Ft,usage:R.STORAGE|R.COPY_DST}),this.boneStorageBuf=e.createBuffer({size:this.boneStorageCap*64,usage:R.STORAGE|R.COPY_DST}),this.rebuildDrawBoneBg(),this.rebuildSceneBg(this.dummyShadowView),this.shadowPassUniformBuf=e.createBuffer({size:4*this.uAlign,usage:R.UNIFORM|R.COPY_DST}),this.shadowPassBg=e.createBindGroup({layout:this.shadowPassBgl,entries:[{binding:0,resource:{buffer:this.shadowPassUniformBuf,offset:0,size:64}}]}),this.cullParamsBuf=e.createBuffer({size:this.cullParamsCap*this.uAlign,usage:R.UNIFORM|R.COPY_DST}),this.cullParamsCpu=new ArrayBuffer(this.cullParamsCap*this.uAlign),this.cullParamsF32=new Float32Array(this.cullParamsCpu),this.cullParamsU32=new Uint32Array(this.cullParamsCpu),this.skyUniformBuf=e.createBuffer({size:Lt,usage:R.UNIFORM|R.COPY_DST}),this.skyBg=e.createBindGroup({layout:this.skyBgl,entries:[{binding:0,resource:{buffer:this.skyUniformBuf}}]}),this.pointsUniformBuf=e.createBuffer({size:zt*this.uAlign,usage:R.UNIFORM|R.COPY_DST}),this.pointsUniformCpu=new Float32Array(zt*this.uAlign/4),this.pointsBg=e.createBindGroup({layout:this.pointsBgl,entries:[{binding:0,resource:{buffer:this.pointsUniformBuf,offset:0,size:224}}]}),this.linesUniformBuf=e.createBuffer({size:Bt*this.uAlign,usage:R.UNIFORM|R.COPY_DST}),this.linesUniformCpu=new Float32Array(Bt*this.uAlign/4),this.linesBg=e.createBindGroup({layout:this.linesBgl,entries:[{binding:0,resource:{buffer:this.linesUniformBuf,offset:0,size:160}}]}),this.ssaoUniformBuf=e.createBuffer({size:64,usage:R.UNIFORM|R.COPY_DST}),this.bloomExtUniformBuf=e.createBuffer({size:this.uAlign,usage:R.UNIFORM|R.COPY_DST}),this.bloomBlurUniformBuf=e.createBuffer({size:2*this.uAlign,usage:R.UNIFORM|R.COPY_DST}),this.compUniformBuf=e.createBuffer({size:32,usage:R.UNIFORM|R.COPY_DST});let v=je?`low`:`high`;try{v=localStorage.getItem(`velabay.graphics`)||v}catch{}let y=v!==`low`,b=this.msaaSamples,x=[()=>this.getPbrPipelineAsync(`static`,0,0,0,!0,0,!1,b,y),()=>this.getPbrPipelineAsync(`static`,0,0,0,!0,1,!1,b,y),()=>this.getPbrPipelineAsync(`static`,0,2,0,!0,0,!1,b,y),()=>this.getPbrPipelineAsync(`static`,0,2,0,!0,0,!0,b,y),()=>this.getPbrPipelineAsync(`static`,0,0,1,!1,0,!1,b,y),()=>this.getPbrPipelineAsync(`static`,0,2,1,!1,0,!1,b,y),()=>this.getPbrPipelineAsync(`instanced`,1,0,0,!0,0,!1,b,y),()=>this.getPbrPipelineAsync(`instanced`,1,2,0,!0,0,!1,b,y),()=>this.getPbrPipelineAsync(`skinned`,2,0,0,!0,0,!1,b,y),()=>this.getShadowPipelineAsync(`static`,0,0),()=>this.getShadowPipelineAsync(`static`,0,2),()=>this.getShadowPipelineAsync(`instanced`,1,0),()=>this.getShadowPipelineAsync(`skinned`,2,0),()=>this.getSkyPipelineAsync(b,y),()=>this.getPointsPipelineAsync(1,b,y),()=>this.getPointsPipelineAsync(2,b,y),()=>this.getLinesPipelineAsync(1,b,y)];if(je)for(let e=0;e<x.length;e+=2)await Promise.all(x.slice(e,e+2).map(e=>e()));else await Promise.all(x.map(e=>e()))}rebuildDrawBoneBg(){this.drawBoneBg=this.device.createBindGroup({layout:this.drawBoneBgl,entries:[{binding:0,resource:{buffer:this.drawStorageBuf}},{binding:1,resource:{buffer:this.boneStorageBuf}}]})}rebuildSceneBg(e){this.sceneBgShadowView!==e&&(this.sceneBgShadowView=e,this.sceneBg=this.device.createBindGroup({layout:this.sceneBgl,entries:[{binding:0,resource:{buffer:this.sceneUniformBuf}},{binding:1,resource:e},{binding:2,resource:this.sampShadowCmp}]}))}pbrVertexBuffers(e){let t=[{arrayStride:56,stepMode:`vertex`,attributes:[{shaderLocation:0,offset:0,format:`float32x3`},{shaderLocation:1,offset:12,format:`float32x3`},{shaderLocation:2,offset:24,format:`float32x2`},{shaderLocation:3,offset:32,format:`float32x2`},{shaderLocation:4,offset:40,format:`float32x4`}]}];return e&&t.push({arrayStride:32,stepMode:`vertex`,attributes:[{shaderLocation:5,offset:0,format:`float32x4`},{shaderLocation:6,offset:16,format:`float32x4`}]}),t}makePbrPipelineDesc(e,t,n,r,i,a,o,s){let c=t===2?`none`:t===1?`front`:`back`,l={format:s?this.hdrFormat:this.canvasFormat};n===1?l.blend={color:{srcFactor:`src-alpha`,dstFactor:`one-minus-src-alpha`,operation:`add`},alpha:{srcFactor:`one`,dstFactor:`one-minus-src-alpha`,operation:`add`}}:n===2&&(l.blend={color:{srcFactor:`src-alpha`,dstFactor:`one`,operation:`add`},alpha:{srcFactor:`one`,dstFactor:`one`,operation:`add`}});let u=i?-2:0;return{layout:this.pbrLayouts[e],vertex:{module:this.pbrMods[e],entryPoint:`vsMain`,buffers:this.pbrVertexBuffers(e===`skinned`)},fragment:{module:this.pbrMods[e],entryPoint:`fsMain`,targets:[l]},primitive:{topology:`triangle-list`,frontFace:`ccw`,cullMode:c},depthStencil:{format:`depth24plus`,depthWriteEnabled:r,depthCompare:`less-equal`,depthBias:u,depthBiasSlopeScale:u},multisample:{count:o,alphaToCoverageEnabled:a&&o>1}}}pbrPipeKey(e,t,n,r,i,a,o,s){return e<<14|t<<12|n<<10|!!r<<9|i<<5|(a&&o>1?1:0)<<4|(o>1)<<1|!!s}async getPbrPipelineAsync(e,t,n,r,i,a,o,s,c){let l=this.pbrPipeKey(t,n,r,i,a,o,s,c),u=this.pbrPipeCache.get(l);if(u)return u;let d=await this.device.createRenderPipelineAsync(this.makePbrPipelineDesc(e,n,r,i,a,o,s,c));return this.pbrPipeCache.set(l,d),this.info.programs.push(d),d}getPbrPipeline(e,t,n,r,i,a,o,s,c){let l=this.pbrPipeKey(t,n,r,i,a,o,s,c),u=this.pbrPipeCache.get(l);return u||(u=this.device.createRenderPipeline(this.makePbrPipelineDesc(e,n,r,i,a,o,s,c)),this.pbrPipeCache.set(l,u),this.info.programs.push(u)),u}makeShadowPipelineDesc(e,t){return{layout:this.shadowLayouts[e],vertex:{module:this.shadowMods[e],entryPoint:`vsMain`,buffers:this.pbrVertexBuffers(e===`skinned`)},fragment:{module:this.shadowMods[e],entryPoint:`fsMain`,targets:[]},primitive:{topology:`triangle-list`,frontFace:`ccw`,cullMode:t===2?`none`:`back`},depthStencil:{format:`depth24plus`,depthWriteEnabled:!0,depthCompare:`less-equal`,depthBias:3,depthBiasSlopeScale:2.2}}}async getShadowPipelineAsync(e,t,n){let r=t<<2|n===2,i=this.shadowPipeCache.get(r);if(i)return i;let a=await this.device.createRenderPipelineAsync(this.makeShadowPipelineDesc(e,n));return this.shadowPipeCache.set(r,a),this.info.programs.push(a),a}getShadowPipeline(e,t,n){let r=t<<2|n===2,i=this.shadowPipeCache.get(r);return i||(i=this.device.createRenderPipeline(this.makeShadowPipelineDesc(e,n)),this.shadowPipeCache.set(r,i),this.info.programs.push(i)),i}makeSkyPipelineDesc(e,t){return{layout:this.skyLayout,vertex:{module:this.skyMod,entryPoint:`vsMain`,buffers:this.pbrVertexBuffers(!1)},fragment:{module:this.skyMod,entryPoint:`fsMain`,targets:[{format:t?this.hdrFormat:this.canvasFormat}]},primitive:{topology:`triangle-list`,frontFace:`ccw`,cullMode:`front`},depthStencil:{format:`depth24plus`,depthWriteEnabled:!1,depthCompare:`less-equal`},multisample:{count:e}}}async getSkyPipelineAsync(e,t){let n=e<<1|!!t,r=this.skyPipeCache.get(n);if(r)return r;let i=await this.device.createRenderPipelineAsync(this.makeSkyPipelineDesc(e,t));return this.skyPipeCache.set(n,i),this.info.programs.push(i),i}getSkyPipeline(e,t){let n=e<<1|!!t,r=this.skyPipeCache.get(n);return r||(r=this.device.createRenderPipeline(this.makeSkyPipelineDesc(e,t)),this.skyPipeCache.set(n,r),this.info.programs.push(r)),r}makePointsPipelineDesc(e,t,n){let r={format:n?this.hdrFormat:this.canvasFormat};return e===1?r.blend={color:{srcFactor:`src-alpha`,dstFactor:`one-minus-src-alpha`,operation:`add`},alpha:{srcFactor:`one`,dstFactor:`one-minus-src-alpha`,operation:`add`}}:e===2&&(r.blend={color:{srcFactor:`src-alpha`,dstFactor:`one`,operation:`add`},alpha:{srcFactor:`one`,dstFactor:`one`,operation:`add`}}),{layout:this.pointsLayout,vertex:{module:this.pointsMod,entryPoint:`vsMain`,buffers:[{arrayStride:32,stepMode:`instance`,attributes:[{shaderLocation:0,offset:0,format:`float32x3`},{shaderLocation:1,offset:12,format:`float32`},{shaderLocation:2,offset:16,format:`float32x3`},{shaderLocation:3,offset:28,format:`float32`}]}]},fragment:{module:this.pointsMod,entryPoint:`fsMain`,targets:[r]},primitive:{topology:`triangle-list`,cullMode:`none`},depthStencil:{format:`depth24plus`,depthWriteEnabled:!1,depthCompare:`less-equal`},multisample:{count:t}}}async getPointsPipelineAsync(e,t,n){let r=e<<4|t<<1|!!n,i=this.pointsPipeCache.get(r);if(i)return i;let a=await this.device.createRenderPipelineAsync(this.makePointsPipelineDesc(e,t,n));return this.pointsPipeCache.set(r,a),this.info.programs.push(a),a}getPointsPipeline(e,t,n){let r=e<<4|t<<1|!!n,i=this.pointsPipeCache.get(r);return i||(i=this.device.createRenderPipeline(this.makePointsPipelineDesc(e,t,n)),this.pointsPipeCache.set(r,i),this.info.programs.push(i)),i}makeLinesPipelineDesc(e,t,n){let r={format:n?this.hdrFormat:this.canvasFormat};return e===1?r.blend={color:{srcFactor:`src-alpha`,dstFactor:`one-minus-src-alpha`,operation:`add`},alpha:{srcFactor:`one`,dstFactor:`one-minus-src-alpha`,operation:`add`}}:e===2&&(r.blend={color:{srcFactor:`src-alpha`,dstFactor:`one`,operation:`add`},alpha:{srcFactor:`one`,dstFactor:`one`,operation:`add`}}),{layout:this.linesLayout,vertex:{module:this.linesMod,entryPoint:`vsMain`,buffers:[{arrayStride:12,stepMode:`vertex`,attributes:[{shaderLocation:0,offset:0,format:`float32x3`}]}]},fragment:{module:this.linesMod,entryPoint:`fsMain`,targets:[r]},primitive:{topology:`line-list`},depthStencil:{format:`depth24plus`,depthWriteEnabled:!1,depthCompare:`less-equal`},multisample:{count:t}}}async getLinesPipelineAsync(e,t,n){let r=e<<4|t<<1|!!n,i=this.linesPipeCache.get(r);if(i)return i;let a=await this.device.createRenderPipelineAsync(this.makeLinesPipelineDesc(e,t,n));return this.linesPipeCache.set(r,a),this.info.programs.push(a),a}getLinesPipeline(e,t,n){let r=e<<4|t<<1|!!n,i=this.linesPipeCache.get(r);return i||(i=this.device.createRenderPipeline(this.makeLinesPipelineDesc(e,t,n)),this.linesPipeCache.set(r,i),this.info.programs.push(i)),i}destroyTextureGpu(e){for(let t=this.pendingMips.length-1;t>=0;t--)this.pendingMips[t].tex===e&&this.pendingMips.splice(t,1);e.destroy()}flushPendingMipmaps(){if(this.pendingMips.length===0)return;let e=this.device;for(let t=0;t<this.pendingMips.length;t+=12){let n=Math.min(t+12,this.pendingMips.length),r=e.createCommandEncoder();for(let i=t;i<n;i++){let{tex:t,mipCount:n,isSrgb:a}=this.pendingMips[i],o=a?this.mipSrgbPipe:this.mipLinPipe,s=a?`rgba8unorm-srgb`:`rgba8unorm`;for(let i=1;i<n;i++){let n=t.createView({format:s,baseMipLevel:i-1,mipLevelCount:1}),a=t.createView({format:`rgba8unorm`,baseMipLevel:i,mipLevelCount:1}),c=e.createBindGroup({layout:this.mipBgl,entries:[{binding:0,resource:n},{binding:1,resource:this.sampClampLin}]}),l=r.beginRenderPass({colorAttachments:[{view:a,loadOp:`clear`,storeOp:`store`,clearValue:{r:0,g:0,b:0,a:0}}]});l.setPipeline(o),l.setBindGroup(0,c),l.draw(3),l.end()}}e.queue.submit([r.finish()])}this.pendingMips.length=0}toCanvasSource(e,t,n,r){if(!r&&e instanceof HTMLCanvasElement)return{canvas:e,isScratch:!1};this.scratchCanvas||=document.createElement(`canvas`);let i=this.scratchCanvas;(i.width!==t||i.height!==n)&&(i.width=t,i.height=n);let a=i.getContext(`2d`);return a.clearRect(0,0,t,n),a.drawImage(e,0,0,t,n),{canvas:i,isScratch:!0}}syncTexture(e,t){if(!e)return t;let n=this.device,r=this.texCache.get(e.id);if(r&&r.disposedVersion!==e._disposedVersion&&(this.destroyTextureGpu(r.tex),this.texCache.delete(e.id),r=void 0),r&&r.version===e.version&&r)return r.view;let a=e.colorSpace===o,s=a?`rgba8unorm-srgb`:`rgba8unorm`,c=e.wrapS===i;if(e.isDataTexture&&e.data){let i=e.width,o=e.height;if(i<=0||o<=0)return t;r&&this.destroyTextureGpu(r.tex);let l=n.createTexture({size:[i,o],mipLevelCount:1,format:`rgba8unorm`,viewFormats:a?[`rgba8unorm-srgb`]:[],usage:z.TEXTURE_BINDING|z.COPY_DST}),u=e.data;if(e.flipY&&o>1){let e=new Uint8Array(i*o*4),t=i*4;for(let n=0;n<o;n++)e.set(u.subarray((o-1-n)*t,(o-n)*t),n*t);u=e}n.queue.writeTexture({texture:l},u,{bytesPerRow:i*4,rowsPerImage:o},[i,o]),r={tex:l,view:l.createView({format:s}),version:e.version,disposedVersion:e._disposedVersion,isSrgb:a,wrapRepeat:c,aniso:e.anisotropy}}else if(e.image){let i=e.image,o=i.naturalWidth||i.width||0,l=i.naturalHeight||i.height||0;if(o<=0||l<=0)return t;let u=this.capabilities.maxTextureSize,d=o>u||l>u,f=d?u/Math.max(o,l):1,p=d?Math.max(1,Math.round(o*f)):o,m=d?Math.max(1,Math.round(l*f)):l;r&&this.destroyTextureGpu(r.tex);let h=Math.floor(Math.log2(Math.max(p,m)))+1,g=n.createTexture({size:[p,m],mipLevelCount:h,format:`rgba8unorm`,viewFormats:a?[`rgba8unorm-srgb`]:[],usage:z.TEXTURE_BINDING|z.COPY_DST|z.RENDER_ATTACHMENT}),{canvas:_,isScratch:v}=this.toCanvasSource(e.image,p,m,d);n.queue.copyExternalImageToTexture({source:_,flipY:e.flipY},{texture:g,mipLevel:0},[p,m]),v&&this.scratchCanvas&&(this.scratchCanvas.width=0,this.scratchCanvas.height=0),e.isCanvasTexture&&e.image instanceof HTMLCanvasElement&&(e.image.width=0,e.image.height=0),h>1&&this.pendingMips.push({tex:g,mipCount:h,isSrgb:a}),r={tex:g,view:g.createView({format:s}),version:e.version,disposedVersion:e._disposedVersion,isSrgb:a,wrapRepeat:c,aniso:e.anisotropy}}else return t;return this.texCache.set(e.id,r),e._onDispose=e=>{let t=this.texCache.get(e.id);t&&(this.destroyTextureGpu(t.tex),this.texCache.delete(e.id),this.matBgCache.clear(),this.info.memory.textures=this.texCache.size)},this.info.memory.textures=this.texCache.size,r.view}getMaterialBindGroup(e){let t=e.map,n=e.emissiveMap,r=e.roughnessMap??e.metalnessMap??e.clearcoatMap,i=e.bumpMap??e.aoMap,a=e.personOutfit?.mask??null,o=e.personOutfit?.overlay??null,s=this.syncTexture(t,this.whiteView),c=this.syncTexture(n,this.blackView),l=this.syncTexture(r,this.whiteView),u=this.syncTexture(i,this.whiteView),d=this.syncTexture(a,this.blackView),f=this.syncTexture(o,this.clearView),p=`${t?`${t.id}:${t.version}:${t._disposedVersion}:${t.wrapS}:${+!!t.isDataTexture}`:0}|${n?`${n.id}:${n.version}:${n._disposedVersion}`:0}|${r?`${r.id}:${r.version}:${r._disposedVersion}`:0}|${i?`${i.id}:${i.version}:${i._disposedVersion}`:0}|${a?`${a.id}:${a.version}:${a._disposedVersion}`:0}|${o?`${o.id}:${o.version}:${o._disposedVersion}`:0}`,m=this.matBgCache.get(e.id);if(m&&m.key===p)return m.bg;let h=t?t.isDataTexture?this.sampNearestClamp:t.wrapS===1e3?this.sampRepeatAniso:this.sampClampAniso:this.sampRepeatLin,g=this.device.createBindGroup({layout:this.matBgl,entries:[{binding:0,resource:s},{binding:1,resource:h},{binding:2,resource:c},{binding:3,resource:l},{binding:4,resource:u},{binding:5,resource:d},{binding:6,resource:f},{binding:7,resource:this.sampRepeatLin},{binding:8,resource:this.sampClampLin}]});return this.matBgCache.set(e.id,{bg:g,key:p}),g}packInterleavedVerts(e){let t=e.attributes.position,n=t.count,r=new Float32Array(n*14),i=t.array,a=fn(t),o=e.attributes.normal,s=o?.array,c=fn(o),l=e.attributes.uv,u=l?.array,d=fn(l),f=e.attributes.uv1,p=f?.array,m=fn(f),h=e.attributes.color,g=h?.array,_=h?.itemSize??0,v=fn(h),y=a.scale,b=a.signed,x=c.scale,S=c.signed,C=d.scale,w=d.signed,T=m.scale,E=m.signed,D=v.scale,O=v.signed;for(let e=0;e<n;e++){let t=e*14,n=e*3,a=e*2;if(y===1?(r[t]=i[n],r[t+1]=i[n+1],r[t+2]=i[n+2]):b?(r[t]=Math.max(-1,i[n]*y),r[t+1]=Math.max(-1,i[n+1]*y),r[t+2]=Math.max(-1,i[n+2]*y)):(r[t]=i[n]*y,r[t+1]=i[n+1]*y,r[t+2]=i[n+2]*y),s?x===1?(r[t+3]=s[n],r[t+4]=s[n+1],r[t+5]=s[n+2]):S?(r[t+3]=Math.max(-1,s[n]*x),r[t+4]=Math.max(-1,s[n+1]*x),r[t+5]=Math.max(-1,s[n+2]*x)):(r[t+3]=s[n]*x,r[t+4]=s[n+1]*x,r[t+5]=s[n+2]*x):(r[t+3]=0,r[t+4]=1,r[t+5]=0),u&&(r[t+6]=w?Math.max(-1,u[a]*C):u[a]*C,r[t+7]=w?Math.max(-1,u[a+1]*C):u[a+1]*C),p&&(r[t+8]=E?Math.max(-1,p[a]*T):p[a]*T,r[t+9]=E?Math.max(-1,p[a+1]*T):p[a+1]*T),g&&_>=3){let n=e*_;O?(r[t+10]=Math.max(-1,g[n]*D),r[t+11]=Math.max(-1,g[n+1]*D),r[t+12]=Math.max(-1,g[n+2]*D),r[t+13]=_>=4?Math.max(-1,g[n+3]*D):1):(r[t+10]=g[n]*D,r[t+11]=g[n+1]*D,r[t+12]=g[n+2]*D,r[t+13]=_>=4?g[n+3]*D:1)}else r[t+10]=1,r[t+11]=1,r[t+12]=1,r[t+13]=1}return r}packSkinVerts(e){let t=e.attributes.skinIndex,n=e.attributes.skinWeight;if(!t||!n)return null;let r=e.attributes.position.count,i=new Float32Array(r*8),a=t.array,o=n.array,s=fn(n),c=s.scale,l=s.signed;for(let e=0;e<r;e++){let t=e*8,n=e*4;i[t]=a[n],i[t+1]=a[n+1],i[t+2]=a[n+2],i[t+3]=a[n+3],l?(i[t+4]=Math.max(-1,o[n]*c),i[t+5]=Math.max(-1,o[n+1]*c),i[t+6]=Math.max(-1,o[n+2]*c),i[t+7]=Math.max(-1,o[n+3]*c)):(i[t+4]=o[n]*c,i[t+5]=o[n+1]*c,i[t+6]=o[n+2]*c,i[t+7]=o[n+3]*c)}return i}deleteGeoGpu(e){e.vbuf.destroy(),e.skinBuf&&e.skinBuf.destroy(),e.ibuf&&e.ibuf.destroy()}syncGeometry(e){let t=this.device,n=this.geoCache.get(e.id);n&&n.disposedVersion!==e._disposedVersion&&(this.deleteGeoGpu(n),this.geoCache.delete(e.id),n=void 0);let r=!n||n.layoutVersion!==e._layoutVersion||(e.index?n.indexVersion!==e.index.version:n.ibuf!==null);if(!r&&n)for(let t of[`position`,`normal`,`uv`,`uv1`,`color`,`skinIndex`,`skinWeight`]){let i=e.attributes[t],a=n.attrVersions.get(t);if((i?i.version:-1)!==(a??-1)){r=!0;break}}if(!r&&n)return n;n&&this.deleteGeoGpu(n);let i=this.packInterleavedVerts(e),a=t.createBuffer({size:Math.max(56,i.byteLength),usage:R.VERTEX|R.COPY_DST});i.byteLength>0&&t.queue.writeBuffer(a,0,i);let o=this.packSkinVerts(e),s=null;o&&(s=t.createBuffer({size:Math.max(32,o.byteLength),usage:R.VERTEX|R.COPY_DST}),t.queue.writeBuffer(s,0,o));let c=null,l=`uint16`,u=0,d=-1;if(e.index){let n=e.index.array;l=n instanceof Uint32Array?`uint32`:`uint16`,u=e.index.count,d=e.index.version;let r=dn(n);c=t.createBuffer({size:Math.max(4,r.byteLength),usage:R.INDEX|R.COPY_DST}),t.queue.writeBuffer(c,0,r)}let f=new Map;for(let t of[`position`,`normal`,`uv`,`uv1`,`color`,`skinIndex`,`skinWeight`]){let n=e.attributes[t];f.set(t,n?n.version:-1)}return n={vbuf:a,skinBuf:s,ibuf:c,indexFormat:l,indexCount:u,vertexCount:e.attributes.position.count,layoutVersion:e._layoutVersion,disposedVersion:e._disposedVersion,attrVersions:f,indexVersion:d},this.geoCache.set(e.id,n),e._onDispose=e=>{let t=this.geoCache.get(e.id);t&&(this.deleteGeoGpu(t),this.geoCache.delete(e.id),this.info.memory.geometries=this.geoCache.size)},this.info.memory.geometries=this.geoCache.size,n}destroyInstGpu(e){e.matBuf.destroy(),e.colBuf.destroy(),e.sphereBuf.destroy(),e.visBuf.destroy(),e.indirectBuf.destroy(),e.indirectTemplate.destroy(),e.slotUniformBuf.destroy()}syncInstanced(e,t){let n=this.device,r=Math.max(1,e.count),i=this.instCache.get(e.id);if(i&&(i.total!==r||i.geoId!==e.geometry.id||i.geoDisp!==e.geometry._disposedVersion||i.geoLayout!==e.geometry._layoutVersion)&&(this.destroyInstGpu(i),this.instCache.delete(e.id),i=void 0),!i){let a=t.indexCount>0,o=a?t.indexCount:t.vertexCount,s=n.createBuffer({size:r*64,usage:R.STORAGE|R.COPY_DST}),c=n.createBuffer({size:r*16,usage:R.STORAGE|R.COPY_DST}),l=n.createBuffer({size:r*16,usage:R.STORAGE|R.COPY_DST}),u=n.createBuffer({size:5*r*4,usage:R.STORAGE}),d=n.createBuffer({size:100,usage:R.STORAGE|R.INDIRECT|R.COPY_DST}),f=n.createBuffer({size:100,usage:R.COPY_SRC|R.COPY_DST}),p=new Uint32Array(25);for(let e=0;e<5;e++)p[e*5+0]=o,p[e*5+1]=0,p[e*5+2]=0,p[e*5+3]=0,p[e*5+4]=0;n.queue.writeBuffer(f,0,p);let m=n.createBuffer({size:5*this.uAlign,usage:R.UNIFORM|R.COPY_DST}),h=n.createBindGroup({layout:this.instBgl,entries:[{binding:0,resource:{buffer:s}},{binding:1,resource:{buffer:c}},{binding:2,resource:{buffer:u}},{binding:3,resource:{buffer:m,offset:0,size:16}}]}),g=n.createBindGroup({layout:this.cullBgl,entries:[{binding:0,resource:{buffer:this.cullParamsBuf,offset:0,size:112}},{binding:1,resource:{buffer:l}},{binding:2,resource:{buffer:u}},{binding:3,resource:{buffer:d}}]}),_=new Float32Array(r*4);_.fill(1),n.queue.writeBuffer(c,0,_),i={total:r,geoId:e.geometry.id,geoDisp:e.geometry._disposedVersion,geoLayout:e.geometry._layoutVersion,matBuf:s,colBuf:c,sphereBuf:l,visBuf:u,indirectBuf:d,indirectTemplate:f,slotUniformBuf:m,renderBg:h,cullBg:g,matVer:-1,colVer:-1,worldMat:new Float32Array(12),worldMatValid:!1,isIndexed:a,drawCount:o,spheresCpu:new Float32Array(r*4),colsCpu:_,slotCpu:new Uint32Array(5*this.uAlign/4)},this.instCache.set(e.id,i),e._onDispose=e=>{let t=this.instCache.get(e.id);t&&(this.destroyInstGpu(t),this.instCache.delete(e.id))}}let a=e.matrixWorld.elements,o=i.matVer!==e.instanceMatrix.version;o&&(n.queue.writeBuffer(i.matBuf,0,e.instanceMatrix.array,0,e.count*16),i.matVer=e.instanceMatrix.version);let s=i.worldMat,c=!i.worldMatValid||s[0]!==a[0]||s[1]!==a[1]||s[2]!==a[2]||s[3]!==a[4]||s[4]!==a[5]||s[5]!==a[6]||s[6]!==a[8]||s[7]!==a[9]||s[8]!==a[10]||s[9]!==a[12]||s[10]!==a[13]||s[11]!==a[14];if(o||c){let t=e.geometry.boundingSphere??e.geometry.computeBoundingSphere(),r=t.center.x,o=t.center.y,c=t.center.z,l=t.radius,u=e.instanceMatrix.array,d=i.spheresCpu,f=Math.sqrt(Math.max(a[0]*a[0]+a[1]*a[1]+a[2]*a[2],a[4]*a[4]+a[5]*a[5]+a[6]*a[6],a[8]*a[8]+a[9]*a[9]+a[10]*a[10]));for(let t=0;t<e.count;t++){let e=t*16,n=u[e],i=u[e+1],s=u[e+2],p=u[e+4],m=u[e+5],h=u[e+6],g=u[e+8],_=u[e+9],v=u[e+10],y=n*r+p*o+g*c+u[e+12],b=i*r+m*o+_*c+u[e+13],x=s*r+h*o+v*c+u[e+14],S=t*4;d[S]=a[0]*y+a[4]*b+a[8]*x+a[12],d[S+1]=a[1]*y+a[5]*b+a[9]*x+a[13],d[S+2]=a[2]*y+a[6]*b+a[10]*x+a[14];let C=Math.sqrt(Math.max(n*n+i*i+s*s,p*p+m*m+h*h,g*g+_*_+v*v));d[S+3]=l*C*f+.5}n.queue.writeBuffer(i.sphereBuf,0,d,0,e.count*4),s[0]=a[0],s[1]=a[1],s[2]=a[2],s[3]=a[4],s[4]=a[5],s[5]=a[6],s[6]=a[8],s[7]=a[9],s[8]=a[10],s[9]=a[12],s[10]=a[13],s[11]=a[14],i.worldMatValid=!0}if(e.instanceColor&&i.colVer!==e.instanceColor.version){let t=e.instanceColor.array,r=i.colsCpu;for(let n=0;n<e.count;n++)r[n*4]=t[n*3],r[n*4+1]=t[n*3+1],r[n*4+2]=t[n*3+2],r[n*4+3]=1;n.queue.writeBuffer(i.colBuf,0,r,0,e.count*4),i.colVer=e.instanceColor.version}return i}ensureShadowTargets(e,t){if(this.shadowArrayTex&&this.shadowTexSize===e&&this.shadowLayers===t)return;this.shadowArrayTex&&this.shadowArrayTex.destroy();let n=this.device.createTexture({size:[e,e,t],format:`depth24plus`,usage:z.RENDER_ATTACHMENT|z.TEXTURE_BINDING});this.shadowArrayTex=n,this.shadowArrayView=n.createView({dimension:`2d-array`,baseArrayLayer:0,arrayLayerCount:t}),this.shadowLayerViews=[];for(let e=0;e<t;e++)this.shadowLayerViews.push(n.createView({dimension:`2d`,baseArrayLayer:e,arrayLayerCount:1}));this.shadowTexSize=e,this.shadowLayers=t}freeRenderTargets(){this.msaaColorTex&&(this.msaaColorTex.destroy(),this.msaaColorTex=null,this.msaaColorView=null),this.depthTex&&(this.depthTex.destroy(),this.depthTex=null,this.depthView=null),this.sceneColorTex&&(this.sceneColorTex.destroy(),this.sceneColorTex=null,this.sceneColorView=null),this.aoTex&&(this.aoTex.destroy(),this.aoTex=null,this.aoSampleView=null,this.aoStorageView=null),this.bloomTexA&&(this.bloomTexA.destroy(),this.bloomTexA=null,this.bloomViewA=null),this.bloomTexB&&(this.bloomTexB.destroy(),this.bloomTexB=null,this.bloomViewB=null),this.ssaoBg=this.bloomExtBg=this.bloomBlurHBg=this.bloomBlurVBg=this.compBg=null,this.tgtW=this.tgtH=this.tgtAoW=this.tgtAoH=0}ensureRenderTargets(e,t,n,r){let i=n&&r>0?Math.max(1,Math.round(e*r)):0,a=n&&r>0?Math.max(1,Math.round(t*r)):0,o=this.msaaSamples;if(this.depthTex&&this.tgtW===e&&this.tgtH===t&&this.tgtHdr===n&&this.tgtMsaa===o&&this.tgtAoW===i&&this.tgtAoH===a)return;this.freeRenderTargets();let s=this.device,c=n?this.hdrFormat:this.canvasFormat;if(o>1&&(this.msaaColorTex=s.createTexture({size:[e,t],sampleCount:o,format:c,usage:z.RENDER_ATTACHMENT}),this.msaaColorView=this.msaaColorTex.createView()),this.depthTex=s.createTexture({size:[e,t],sampleCount:o,format:`depth24plus`,usage:z.RENDER_ATTACHMENT|(i>0?z.TEXTURE_BINDING:0)}),this.depthView=this.depthTex.createView(),n){this.sceneColorTex=s.createTexture({size:[e,t],format:this.hdrFormat,usage:z.RENDER_ATTACHMENT|z.TEXTURE_BINDING}),this.sceneColorView=this.sceneColorTex.createView(),i>0&&a>0&&(this.aoTex=s.createTexture({size:[i,a],format:`rgba8unorm`,usage:z.STORAGE_BINDING|z.TEXTURE_BINDING}),this.aoSampleView=this.aoTex.createView(),this.aoStorageView=this.aoTex.createView(),this.ssaoBg=s.createBindGroup({layout:o>1?this.ssaoMsaaBgl:this.ssaoSingleBgl,entries:[{binding:0,resource:{buffer:this.ssaoUniformBuf}},{binding:1,resource:this.depthView},{binding:2,resource:this.aoStorageView}]}));let n=Math.max(1,e>>2),r=Math.max(1,t>>2);this.bloomTexA=s.createTexture({size:[n,r],format:`rgba16float`,usage:z.STORAGE_BINDING|z.TEXTURE_BINDING}),this.bloomViewA=this.bloomTexA.createView(),this.bloomTexB=s.createTexture({size:[n,r],format:`rgba16float`,usage:z.STORAGE_BINDING|z.TEXTURE_BINDING}),this.bloomViewB=this.bloomTexB.createView(),this.bloomExtBg=s.createBindGroup({layout:this.bloomBgl,entries:[{binding:0,resource:{buffer:this.bloomExtUniformBuf,offset:0,size:16}},{binding:1,resource:this.sceneColorView},{binding:2,resource:this.sampClampLin},{binding:3,resource:this.bloomViewA}]}),this.bloomBlurHBg=s.createBindGroup({layout:this.bloomBgl,entries:[{binding:0,resource:{buffer:this.bloomBlurUniformBuf,offset:0,size:16}},{binding:1,resource:this.bloomViewA},{binding:2,resource:this.sampClampLin},{binding:3,resource:this.bloomViewB}]}),this.bloomBlurVBg=s.createBindGroup({layout:this.bloomBgl,entries:[{binding:0,resource:{buffer:this.bloomBlurUniformBuf,offset:0,size:16}},{binding:1,resource:this.bloomViewB},{binding:2,resource:this.sampClampLin},{binding:3,resource:this.bloomViewA}]}),this.compBg=s.createBindGroup({layout:this.compBgl,entries:[{binding:0,resource:{buffer:this.compUniformBuf}},{binding:1,resource:this.sceneColorView},{binding:2,resource:this.bloomViewA},{binding:3,resource:this.aoSampleView??this.whiteView},{binding:4,resource:this.sampClampLin}]})}this.tgtW=e,this.tgtH=t,this.tgtHdr=n,this.tgtMsaa=o,this.tgtAoW=i,this.tgtAoH=a}rebuildSceneLists(e){this.flatMeshes.length=0,this.flatPoints.length=0,this.flatLines.length=0,this.flatSky=null,this.sunLight=null,this.hemiLight=null,this.spotLight=null,this.pointLight=null,e.traverse(e=>{if(e instanceof xe)this.sunLight||=e;else if(e instanceof Se)this.hemiLight||=e;else if(e instanceof Ce)this.spotLight||=e;else if(e instanceof we)this.pointLight||=e;else if(e instanceof ve)this.flatPoints.push(e);else if(e instanceof ye)this.flatLines.push(e);else if(e instanceof L){let t=e.material;!Array.isArray(t)&&t.isShaderMaterial&&e.renderOrder<0?this.flatSky=e:this.flatMeshes.push(e)}}),this.cachedSceneId=e.id,this.cachedStructVer=e._structureVersion}allocDrawItem(e,t,n,r,i,a,o,s,c,l,u,d,f){let p=this.drawPool[this.poolIdx],m=(e.renderOrder+100)*1e9+o*1e7+n.id*1e3+(t.id&1023);return p?(p.obj=e,p.geo=t,p.mat=n,p.start=r,p.count=i,p.mode=a,p.modeId=o,p.sortKey=m,p.depth=s,p.drawIdx=c,p.sx=l,p.sy=u,p.sz=d,p.sr=f):(p={obj:e,geo:t,mat:n,start:r,count:i,mode:a,modeId:o,sortKey:m,depth:s,drawIdx:c,sx:l,sy:u,sz:d,sr:f},this.drawPool.push(p)),this.poolIdx++,p}buildLightViewMatrix(e,t,n,r){let i=G.x,a=G.y,o=G.z,s=K.x,c=K.y,l=K.z,u=W.x,d=W.y,f=W.z;e[0]=i,e[4]=a,e[8]=o,e[12]=-(i*t+a*n+o*r),e[1]=s,e[5]=c,e[9]=l,e[13]=-(s*t+c*n+l*r),e[2]=u,e[6]=d,e[10]=f,e[14]=-(u*t+d*n+f*r),e[3]=0,e[7]=0,e[11]=0,e[15]=1}computeShadowCascades(e){let t=this.sunLight;if(!this.shadowMap.enabled||!this.shadowConfig.enabled||!t||t.intensity<.01)return 0;let n=t.matrixWorld.elements,r=t.target.matrixWorld.elements;W.set(n[12]-r[12],n[13]-r[13],n[14]-r[14]).normalize(),W.lengthSq()<1e-4&&W.set(.3,.9,.2).normalize();let i=Math.abs(W.y)>.98?Zt:Xt;G.crossVectors(i,W).normalize(),K.crossVectors(W,G).normalize();let a=this.shadowConfig.cascades,o=this.shadowConfig.mapSize;if(!a||a.length===0){let e=t.shadow.camera,n=Math.max(Math.abs(e.right),Math.abs(e.top),75),i=n*2/o,a=r[12],s=r[13],c=r[14];this.shadowFocusX=a,this.shadowFocusZ=c,this.shadowLowRange2=(n*1.45)**2;let l=G.x*a+G.y*s+G.z*c,u=K.x*a+K.y*s+K.z*c,d=Math.round(l/i)*i-l,f=Math.round(u/i)*i-u,p=a+W.x*240,m=s+W.y*240,h=c+W.z*240;return this.buildLightViewMatrix(Gt,p,m,h),Yt.makeOrthographic(d-n,d+n,f+n,f-n,1,560),Kt.set(Yt.elements),_(qt,Kt,Gt),x(qt,Wt[0]),ln(this.shadowMatsZo,qt,0),this.cascadeSplits[0]=n*1.15,this.cascadeBiases[0]=Math.max(.04,i*1.2),this.cascadeDepthBiases[0]=(.03+i*1.5)/559,1}let s=Math.min(a.length,4),c=e,l=(c.fov||62)*Math.PI/180,u=Math.tan(l*.5),d=c.aspect||this.cssW/Math.max(1,this.cssH),f=e.matrixWorld.elements,p=e.near;for(let e=0;e<s;e++){let t=a[e],n=p;p=t,this.cascadeSplits[e]=t;let r=n*u,i=r*d,s=t*u,c=s*d;$t[0]=-i,$t[1]=i,$t[2]=-i,$t[3]=i,$t[4]=-c,$t[5]=c,$t[6]=-c,$t[7]=c,en[0]=-r,en[1]=-r,en[2]=r,en[3]=r,en[4]=-s,en[5]=-s,en[6]=s,en[7]=s,tn[0]=-n,tn[1]=-n,tn[2]=-n,tn[3]=-n,tn[4]=-t,tn[5]=-t,tn[6]=-t,tn[7]=-t;let l=0,m=0,h=0;for(let e=0;e<8;e++){let t=$t[e],n=en[e],r=tn[e],i=f[0]*t+f[4]*n+f[8]*r+f[12],a=f[1]*t+f[5]*n+f[9]*r+f[13],o=f[2]*t+f[6]*n+f[10]*r+f[14];nn[e]=i,rn[e]=a,an[e]=o,l+=i,m+=a,h+=o}l*=.125,m*=.125,h*=.125;let g=0;for(let e=0;e<8;e++){let t=Math.hypot(nn[e]-l,rn[e]-m,an[e]-h);t>g&&(g=t)}g=Math.ceil(g*2)*.5;let v=g*2/o,y=G.x*l+G.y*m+G.z*h,b=K.x*l+K.y*m+K.z*h,S=Math.round(y/v)*v-y,C=Math.round(b/v)*v-b,w=l+W.x*(g+420),T=m+W.y*(g+420),E=h+W.z*(g+420),D=g*2+650;this.buildLightViewMatrix(Gt,w,T,E),Yt.makeOrthographic(S-g,S+g,C+g,C-g,1,D),Kt.set(Yt.elements),_(qt,Kt,Gt),x(qt,Wt[e]),ln(this.shadowMatsZo,qt,e*16),this.cascadeBiases[e]=Math.max(.02,v*1.2),this.cascadeDepthBiases[e]=(.03+v*1.5)/(D-1)}return s}ensureDrawCapacity(e){if(e<=this.drawStorageCap)return;for(;this.drawStorageCap<e;)this.drawStorageCap*=2;this.drawStorageBuf.destroy(),this.drawStorageBuf=this.device.createBuffer({size:this.drawStorageCap*Ft,usage:R.STORAGE|R.COPY_DST});let t=new ArrayBuffer(this.drawStorageCap*Ft);new Uint8Array(t).set(new Uint8Array(this.drawRawBuf)),this.drawRawBuf=t,this.drawF32=new Float32Array(this.drawRawBuf),this.drawU32=new Uint32Array(this.drawRawBuf),this.rebuildDrawBoneBg()}ensureBoneCapacity(e){if(e<=this.boneStorageCap)return;for(;this.boneStorageCap<e;)this.boneStorageCap*=2;this.boneStorageBuf.destroy(),this.boneStorageBuf=this.device.createBuffer({size:this.boneStorageCap*64,usage:R.STORAGE|R.COPY_DST});let t=new Float32Array(this.boneStorageCap*16);t.set(this.boneCpu),this.boneCpu=t,this.rebuildDrawBoneBg()}ensureCullCapacity(e){if(!(e<=this.cullParamsCap)){for(;this.cullParamsCap<e;)this.cullParamsCap*=2;this.cullParamsBuf.destroy(),this.cullParamsBuf=this.device.createBuffer({size:this.cullParamsCap*this.uAlign,usage:R.UNIFORM|R.COPY_DST}),this.cullParamsCpu=new ArrayBuffer(this.cullParamsCap*this.uAlign),this.cullParamsF32=new Float32Array(this.cullParamsCpu),this.cullParamsU32=new Uint32Array(this.cullParamsCpu);for(let e of this.instCache.values())e.cullBg=this.device.createBindGroup({layout:this.cullBgl,entries:[{binding:0,resource:{buffer:this.cullParamsBuf,offset:0,size:112}},{binding:1,resource:{buffer:e.sphereBuf}},{binding:2,resource:{buffer:e.visBuf}},{binding:3,resource:{buffer:e.indirectBuf}}]})}}writeDrawData(e,t,n,r,i,a){this.ensureDrawCapacity(e+1);let o=this.drawF32,s=this.drawU32,c=e*Pt,l=t.matrixWorld.elements;for(let e=0;e<16;e++)o[c+e]=l[e];if(o[c+16]=n.color.r,o[c+17]=n.color.g,o[c+18]=n.color.b,o[c+19]=n.opacity,o[c+20]=n.emissive.r*n.emissiveIntensity,o[c+21]=n.emissive.g*n.emissiveIntensity,o[c+22]=n.emissive.b*n.emissiveIntensity,o[c+23]=n.alphaTest,o[c+24]=n.roughness,o[c+25]=n.metalness,o[c+26]=n.clearcoat,o[c+27]=n.clearcoatRoughness,o[c+28]=n.bumpScale,o[c+29]=n.aoMapIntensity,o[c+30]=n.envMapIntensity,o[c+31]=0,n.map?(o[c+32]=n.map.repeat.x,o[c+33]=n.map.repeat.y,o[c+34]=n.map.offset.x,o[c+35]=n.map.offset.y):(o[c+32]=1,o[c+33]=1,o[c+34]=0,o[c+35]=0),n.personOutfit){let e=n.personOutfit;o[c+36]=e.top.x,o[c+37]=e.top.y,o[c+38]=e.top.z,o[c+39]=e.top.w,o[c+40]=e.bottom.x,o[c+41]=e.bottom.y,o[c+42]=e.bottom.z,o[c+43]=e.bottom.w,o[c+44]=e.ref.x,o[c+45]=e.ref.y}else o[c+36]=0,o[c+37]=0,o[c+38]=0,o[c+39]=0,o[c+40]=0,o[c+41]=0,o[c+42]=0,o[c+43]=0,o[c+44]=1,o[c+45]=1;let u=0;(n.vertexColors||r)&&(u|=1),n.carPaintShell&&(u|=2),n.personOutfit&&(u|=4),(n.roughnessMap||n.metalnessMap||n.clearcoatMap)&&(u|=8),n.bumpMap&&(u|=16),n.aoMap&&(u|=32),(n.bumpMap&&n.bumpMap.channel===1||n.aoMap&&n.aoMap.channel===1)&&(u|=Pe),n.flatShading&&(u|=64),n.fog&&(u|=128),t.receiveShadow&&(u|=256),n.isMeshBasicMaterial&&(u|=512),i&&(u|=Ne),n.emissiveMap&&(u|=Fe),n.alphaToCoverage&&this.msaaSamples>1&&(u|=Ie),s[c+46]=u>>>0,s[c+47]=a>>>0}render(e,t){if(this.deviceLost||this.fbW<=0||this.fbH<=0)return;let n=this.device,r=n.queue;this.info.render.calls=0,this.info.render.triangles=0,e.updateMatrixWorld(!1),t.updateMatrixWorld(!1),(this.cachedSceneId!==e.id||this.cachedStructVer!==e._structureVersion)&&this.rebuildSceneLists(e),_(Vt,t.projectionMatrix.elements,t.matrixWorldInverse.elements),x(Vt,Ut),ln(Ht,Vt);let i=t.matrixWorld.elements,a=i[12],o=i[13],s=i[14];if(this.flatSky&&this.flatSky.material instanceof se){let e=this.flatSky.material.uniforms,t=e.top?.value,n=e.horizon?.value;t&&(this.skyTop[0]=t.r,this.skyTop[1]=t.g,this.skyTop[2]=t.b),n&&(this.skyHor[0]=n.r,this.skyHor[1]=n.g,this.skyHor[2]=n.b)}let c=this.postConfig.enabled,l=!c,u=this.computeShadowCascades(t),d=u>1?(this.cascadeSplits[u-2]*1.15)**2:this.shadowLowRange2;this.ensureRenderTargets(this.fbW,this.fbH,c,this.postConfig.aoScale),u>0?(this.ensureShadowTargets(this.shadowConfig.mapSize,u),this.rebuildSceneBg(this.shadowArrayView)):this.rebuildSceneBg(this.dummyShadowView),this.opaqueQueue.length=0,this.transparentQueue.length=0,this.shadowQueue.length=0,this.poolIdx=0,this.cullJobs.length=0;let f=this.activeInstsSet;f.clear();let p=0,m=0,h=this.flatMeshes;for(let e=0;e<h.length;e++){let t=h[e];if(!cn(t))continue;let n=t.geometry;if(!n.attributes.position||n.attributes.position.count===0)continue;let i=t.isInstancedMesh===!0;if(i&&t.count<=0)continue;let c=t.isSkinnedMesh===!0&&!!(n.attributes.skinIndex&&n.attributes.skinWeight),g=i?`instanced`:c?`skinned`:`static`,_=i?1:c?2:0,v=t.matrixWorld.elements,b=v[12],x=v[13],C=v[14],w=1e9,T=!0;if(t.frustumCulled){let e=t.boundingSphere??n.boundingSphere??n.computeBoundingSphere();b=v[0]*e.center.x+v[4]*e.center.y+v[8]*e.center.z+v[12],x=v[1]*e.center.x+v[5]*e.center.y+v[9]*e.center.z+v[13],C=v[2]*e.center.x+v[6]*e.center.y+v[10]*e.center.z+v[14];let r=v[0]*v[0]+v[1]*v[1]+v[2]*v[2],i=v[4]*v[4]+v[5]*v[5]+v[6]*v[6],a=v[8]*v[8]+v[9]*v[9]+v[10]*v[10];w=e.radius*Math.sqrt(Math.max(r,i,a)),T=S(Ut,b,x,C,w)}let E=(b-a)**2+(x-o)**2+(C-s)**2,D=!c||(u===1?(b-this.shadowFocusX)**2+(C-this.shadowFocusZ)**2<this.shadowLowRange2:E<d*1.4),O=u>0&&t.castShadow&&D;if(!T&&!O)continue;let k=0;if(c){let e=t;if(e.skeleton){y(Jt,v),e._hasNonIdentityBind?e.skeleton.update(Jt,e.bindMatrix.elements,e.bindMatrixInverse.elements):e.skeleton.update(Jt);let t=Math.min(e.skeleton.bones.length,24);this.ensureBoneCapacity(m+t),this.boneCpu.set(e.skeleton.boneMatrices.subarray(0,t*16),m*16),k=m,m+=t}}let A=Array.isArray(t.material)?t.material:null,j=n.groups,M=i&&t.instanceColor!==null,N=(e,a,o)=>{if(!e||!e.visible||o<=0)return;let s=p++;if(this.writeDrawData(s,t,e,M,l,k),this.getMaterialBindGroup(e),i){let i=this.syncGeometry(n),a=this.syncInstanced(t,i);if(!f.has(a)){f.add(a);let t=this.uAlign/4,n=a.slotCpu;for(let e=0;e<=u;e++){let r=e*t;n[r]=s,n[r+1]=e*a.total,n[r+2]=+!!M,n[r+3]=0}if(r.writeBuffer(a.slotUniformBuf,0,n,0,(u+1)*t),T&&this.cullJobs.push({inst:a,slot:0,planes:Ut}),O&&!e.transparent)for(let e=0;e<u;e++)this.cullJobs.push({inst:a,slot:1+e,planes:Wt[e]})}}if(T){let r=this.allocDrawItem(t,n,e,a,o,g,_,E,s,b,x,C,w);e.transparent?this.transparentQueue.push(r):this.opaqueQueue.push(r)}O&&!e.transparent&&this.shadowQueue.push(this.allocDrawItem(t,n,e,a,o,g,_,E,s,b,x,C,w))};if(A&&j.length>0)for(let e=0;e<j.length;e++){let t=j[e];N(A[t.materialIndex],t.start,t.count)}else N(A?A[0]:t.material,0,n.index?n.index.count:n.attributes.position.count)}if(this.opaqueQueue.sort(on),this.transparentQueue.sort(sn),u>0&&this.shadowQueue.sort(on),this.uploadSceneUniforms(e,t,u),p>0&&r.writeBuffer(this.drawStorageBuf,0,this.drawRawBuf,0,p*Ft),m>0&&r.writeBuffer(this.boneStorageBuf,0,this.boneCpu,0,m*16),u>0)for(let e=0;e<u;e++)r.writeBuffer(this.shadowPassUniformBuf,e*this.uAlign,this.shadowMatsZo,e*16,16);if(this.cullJobs.length>0){this.ensureCullCapacity(this.cullJobs.length);let e=this.uAlign/4;for(let t=0;t<this.cullJobs.length;t++){let n=this.cullJobs[t],r=t*e,i=n.planes;for(let e=0;e<24;e++)this.cullParamsF32[r+e]=i[e];this.cullParamsU32[r+24]=n.inst.total,this.cullParamsU32[r+25]=n.slot,this.cullParamsU32[r+26]=n.slot*n.inst.total,this.cullParamsU32[r+27]=0}r.writeBuffer(this.cullParamsBuf,0,this.cullParamsCpu,0,this.cullJobs.length*this.uAlign)}let g=!!(this.flatSky&&cn(this.flatSky));g&&this.uploadSkyUniforms(this.flatSky,l);let v=this.prepareLines(l),b=this.preparePoints(t,l);this.flushPendingMipmaps();let C=n.createCommandEncoder();if(this.cullJobs.length>0){for(let e of f)C.copyBufferToBuffer(e.indirectTemplate,0,e.indirectBuf,0,100);let e=C.beginComputePass();e.setPipeline(this.cullPipe);for(let t=0;t<this.cullJobs.length;t++){let n=this.cullJobs[t];e.setBindGroup(0,n.inst.cullBg,[t*this.uAlign]),e.dispatchWorkgroups(Math.ceil(n.inst.total/64))}e.end()}u>0&&this.encodeShadowPasses(C,u,d);let w=this.ctx.getCurrentTexture().createView(),T=c?this.sceneColorView:w,E=this.msaaSamples>1?{view:this.msaaColorView,resolveTarget:T,loadOp:`clear`,storeOp:`discard`,clearValue:{r:.5,g:.7,b:.9,a:1}}:{view:T,loadOp:`clear`,storeOp:`store`,clearValue:{r:.5,g:.7,b:.9,a:1}},D=C.beginRenderPass({colorAttachments:[E],depthStencilAttachment:{view:this.depthView,depthLoadOp:`clear`,depthStoreOp:c&&this.tgtAoW>0?`store`:`discard`,depthClearValue:1}});g&&this.encodeSky(D,this.flatSky,c),D.setBindGroup(0,this.sceneBg),D.setBindGroup(1,this.drawBoneBg),this.encodeMeshQueue(D,this.opaqueQueue,c),this.encodeMeshQueue(D,this.transparentQueue,c),v>0&&this.encodeLines(D,c),b>0&&this.encodePoints(D,c),D.end(),c&&this.encodePostProcess(C,t,w),r.submit([C.finish()])}uploadSceneUniforms(e,t,n){let r=this.sceneUniformCpu,i=t.matrixWorld.elements,a=this.sunLight,o=this.hemiLight,s=this.spotLight,c=this.pointLight,l=e.fog;r.set(Ht,0),r.set(t.matrixWorldInverse.elements,16);let u=this.postConfig.reflections?e.environmentIntensity*1.25:0;if(r[32]=i[12],r[33]=i[13],r[34]=i[14],r[35]=this.toneMappingExposure,a){let e=a.matrixWorld.elements,t=a.target.matrixWorld.elements;W.set(e[12]-t[12],e[13]-t[13],e[14]-t[14]).normalize(),r[40]=a.color.r*a.intensity,r[41]=a.color.g*a.intensity,r[42]=a.color.b*a.intensity}else W.set(.3,.9,.2).normalize(),r[40]=2.5,r[41]=2.4,r[42]=2.2;r[36]=W.x,r[37]=W.y,r[38]=W.z,r[39]=u,r[43]=n,o?(r[44]=o.color.r*o.intensity,r[45]=o.color.g*o.intensity,r[46]=o.color.b*o.intensity,r[48]=o.groundColor.r*o.intensity,r[49]=o.groundColor.g*o.intensity,r[50]=o.groundColor.b*o.intensity):(r[44]=.8,r[45]=.9,r[46]=1,r[48]=.5,r[49]=.48,r[50]=.45),r[47]=l?l.far:2e6,r[51]=this.pixelRatio,r[52]=this.skyTop[0],r[53]=this.skyTop[1],r[54]=this.skyTop[2],r[55]=this.fbW,r[56]=this.skyHor[0],r[57]=this.skyHor[1],r[58]=this.skyHor[2],r[59]=this.fbH,l?(r[60]=l.color.r,r[61]=l.color.g,r[62]=l.color.b,r[63]=l.near):(r[60]=.7,r[61]=.8,r[62]=.9,r[63]=1e6);let d=2;if(s&&s.visible&&s.intensity>.01){let e=s.matrixWorld.elements,t=s.target.matrixWorld.elements,n=e[12],i=e[13],a=e[14];Qt.set(t[12]-n,t[13]-i,t[14]-a).normalize(),r[64]=n,r[65]=i,r[66]=a,r[67]=s.distance>0?s.distance:70,r[68]=Qt.x,r[69]=Qt.y,r[70]=Qt.z,r[71]=Math.cos(s.angle),r[72]=s.color.r*s.intensity,r[73]=s.color.g*s.intensity,r[74]=s.color.b*s.intensity,r[75]=Math.cos(s.angle*(1-s.penumbra)),d=s.decay??2}else r.fill(0,64,76),r[71]=1,r[75]=1;if(c&&c.visible&&c.intensity>.01){let e=c.matrixWorld.elements;r[76]=e[12],r[77]=e[13],r[78]=e[14],r[79]=c.distance>0?c.distance:60,r[80]=c.color.r*c.intensity,r[81]=c.color.g*c.intensity,r[82]=c.color.b*c.intensity,r[83]=c.decay??1.6}else r.fill(0,76,84),r[83]=1.6;r[84]=d,r[85]=this.shadowTexSize||1024,r[86]=0,r[87]=0,r.set(this.cascadeSplits,88),r.set(this.cascadeBiases,92),r.set(this.cascadeDepthBiases,96),r.set(this.shadowMatsZo,100),this.device.queue.writeBuffer(this.sceneUniformBuf,0,r)}encodeShadowPasses(e,t,n){let r=this.shadowQueue;for(let i=0;i<t;i++){let a=e.beginRenderPass({colorAttachments:[],depthStencilAttachment:{view:this.shadowLayerViews[i],depthLoadOp:`clear`,depthStoreOp:`store`,depthClearValue:1}});a.setBindGroup(0,this.shadowPassBg,[i*this.uAlign]),a.setBindGroup(1,this.drawBoneBg);let o=Wt[i],s=t>1&&i===t-1,c=null,l=-1;for(let e=0;e<r.length;e++){let t=r[e];if(s&&t.mode===`skinned`&&t.depth>=n||t.obj.frustumCulled&&!S(o,t.sx,t.sy,t.sz,t.sr))continue;let u=this.getShadowPipeline(t.mode,t.modeId,t.mat.side===2?2:0);c!==u&&(a.setPipeline(u),c=u),l!==t.mat.id&&(a.setBindGroup(2,this.getMaterialBindGroup(t.mat)),l=t.mat.id);let d=this.syncGeometry(t.geo);if(a.setVertexBuffer(0,d.vbuf),t.mode===`skinned`&&d.skinBuf&&a.setVertexBuffer(1,d.skinBuf),d.ibuf&&a.setIndexBuffer(d.ibuf,d.indexFormat),t.mode===`instanced`){let e=this.instCache.get(t.obj.id);a.setBindGroup(3,e.renderBg,[(1+i)*this.uAlign]),e.isIndexed?a.drawIndexedIndirect(e.indirectBuf,(1+i)*20):a.drawIndirect(e.indirectBuf,(1+i)*20),this.info.render.calls++,this.info.render.triangles+=(t.count/3|0)*(e.total*.4|0)}else d.ibuf?a.drawIndexed(t.count,1,t.start,0,t.drawIdx):a.draw(t.count,1,t.start,t.drawIdx),this.info.render.calls++,this.info.render.triangles+=t.count/3|0}a.end()}}encodeMeshQueue(e,t,n){let r=this.msaaSamples,i=null,a=-1;for(let o=0;o<t.length;o++){let s=t[o],c=s.mat,l=c.transparent?c.blending===2?2:1:0,u=+!!c.polygonOffset,d=this.getPbrPipeline(s.mode,s.modeId,c.side,l,c.depthWrite,u,c.alphaToCoverage,r,n);i!==d&&(e.setPipeline(d),i=d),a!==c.id&&(e.setBindGroup(2,this.getMaterialBindGroup(c)),a=c.id);let f=this.syncGeometry(s.geo);if(e.setVertexBuffer(0,f.vbuf),s.mode===`skinned`&&f.skinBuf&&e.setVertexBuffer(1,f.skinBuf),f.ibuf&&e.setIndexBuffer(f.ibuf,f.indexFormat),s.mode===`instanced`){let t=this.instCache.get(s.obj.id);e.setBindGroup(3,t.renderBg,[0]),t.isIndexed?e.drawIndexedIndirect(t.indirectBuf,0):e.drawIndirect(t.indirectBuf,0),this.info.render.calls++,this.info.render.triangles+=(s.count/3|0)*(t.total*.4|0)}else f.ibuf?e.drawIndexed(s.count,1,s.start,0,s.drawIdx):e.draw(s.count,1,s.start,s.drawIdx),this.info.render.calls++,this.info.render.triangles+=s.count/3|0}}uploadSkyUniforms(e,t){let n=this.skyUniformCpu,r=e.material.uniforms;n.set(Ht,0),n.set(e.matrixWorld.elements,16);let i=e=>r[e]?.value,a=e=>r[e]?.value,o=e=>r[e]?.value??0,s=i(`top`),c=i(`horizon`),l=a(`sunDir`),u=i(`sunColor`),d=i(`cloudColor`);n[32]=s?.r??.2,n[33]=s?.g??.45,n[34]=s?.b??.8,n[35]=o(`stars`),n[36]=c?.r??.7,n[37]=c?.g??.85,n[38]=c?.b??.94,n[39]=o(`time`),n[40]=l?.x??.3,n[41]=l?.y??.9,n[42]=l?.z??.2,n[43]=o(`cover`),n[44]=u?.r??1,n[45]=u?.g??.95,n[46]=u?.b??.85,n[47]=o(`moon`),n[48]=d?.r??1,n[49]=d?.g??1,n[50]=d?.b??1,n[51]=this.toneMappingExposure,n[52]=+!!t,n[53]=0,n[54]=0,n[55]=0,this.device.queue.writeBuffer(this.skyUniformBuf,0,n)}encodeSky(e,t,n){let r=this.syncGeometry(t.geometry);e.setPipeline(this.getSkyPipeline(this.msaaSamples,n)),e.setBindGroup(0,this.skyBg),e.setVertexBuffer(0,r.vbuf),r.ibuf?(e.setIndexBuffer(r.ibuf,r.indexFormat),e.drawIndexed(r.indexCount)):e.draw(r.vertexCount),this.info.render.calls++,this.info.render.triangles+=(r.indexCount||r.vertexCount)/3|0}prepareLines(e){let t=0,n=this.uAlign/4;for(let r=0;r<this.flatLines.length&&t<Bt;r++){let i=this.flatLines[r];if(!cn(i))continue;let a=i.geometry.attributes.position;if(!a||a.count===0)continue;let o=this.linesCache.get(i.id);if(!o||o.cap<a.count){o&&o.buf.destroy();let e=Math.max(a.count,64);o={buf:this.device.createBuffer({size:e*12,usage:R.VERTEX|R.COPY_DST}),cap:e,posVer:-1,count:0},this.linesCache.set(i.id,o)}o.posVer!==a.version&&(this.device.queue.writeBuffer(o.buf,0,a.array,0,a.count*3),o.posVer=a.version,o.count=a.count);let s=t*n,c=this.linesUniformCpu;c.set(Ht,s),c.set(i.matrixWorld.elements,s+16),c[s+32]=i.material.color.r,c[s+33]=i.material.color.g,c[s+34]=i.material.color.b,c[s+35]=i.material.opacity,c[s+36]=+!!e,c[s+37]=this.toneMappingExposure,c[s+38]=0,c[s+39]=0,t++}return t>0&&this.device.queue.writeBuffer(this.linesUniformBuf,0,this.linesUniformCpu,0,t*n),t}encodeLines(e,t){let n=0;for(let r=0;r<this.flatLines.length&&n<Bt;r++){let i=this.flatLines[r];if(!cn(i))continue;let a=this.linesCache.get(i.id);if(!a||a.count===0)continue;let o=i.material.transparent?i.material.blending===2?2:1:0;e.setPipeline(this.getLinesPipeline(o,this.msaaSamples,t)),e.setBindGroup(0,this.linesBg,[n*this.uAlign]),e.setVertexBuffer(0,a.buf),e.draw(a.count),this.info.render.calls++,n++}}preparePoints(e,t){let n=0,r=this.uAlign/4;for(let i=0;i<this.flatPoints.length&&n<zt;i++){let a=this.flatPoints[i];if(!cn(a))continue;let o=a.geometry.attributes.position;if(!o||o.count===0)continue;let s=a.geometry.attributes.color,c=a.geometry.attributes.size,l=a.geometry.attributes.alpha,u=this.pointsCache.get(a.id);if(!u||u.cap<o.count){u&&u.buf.destroy();let e=Math.max(o.count,64);u={buf:this.device.createBuffer({size:e*32,usage:R.VERTEX|R.COPY_DST}),cap:e,posVer:-1,colVer:-1,sizeVer:-1,alphaVer:-1,count:0,scratch:new Float32Array(e*8)},this.pointsCache.set(a.id,u)}let d=o.version,f=s?.version??0,p=c?.version??0,m=l?.version??0;if(u.posVer!==d||u.colVer!==f||u.sizeVer!==p||u.alphaVer!==m){let e=o.array,t=s?.array,n=c?.array,r=l?.array,i=u.scratch;for(let a=0;a<o.count;a++){let o=a*8,s=a*3;i[o]=e[s],i[o+1]=e[s+1],i[o+2]=e[s+2],i[o+3]=n?n[a]:1,i[o+4]=t?t[s]:1,i[o+5]=t?t[s+1]:1,i[o+6]=t?t[s+2]:1,i[o+7]=r?r[a]:1}this.device.queue.writeBuffer(u.buf,0,i,0,o.count*8),u.posVer=d,u.colVer=f,u.sizeVer=p,u.alphaVer=m,u.count=o.count}let h=n*r,g=this.pointsUniformCpu;g.set(Ht,h),g.set(e.matrixWorldInverse.elements,h+16),g.set(a.matrixWorld.elements,h+32),g[h+48]=this.pixelRatio,g[h+49]=1/this.fbW,g[h+50]=1/this.fbH,g[h+51]=this.toneMappingExposure,g[h+52]=+!!t,g[h+53]=0,g[h+54]=0,g[h+55]=0,n++}return n>0&&this.device.queue.writeBuffer(this.pointsUniformBuf,0,this.pointsUniformCpu,0,n*r),n}encodePoints(e,t){let n=0;for(let r=0;r<this.flatPoints.length&&n<zt;r++){let i=this.flatPoints[r];if(!cn(i))continue;let a=this.pointsCache.get(i.id);if(!a||a.count===0)continue;let o=i.material.transparent?i.material.blending===2?2:1:0;e.setPipeline(this.getPointsPipeline(o,this.msaaSamples,t)),e.setBindGroup(0,this.pointsBg,[n*this.uAlign]),e.setVertexBuffer(0,a.buf),e.draw(6,a.count),this.info.render.calls++,this.info.render.triangles+=a.count*2,n++}}encodePostProcess(e,t,n){let r=this.device.queue,i=!!(this.ssaoBg&&this.tgtAoW>0&&this.tgtAoH>0),a=Math.max(1,this.fbW>>2),o=Math.max(1,this.fbH>>2);if(i){let e=t,n=Math.tan((e.fov||62)*Math.PI/360),i=e.aspect||this.fbW/Math.max(1,this.fbH),a=this.ssaoUniformF32,o=this.ssaoUniformU32;a[0]=1/this.fbW,a[1]=1/this.fbH,a[2]=this.tgtAoW,a[3]=this.tgtAoH,a[4]=t.near,a[5]=t.far,a[6]=n*i,a[7]=n,o[8]=this.postConfig.aoScale<.7?6:8,o[9]=0,o[10]=0,o[11]=0,r.writeBuffer(this.ssaoUniformBuf,0,this.ssaoUniformRaw)}let s=this.bloomExtUniformCpu;s[0]=1/this.fbW,s[1]=1/this.fbH,s[2]=0,s[3]=0,r.writeBuffer(this.bloomExtUniformBuf,0,s);let c=this.bloomBlurUniformCpu,l=this.uAlign/4;c[0]=1.5/a,c[1]=0,c[l]=0,c[l+1]=1.5/o,r.writeBuffer(this.bloomBlurUniformBuf,0,c);let u=this.compUniformCpu;u[0]=i?1/this.tgtAoW:0,u[1]=i?1/this.tgtAoH:0,u[2]=this.postConfig.bloomStrength,u[3]=+!!i,u[4]=this.toneMappingExposure,u[5]=0,u[6]=0,u[7]=0,r.writeBuffer(this.compUniformBuf,0,u);let d=e.beginComputePass();i&&(d.setPipeline(this.msaaSamples>1?this.ssaoMsaaPipe:this.ssaoSinglePipe),d.setBindGroup(0,this.ssaoBg),d.dispatchWorkgroups(Math.ceil(this.tgtAoW/8),Math.ceil(this.tgtAoH/8)),this.info.render.calls++),d.setPipeline(this.bloomExtPipe),d.setBindGroup(0,this.bloomExtBg,[0]),d.dispatchWorkgroups(Math.ceil(a/8),Math.ceil(o/8)),this.info.render.calls++,d.setPipeline(this.bloomBlurPipe),d.setBindGroup(0,this.bloomBlurHBg,[0]),d.dispatchWorkgroups(Math.ceil(a/8),Math.ceil(o/8)),this.info.render.calls++,d.setBindGroup(0,this.bloomBlurVBg,[this.uAlign]),d.dispatchWorkgroups(Math.ceil(a/8),Math.ceil(o/8)),this.info.render.calls++,d.end();let f=e.beginRenderPass({colorAttachments:[{view:n,loadOp:`clear`,storeOp:`store`,clearValue:{r:0,g:0,b:0,a:1}}]});f.setPipeline(this.compPipe),f.setBindGroup(0,this.compBg),f.draw(3),f.end(),this.info.render.calls++}dispose(){this.freeRenderTargets(),this.shadowArrayTex&&=(this.shadowArrayTex.destroy(),null);for(let e of this.geoCache.values())this.deleteGeoGpu(e);this.geoCache.clear();for(let e of this.texCache.values())e.tex.destroy();this.texCache.clear(),this.matBgCache.clear();for(let e of this.instCache.values())this.destroyInstGpu(e);this.instCache.clear();for(let e of this.pointsCache.values())e.buf.destroy();this.pointsCache.clear();for(let e of this.linesCache.values())e.buf.destroy();this.linesCache.clear(),this.whiteTex?.destroy(),this.blackTex?.destroy(),this.clearTex?.destroy(),this.dummyShadowTex?.destroy(),this.sceneUniformBuf?.destroy(),this.drawStorageBuf?.destroy(),this.boneStorageBuf?.destroy(),this.shadowPassUniformBuf?.destroy(),this.cullParamsBuf?.destroy(),this.skyUniformBuf?.destroy(),this.pointsUniformBuf?.destroy(),this.linesUniformBuf?.destroy(),this.ssaoUniformBuf?.destroy(),this.bloomExtUniformBuf?.destroy(),this.bloomBlurUniformBuf?.destroy(),this.compUniformBuf?.destroy(),this.device.destroy()}};function mn(e){if(e?.preferredBackend&&e.preferredBackend!==`auto`)return e.preferredBackend;try{let e=new URLSearchParams(window.location.search).get(`backend`)?.toLowerCase();if(e===`webgpu`||e===`webgl2`)return e}catch{}return`auto`}async function hn(e){let t=mn(e);if(t===`webgpu`||t===`auto`&&!Ae)try{return await pn.create(e,t===`webgpu`)}catch(e){console.info(`[Engine] WebGPU unavailable, falling back to WebGL2:`,e instanceof Error?e.message:e)}return new bt(e)}var gn=()=>({rail:[],road:[],removed:[],cuts:[]}),_n=110920,vn=e=>111320*Math.cos(e.lat*Math.PI/180),yn=(e,[t,n])=>[(n-e.lon)*vn(e),(e.lat-t)*_n],bn=(e,t,n)=>[+(e.lat-n/_n).toFixed(7),+(e.lon+t/vn(e)).toFixed(7)];async function xn(){try{let e=await fetch(`edits.json`,{cache:`no-store`});if(e.ok)return{...gn(),...await e.json()}}catch{}return gn()}function Sn(e,t){let[n,r]=yn(e,t.at),i=t.length/2;return{e:t,line:t.path?.map(t=>yn(e,t))??[[n-t.dir[0]*i,r-t.dir[1]*i],[n+t.dir[0]*i,r+t.dir[1]*i]]}}function Cn(e,t,n,r,i,a){for(let{e:o,line:s}of e){let e=1/0,c=0,l=0,u=0;for(let r=1;r<s.length;r++){let[i,a]=s[r-1],o=Math.hypot(s[r][0]-i,s[r][1]-a);if(!o)continue;let d=(s[r][0]-i)/o,f=(s[r][1]-a)/o,p=(t-i)*d+(n-a)*f,m=Math.max(r===1?-1/0:0,Math.min(r===s.length-1?1/0:o,p)),h=Math.hypot(t-i-d*m,n-a-f*m);h<e&&(e=h,c=r===1&&p<0?-p:r===s.length-1&&p>o?p-o:0,l=d,u=f)}e>(o.wide||!o.path?7:1.5+.15*c)||c>100||Math.abs(r*l+i*u)<.8*(Math.hypot(r,i)||1)||(o.kind===`ground`?c<=0&&(a=0):a=c<=0&&o.height?o.height:Math.max(a,(o.height??6)-.06*Math.max(0,c)))}return a}var wn=2.5,Tn=.75,En=(e,t)=>{let n=Math.hypot(e,t)||1;return[e/n,t/n]};function Dn(e){let t=e.map(()=>[null,null]),n=new Map;e.forEach((e,t)=>{let r=e.p,i=r.length;for(let a of[0,1]){let[o,s,c,l]=a?[r[i-2],r[i-1],r[i-4],r[i-3]]:[r[0],r[1],r[2],r[3]],u=a?e.b:e.a;(n.get(u)??n.set(u,[]).get(u)).push({i:t,end:a,out:En(c-o,l-s),length:Math.hypot(c-o,l-s),main:e.k===1})}});for(let e of n.values()){let n=null;for(let t=0;t<e.length;t++)for(let r=t+1;r<e.length;r++){let i=Math.acos(Math.max(-1,Math.min(1,-(e[t].out[0]*e[r].out[0]+e[t].out[1]*e[r].out[1])))),a=i+(e[t].main&&e[r].main?0:1);i<Tn&&(!n||a<n[2])&&(n=[t,r,a])}if(!n)continue;let[r,i]=[e[n[0]],e[n[1]]],a=En(i.out[0]-r.out[0],i.out[1]-r.out[1]);for(let n of e){let e=n.out[0]*a[0]+n.out[1]*a[1];if(Math.abs(e)<Math.cos(Tn))continue;let r=Math.sign(e),i=n.end?-r:r;t[n.i][n.end]=[a[0]*i,a[1]*i]}}return e.map((e,n)=>{let r=e.p,i=r.length/2,a=e=>[r[e*2],r[e*2+1]],o=Array.from({length:i-1},(e,t)=>Math.hypot(a(t+1)[0]-a(t)[0],a(t+1)[1]-a(t)[1])),s=Array.from({length:i},(e,r)=>{let o=r>0?En(a(r)[0]-a(r-1)[0],a(r)[1]-a(r-1)[1]):null,s=r<i-1?En(a(r+1)[0]-a(r)[0],a(r+1)[1]-a(r)[1]):null;return o&&s?En(o[0]+s[0],o[1]+s[1]):t[n][+!!r]??o??s}),c=[...a(0)];for(let e=0;e<i-1;e++){let t=a(e),n=a(e+1),r=o[e],i=Math.min(r,o[e-1]??r)/3,l=Math.min(r,o[e+1]??r)/3,u=[t[0]+s[e][0]*i,t[1]+s[e][1]*i],d=[n[0]-s[e+1][0]*l,n[1]-s[e+1][1]*l],f=Math.max(1,Math.ceil(r/wn));for(let e=1;e<=f;e++){let r=e/f,i=1-r;for(let e of[0,1])c.push(i*i*i*t[e]+3*i*i*r*u[e]+3*i*r*r*d[e]+r*r*r*n[e])}}return c})}var On=.033,kn=.02,An=.12,q=/登山|箱根鉄道|ケーブル/,jn=7,Mn=2.5,Nn=11.2,Pn=9,Fn=200,In=6.5,Ln=150,Rn=60,zn=600,[Bn,J,Vn,Hn,Un,Wn,Gn,Kn]=[1,2,4,8,16,32,64,128],qn=201,Jn=14,Yn=e=>e.tram?e.light?13:6.5:e.shinkansen?qn:q.test(e.name)?Jn:61,Xn=class{edges=[];at=[];loops=new Map;constructor(e,t,n=[]){let r=Dn(e.edges);for(let[t,n]of e.edges.entries()){let e=r[t],i=[0];for(let t=2;t<e.length;t+=2)i.push(i[i.length-1]+Math.hypot(e[t]-e[t-2],e[t+1]-e[t-1]));let a=i[i.length-1],o=Math.max(2,Math.ceil(a/5)+1),s=new Float32Array(o),c=new Float32Array(o),l=new Float32Array(o),u=new Float32Array(o);for(let t=0,n=0;t<o;t++){let r=a*t/(o-1);for(;n<i.length-2&&i[n+1]<r;)n++;let c=(r-i[n])/(i[n+1]-i[n]||1);u[t]=r,s[t]=e[n*2]+(e[n*2+2]-e[n*2])*c,l[t]=e[n*2+1]+(e[n*2+3]-e[n*2+1])*c}let d={id:t,bridge:!!(n.f&(Bn|Un)),a:n.a,b:n.b,level:n.l,main:n.k===1,tram:!!(n.f&Wn)||!!(n.f&Kn)&&!q.test(n.n),light:!!(n.f&Kn),street:!!(n.f&Gn),shinkansen:n.n.includes(`新幹線`),name:n.n,x:s,y:c,z:l,s:u,length:a,stops:[],bays:[]};this.edges.push(d),(this.at[n.a]??=[]).push(t),(this.at[n.b]??=[]).push(t)}this.ease(),this.stations(e),this.turnIns(),this.stubs(),this.platforms(),this.spread(),this.heights(t,e,n)}ease(){let e=this.edges.filter(e=>e.shinkansen),t=[],n=[],r=[],i=new Map,a=(e,i)=>(r.push([]),n.push(i),t.push(e)-1),o=e.map(e=>{let n=(n,r)=>i.get(n)??(i.set(n,a(e.x[r],e.z[r])),t.length-1);return Array.from(e.x,(t,r)=>r===0?n(e.a,r):r===e.x.length-1?n(e.b,r):a(e.x[r],e.z[r]))});for(let e of o)for(let t=1;t<e.length;t++)r[e[t-1]].push(e[t]),r[e[t]].push(e[t-1]);let s=Float64Array.from(t),c=Float64Array.from(n),l=s.slice(),u=c.slice();for(let e=0;e<60;e++){for(let e=0;e<t.length;e++){if(r[e].length!==2)continue;let[t,n]=r[e];l[e]=s[e]/2+(s[t]+s[n])/4,u[e]=c[e]/2+(c[t]+c[n])/4}[s,l]=[l,s],[c,u]=[u,c]}e.forEach((e,t)=>{for(let n=0;n<e.x.length;n++)e.x[n]=s[o[t][n]],e.z[n]=c[o[t][n]],n&&(e.s[n]=e.s[n-1]+Math.hypot(e.x[n]-e.x[n-1],e.z[n]-e.z[n-1]));e.length=e.s[e.s.length-1]})}heights(e,t,n){let r=[],i=0,a=new Map,o=e=>a.get(e)??(a.set(e,i),i++);for(let e of this.edges){let t=new Int32Array(e.x.length);t[0]=o(e.a);for(let e=1;e<t.length-1;e++)t[e]=i++;t[t.length-1]=o(e.b),r.push(t)}let s=[],c=[],l=[],u=[];this.edges.forEach((e,t)=>{for(let n=1;n<e.x.length;n++)s.push(r[t][n-1]),c.push(r[t][n]),l.push(e.s[n]-e.s[n-1]),u.push(e.shinkansen?kn:e.tram||q.test(e.name)?An:On)});let d=e=>t.edges[e].f,f=e=>{let t=new Float32Array(this.edges.length);for(let n=0;n<this.edges.length;n++){if(!(d(n)&e)||t[n])continue;let r=[n],i=0;t[n]=1;for(let n=0;n<r.length;n++){let a=this.edges[r[n]];i+=a.length;for(let n of[a.a,a.b])for(let i of this.at[n])d(i)&e&&!t[i]&&(e===J||this.edges[i].level===a.level)&&(t[i]=1,r.push(i))}for(let e of r)t[e]=i}return t},p=f(Bn),m=f(J),h=new Set(t.over.map(e=>e[2])),g=new Set,_=this.edges.map((e,t)=>t).filter(e=>d(e)&J&&(this.edges[e].level<-1||h.has(e)));for(let e of _)g.add(e);for(let e of _)for(let t of[this.edges[e].a,this.edges[e].b])for(let e of this.at[t])d(e)&J&&!g.has(e)&&(g.add(e),_.push(e));let v=new Map,y=new Set;for(let t=0;t<this.edges.length;t++){if(!(d(t)&J)||g.has(t)||y.has(t))continue;let n=[t],r=new Set;y.add(t);for(let e=0;e<n.length;e++)for(let t of[this.edges[n[e]].a,this.edges[n[e]].b])for(let e of this.at[t])d(e)&J?y.has(e)||(y.add(e),n.push(e)):r.add(t);if(r.size<2)continue;let i=[...r].map(r=>{let i=1e9,a=[[r,0,-1]];for(let t=0;t<a.length;t++){let[n,r,o]=a[t];for(let t of this.at[n]){if(t===o||d(t)&(J|Bn))continue;let s=this.edges[t],c=s.a===n;for(let t=0;t<s.x.length;t++)r+(c?s.s[t]:s.length-s.s[t])<=Fn&&(i=Math.min(i,e.height(s.x[t],s.z[t])));r+s.length<Fn&&a.push([c?s.b:s.a,r+s.length,t])}}let o=new Map([[r,0]]);for(let e=!0;e;){e=!1;for(let t of n){let n=this.edges[t];for(let[t,r]of[[n.a,n.b],[n.b,n.a]])o.has(t)&&o.get(t)+n.length<(o.get(r)??1e9)-.01&&(o.set(r,o.get(t)+n.length),e=!0)}}return{far:o,height:i<1e9?i:e.height(this.edges[t].x[0],this.edges[t].z[0])}});for(let e of n){let t=this.edges[e];v.set(e,e=>{let n=0,r=0;for(let{far:a,height:o}of i){let i=1/Math.max(1,Math.min(a.get(t.a)+e,a.get(t.b)+t.length-e));n+=o*i,r+=i}return n/r})}}let b=new Float32Array(i),x=new Float32Array(i),S=new Float32Array(i),C=new Float32Array(i).fill(-1e9),w=new Float32Array(i).fill(1e9),T=new Uint8Array(i);this.edges.forEach((n,i)=>{let a=d(i),o=a&Un||a&Bn&&p[i]>=Ln||a&Vn&&n.level>0,s=a&J&&(m[i]<Rn||m[i]<zn&&!g.has(i)),c=a&J&&!s,l=!(a&J)&&n.level<0;for(let t=0;t<n.x.length;t++){let u=r[i][t],d=e.height(n.x[t],n.z[t]);if(a&(Vn|Hn)||l){let r=Math.max(0,t-1),i=Math.min(n.x.length-1,t+1),o=Math.hypot(n.x[i]-n.x[r],n.z[i]-n.z[r])||1;for(let s of[-10,-5,5,10]){let c=e.height(n.x[t]+(n.z[i]-n.z[r])/o*s,n.z[t]-(n.x[i]-n.x[r])/o*s);d=a&Vn?Math.max(d,c):Math.min(d,c)}}let f=d,p=.06,m=c?v.get(i):void 0;c?(f=m?Math.min(m(n.s[t]),d-Pn):d-Pn-3*Math.max(0,-n.level-1),p=.1,w[u]=Math.min(w[u],d-Pn+1)):s?p=0:l?p=.1:o?(f=d+jn+Mn*Math.min(2,Math.max(0,n.level-1)),p=.1):a&Bn?p=0:a&Wn&&(p=.3),n.shinkansen&&(p*=.4),T[u]&&n.level!==0||(b[u]=d,x[u]=f,S[u]=p,T[u]=1)}for(let[a,o]of t.edges[i].lo??[])for(let t=0;t<n.x.length;t++)Math.abs(n.s[t]-a)<8&&(C[r[i][t]]=Math.max(C[r[i][t]],e.height(n.x[t],n.z[t])+Math.min(o,Nn)))});let E=new Uint8Array(i),D=new Float32Array(i).fill(1e9);for(let t of n){let n=this.stretch(e,t),i=t.kind===`ground`?n.map(([t,n])=>e.height(t.x[n],t.z[n])):[];for(let[a,o]of n){let s=r[a.id][o],c=e.height(a.x[o],a.z[o]);D[s]=t.kind===`ground`?1+n.reduce((e,[t,n],r)=>Math.hypot(t.x[n]-a.x[o],t.z[n]-a.z[o])<40?Math.max(e,i[r]):e,c):1e9,x[s]=t.kind===`ground`?c:t.kind===`viaduct`?c+(t.height??jn):c-Pn,S[s]=.6,C[s]=-1e9,w[s]=D[s],E[s]=1}}let O=(e,t)=>{for(let n=!0,r=0;n&&r<300;r++){n=!1;let r=(r,i,a,o)=>{let s=e[r]+t*o*a;(t>0?s<e[i]-.01:s>e[i]+.01)&&(e[i]=s,n=!0)};for(let e=0;e<s.length;e++)r(s[e],c[e],l[e],u[e]);for(let e=s.length-1;e>=0;e--)r(c[e],s[e],l[e],u[e])}return e},k=[];this.edges.forEach((e,t)=>{for(let n of e.bays)k.push(Array.from(r[t]).filter((t,r)=>Math.abs(e.s[r]-n.s)<(e.tram?15:e.shinkansen?230:q.test(e.name)?40:100)))});let A=(e,t)=>r[e][Math.round(Math.max(0,Math.min(this.edges[e].length,t))/this.edges[e].length*(r[e].length-1))],j=new Map;this.edges.forEach((e,t)=>{if(!(d(t)&J))for(let n of e.stops){let r=this.point(e,n.s,{x:0,y:0,z:0}),i={i:t,s:n.s,x:r.x,z:r.z},a=`${n.name}|${q.test(e.name)?``:e.name}|${e.level}`,o=j.get(a)??j.set(a,[]).get(a),s=o.find(e=>e.some(e=>Math.hypot(e.x-i.x,e.z-i.z)<40));s?s.push(i):o.push([i])}});for(let[e,t]of j)if(!e.split(`|`)[1]){for(let e of t)k.push(e.flatMap(e=>Array.from(r[e.i]).filter((t,n)=>Math.abs(this.edges[e.i].s[n]-e.s)<40)));j.delete(e)}let M=l.map(e=>5/Math.max(.5,e)),N=x.slice(),P=new Float32Array(i),ee=new Float32Array(i);for(let e=0;e<3;e++){let n=O(C.slice(),-1),a=O(w.slice(),1),o=(e,t)=>E[e]?Math.min(D[e],t):n[e]>a[e]?(n[e]+a[e])/2:Math.max(n[e],Math.min(a[e],t));for(let t=0,n=e?200:340;t<n;t++){let e=t>=n-60;for(let t=0;t<i;t++)P[t]=e?N[t]:x[t]*S[t],ee[t]=e?1:S[t];for(let e=0;e<s.length;e++)P[s[e]]+=N[c[e]]*M[e],ee[s[e]]+=M[e],P[c[e]]+=N[s[e]]*M[e],ee[c[e]]+=M[e];for(let e=0;e<i;e++)P[e]=o(e,P[e]/(ee[e]||1));if([N,P]=[P,N],t%20==19&&!e)for(let e of k){let t=0;for(let n of e)t+=N[n]/e.length;for(let n of e)N[n]=o(n,t)}if(t===n-60){let e=O(N.slice(),1);for(let t=0;t<i;t++)N[t]=o(t,e[t])}}for(let[e,n,r,i]of t.over){let t=A(e,n),a=A(r,i);N[t]-N[a]>=6.2||(this.edges[r].level<0?w[a]=Math.min(w[a],N[t]-In):C[t]=Math.max(C[t],N[a]+In))}for(let e of[...j.values()].flat()){let t=e.map(e=>N[A(e.i,e.s)]),n=Math.max(...t),i=n-Math.min(...t);if(!(i<.3||i>5.5))for(let t of e)for(let e=0;e<r[t.i].length;e++)Math.abs(this.edges[t.i].s[e]-t.s)<Yn(this.edges[t.i])&&(C[r[t.i][e]]=Math.max(C[r[t.i][e]],n))}}let te=O(C.slice(),-1),ne=O(w.slice(),1),re=new Set(k.flat()),ie=new Map;for(let e=0;e<s.length;e++)u[e]===kn&&((ie.get(s[e])??ie.set(s[e],[]).get(s[e])).push(c[e]),(ie.get(c[e])??ie.set(c[e],[]).get(c[e])).push(s[e]));for(let e=0;e<600;e++)for(let[e,t]of ie)t.length!==2||E[e]||re.has(e)||te[e]>ne[e]||(N[e]=Math.max(te[e],Math.min(ne[e],(N[t[0]]+N[t[1]])/2)));let F=new Float32Array(i).fill(.35);this.edges.forEach((e,t)=>e.street&&r[t].forEach(e=>F[e]=.25));for(let e=!0;e;){e=!1;for(let t=0;t<s.length;t++)for(let[n,r]of[[s[t],c[t]],[c[t],s[t]]])F[n]+.01*l[t]<F[r]-.001&&(F[r]=F[n]+.01*l[t],e=!0)}this.edges.forEach((e,t)=>{for(let n=0;n<e.x.length;n++)e.y[n]=N[r[t][n]]+F[r[t][n]]})}nearest(e,t,n,r){let i=null,a=1/0;for(let o of this.edges)for(let s=0;s<o.x.length;s++){let c=Math.hypot(o.x[s]-e,o.z[s]-t);if(c>n)continue;let l=c+(r&&(o.name!==r.name||o.level!==r.level)?3:0);l<a&&(a=l,i={edge:o,k:s,d:c})}return i}section(e,t,n,r=1500){let i=i=>{let a=[];for(let o=e,s=t,c=i,l=0;l<r;){if(o.x[s+c]===void 0){let e=c===1?o.b:o.a,t=this.at[e].find(e=>this.edges[e]!==o);if(this.at[e].length!==2||t===void 0)break;o=this.edges[t],c=o.a===e?1:-1,s=c===1?0:o.x.length-1;continue}let r=o.x[s],i=o.z[s],u=o.x[s+c]-r,d=o.z[s+c]-i,f=Math.hypot(u,d)||1;if(s+=c,l+=f,a.push({x:o.x[s],z:o.z[s],edge:o,gone:l}),n.some(([e,t])=>{let n=((e-r)*u+(t-i)*d)/(f*f);return n>.01&&n<=1.01&&Math.abs((t-i)*u-(e-r)*d)/f<20})||o===e&&s===t)break}return a},a=i(-1).reverse(),o=i(1),s=a.length?a[0].gone:0,c=o.length?o[o.length-1].gone:0,l=[...a.map(e=>({...e,gone:s-e.gone})),{x:e.x[t],z:e.z[t],edge:e,gone:s},...o.map(e=>({...e,gone:s+e.gone}))],u=(s+c)/2,d=l.reduce((e,t)=>Math.abs(t.gone-u)<Math.abs(e.gone-u)?t:e);return{x:d.x,z:d.z,edge:d.edge,length:Math.ceil(2*Math.max(d.gone,s+c-d.gone))}}stretch(e,t){let[n,r]=yn(e,t.at),i=this.nearest(n,r,8,t);if(!i)return[];let a=new Map,o=(e,t)=>(a.get(e)??a.set(e,new Set).get(e)).add(t),s=new Map,c=(e,t,n,r)=>{let i=`${e.id},${n}`;if((s.get(i)??-1)>=r)return;s.set(i,r);for(let i=0;i<e.x.length;i++){let a=(e.s[i]-t)*n;a>=-.1&&a<=r&&o(e,i)}let a=r-(n===1?e.length-t:t);if(a>0)for(let r of this.branches({edge:e,s:t,dir:n}))c(r.spot.edge,r.spot.s,r.spot.dir,a)},l=i.edge.s[i.k];if(c(i.edge,l,1,t.length/2),c(i.edge,l,-1,t.length/2),t.wide){let e=[];for(let[t,n]of a)for(let r of n){let n=Math.max(0,r-1),i=Math.min(t.x.length-1,r+1),a=Math.hypot(t.x[i]-t.x[n],t.z[i]-t.z[n])||1;e.push([t.x[r],t.z[r],(t.x[i]-t.x[n])/a,(t.z[i]-t.z[n])/a])}let t=e.reduce((e,[t,n])=>[Math.min(e[0],t),Math.min(e[1],n),Math.max(e[2],t),Math.max(e[3],n)],[1e9,1e9,-1e9,-1e9]);for(let n of this.edges)for(let r=0;r<n.x.length;r++)n.x[r]<t[0]-20||n.x[r]>t[2]+20||n.z[r]<t[1]-20||n.z[r]>t[3]+20||e.some(([e,t,i,a])=>Math.abs((n.x[r]-e)*i+(n.z[r]-t)*a)<3&&Math.abs((n.z[r]-t)*i-(n.x[r]-e)*a)<20)&&o(n,r)}return[...a].flatMap(([e,t])=>[...t].map(t=>[e,t]))}stations(e){let t=new Map,n=(e,t)=>`${Math.floor(e/50)},${Math.floor(t/50)}`;for(let e of this.edges)for(let r=0;r<e.x.length;r++){let i=n(e.x[r],e.z[r]);(t.get(i)??t.set(i,[]).get(i)).push([e,r])}for(let r of e.stations){let e=r.p.some(e=>e[2]);for(let[i,a]of r.p.filter(t=>!!t[2]===e)){let o=e?3:45,s=new Map,c=new Map;for(let r=-1;r<=1;r++)for(let l=-1;l<=1;l++)for(let[u,d]of t.get(n(i+r*50,a+l*50))??[]){let t=Math.hypot(u.x[d]-i,u.z[d]-a);if((u.shinkansen||u.tram&&!u.light)&&!e)continue;let n=u.main?s:c;t<o&&t<(n.get(u)?.[0]??1/0)&&n.set(u,[t,u.s[d]])}for(let[t,[,n]]of s.size||!e?s:c)t.stops.some(e=>e.name===r.n)||t.stops.push({s:n,name:r.n})}e&&this.longPlatforms(r)}}longPlatforms(e){if(!this.edges.some(t=>t.shinkansen&&t.stops.some(t=>t.name===e.n))){for(let[t,n,r]of e.p)if(!r)for(let r of this.edges){if(!r.shinkansen||r.main||r.stops.some(t=>t.name===e.n))continue;let i=15,a=-1;for(let e=0;e<r.x.length;e++){let o=Math.hypot(r.x[e]-t,r.z[e]-n);o<i&&(i=o,a=r.s[e])}a>=0&&r.stops.push({s:a,name:e.n})}}}turnIns(){let e=e=>{let t=[{way:[e],gone:e.dir===1?e.edge.length-e.s:e.s}],n=new Set([e.edge]);for(;t.length;){t.sort((e,t)=>e.gone-t.gone);let{way:e,gone:r}=t.shift(),i=this.branches(e[e.length-1]),a=i.find(e=>e.spot.edge.main);if(a)return[...e,a.spot];for(let{spot:a}of i)n.has(a.edge)||r>800||(n.add(a.edge),t.push({way:[...e,a],gone:r+a.edge.length}))}return null},t=e=>({edge:e.edge,s:e.dir===1?e.edge.length:0,dir:e.dir===1?-1:1}),n=[];for(let r of this.edges)if(!r.main)for(let i of r.stops)for(let a of[1,-1]){let o=e({edge:r,s:i.s,dir:a===1?-1:1}),s=e({edge:r,s:i.s,dir:a});if(!o||!s)continue;let c=[...o.reverse().map(t),...s.slice(1)],l={...c[0]},u=!1;for(let e=0;e<800&&!u&&this.advance(l,10);e+=10)u=l.edge.main&&l.edge.stops.some(e=>e.name===i.name);u||n.push(c)}for(let e of n)for(let t=0;t+1<e.length;t++){let n=`${e[t].edge.id}:${e[t].dir}`,r=e[t+1];this.loops.has(n)||this.loops.set(n,{edge:r.edge,s:r.dir===1?0:r.edge.length,dir:r.dir})}}stubs(){let e=e=>{let t={...e};for(let e=0,n=0;e<300&&n<50;n++){if(t.edge.stops.length)return`calls`;e+=t.edge.length;let n=this.choose(t);if(!n)return`ends`;Object.assign(t,n)}return`goes on`};for(let t of this.edges)if(q.test(t.name))for(let n of[1,-1]){let r={edge:t,s:n===1?t.length:0,dir:n},i=`${t.id}:${n}`,a=this.branches(r);if(a.length<2||this.loops.has(i)||e(this.choose(r))!==`ends`)continue;let o=a.find(t=>e(t.spot)===`calls`)??a.find(t=>e(t.spot)===`goes on`);o&&this.loops.set(i,o.spot)}}platforms(){for(let e of this.edges)for(let t of e.stops)e.bays.push({s:t.s,name:t.name});for(let e of this.edges)for(let t of e.stops)for(let n of[1,-1]){let r=Yn(e),i={edge:e,s:t.s,dir:n};for(let e=2;e<=r&&this.advance(i,2);e+=2)i.edge.bays.some(e=>e.name===t.name)||i.edge.bays.push({s:i.s-i.dir*e,name:t.name})}}spread(){let e=(e,t)=>`${e.toFixed(2)},${t.toFixed(2)}`,t=(t,n)=>{let r=[1,-1].map(r=>{let i={edge:t,s:n,dir:r},a=[];for(let t=0;t<=45;t+=2){let n=this.point(i.edge,i.s,{x:0,y:0,z:0}),r=i.edge,o=Math.round(i.s/r.length*(r.x.length-1));if(a.push({x:n.x,z:n.z,r:t,key:e(r.x[o],r.z[o])}),!this.advance(i,2))break}return a});return[...r[1].reverse(),...r[0].slice(1)]},n=(e,t,n)=>{let r={x:0,z:0,d:1/0};for(let i=0;i+1<n.length;i++){let a=n[i],o=n[i+1],s=o.x-a.x,c=o.z-a.z,l=Math.max(0,Math.min(1,((e-a.x)*s+(t-a.z)*c)/(s*s+c*c||1))),u=a.x+s*l,d=a.z+c*l,f=Math.hypot(e-u,t-d);f<r.d&&(r={x:u,z:d,d:f})}return r},r=new Map;for(let e of this.edges)for(let t of e.stops){let n={edge:e,s:t.s,p:this.point(e,t.s,{x:0,y:0,z:0})};(r.get(t.name)??r.set(t.name,[]).get(t.name)).push(n)}let i=new Map;for(let e of r.values())for(let r of e)for(let a of e){if(r===a||Math.hypot(r.p.x-a.p.x,r.p.z-a.p.z)>12)continue;let e=t(r.edge,r.s),o=t(a.edge,a.s),s=e.filter(e=>e.r<=16).map(e=>n(e.x,e.z,o).d),c=Math.min(...s);if(c>1.2&&c<3.1)for(let t of e){let e=n(t.x,t.z,o);if(e.d<.05||e.d>5.2)continue;let r=Math.max(0,Math.min(1,(45-t.r)/25)),a=Math.min(1,e.d/c),s=(3.2-c)/2*r*(a*a*(3-2*a)),l={x:(t.x-e.x)/e.d*s,z:(t.z-e.z)/e.d*s},u=i.get(t.key);(!u||Math.hypot(l.x,l.z)>Math.hypot(u.x,u.z))&&i.set(t.key,l)}}for(let t of this.edges)for(let n=0;n<t.x.length;n++){let r=i.get(e(t.x[n],t.z[n]));r&&(t.x[n]+=r.x,t.z[n]+=r.z)}}point(e,t,n){let r=Math.max(0,Math.min(1,t/e.length))*(e.x.length-1),i=Math.min(e.x.length-2,Math.floor(r)),a=r-i;return n.x=e.x[i]+(e.x[i+1]-e.x[i])*a,n.y=e.y[i]+(e.y[i+1]-e.y[i])*a,n.z=e.z[i]+(e.z[i+1]-e.z[i])*a,n}heading(e,t){let n=e.x.length,r=t?n-1:0,i=t?Math.max(0,n-4):Math.min(n-1,3),a=e.x[r]-e.x[i],o=e.z[r]-e.z[i],s=Math.hypot(a,o)||1;return[a/s,o/s]}branches({edge:e,dir:t}){let n=t===1,r=n?e.b:e.a,[i,a]=this.heading(e,n),o=[];for(let t of this.at[r]??[]){let n=this.edges[t];if(n!==e)for(let e of[!0,!1]){if((e?n.a:n.b)!==r)continue;let[t,s]=this.heading(n,!e),c=-t,l=-s,u=Math.acos(Math.max(-1,Math.min(1,i*c+a*l)));u<.75&&o.push({spot:{edge:n,s:e?0:n.length,dir:e?1:-1},turn:i*l-a*c,bend:u})}}return o.sort((e,t)=>e.bend-t.bend)}choose(e,t=0){let n=!t&&e.via&&this.branches(e).find(t=>e.via.has(t.spot.edge.id));if(n)return{...n.spot};let r=!t&&this.loops.get(`${e.edge.id}:${e.dir}`);if(r)return{...r};let i=this.branches(e);return i.length?(i.length>1&&(i=i.filter(t=>t.spot.edge.id!==e.back)),t?[...i].sort((e,n)=>(n.turn-e.turn)*t)[0].spot:(i.find(e=>e.spot.edge.main&&e.bend<.3)??i[0]).spot):null}deadEnd(e,t){let n={...e};for(let e=0,r=0;r<100&&(e+=n.dir===1?n.edge.length-n.s:n.s,!(e>t));r++){let t=this.choose(n);if(!t)return e;Object.assign(n,t)}return null}advance(e,t,n=0){for(;;){let r=e.dir===1?e.edge.length-e.s:e.s;if(t<=r)return e.s+=e.dir*t,!0;let i=this.choose(e,n);if(!i)return e.s=e.dir===1?e.edge.length:0,!1;t-=r,Object.assign(e,i)}}nextStop(e,t=6e3,n=``){let r={...e};for(let e=0,i=0;e<t&&i<3e3;i++){let t=null;for(let i of r.edge.stops){let a=(i.s-r.s)*r.dir;a>=-8&&i.name!==n&&(!t||a<t.distance-e)&&(t={name:i.name,distance:e+a})}if(t)return t;e+=r.dir===1?r.edge.length-r.s:r.s;let i=this.choose(r);if(!i)break;Object.assign(r,i)}return null}},Zn=19.6,Qn=.4,$n=.6,er=40,tr=.14,nr=60,rr=200/3.6,ir=12.5,ar=2.2/2.95,or=.9,sr=24.6,cr=285/3.6,lr=.7,ur=10;function dr(e){return[[`新幹線`,1925060],[`山手`,10145074],[`中央`,15817250],[`京浜東北`,45797],[`総武`,16765952],[`埼京`,44164],[`東海道`,16157470],[`常磐`,45665],[`京葉`,13181999],[`横須賀`,26560],[`東急`,14287938],[`京急`,15013663],[`小田急`,885447],[`西武`,3582433],[`東武`,1010883],[`京王`,14483575],[`荒川`,15231634],[`世田谷`,3843691]].find(([t])=>e.includes(t))?.[1]??4882357}function fr(){let e=(e,t,n,r,i=0)=>new j(e,t,n).translate(0,r,i),t=P([e(2.95,2.5,Zn,2.35),e(2.6,.3,19,3.75)]),n=[];for(let t=-19.6/2+2.6;t<Zn/2-2;t+=2.4)n.push(e(3,.95,1.7,2.65,t));let r=P([e(2.5,.7,3,.75,-6.5),e(2.5,.7,3,.75,6.5),e(2.2,.55,6,.85)]);return{body:t,glass:P(n),under:r,stripe:e(3,.32,19.62,1.85),face:e(2.7,1.2,.1,2.85)}}var pr=fr(),mr=new F({color:13225683,roughness:.35,metalness:.7}),hr=new F({color:1911352,roughness:.15,metalness:.6,emissive:16773577,emissiveIntensity:0}),gr=new F({color:2763824,roughness:.8});function _r(){let e=[[1.2,.75],[1.66,1.15],[1.68,2.9],[1.45,3.55],[.8,3.95],[0,4.05]],t=[...e,...e.slice(0,-1).reverse().map(([e,t])=>[-e,t])],n=(e,n)=>{let r=e/12,[i,a]=t[n],o=Math.sqrt(Math.max(0,1-r**2.6))*.88+.12,s=(1-r)**.85*.85+.15;return[i*o,a>1.15?1.15+(a-1.15)*s:a+(1.15-a)*r*.6,r*ur]},r=[],i=[];for(let e=0;e<12;e++)for(let a=0;a+1<t.length;a++){let t=n(e,a),o=n(e,a+1),s=n(e+1,a+1),c=n(e+1,a);(e>=4&&e<=6&&a>=3&&a<=6?i:r).push(...t,...c,...s,...t,...s,...o)}for(let e=1;e+1<t.length;e++)r.push(...n(12,0),...n(12,e+1),...n(12,e));let a=e=>{let t=new k;return t.setAttribute(`position`,new T(e,3)),t.setAttribute(`uv`,new T(new Float32Array(e.length/3*2),2)),t.computeVertexNormals(),t};return{skin:a(r),screen:a(i)}}function vr(e){let t=-24.6/2,n=sr/2-(e?ur:0),r=n-t,i=(t+n)/2,a=(e,t,n,r,a=i)=>new j(e,t,n).translate(0,r,a),o=P([a(3.34,2.05,r,2.15),a(3.1,.5,r,3.4),a(2.2,.35,r,3.82)]),s=[];for(let e=-10.700000000000001;e<n-1;e+=1.5)s.push(a(3.37,.55,.8,2.55,e));let c=P([a(2.7,.75,3.6,.72,-8.700000000000001),a(2.7,.75,3.6,.72,sr/2-(e?7:3.6)),a(3,.5,r,1)]),l=P([a(3.38,.22,r,1.95),a(3.38,.08,r,1.68)]);return{body:o,glass:P(s),under:c,stripe:l}}var yr=_r(),br=vr(!1),xr=vr(!0),Sr=new F({color:15856629,roughness:.3,metalness:.25,side:2}),Cr=e=>hr.emissiveIntensity=e*.7,wr=class{track;group=new de;cars=[];trail=[];head;travelled=0;speed=0;notch=-1;auto=!1;cruise=75/3.6;room=1/0;stripe;steer=0;wait=0;approach=null;served=``;turned=!1;before=``;run=[];length;name;car;limit;slowing=$n;shinkansen;mountain;constructor(e,t,n=t.edge.tram?t.edge.light?2:1:t.edge.shinkansen?16:q.test(t.edge.name)?2:6,r){this.track=e;let i=this.shinkansen=t.edge.shinkansen,a=this.mountain=!t.edge.tram&&!i&&q.test(t.edge.name),o=t.edge.tram||a;this.car=o?ir:i?sr:Zn,this.limit=o?45/3.6:i?cr:rr,a&&(this.cruise=this.limit),i&&(this.slowing=lr,this.cruise=cr),this.head={...t},this.name=t.edge.name,this.length=n*(this.car+Qn);let s=this.stripe=new F({color:r??dr(this.name),roughness:.5});for(let e=0;e<n;e++){let t=new de;if(this.cars.push(t),this.group.add(t),i){let r=e===0,i=e===n-1,a=r||i?xr:br,o=[[a.body,Sr,0],[a.glass,hr,0],[a.under,gr,0],[a.stripe,s,0]];(r||i)&&o.push([yr.skin,Sr,sr/2-ur],[yr.screen,hr,sr/2-ur]);for(let[e,n,a]of o){let o=new L(e,n);o.castShadow=!0,i&&!r&&(o.rotation.y=Math.PI),o.position.z=i&&!r?-a:a,t.add(o)}}else{for(let[e,n]of[[pr.body,mr],[pr.glass,hr],[pr.under,gr],[pr.stripe,s]]){let r=new L(e,n);r.castShadow=!0,r.scale.z=this.car/Zn,o&&(r.scale.x=ar,r.scale.y=or),t.add(r)}for(let r of[-1,1]){if((e!==0||r!==1)&&(e!==n-1||r!==-1))continue;let i=new L(pr.face,gr);i.position.z=r*this.car/2,o&&(i.scale.x=ar,i.scale.y=or),t.add(i)}}}let c={...t,dir:t.dir===1?-1:1},l=[];for(let t=0;t<=this.length+6&&(l.push({p:e.point(c.edge,c.s,{x:0,y:0,z:0}),spot:{edge:c.edge,s:c.s,dir:c.dir===1?-1:1},d:-t}),e.advance(c,3));t+=3);this.trail=l.reverse(),this.place()}dispose(){this.stripe.dispose()}get spot(){return this.head}get middle(){let e=this.travelled-this.length/2;return this.trail.find(t=>t.d>=e)?.spot??this.head}along(e,t){let n=this.trail,r=this.travelled-e,i=0,a=n.length-1;for(;a-i>1;){let e=i+a>>1;n[e].d<=r?i=e:a=e}let o=n[i],s=n[a],c=s.d===o.d?0:(r-o.d)/(s.d-o.d);return t.x=o.p.x+(s.p.x-o.p.x)*c,t.y=o.p.y+(s.p.y-o.p.y)*c,t.z=o.p.z+(s.p.z-o.p.z)*c,t}get leaving(){return this.auto&&this.wait>0&&this.wait<3?this.served:``}hold(e,t){this.served=e,this.wait=t,this.turned=!0}get covered(){return this.travelled}get atSwitchback(){return this.mountain&&this.track.deadEnd(this.head,nr)!==null}get calledAt(){return this.served}depart(e){this.wait=e}linger(e){this.wait=Math.max(this.wait,e)}get leftBehind(){return this.turned?this.served:``}reverse(){if(this.speed>.1)return!1;let e=this.mountain&&this.track.deadEnd(this.head,nr)!==null,t=this.trail.find(e=>e.d>=this.travelled-this.length)??this.trail[0];if(this.trail=this.trail.filter(e=>e.d>=t.d).reverse().map(e=>({p:e.p,spot:{...e.spot,dir:e.spot.dir===1?-1:1},d:-e.d})),this.head={...this.trail[this.trail.length-1].spot},this.travelled=-t.d,this.served=``,e){let e=this.cameBy(this.head);if(e!==void 0)for(let t of[this.head,...this.trail.map(e=>e.spot)])t.back=e}return this.place(),!0}cameBy(e){let t={...e};for(let e=0;e<40;e++){let e=this.track.branches(t);if(!e.length)break;let n=e.find(e=>this.run.includes(e.spot.edge.id));if(n&&e.length>1)return n.spot.edge.id;t=(n??e[0]).spot}}turnsHere(){if(this.track.deadEnd(this.head,nr)===null)return!1;let e=this.trail.find(e=>e.d>=this.travelled-this.length)??this.trail[0],t={...e.spot,dir:e.spot.dir===1?-1:1},n=this.cameBy(t);if(n===void 0)return!1;let r=this.track.nextStop({...t,back:n},5e3,this.served);return!!r&&r.name!==this.before}drive(e){if(this.approach=null,this.wait>0){if(this.wait-=e,this.notch=-4,this.wait<=0&&this.mountain&&this.speed===0&&this.turnsHere()){let e=this.served;this.reverse()&&(this.served=e,this.turned=!0)}return}let t=this.track.nextStop(this.middle,Math.max(1500,this.cruise**2/(2*this.slowing)+500),this.served),n=t?t.distance:1/0,r=Math.min(this.cruise,this.limit,Math.sqrt(2*this.slowing*Math.max(0,Math.min(n,this.room-20))));if(this.notch=this.speed>r+.3?-Math.min(8,2+Math.round((this.speed-r)*2)):this.speed<r-1.5?4:0,this.room<=20&&(this.notch=-8),t&&n<er&&this.room>20){let t=Math.max(tr,Math.sqrt(2*this.slowing*Math.max(0,n)));this.approach=this.speed>t?Math.max(t,this.speed-1.5*e):Math.min(t,this.speed+.5*e),this.notch=-2}t&&n<.02&&this.speed<=tr*2&&(this.approach=null,this.speed=0,this.before=this.served,this.served=t.name,this.turned=!1,this.wait=8);let i=this.mountain?this.track.deadEnd(this.head,er):null;if(i!==null&&(!t||n>i)){let t=Math.max(tr,Math.sqrt(2*this.slowing*i));this.approach=this.speed>t?Math.max(t,this.speed-1.5*e):Math.min(t,this.speed+.5*e),this.notch=-2}}update(e){this.auto?this.drive(e):this.approach=null;let t=this.notch>0?this.notch/5*.85*Math.max(.25,1-(this.speed/this.limit)**2):0,n=this.notch<0?-this.notch/8*1.25:0;this.speed=this.approach??Math.max(0,Math.min(this.limit,this.speed+(t-n-(this.speed>0?.015:0))*e));let r=this.speed*e;for(;r>0;){let e=Math.min(r,3);r-=e;let t=this.track.advance(this.head,e,this.steer);if(this.run[this.run.length-1]!==this.head.edge.id&&this.run.push(this.head.edge.id)>40&&this.run.shift(),this.travelled+=e,this.trail.push({p:this.track.point(this.head.edge,this.head.s,{x:0,y:0,z:0}),spot:{...this.head},d:this.travelled}),!t){if(this.speed=0,this.auto){let e=this.mountain?this.track.nextStop(this.middle,8,this.served):null,t=this.served;e&&e.distance<8?(this.served=e.name,this.wait=8,this.turned=!1):this.reverse()&&this.mountain&&(this.wait=5,this.served=t)}break}}this.head.edge.name&&(this.name=this.head.edge.name),this.trail.length>40&&this.trail[20].d<this.travelled-this.length-30&&this.trail.splice(0,20),this.place()}place(){let e={x:0,y:0,z:0},t={x:0,y:0,z:0};this.cars.forEach((n,r)=>{let i=r*(this.car+Qn);this.along(i+2.5,e),this.along(i+this.car-2.5,t);let a=e.x-t.x,o=e.y-t.y,s=e.z-t.z,c=Math.hypot(a,s)||1;n.position.set((e.x+t.x)/2,(e.y+t.y)/2,(e.z+t.z)/2),n.rotation.order=`YXZ`,n.rotation.set(-Math.atan2(o,c),Math.atan2(a,s),0)})}},Tr=20,Er=6,Dr=50,Or=1200,kr=1500,Ar=class{track;group=new de;places=[];since=1;constructor(e,t){this.track=e;let n=this.used(),r=this.clearOfLines(),i=this.runs(t).filter(e=>!e.pieces.some(e=>n.has(e.edge))),a=new Map;for(let e of i)for(let t of e.samples){let n=`${Math.floor(t.x/40)},${Math.floor(t.z/40)}`;(a.get(n)??a.set(n,[]).get(n)).push({run:e,...t})}let o=(e,t)=>{let n=new Set;for(let r=-1;r<=1;r++)for(let i=-1;i<=1;i++)for(let o of a.get(`${Math.floor(t.x/40)+r},${Math.floor(t.z/40)+i}`)??[]){let r=o.x-t.x,i=o.z-t.z,a=r*t.tx+i*t.tz,s=Math.abs(i*t.tx-r*t.tz);o.run!==e&&Math.abs(a)<6&&s>2&&s<25&&Math.abs(o.tx*t.tx+o.tz*t.tz)>.95&&n.add(o.run)}return n.size},s=e.edges.filter(e=>e.main&&e.name&&!e.tram&&!e.shinkansen),c=(e,t)=>{let n=1/0,r=``;for(let i of s)for(let a=0;a<i.x.length;a+=8){let o=(i.x[a]-e)**2+(i.z[a]-t)**2;o<n&&(n=o,r=i.name)}return dr(r)},l=[];for(let t of i){if(t.length<Dr)continue;let n=t.samples.reduce((e,n)=>Math.abs(n.at-t.length/2)<Math.abs(e.at-t.length/2)?n:e);if(o(t,n)<2)continue;let i=Math.min(Er,Math.floor((t.length-8)/Tr)),a=(t.length+i*Tr)/2,s=this.spotAt(t,a);if(!s)continue;let u=e.point(s.edge,s.s,{x:0,y:0,z:0});Math.abs(Math.round(u.x*7+u.z*13))%2!=0&&(t.samples.some(e=>e.at>a-i*Tr-4&&e.at<a+4&&!r(e))||l.some(e=>Math.hypot(e.x-n.x,e.z-n.z)<3.5)||(l.push(n),this.places.push({spot:s,cars:i,color:c(n.x,n.z),x:n.x,z:n.z,made:null})))}}get count(){return this.places.length}used(){let e=new Set;for(let t of this.track.edges)if(t.main)for(let n of[1,-1]){let r={edge:t,s:n===1?t.length:0,dir:n};for(let n=0;n<3e3&&this.track.advance(r,5)&&!(r.edge.main&&r.edge!==t);n+=5)e.add(r.edge)}return e}clearOfLines(){let e=new Map;for(let t of this.track.edges)if(t.main)for(let n=0;n<t.x.length;n++){let r=`${Math.floor(t.x[n]/10)},${Math.floor(t.z[n]/10)}`;(e.get(r)??e.set(r,[]).get(r)).push([t.x[n],t.z[n]])}return({x:t,z:n})=>{for(let r=-1;r<=1;r++)for(let i=-1;i<=1;i++)if(e.get(`${Math.floor(t/10)+r},${Math.floor(n/10)+i}`)?.some(([e,r])=>Math.hypot(e-t,r-n)<6))return!1;return!0}}runs(e){let t=new Map;for(let e of this.track.edges)for(let n of[e.a,e.b])(t.get(n)??t.set(n,[]).get(n)).push(e);let n=t=>{let n=t.x.length>>1;return!t.main&&!t.tram&&!t.shinkansen&&!t.stops.length&&!t.bays.length&&t.y[n]-e.height(t.x[n],t.z[n])>-4},r=(e,r)=>{let i=t.get(r),a=i.length===2?i.find(t=>t!==e):void 0;return a&&n(a)?a:null},i=new Set,a=[];for(let e of this.track.edges){if(!n(e)||i.has(e))continue;let t=e,o=e.a;for(let n=new Set([e]);;){let e=r(t,o);if(!e||n.has(e))break;n.add(e),o=e.a===o?e.b:e.a,t=e}let s={pieces:[],length:0,samples:[]};for(let e=t,n=o;e&&!i.has(e);){i.add(e);let t=e.a===n?1:-1,a=e.x.length;s.pieces.push({edge:e,dir:t});for(let n=0;n<a;n++){let r=t===1?n:a-1-n,i=Math.max(0,r-1),o=Math.min(a-1,r+1),c=Math.hypot(e.x[o]-e.x[i],e.z[o]-e.z[i])||1;s.samples.push({x:e.x[r],z:e.z[r],tx:(e.x[o]-e.x[i])/c,tz:(e.z[o]-e.z[i])/c,at:s.length+(t===1?e.s[r]:e.length-e.s[r])})}s.length+=e.length;let o=t===1?e.b:e.a;e=r(e,o),n=o}a.push(s)}return a}spotAt(e,t){for(let{edge:n,dir:r}of e.pieces){if(t<=n.length)return{edge:n,s:r===1?t:n.length-t,dir:r};t-=n.length}return null}make(e){let t=new wr(this.track,e.spot,e.cars,e.color),n=new Map;for(let e of t.cars){e.updateMatrix();for(let t of e.children){let r=t;r.updateMatrix();let i=r.geometry.clone().applyMatrix4(r.matrix).applyMatrix4(e.matrix),a=r.material;(n.get(a)??n.set(a,[]).get(a)).push(i)}}let r=new de;for(let[e,t]of n){let n=new L(P(t),e);n.castShadow=n.receiveShadow=!0,r.add(n);for(let e of t)e.dispose()}return r}update(e,t){if((this.since+=e)<.2)return;this.since=0;let n=0;for(let e of this.places){let r=Math.hypot(e.x-t.x,e.z-t.z);!e.made&&r<Or&&n<6?(e.made=this.make(e),this.group.add(e.made),n++):e.made&&r>kr&&this.drop(e)}}drop(e){if(e.made){this.group.remove(e.made);for(let t of e.made.children)t.geometry.dispose();e.made=null}}dispose(){for(let e of this.places)this.drop(e)}},jr=16,Mr=class{lat;lon;half;cell;n;make;start;toward;aim;line;mlat=110920;mlon;tile=async()=>[];constructor(e,t,n,r,i,a,o,s,c,l){this.lat=e,this.lon=t,this.half=n,this.cell=r,this.n=i,this.make=a,this.start=o,this.toward=s,this.aim=c,this.line=l,this.mlon=111320*Math.cos(e*Math.PI/180)}covers=()=>!0;blocks=new Map;at(e,t){let n=Math.floor(e/64),r=Math.floor(t/64),i=r*65536+n,a=this.blocks.get(i);return a||this.blocks.set(i,a=this.make(n,r)),a[(t-r*64)*64+(e-n*64)]}height(e,t){let n=this.n,r=Math.max(0,Math.min(n-1.001,(e+this.half)/this.cell)),i=Math.max(0,Math.min(n-1.001,(t+this.half)/this.cell)),a=Math.floor(r),o=Math.floor(i),s=r-a,c=i-o;return((this.at(a,o)*(1-s)+this.at(a+1,o)*s)*(1-c)+(this.at(a,o+1)*(1-s)+this.at(a+1,o+1)*s)*c)*.1}tileAt(e,t){let n=(this.lat-t/this.mlat)*Math.PI/180,r=this.lon+e/this.mlon,i=2**jr;return[Math.floor((r+180)/360*i),Math.floor((1-Math.asinh(Math.tan(n))/Math.PI)/2*i)]}tileBounds(e,t){let n=2**jr,r=e=>(e/n*360-180-this.lon)*this.mlon,i=e=>(this.lat-Math.atan(Math.sinh(Math.PI*(1-2*e/n)))*180/Math.PI)*this.mlat;return{x0:r(e),x1:r(e+1),z0:i(t),z1:i(t+1)}}},Nr=7e3,Pr=110920,Fr=2,Ir=32,Lr=64,Rr=5.2,zr=3.5,Br=.06,Vr=6.5,Hr=200,Ur=10,Wr=class{cells=new Map;keys(e){let t=new Set;for(let n=0;n+3<e.length;n+=2)for(let r=Math.floor(Math.min(e[n],e[n+2])/100);r<=Math.floor(Math.max(e[n],e[n+2])/100);r++)for(let i=Math.floor(Math.min(e[n+1],e[n+3])/100);i<=Math.floor(Math.max(e[n+1],e[n+3])/100);i++)t.add(`${r}_${i}`);return t}add(e,t){for(let n of this.keys(e)){let e=this.cells.get(n);e?e.push(t):this.cells.set(n,[t])}}near(e){let t=new Set;for(let n of this.keys(e))for(let e of this.cells.get(n)??[])t.add(e);return t}};function Gr(e,t){let n=[],r=0;for(let i=0;i+3<e.length;i+=2){let a=e[i],o=e[i+1],s=e[i+2]-a,c=e[i+3]-o,l=Math.hypot(s,c),u=0;for(let e=0;e+3<t.length;e+=2){let i=t[e],d=t[e+1],f=t[e+2]-i,p=t[e+3]-d,m=s*p-c*f;if(m){let e=((i-a)*p-(d-o)*f)/m,t=((i-a)*c-(d-o)*s)/m;e>0&&e<1&&t>0&&t<1&&n.push([r+e*l,u+t*Math.hypot(f,p)])}u+=Math.hypot(f,p)}r+=l}return n}var Kr=class{a=[];get size(){return this.a.length}push(e,t){let n=this.a,r=n.push([e,t])-1;for(;r>0;){let e=r-1>>1;if(n[e][0]<=n[r][0])break;[n[e],n[r]]=[n[r],n[e]],r=e}}pop(){let e=this.a,t=e[0],n=e.pop();if(e.length){e[0]=n;for(let t=0;;){let n=t*2+1;if(n>=e.length||(n+1<e.length&&e[n+1][0]<e[n][0]&&n++,e[t][0]<=e[n][0]))break;[e[t],e[n]]=[e[n],e[t]],t=n}}return t}},qr=e=>Math.round(e*10)/10;async function Jr(){let i=e(),{lat:a,lon:o}=i,s=111320*Math.cos(a*Math.PI/180),c=e=>(e-o)*s,l=e=>(a-e)*Pr,u=[...await n()].map(e=>{let[n,i]=e.split(`_`).map(Number);return{key:e,i:n,j:i,cx:c((i+.5)*t),cz:l((n+.5)*r)}}).filter(e=>Math.abs(e.cx)<=Nr&&Math.abs(e.cz)<=Nr||i.way?.includes(e.key));if(!u.length)throw Error(`この場所の地図がありません。「地図」でダウンロードしてください。`);let d=new Map(u.map(e=>[e.key,e])),f=Math.ceil(Math.max(1500,...u.map(e=>Math.max(Math.abs(e.cx)+t*s/2,Math.abs(e.cz)+r*Pr/2)))/Ur)*Ur,p=(e,t)=>Math.abs(e)<=f&&Math.abs(t)<=f,m=async e=>{let t=await fetch(`cells/${e}`);if(!t.ok)throw Error(`cells/${e} がありません。`);return t},h=await Promise.all(u.map(async e=>({c:e,data:await(await m(`${e.key}.json`)).json(),dem:new Int16Array(await(await m(`${e.key}.dem`)).arrayBuffer())}))),g=Math.round(2*f/Ur)+1,_=new Map(h.map(e=>[e.c.i*1e5+e.c.j,e.dem])),v=(e,n)=>{let i=new Int16Array(4096),c,l=()=>{let t=-f+(e+.5)*64*Ur,r=-f+(n+.5)*64*Ur,i=u.map(e=>Math.hypot(e.cx-t,e.cz-r)),a=i.reduce((e,t)=>Math.min(e,t))+128*Ur*Math.SQRT1_2;return u.filter((e,t)=>i[t]<=a)};for(let d=0;d<64;d++){let p=-f+(n*64+d)*Ur,m=a-p/Pr;for(let n=0;n<64;n++){let a=-f+(e*64+n)*Ur,h=o+a/s,g=m,v=h,y=Math.floor(g/r),b=Math.floor(v/t),x=_.get(y*1e5+b);if(!x){let e=u[0],n=0xe8d4a51000;for(let t of c??=l()){let r=(t.cx-a)**2+(t.cz-p)**2;r<n&&(n=r,e=t)}y=e.i,b=e.j,x=_.get(e.i*1e5+e.j),g=Math.max(y*r,Math.min((y+1)*r,g)),v=Math.max(b*t,Math.min((b+1)*t,v))}let S=Math.max(0,Math.min(199.999999,(v/t-b)*Hr)),C=Math.max(0,Math.min(199.999999,(g/r-y)*Hr)),w=Math.floor(S),T=Math.floor(C),E=S-w,D=C-T,O=T*201+w;i[d*64+n]=Math.round((x[O]*(1-E)+x[O+1]*E)*(1-D)+(x[O+Hr+1]*(1-E)+x[O+Hr+2]*E)*D)}}return i},y=i.aim?{x:c(i.aim[1]),z:l(i.aim[0])}:void 0,b=new Mr(a,o,f,Ur,g,v,i.name,i.toward,y,i.line);b.covers=(e,n)=>_.has(Math.floor((a-n/Pr)/r)*1e5+Math.floor((o+e/s)/t));let x=e=>[...new Map(h.flatMap(t=>e(t.data).map(e=>[e.id,e]))).values()],S=e=>{let t=[];for(let n=0;n<e.length;n+=2)t.push(c(e[n+1]),l(e[n]));return t},C=x(e=>e.rail),w=new Map;for(let e of C)for(let[t,n]of e.n.entries())w.set(n,(w.get(n)??0)+(t===0||t===e.n.length-1?1:2));let T=[],E=new Map,D=[];for(let e of C){let t=S(e.p),n=n=>{let r=E.get(e.n[n]);return r===void 0&&E.set(e.n[n],r=T.push([qr(t[n*2]),qr(t[n*2+1])])-1),r},r=0;for(let i=1;i<e.n.length;i++){if(w.get(e.n[i])<=1&&i<e.n.length-1)continue;let a=t.slice(r*2,i*2+2),o=!1;for(let e=0;e<a.length;e+=2)o||=p(a[e],a[e+1]);o&&D.push({a:n(r),b:n(i),l:e.l,f:e.f,k:e.k,n:e.name,p:a.map(qr)}),r=i}}let O=(e,t)=>{for(let n=0;n<e.length;n+=2)for(let r=0;r<t.length;r+=2)if(Math.abs(e[n]-t[r])<.3&&Math.abs(e[n+1]-t[r+1])<.3)return!0;return!1},k=new Wr;D.forEach((e,t)=>k.add(e.p,t));let A=[];D.forEach((e,t)=>{for(let n of k.near(e.p))if(e.l>D[n].l)for(let[r,i]of Gr(e.p,D[n].p))A.push([t,qr(r),n,qr(i)])});let j=[];for(let e of x(e=>e.cross)){let t=S(e.p);e.s&&j.push(t);for(let n of k.near(t)){let r=D[n];if(e.l<0||r.l<=e.l||O(t,r.p))continue;let i=e.w?zr:Rr+6*e.l;for(let[e]of Gr(r.p,t))(r.lo??=[]).push([qr(e),qr(i)])}}let M=new Wr;j.forEach((e,t)=>M.add(e,t));for(let e of D){if(!(e.f&Ir)||e.f&3)continue;let t=[...M.near(e.p)].map(e=>j[e]),n=e.p,r=0,i=0;for(let e=0;e+3<n.length;e+=2){let a=n[e+2]-n[e],o=n[e+3]-n[e+1],s=Math.hypot(a,o),c=Math.floor(s/4)+1;for(let l=0;l<c;l++){let u=n[e]+a*((l+.5)/c),d=n[e+1]+o*((l+.5)/c);i++,t.some(e=>{for(let t=0;t+3<e.length;t+=2){let n=e[t+2]-e[t],r=e[t+3]-e[t+1],i=Math.hypot(n,r);if(!i||!s||Math.abs(a*n+o*r)<.9*i*s)continue;let c=Math.max(0,Math.min(1,((u-e[t])*n+(d-e[t+1])*r)/(i*i)));if(Math.hypot(e[t]+n*c-u,e[t+1]+r*c-d)<5)return!0}return!1})&&r++}}i&&r>.6*i&&(e.f|=Lr)}let N=new Map;for(let{data:e}of h)for(let[t,n,r,i]of e.stations)N.has(t)||N.set(t,[]),N.get(t).push([qr(c(r)),qr(l(n)),i]);let P={nodes:T,edges:D,over:A,stations:[...N].sort((e,t)=>e[0]<t[0]?-1:1).map(([e,t])=>({n:e,p:t}))},{tiles:ee,net:te}=Yr(b,x(e=>e.roads),S,D.filter(e=>e.l<=0&&!(e.f&Fr)).map(e=>e.p)),ne=new Map,re=e=>{let t=ne.get(e);return t||ne.set(e,t=fetch(`cells/${e}.bld.json`).then(e=>e.ok?e.json():[]).catch(()=>[])),t};return b.tile=async(e,n,i)=>{if(e===`roads`)return(ee.get(`${n}_${i}`)??[]).map(e=>e.slice());let u=b.tileBounds(n,i),f=o+u.x0/s,p=o+u.x1/s,m=a-u.z0/Pr,h=a-u.z1/Pr,g=[];for(let e=Math.floor(h/r);e<=Math.floor(m/r);e++)for(let n=Math.floor(f/t);n<=Math.floor(p/t);n++)if(d.has(`${e}_${n}`))for(let[i,...a]of await re(`${e}_${n}`)){let o=e*r+a[0]/1e6,s=n*t+a[1]/1e6;if(s<f||s>=p||o<h||o>=m)continue;let u=[i];for(let i=0;i<a.length;i+=2)u.push(Math.round(c(n*t+a[i+1]/1e6)*10),Math.round(l(e*r+a[i]/1e6)*10));g.push(u)}return g},{area:b,network:P,roadNet:te}}function Yr(e,t,n,r){let i=[],a=[],o=new Map,s=new Set,c=(e,t,n)=>(a.push([]),i.push({x:e,z:t,up:n})-1),l=t.map(e=>{let t=n(e.p),r=[];if(e.n.forEach((n,a)=>{let s=o.get(n);if(s===void 0&&o.set(n,s=c(t[a*2],t[a*2+1],e.u)),i[s].up=Math.min(i[s].up,e.u),r.length){let n=i[r[r.length-1]],o=t[a*2],s=t[a*2+1],l=Math.max(1,Math.ceil(Math.hypot(o-n.x,s-n.z)/8));for(let t=1;t<l;t++)r.push(c(n.x+(o-n.x)*t/l,n.z+(s-n.z)*t/l,e.u))}r.push(s)}),e.u)for(let e of r)s.add(e);for(let e=1;e<r.length;e++){let t=r[e-1],n=r[e],o=Math.hypot(i[t].x-i[n].x,i[t].z-i[n].z);a[t].push([n,o]),a[n].push([t,o])}return{width:e.w,rank:e.r,oneway:e.o??0,line:r}}),u=new Kr;for(i.forEach((e,t)=>u.push(e.up,t));u.size;){let[e,t]=u.pop();if(!(e>i[t].up))for(let[n,r]of a[t])e+Br*r<i[n].up&&u.push(i[n].up=e+Br*r,n)}let d=new Wr;r.forEach((e,t)=>d.add(e,t));let f=new Map;for(let{line:t}of l)for(let n=1;n<t.length;n++){let a=t[n-1],o=t[n];if(!s.has(a)||!s.has(o))continue;let c=[i[a].x,i[a].z,i[o].x,i[o].z],l=Math.hypot(c[2]-c[0],c[3]-c[1])||1;for(let t of d.near(c))for(let[n]of Gr(c,r[t])){let t=n/l,r=e.height(c[0]+(c[2]-c[0])*t,c[1]+(c[3]-c[1])*t)+Vr;for(let e of[a,o])f.set(e,Math.max(f.get(e)??-1e9,r))}}for(let[e,t]of f)u.push(-t,e);for(;u.size;){let[t,n]=u.pop(),r=-t;if(!(r<f.get(n)))for(let[t,o]of a[n]){let n=r-Br*o;n>(f.get(t)??e.height(i[t].x,i[t].z)+i[t].up)&&(f.set(t,n),u.push(-n,t))}}for(let[t,n]of f)i[t].up=Math.max(i[t].up,n-e.height(i[t].x,i[t].z));let p=new Map,m=(e,t,n,r)=>{let i=p.get(e),a=[Math.round(t*10),n,...r];i?i.push(a):p.set(e,[a])};for(let{width:t,rank:n,line:r}of l){let a=[],o=null;for(let s of r){let r=i[s],c=e.tileAt(r.x,r.z).join(`_`);a.push(Math.round(r.x*10),Math.round(r.z*10),Math.round(r.up*10)),o!==null&&c!==o&&(m(o,t,n,a),a=a.slice(-3)),o=c}a.length>3&&o!==null&&m(o,t,n,a)}let h={x:i.map(e=>e.x),z:i.map(e=>e.z),up:i.map(e=>e.up),next:i.map(()=>[])};for(let{width:e,rank:t,oneway:n,line:r}of l)for(let i=1;i<r.length;i++){let a=r[i-1],o=r[i];a!==o&&(n>=0&&h.next[a].push({to:o,width:e,rank:t,oneway:!!n}),n<=0&&h.next[o].push({to:a,width:e,rank:t,oneway:!!n}))}return{tiles:p,net:h}}var Xr=(e,t,n)=>Math.max(t,Math.min(n,e)),Y=(e,t,n)=>e+(t-e)*n,Zr=(e,t,n,r)=>Y(e,t,1-Math.exp(-n*r)),Qr={fine:`快晴`,clear:`晴れ`,cloudy:`曇り`,rain:`雨`,fog:`霧`},$r=[`fine`,`fine`,`clear`,`clear`,`cloudy`,`cloudy`,`rain`,`fog`],X=e=>new d(e),ei=X(3110864),ti=X(12179696),ni=X(3817340),ri=X(16751194),ii=X(659748),ai=X(2108748),oi=X(9278620),si=X(8360904),ci=X(16777215),li=X(2765648),ui=X(16757370),di=X(16777215),fi=(e,t,n)=>{let r=Xr((n-e)/(t-e),0,1);return r*r*(3-2*r)},pi=class{scene;time=9;dayLength=720;weather=`clear`;weatherTimer=150;overcast=0;cloudless=0;sheltered=!1;rain=0;fogAmt=0;night=0;day=1;sun=new xe(16777215,3);hemi=new Se(12573183,7038295,1);sky;skyUniforms={top:{value:new d},horizon:{value:new d},sunDir:{value:new u(0,1,0)},sunColor:{value:new d(1,1,1)},stars:{value:0},time:{value:0},cover:{value:.4},cloudColor:{value:new d(1,1,1)},moon:{value:0}};rainMesh;rainPos;RAIN_N=1400;fog=new fe(16777215,120,900);top=new d;hor=new d;sunDir=new u;constructor(e){this.scene=e,e.fog=this.fog;let t=this.sun;t.castShadow=!0,t.shadow.mapSize.set(2048,2048);let n=t.shadow.camera;n.left=n.bottom=-75,n.right=n.top=75,n.near=1,n.far=420,t.shadow.bias=-4e-4,t.shadow.normalBias=.06,e.add(t,t.target,this.hemi),this.sky=new L(new M(2500,24,12),new se({side:1,depthWrite:!1,fog:!1,uniforms:this.skyUniforms,vertexShader:`varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,fragmentShader:`
          uniform vec3 top; uniform vec3 horizon; uniform vec3 sunDir; uniform vec3 sunColor; uniform float stars;
          uniform float time; uniform float cover; uniform vec3 cloudColor; uniform float moon;
          varying vec3 vDir;
          float hash(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719))) * 43758.5453); }
          float hash2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
          float noise(vec2 p){
            vec2 i = floor(p), f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(mix(hash2(i), hash2(i + vec2(1.0, 0.0)), f.x), mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), f.x), f.y);
          }
          float fbm(vec2 p){
            float a = 0.5, s = 0.0;
            for (int i = 0; i < 5; i++) { s += a * noise(p); p = p * 2.03 + vec2(17.0, 9.0); a *= 0.5; }
            return s;
          }
          void main(){
            vec3 d = normalize(vDir);
            float h = clamp(d.y, 0.0, 1.0);
            vec3 col = mix(horizon, top, pow(h, 0.55));

            // clouds: a drifting noise layer projected onto a flat ceiling, thinning out towards the horizon
            float cloud = 0.0, thick = 0.0;
            if (d.y > 0.0) {
              vec2 uv = d.xz / (d.y + 0.14) * 1.15 + vec2(time * 0.006, time * 0.0025);
              float n = fbm(uv);
              float edge = mix(0.66, 0.26, cover);
              cloud = smoothstep(edge, edge + 0.2, n) * smoothstep(0.0, 0.1, d.y);
              thick = smoothstep(edge + 0.1, edge + 0.45, n);
            }

            float s = max(dot(d, sunDir), 0.0);
            float veil = 1.0 - cloud * 0.92;
            if (moon > 0.5) {
              // moon: pale disc with darker maria and a soft halo
              vec3 r = normalize(cross(sunDir, vec3(0.0, 1.0, 0.0)));
              vec3 u = cross(r, sunDir);
              vec2 q = vec2(dot(d, r), dot(d, u)) / 0.05;
              float disc = smoothstep(0.99870, 0.99895, s);
              float maria = smoothstep(0.42, 0.7, fbm(q * 2.6 + 3.0));
              col += sunColor * (disc * (0.98 - maria * 0.4) + pow(s, 140.0) * 0.12 + pow(s, 10.0) * 0.04) * veil;
            } else {
              // sun: bright disc inside a tight corona and a wide glow
              float disc = smoothstep(0.99925, 0.99950, s);
              col += sunColor * (disc * 7.0 + pow(s, 260.0) * 1.2 + pow(s, 12.0) * 0.28) * veil;
            }

            vec3 g = floor(d * 220.0);
            float st = step(0.9975, hash(g)) * stars * smoothstep(0.02, 0.3, d.y);
            col += vec3(st) * (1.0 - cloud);

            // cloud bodies are lit from above: darker where thick, with a silver lining near the sun or moon
            vec3 cc = cloudColor * (1.0 - thick * 0.38) + sunColor * pow(s, 24.0) * 0.35;
            col = mix(col, cc, cloud * 0.93);

            if (d.y < 0.0) col = mix(horizon, horizon * 0.6, clamp(-d.y * 4.0, 0.0, 1.0));
            gl_FragColor = vec4(col, 1.0);
          }`})),this.sky.frustumCulled=!1,this.sky.renderOrder=-10,e.add(this.sky),this.rainPos=new Float32Array(this.RAIN_N*6);for(let e=0;e<this.RAIN_N;e++)this.resetDrop(e,!0);let r=new k;r.setAttribute(`position`,new w(this.rainPos,3)),this.rainMesh=new ye(r,new oe({color:11453656,transparent:!0,opacity:.45,fog:!1})),this.rainMesh.frustumCulled=!1,this.rainMesh.visible=!1,e.add(this.rainMesh)}resetDrop(e,t){let n=(Math.random()-.5)*44,r=(Math.random()-.5)*44,i=t?Math.random()*26:26,a=this.rainPos;a[e*6]=n,a[e*6+1]=i,a[e*6+2]=r,a[e*6+3]=n+.12,a[e*6+4]=i-.9,a[e*6+5]=r}setWeather(e){this.weather=e,this.weatherTimer=120+Math.random()*180}carryOver(e,t){Number.isFinite(e)&&(this.time=(e%24+24)%24),t in Qr&&(this.setWeather(t),this.overcast=t===`fine`||t===`clear`?0:t===`cloudy`?.7:1,this.cloudless=+(t===`fine`),this.rain=+(t===`rain`),this.fogAmt=t===`fog`?1:t===`rain`?.35:0)}get horizon(){return this.hor}get clock(){let e=Math.floor(this.time),t=Math.floor((this.time-e)*60);return`${String(e).padStart(2,`0`)}:${String(t).padStart(2,`0`)}`}update(e,t,n){this.time=(this.time+e*24/this.dayLength)%24,this.weatherTimer-=e,this.weatherTimer<=0&&this.setWeather($r[Math.floor(Math.random()*$r.length)]);let r=this.weather;this.overcast=Zr(this.overcast,r===`fine`||r===`clear`?0:r===`cloudy`?.7:1,.35,e),this.cloudless=Zr(this.cloudless,+(r===`fine`),.35,e),this.rain=Zr(this.rain,+(r===`rain`),.4,e),this.fogAmt=Zr(this.fogAmt,r===`fog`?1:r===`rain`?.35:0,.3,e);let i=(this.time-6)/24*Math.PI*2,a=Math.sin(i);this.day=fi(-.08,.22,a),this.night=1-fi(-.12,.1,a);let o=Xr(1-Math.abs(a)/.32,0,1)*(1-this.overcast*.8);this.top.copy(ii).lerp(ei,this.day).lerp(ni,o*.6),this.hor.copy(ai).lerp(ti,this.day).lerp(ri,o*.85);let s=Y(.08,1,this.day),c=oi.clone().multiplyScalar(s);this.top.lerp(c.clone().multiplyScalar(.8),this.overcast*.85),this.hor.lerp(c,this.overcast*.85),this.top.multiplyScalar(1-.12*this.cloudless*this.day),this.skyUniforms.top.value.copy(this.top),this.skyUniforms.horizon.value.copy(this.hor),this.skyUniforms.stars.value=this.night*(1-this.overcast),this.skyUniforms.time.value+=e,this.skyUniforms.cover.value=Y(Y(.52,1,this.overcast),-.9,this.cloudless),this.skyUniforms.cloudColor.value.copy(li).lerp(ci,this.day).lerp(ui,o*.55).multiplyScalar(1-this.overcast*.4);let l=a>=0;this.sunDir.set(Math.cos(i)*.85,Math.abs(a)+.12,.42).normalize(),l||(this.sunDir.x*=-1),this.skyUniforms.sunDir.value.copy(this.sunDir),this.skyUniforms.moon.value=+!l;let u=l?1-this.overcast:1-this.overcast*.9;this.skyUniforms.sunColor.value.setRGB(1,Y(.75,.97,this.day),Y(.5,.9,this.day)).multiplyScalar(u),l||this.skyUniforms.sunColor.value.setRGB(.82,.88,1).multiplyScalar(u*fi(0,.12,-a));let d=l?fi(0,.25,a)*3.2*(1-this.overcast*.75):.8*(1-this.overcast*.6)*fi(.02,.2,-a);this.sun.intensity=d,this.sun.color.setRGB(1,l?Y(.7,.96,fi(0,.5,a)):.86,l?Y(.45,.9,fi(0,.5,a)):1);let f=Math.round(t.x/2)*2,p=Math.round(t.z/2)*2;this.sun.target.position.set(f,t.y,p),this.sun.position.set(f+this.sunDir.x*200,t.y+this.sunDir.y*200,p+this.sunDir.z*200),this.hemi.intensity=Y(1.15,1.75,this.day)*(1-this.overcast*.25*this.day),this.hemi.color.copy(this.top).lerp(di,.72).lerp(si,this.night*.8),this.hemi.groundColor.setRGB(.6,.57,.52).multiplyScalar(Y(.75,1,this.day)),this.fog.color.copy(this.hor),this.fog.near=Y(350,12,this.fogAmt),this.fog.far=Y(2600,170,this.fogAmt),this.sky.position.copy(n.position);let m=this.rain>.03&&!this.sheltered;if(this.rainMesh.visible=m,m){this.rainMesh.material.opacity=.5*this.rain;let t=this.rainPos,r=38*e;for(let e=0;e<this.RAIN_N;e++)t[e*6+1]-=r,t[e*6+4]-=r,t[e*6+4]<-2&&this.resetDrop(e,!1);this.rainMesh.geometry.attributes.position.needsUpdate=!0,this.rainMesh.position.set(n.position.x,n.position.y-8,n.position.z)}}get grip(){return 1-this.rain*.35}};function mi(e,t,n,r=!0){let a=document.createElement(`canvas`);a.width=e,a.height=t,n(a.getContext(`2d`));let s=new re(a);return s.colorSpace=o,r&&(s.wrapS=s.wrapT=i),s.anisotropy=16,s}var hi=7,Z=()=>(hi=hi*16807%2147483647)/2147483647,gi=(e,t)=>mi(256,256,n=>{n.fillStyle=`#6f675e`,n.fillRect(0,0,256,256);for(let e=0;e<14e3;e++){let e=70+Math.floor(Z()*80);n.fillStyle=`rgb(${e+8},${e},${e-8})`,n.fillRect(Z()*256,Z()*256,3,3)}for(let t=0;t<4;t++)n.fillStyle=e,n.fillRect(38,t*64+20,180,24);n.fillStyle=`rgba(96,58,34,0.4)`;for(let e of[-1,1])n.fillRect(128+e*t-9,0,18,256)}),_i=()=>mi(256,256,e=>{e.fillStyle=`#6f675e`,e.fillRect(0,0,256,256);for(let t=0;t<14e3;t++){let t=70+Math.floor(Z()*80);e.fillStyle=`rgb(${t+8},${t},${t-8})`,e.fillRect(Z()*256,Z()*256,3,3)}}),vi=()=>mi(128,128,e=>{e.fillStyle=`#aaa59c`,e.fillRect(0,0,128,128);for(let t=0;t<2e3;t++)e.fillStyle=`rgba(0,0,0,${Z()*.1})`,e.fillRect(Z()*128,Z()*128,3,3)}),yi=e=>mi(256,256,t=>{t.fillStyle=e?`#000`:`#fff`,t.fillRect(0,0,256,256);for(let n=0;n<8;n++)for(let r=0;r<8;r++){let i=(r*7+n*13+r*n)%5<2;t.fillStyle=e?i?`#ffd98a`:`#000`:`#5d6b7a`,t.fillRect(r*32+6,n*32+7,20,18)}}),bi=()=>mi(128,256,e=>{e.fillStyle=`#55575b`,e.fillRect(0,0,128,256);for(let t=0;t<3e3;t++){let t=70+Math.floor(Z()*40);e.fillStyle=`rgb(${t},${t},${t+3})`,e.fillRect(Z()*128,Z()*256,2,2)}e.fillStyle=`#d9d9d4`,e.fillRect(4,0,3,256),e.fillRect(121,0,3,256),e.fillRect(62,0,4,128)}),xi=(e,t=!1)=>mi(256,512,n=>{n.fillStyle=e===`floor`?`#33302c`:`#4c4a45`,n.fillRect(0,0,256,512);for(let e=0;e<9e3;e++)n.fillStyle=Z()<.5?`rgba(0,0,0,${Z()*.16})`:`rgba(255,245,225,${Z()*.07})`,n.fillRect(Z()*256,Z()*512,3,3);let r=()=>{t&&(n.fillStyle=`rgba(3,3,5,0.66)`,n.fillRect(0,0,256,512))};if(e===`floor`)return r();for(let e=0;e<512;e+=64){n.fillStyle=`#24221f`,n.fillRect(0,e,256,3),n.fillStyle=`rgba(255,245,225,0.14)`,n.fillRect(0,e+3,256,2),n.fillStyle=`#2b2926`;for(let t=30;t<256;t+=64)n.fillRect(t,e+10,7,9)}let i=(e,t,r,i)=>{let a=n.createRadialGradient(e,t,0,e,t,r);a.addColorStop(0,`rgba(255,226,165,${i})`),a.addColorStop(1,`rgba(255,226,165,0)`),n.fillStyle=a,n.fillRect(e-r,t-r,r*2,r*2)};if(e===`roof`)r(),i(0,256,150,t?.06:.22),i(256,256,150,t?.06:.22);else{n.fillStyle=`rgba(12,10,8,0.5)`,n.fillRect(0,0,46,512),n.fillStyle=`#a39f8e`,n.fillRect(77,0,5,512);for(let[e,t]of[[128,`#17171a`],[137,`#7a4a1e`],[146,`#17171a`]]){n.fillStyle=t,n.fillRect(e,0,5,512),n.fillStyle=`#8d8a82`;for(let t=20;t<512;t+=64)n.fillRect(e-3,t,11,5)}r(),i(188,256,t?90:190,t?.35:.6),n.fillStyle=`#fff6d8`,n.fillRect(183,226,10,60)}}),Si=(e,t=1)=>new F({color:0,emissive:16777215,emissiveMap:e,emissiveIntensity:t,roughness:1,side:2});function Ci(){let e=()=>gi(`#93908a`,40),t=()=>gi(`#bbb8b0`,54);return{facade:new F({map:yi(!1),vertexColors:!0,emissive:16777215,emissiveMap:yi(!0),emissiveIntensity:0,roughness:.8}),roof:new F({vertexColors:!0,roughness:.95}),bed:new F({map:e(),roughness:.95,side:2}),gravel:new F({map:_i(),roughness:.95,side:2}),longBed:new F({map:t(),roughness:.95,side:2}),steel:new F({color:9146002,roughness:.35,metalness:.85,side:2}),deck:new F({map:vi(),roughness:.92,side:2}),lining:new F({color:5591629,roughness:.95,side:2}),tunnelWall:Si(xi(`wall`)),tunnelRoof:Si(xi(`roof`)),tunnelFloor:Si(xi(`floor`)),darkWall:Si(xi(`wall`,!0)),darkRoof:Si(xi(`roof`,!0)),darkFloor:Si(xi(`floor`,!0)),darkBed:Si(e(),.22),darkLongBed:Si(t(),.22),platform:new F({color:12170926,roughness:.9}),litPlatform:new F({color:12170926,roughness:.9,emissive:16768168,emissiveIntensity:0}),lamp:new F({color:0,emissive:16773584,emissiveIntensity:1,roughness:1}),road:new F({map:bi(),roughness:.95,side:2}),canopy:new F({color:7173244,roughness:.7,metalness:.2}),edgeLine:new F({color:15909424,roughness:.8})}}var wi=700,Ti=2200,Q=48,Ei=`https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto`,Di=1.067,Oi=1.435,ki=e=>new Promise(t=>{let n=new Image;n.crossOrigin=`anonymous`,n.onload=()=>t(n),n.onerror=()=>t(null),n.src=e});function $(e,t,n,r){let i=[],a=[];for(let o=0;o+1<n.length;o++){if(r&&!r(o))continue;let s=o*3,c=s+3;for(let[n,r]of[[e,s],[t,s],[t,c],[e,s],[t,c],[e,c]])i.push(n[r],n[r+1],n[r+2]);a.push(0,n[o],1,n[o],1,n[o+1],0,n[o],1,n[o+1],0,n[o+1])}let o=new k;return o.setAttribute(`position`,new T(i,3)),o.setAttribute(`uv`,new T(a,2)),o.computeVertexNormals(),o}var Ai=1.8,ji=class{area;track;mat;group=new de;tiles=new Map;samples=new Map;near=new Map;sincePlan=1e9;queue=[];buildings=0;signs=new Map;removed;roadEdits;halts;constructor(e,t,n,r=gn()){this.area=e,this.track=t,this.mat=n,this.removed=r.removed.map(t=>yn(e,t)),this.roadEdits=r.road.map(t=>Sn(e,t)),this.halts=t.edges.flatMap(e=>e.stops.map(n=>t.point(e,n.s,{x:0,y:0,z:0})));for(let n of t.edges)for(let t=0;t<n.x.length;t++){let[r,i]=e.tileAt(n.x[t],n.z[t]);this.push(this.samples,`${r}_${i}`,{e:n,k:t}),this.push(this.near,`${Math.floor(n.x[t]/20)},${Math.floor(n.z[t]/20)}`,{e:n,k:t})}}push(e,t,n){let r=e.get(t);r?r.push(n):e.set(t,[n])}around(e,t,n,r){for(let i=Math.floor((e-n)/20);i<=Math.floor((e+n)/20);i++)for(let a=Math.floor((t-n)/20);a<=Math.floor((t+n)/20);a++)for(let o of this.near.get(`${i},${a}`)??[]){let i=Math.hypot(o.e.x[o.k]-e,o.e.z[o.k]-t);i<=n&&r(o,i)}}ground(e,t){let n=this.area.height(e,t);return this.around(e,t,16,({e,k:t},r)=>{let i=e.y[t]-(e.street?.12:.6);this.area.height(e.x[t],e.z[t])-i>7||(n=Math.min(n,i+Math.max(0,r-11)*.8))}),n}beside(e,t,[n,r],i){let a=0;return this.around(e.x[t],e.z[t],7.5,o=>{if(o.e===e||Math.abs(o.e.y[o.k]-e.y[t])>1.2)return;let s=o.e.x[o.k]-e.x[t],c=o.e.z[o.k]-e.z[t],l=(s*n+c*r)*i;l>.3&&l<7&&Math.abs(c*n-s*r)<=2.6&&(!a||l<a)&&(a=l)}),a}platformAt(e,t){if(t+1>=e.x.length||!e.bays.some(n=>e.tram?e.s[t+1]>n.s-Yn(e)&&e.s[t]<n.s+Yn(e):Math.abs(e.s[t]-n.s)<=Yn(e)))return null;let n=null;for(let r of[1,-1]){let i=this.room(e,t,r),a=e.tram?i>=4.3?1.6:0:Math.min(2.8,i-1.6-Ai);a>=(e.tram?1.6:.8)&&(!n||a>n.width)&&(n={side:r,width:a})}return n&&q.test(e.name)&&this.covers(e,t,n)?null:n}covers(e,t,{side:n,width:r}){let i=e.x[t+1]-e.x[t],a=e.z[t+1]-e.z[t],o=Math.hypot(i,a)||1,s=Ai+r/2,c=!1;return this.around(e.x[t]+i/2+a/o*n*s,e.z[t]+a/2-i/o*n*s,r/2+3.5,(n,i)=>{if(n.e===e||Math.abs(n.e.y[n.k]-e.y[t])>=3)return;let a=n.k===0||n.k===n.e.x.length-1;(i<r/2+1.2||a&&!this.track.branches({edge:n.e,s:n.k===0?0:n.e.length,dir:n.k===0?-1:1}).length)&&(c=!0)}),c}roofHits(e,t,n,r,i){let a=!1;return this.around(n,r,i+8,({e:o,k:s})=>{if(a||o===e||s+1>=o.x.length)return;let c=o.y[s]-e.y[t];if(c<-2||c>9)return;let l=o.x[s],u=o.z[s],d=o.x[s+1]-l,f=o.z[s+1]-u,p=Math.max(0,Math.min(1,((n-l)*d+(r-u)*f)/(d*d+f*f||1)));Math.hypot(n-l-d*p,r-u-f*p)<i+1.4&&(a=!0)}),a}room(e,t,n){let r=e.x[t+1]-e.x[t],i=e.z[t+1]-e.z[t],a=Math.hypot(r,i)||1,o=r/a,s=i/a,c=s*n,l=-o*n,u=e.x[t]+r/2,d=e.z[t]+i/2,f=8;return this.around(u,d,30,({e:n,k:r})=>{if(n===e||r+1>=n.x.length||Math.abs(n.y[r]-e.y[t])>=3)return;let[i,p]=[r,r+1].map(e=>[(n.x[e]-u)*o+(n.z[e]-d)*s,(n.x[e]-u)*c+(n.z[e]-d)*l]),m=p[0]-i[0],h=0,g=1;if(Math.abs(m)>1e-6){let e=(-a/2-i[0])/m,t=(a/2-i[0])/m;h=Math.max(0,Math.min(e,t)),g=Math.min(1,Math.max(e,t))}else if(Math.abs(i[0])>a/2)return;if(h>g)return;let _=i[1]+(p[1]-i[1])*h,v=i[1]+(p[1]-i[1])*g;Math.max(_,v)>.35&&(f=Math.min(f,Math.max(0,Math.min(_,v))))}),f}inTheWay(e,t,[n,r],i){let a=!1;return this.around(e.x[t],e.z[t],5,o=>{let s=o.e.y[o.k]-e.y[t];if(o.e===e||s<-5||s>.6)return;let c=o.e.x[o.k]-e.x[t],l=o.e.z[o.k]-e.z[t],u=(c*n+l*r)*i;u>.5&&u<4.1&&Math.abs(l*n-c*r)<=2.6&&(a=!0)}),a}clearTo(e,t,[n,r],i,a,o,s){let c=a;return this.around(e.x[t],e.z[t],a+6,({e:a,k:l})=>{let u=a.y[l]-e.y[t];if(a===e||u+4.3<o||u+.3>s)return;let d=a.x[l]-e.x[t],f=a.z[l]-e.z[t],p=(d*n+f*r)*i;p>.5&&Math.abs(f*n-d*r)<=3&&(c=Math.min(c,p-1.9))}),c}overTrack(e,t){let n=!1,r=e.x[t],i=e.z[t];return this.around(r,i,8,({e:a,k:o})=>{if(a===e||o+1>=a.x.length||a.y[o]>e.y[t]-1.5)return;let s=a.x[o],c=a.z[o],l=a.x[o+1]-s,u=a.z[o+1]-c,d=Math.max(0,Math.min(1,((r-s)*l+(i-c)*u)/(l*l+u*u||1)));Math.hypot(s+l*d-r,c+u*d-i)<2.8&&(n=!0)}),n}get busy(){return this.queue.length>0}dispose(){for(let[e,t]of this.tiles)this.drop(e,t);this.queue=[]}update(e,t){if(this.sincePlan+=e,this.queue.shift()?.(),this.sincePlan<.5)return;this.sincePlan=0;let[n,r]=this.area.tileAt(t.x,t.z),i=new Map;for(let e=-6;e<=6;e++)for(let a=-6;a<=6;a++){let o=this.area.tileBounds(n+e,r+a),s=Math.hypot(Math.max(o.x0-t.x,0,t.x-o.x1),Math.max(o.z0-t.z,0,t.z-o.z1));s<Ti&&Math.abs(o.x0)<this.area.half&&Math.abs(o.z0)<this.area.half&&i.set(`${n+e}_${r+a}`,{tx:n+e,ty:r+a,d:s})}for(let[e,t]of this.tiles)i.has(e)||this.drop(e,t);for(let[e,{tx:t,ty:n,d:r}]of[...i].sort((e,t)=>e[1].d-t[1].d)){let i=this.tiles.get(e);if(!i){i={tx:t,ty:n,group:new de,disposables:[],sharp:!1,city:null,dead:!1},this.tiles.set(e,i),this.group.add(i.group);let r=i;this.queue.push(()=>!r.dead&&this.land(r))}if(r<wi&&!i.sharp){i.sharp=!0;let e=i;this.queue.push(()=>!e.dead&&this.city(e))}}}drop(e,t){t.dead=!0,this.group.remove(t.group);for(let e of t.disposables)e.dispose();this.tiles.delete(e)}mesh(e,t,n,r=e.group,i=!1){let a=new L(t,n);return a.receiveShadow=!0,a.castShadow=i,r.add(a),e.disposables.push(t),a}opened(e,t,n){let r=Array.from(e),i=Array.from(t),a=[];for(let o=0;o<n.length;o+=3){let[s,c,l]=[n[o],n[o+1],n[o+2]],u=(e,t,n,r)=>Array.from({length:t},(i,a)=>e[s*t+a]*(1-n-r)+e[c*t+a]*n+e[l*t+a]*r),d=u(e,3,1/3,1/3),f=[];this.around(d[0],d[2],16,e=>f.push(e));let p=Math.min(e[s*3+1],e[c*3+1],e[l*3+1]),m=Math.max(e[s*3+1],e[c*3+1],e[l*3+1]),h=f.filter(({e,k:t})=>m>e.y[t]-.5&&p<e.y[t]+5.5),g=(e,t,n)=>h.some(({e:r,k:i})=>{if(i+1>=r.x.length)return!1;let a=r.x[i],o=r.z[i],s=r.x[i+1]-a,c=r.z[i+1]-o,l=Math.max(0,Math.min(1,((e-a)*s+(n-o)*c)/(s*s+c*c||1))),u=r.y[i]+(r.y[i+1]-r.y[i])*l;return t>u-.05&&t<u+5.2&&Math.hypot(a+s*l-e,o+c*l-n)<2.5}),_=[],v=!1;if(h.length)for(let t=0;t<8;t++)for(let n=0;t+n<8;n++){let r=[[[t,n],[t+1,n],[t,n+1]],...t+n<7?[[[t+1,n],[t+1,n+1],[t,n+1]]]:[]];for(let t of r){let n=t.map(([e,t])=>[e/8,t/8]),[r,i,a]=u(e,3,(n[0][0]+n[1][0]+n[2][0])/3,(n[0][1]+n[1][1]+n[2][1])/3);g(r,i,a)?v=!0:_.push(n)}}if(!v)a.push(s,c,l);else for(let n of _)for(let[o,s]of n)a.push(r.length/3),r.push(...u(e,3,o,s)),i.push(...u(t,2,o,s))}return{pos:new Float32Array(r),uv:new Float32Array(i),idx:new Uint32Array(a)}}footing(e,t){let[n,r]=this.area.tileAt(e,t),i=this.area.tileBounds(n,r),a=(i.x1-i.x0)/Q,o=(i.z1-i.z0)/Q,s=`${n},${r},${Math.floor((e-i.x0)/a)},${Math.floor((t-i.z0)/o)}`,c=this.feet.get(s);if(c!==void 0)return c;let l=i.x0+Math.floor((e-i.x0)/a)*a,u=i.z0+Math.floor((t-i.z0)/o)*o,d=Math.min(this.ground(l,u),this.ground(l+a,u),this.ground(l,u+o),this.ground(l+a,u+o))-.5;return this.feet.set(s,d),d}feet=new Map;overRoof(e,t,n,r,i){let a=n-e,o=r-t,s=a*a+o*o||1,c=-1/0;return this.around((e+n)/2,(t+r)/2,Math.sqrt(s)/2+3.5,({e:n,k:r})=>{if(n.y[r]-this.area.height(n.x[r],n.z[r])>=-6&&n.y[r]+4.5>i)return;let l=Math.max(0,Math.min(1,((n.x[r]-e)*a+(n.z[r]-t)*o)/s));Math.hypot(e+a*l-n.x[r],t+o*l-n.z[r])<3.5&&(c=Math.max(c,n.y[r]+5))}),c}land(e){let t=this.area.tileBounds(e.tx,e.ty),n=new Float32Array(7203),r=new Float32Array(4802),i=new Uint32Array(13824);for(let e=0;e<49;e++)for(let i=0;i<49;i++){let a=t.x0+(t.x1-t.x0)*i/Q,o=t.z0+(t.z1-t.z0)*e/Q,s=e*49+i;n.set([a,this.ground(a,o),o],s*3),r.set([i/Q,1-e/Q],s*2)}for(let e=0,t=0;e<Q;e++)for(let n=0;n<Q;n++){let r=e*49+n,a=r+49;i.set([r,a,r+1,r+1,a,a+1],t),t+=6}let a=this.opened(n,r,i),o=new k;o.setAttribute(`position`,new w(a.pos,3)),o.setAttribute(`uv`,new w(a.uv,2)),o.setIndex(new w(a.idx,1)),o.computeVertexNormals();let s=new F({color:9080704,roughness:1});this.mesh(e,o,s),e.disposables.push(s),this.drape(e,s,!1),this.rails(e)}async drape(e,t,n){let r=n?18:16,i=2**(r-16),a=await Promise.all(Array.from({length:i*i},(t,n)=>ki(`${Ei}/${r}/${e.tx*i+n%i}/${e.ty*i+Math.floor(n/i)}.jpg`)));if(e.dead||a.every(e=>!e))return;let s=document.createElement(`canvas`);s.width=s.height=256*i;let c=s.getContext(`2d`);c.fillStyle=`#5c7385`,c.fillRect(0,0,s.width,s.height),a.forEach((e,t)=>e&&c.drawImage(e,t%i*256,Math.floor(t/i)*256));let l=new re(s);l.colorSpace=o,l.anisotropy=16,e.disposables.push(l);let u=new F({map:l,roughness:1});e.disposables.push(u),e.group.children[0].material=u}rails(e){let t=new Map;for(let{e:n,k:r}of this.samples.get(`${e.tx}_${e.ty}`)??[])(t.get(n)??t.set(n,[]).get(n)).push(r);let n=[],r=[],i=[],a=[],o=[],s=[],c=[],l=[],u=[],d=[],f=[],p=[],m=[],h=[];for(let[e,g]of t)for(let t=0;t<g.length;){let _=t;for(;_+1<g.length&&g[_+1]===g[_]+1;)_++;let v=g[t],y=Math.min(e.x.length-1,g[_]+1);if(t=_+1,y<=v)continue;let b=Array.from({length:y-v+1},(e,t)=>v+t),x=b.map(t=>{let n=Math.max(0,t-1),r=Math.min(e.x.length-1,t+1),i=Math.hypot(e.x[r]-e.x[n],e.z[r]-e.z[n])||1;return[(e.z[r]-e.z[n])/i,-(e.x[r]-e.x[n])/i]}),S=(t,n)=>b.flatMap((r,i)=>[e.x[r]+x[i][0]*t,e.y[r]+n,e.z[r]+x[i][1]*t]),C=b.map(t=>e.s[t]/2.4),w=b.map(t=>e.y[t]-this.area.height(e.x[t],e.z[t])),T=e=>w[e]<-6&&w[e+1]<-6,E=b.map(t=>this.halts.every(n=>Math.hypot(n.x-e.x[t],n.z-e.z[t])>160)),D=e=>T(e)&&!E[e],O=e=>T(e)&&E[e],k=q.test(e.name)||e.tram;k&&e.bridge;let A=k?1.75:e.shinkansen?2.3:2,j=k&&!e.bridge?m:i;e.street||((e.shinkansen?f:n).push($(S(1.7,-.3),S(-1.7,-.3),C,e=>!O(e))),(e.shinkansen?p:d).push($(S(1.7,-.3),S(-1.7,-.3),C,O)));for(let t of[-1,1]){let n=t*(e.shinkansen?Oi:Di)/2;r.push($(S(n+.035,0),S(n-.035,0),C),$(S(n+.035,0),S(n+.06,-.16),C),$(S(n-.035,0),S(n-.06,-.16),C))}let M=e=>w[e]>1.6||w[e+1]>1.6,N=b.map(t=>{let n=e.y[t];return this.around(e.x[t],e.z[t],12,({e:r,k:i})=>{if(r===e||i+1>=r.x.length)return;let a=r.x[i],o=r.z[i],s=r.x[i+1]-a,c=r.z[i+1]-o,l=Math.max(0,Math.min(1,((e.x[t]-a)*s+(e.z[t]-o)*c)/(s*s+c*c||1))),u=r.y[i]+(r.y[i+1]-r.y[i])*l;u<n&&e.y[t]-u<2.5&&Math.hypot(a+s*l-e.x[t],o+c*l-e.z[t])<5&&(n=u)}),e.y[t]-n}),P=N.map((e,t)=>Math.max(e,N[t-1]??0,N[t+1]??0)),ee=k?-6:.8,te=e=>(w[e]>ee||w[e+1]>ee)&&w[e]<=2.4&&w[e+1]<=2.4;if(!e.street&&b.some((e,t)=>t+1<b.length&&te(t)))for(let t of[1,-1]){let n=b.map((n,r)=>this.beside(e,n,x[r],t)),r=b.map((e,r)=>t*(n[r]?n[r]/2+.05:A)),a=t=>b.flatMap((n,i)=>{let a=e.x[n]+x[i][0]*r[i],o=e.z[n]+x[i][1]*r[i];return[a,t(n,a,o,i),o]});(k?m:i).push($(b.flatMap((t,n)=>[e.x[t],e.y[t]-.38-P[n],e.z[t]]),a((t,n,r,i)=>e.y[t]-.38-P[i]),C,e=>te(e)&&!M(e)));let o=a(t=>e.y[t]-(e.y[t]-this.area.height(e.x[t],e.z[t])>1.6?1.6:.34)),s=a((t,n,r)=>Math.min(e.y[t]-1.6,this.footing(n,r)));(k?m:i).push($(o,s,C,r=>te(r)&&!(n[r]&&n[r+1])&&!this.inTheWay(e,b[r],x[r],t)&&!this.inTheWay(e,b[r+1],x[r+1],t)))}if(b.some((e,t)=>w[t]>1.6)){let t=[1,-1].map(t=>b.map((n,r)=>this.beside(e,n,x[r],t))),n=(n,r,i)=>b.flatMap((a,o)=>{let s=r*Math.max(A,t[n][o]/2+.05);return[e.x[a]+x[o][0]*s,e.y[a]+i-P[o],e.z[a]+x[o][1]*s]});for(let e of[-.45,-1.6])j.push($(n(0,1,e),n(1,-1,e),C,M));[1,-1].forEach((n,r)=>j.push($(S(n*A,e.shinkansen?.6:k?-.3:.3),S(n*A,-1.6),C,i=>M(i)&&!(t[r][i]&&t[r][i+1])&&!this.inTheWay(e,b[i],x[i],n)&&!this.inTheWay(e,b[i+1],x[i+1],n)))),b.forEach((t,n)=>{t%5!=0||w[n]<=2.4||this.overTrack(e,t)||h.push({e,k:t,turn:Math.atan2(x[n][0],x[n][1])+Math.PI/2,stone:j===m})})}if(b.some((e,t)=>w[t]<-6)){let t=b.map(t=>e.s[t]/12);o.push($(S(2.6,4.9),S(-2.6,4.9),t,D)),s.push($(S(2.6,-.42),S(-2.6,-.42),t,D)),l.push($(S(2.6,4.9),S(-2.6,4.9),t,O)),u.push($(S(2.6,-.42),S(-2.6,-.42),t,O));for(let n of[-1,1]){let r=t=>T(t)&&!this.inTheWay(e,b[t],x[t],n);a.push($(S(n*2.6,-.42),S(n*2.6,4.9),t,e=>r(e)&&!E[e])),c.push($(S(n*2.6,-.42),S(n*2.6,4.9),t,e=>r(e)&&E[e]))}}let ne=t=>t>=0&&t+1<e.x.length&&e.y[t]-this.area.height(e.x[t],e.z[t])<-6&&e.y[t+1]-this.area.height(e.x[t+1],e.z[t+1])<-6;b.forEach((t,n)=>{if(n+1>=b.length||t===0||ne(t)===ne(t-1))return;let r=(r,a,o,s)=>{let c=(r,i)=>[e.x[t]+x[n][0]*r,e.y[t]+i,e.z[t]+x[n][1]*r];i.push($([...c(r,o),...c(r,s)],[...c(a,o),...c(a,s)],[0,1]))},[a,o]=[-1,1].map(r=>Math.max(0,this.clearTo(e,t,x[n],r,2.6,4.9,7.2)));r(-a,o,4.9,7.2);for(let i of[-1,1]){let a=this.clearTo(e,t,x[n],i,6,-.4,7.2);a>2.7&&!this.inTheWay(e,t,x[n],i)&&!this.beside(e,t,x[n],i)&&r(i*2.6,i*a,-.4,7.2)}})}for(let[t,h,g]of[[n,this.mat.bed,!1],[r,this.mat.steel,!1],[i,this.mat.deck,!0],[a,this.mat.tunnelWall,!1],[o,this.mat.tunnelRoof,!1],[s,this.mat.tunnelFloor,!1],[c,this.mat.darkWall,!1],[l,this.mat.darkRoof,!1],[u,this.mat.darkFloor,!1],[d,this.mat.darkBed,!1],[f,this.mat.longBed,!1],[p,this.mat.darkLongBed,!1],[m,this.mat.gravel,!1]]){let n=t.filter(e=>e.getAttribute(`position`).count);if(n.length){this.mesh(e,P(n),h,e.group,g);for(let e of t)e.dispose()}}h.length&&this.piers(e,h)}async piers(e,t){let n=await Promise.all([-1,0,1].flatMap(t=>[-1,0,1].map(n=>this.area.tile(`roads`,e.tx+t,e.ty+n))));if(e.dead)return;let r=n.flatMap(e=>Array.isArray(e)?e:[]),i=(e,t,n)=>r.some(([r,i,...a])=>{let o=r/20+1.2;for(let r=0;r+5<a.length;r+=3){let s=a[r]/10,c=a[r+1]/10,l=a[r+3]/10-s,u=a[r+4]/10-c,d=Math.max(0,Math.min(1,((e-s)*l+(t-c)*u)/(l*l+u*u||1)));if(Math.hypot(s+l*d-e,c+u*d-t)<o&&this.roadHeight(e,t,l,u,a[r+2]/10,i)<n-1.5)return!0}return!1});for(let n of[!1,!0]){let r=t.filter(e=>e.stone===n&&!i(e.e.x[e.k],e.e.z[e.k],e.e.y[e.k])).map(({e,k:t,turn:n})=>{let r=e.y[t]-1.4-this.footing(e.x[t],e.z[t]),i=new j(1.4,r,3).toNonIndexed();return i.rotateY(n),i.translate(e.x[t],e.y[t]-1.6-r/2+.2,e.z[t])});if(r.length){this.mesh(e,P(r),n?this.mat.gravel:this.mat.deck,e.group,!0);for(let e of r)e.dispose()}}}async city(e){let t=e.group.children[0];t&&this.drape(e,t.material,!0),this.platforms(e);let n=await this.area.tile(`roads`,e.tx,e.ty);!e.dead&&Array.isArray(n)&&this.queue.push(()=>!e.dead&&this.roads(e,n));let r=await this.area.tile(`buildings`,e.tx,e.ty);!e.dead&&Array.isArray(r)&&this.queue.push(()=>!e.dead&&this.houses(e,r))}surface(e,t){let[n,r]=this.area.tileAt(e,t),i=this.area.tileBounds(n,r),a=(e-i.x0)/(i.x1-i.x0)*Q,o=(t-i.z0)/(i.z1-i.z0)*Q,s=Math.min(47,Math.floor(a)),c=Math.min(47,Math.floor(o)),l=a-s,u=o-c,d=(e,t)=>this.area.height(i.x0+(i.x1-i.x0)*e/Q,i.z0+(i.z1-i.z0)*t/Q);return l+u<=1?d(s,c)*(1-l-u)+d(s+1,c)*l+d(s,c+1)*u:d(s+1,c+1)*(l+u-1)+d(s,c+1)*(1-l)+d(s+1,c)*(1-u)}roadHeight(e,t,n,r,i,a){return this.surface(e,t)+.12+a*.015+Cn(this.roadEdits,e,t,n,r,i)}roads(e,t){let n=[],r=[],i=[],a=[];for(let[e,[o,s,...c]]of t.entries()){let t=c.length/3,l=o/20,u=0,d=Array.from({length:t},(e,n)=>{let r=Math.max(0,n-1)*3,i=Math.min(t-1,n+1)*3;return Cn(this.roadEdits,c[n*3]/10,c[n*3+1]/10,(c[i]-c[r])/10,(c[i+1]-c[r+1])/10,c[n*3+2]/10)}),f=Array.from({length:t},(e,n)=>{let r=Math.max(0,n-1)*3,i=Math.min(t-1,n+1)*3,a=c[i]-c[r],o=c[i+1]-c[r+1],f=Math.hypot(a,o)||1;return n&&(u+=Math.hypot(c[n*3]-c[n*3-3],c[n*3+1]-c[n*3-2])/10),{v:u/8,points:[-1,0,1].map(e=>{let t=c[n*3]/10+o/f*e*l,r=c[n*3+1]/10-a/f*e*l;return[t,this.surface(t,r)+.12+s*.015+d[n],r]})}});for(let o=0;o+1<t;o++){a.push({road:e,a:f[o].points[1],b:f[o+1].points[1],half:l}),(d[o]>.8||d[o+1]>.8)&&i.push({road:e,a:f[o].points,b:f[o+1].points,half:l,va:f[o].v,vb:f[o+1].v});for(let e of[0,1]){let t=f[o],i=f[o+1],a=[[t.points[e],e/2,t.v],[t.points[e+1],(e+1)/2,t.v],[i.points[e+1],(e+1)/2,i.v],[i.points[e],e/2,i.v]],c=!d[o]&&!d[o+1],[u,p,m,h]=a.map(e=>e[0]),g=c&&Math.ceil(Math.hypot(h[0]-u[0],h[2]-u[2])/2.5)||1,_=c&&Math.ceil(l/2/2)||1,v=(n,r)=>{let a=e=>(u[e]*(1-n)+p[e]*n)*(1-r)+(h[e]*(1-n)+m[e]*n)*r,o=a(0),l=a(2);return[[o,c?this.surface(o,l)+.12+s*.015:a(1),l],(e+n)/2,t.v+(i.v-t.v)*r]};for(let e=0;e<g;e++)for(let t=0;t<_;t++){let i=[v(t/_,e/g),v((t+1)/_,e/g),v((t+1)/_,(e+1)/g),v(t/_,(e+1)/g)];for(let e of[0,1,2,0,2,3])n.push(...i[e][0]),r.push(i[e][1],i[e][2])}}}}if(this.decks(e,i,a),!n.length)return;let o=new k;o.setAttribute(`position`,new T(n,3)),o.setAttribute(`uv`,new T(r,2)),o.computeVertexNormals(),this.mesh(e,o,this.mat.road)}decks(e,t,n){let r=[],i=[],a=(e,t,n,a,o,s,c,l)=>{let u=[[e[0],e[1]+n,e[2],0,c],[e[0],e[1]+a,e[2],1,c],[t[0],t[1]+s,t[2],1,l],[t[0],t[1]+o,t[2],0,l]];for(let e of[0,1,2,0,2,3])r.push(u[e][0],u[e][1],u[e][2]),i.push(u[e][3],u[e][4])};for(let{road:e,a:o,b:s,half:c,va:l,vb:u}of t){for(let t of[0,2]){let r=(o[t][0]+s[t][0])/2,i=(o[t][1]+s[t][1])/2,c=(o[t][2]+s[t][2])/2,d=n.some(t=>{if(t.road===e)return!1;let n=t.b[0]-t.a[0],a=t.b[2]-t.a[2],o=Math.max(0,Math.min(1,((r-t.a[0])*n+(c-t.a[2])*a)/(n*n+a*a||1)));return Math.abs(t.a[1]+(t.b[1]-t.a[1])*o-i)<1.5&&Math.hypot(t.a[0]+n*o-r,t.a[2]+a*o-c)<t.half-.3});a(o[t],s[t],-1,+!d,-1,+!d,l,u)}let t=[[o[0],0,l],[o[2],1,l],[s[2],1,u],[s[0],0,u]];for(let e of[0,1,2,0,2,3])r.push(t[e][0][0],t[e][0][1]-1,t[e][0][2]),i.push(t[e][1]*c/2,t[e][2])}if(!r.length)return;let o=new k;o.setAttribute(`position`,new T(r,3)),o.setAttribute(`uv`,new T(i,2)),o.computeVertexNormals(),this.mesh(e,o,this.mat.deck,e.group,!0)}platforms(e){let t=[],n=[],r=[],i=[],a=[],o=[],s=new Map;for(let{e:c,k:l}of this.samples.get(`${e.tx}_${e.ty}`)??[])for(let e of c.bays){if(l+1>=c.x.length)continue;let u=Yn(c),d=Math.max(c.s[l],e.s-u),f=Math.min(c.s[l+1],e.s+u);if(c.tram?f<=d:Math.abs(c.s[l]-e.s)>u)continue;let p=c.x[l+1]-c.x[l],m=c.z[l+1]-c.z[l],h=Math.hypot(p,m)||1,g=this.platformAt(c,l);if(g){let u=g.side,_=g.width,v=c.tram?2.3:Ai+_/2,y=m/h*u,b=-p/h*u,x=c.x[l]+p/2+y*v,S=c.z[l]+m/2+b*v;if(c.tram){let n=((d+f)/2-c.s[l])/(c.s[l+1]-c.s[l])-.5;if(t.push(new j(1.6,.5,f-d+.15).toNonIndexed().rotateY(Math.atan2(p,m)).translate(x+p*n,c.y[l]+.15,S+m*n)),c.s[l]<=e.s&&e.s<c.s[l+1]){let t=this.sign(e.name,dr(c.name)),n=s.get(t)??s.set(t,[]).get(t);for(let e of[1,-1])n.push(new A(2.4,.75).toNonIndexed().rotateY(Math.atan2(-y*e,-b*e)).translate(x+y*(.5-.02*e),c.y[l]+2.4,S+b*(.5-.02*e)));o.push(new j(.1,2.2,.1).toNonIndexed().translate(x+y*.5,c.y[l]+1.2,S+b*.5))}continue}let C=new j(_,1.1,h+.15).toNonIndexed(),w=new j(.2,.04,h+.15).toNonIndexed();w.translate(-u*(v-Ai-.35),.57,0);for(let e of[C,w])e.rotateY(Math.atan2(p,m)),e.translate(x,c.y[l]+.55,S);let T=Math.abs(c.s[l]-e.s)<(c.shinkansen?150:60)&&!this.roofHits(c,l,x+y*.1,S+b*.1,_/2+.2);if((T?r:t).push(C),n.push(w),T){let e=new j(_+.4,.18,h+.15).toNonIndexed();e.rotateY(Math.atan2(p,m)),e.translate(x+y*.1,c.y[l]+4.7,S+b*.1),a.push(e);for(let e of[-_*.29,_*.29])i.push(new j(.22,.07,h*.65).toNonIndexed().rotateY(Math.atan2(p,m)).translate(x+y*(.1+e),c.y[l]+4.58,S+b*(.1+e)));l%2==0&&o.push(new j(.18,3.6,.18).toNonIndexed().translate(x+y*(_/2-.5),c.y[l]+2.9,S+b*(_/2-.5)))}if(l%6==0){let t=this.sign(e.name,dr(c.name)),n=s.get(t)??s.set(t,[]).get(t),r=[l,l+1].every(e=>c.y[e]-this.area.height(c.x[e],c.z[e])<-6),i=Math.min(.5,_/2-.2),a=r?2.55-v:i;for(let e of r?[1]:[1,-1]){let t=new A(3.2,1).toNonIndexed();t.rotateY(Math.atan2(-y*e,-b*e)),t.translate(x+y*(a-.02*e),c.y[l]+3.2,S+b*(a-.02*e)),n.push(t)}for(let e of r?[]:[-1.4,1.4])o.push(new j(.08,2.6,.08).toNonIndexed().translate(x+y*i+p/h*e,c.y[l]+2.4,S+b*i+m/h*e))}}}if(t.length||r.length){t.length&&this.mesh(e,P(t),this.mat.platform),r.length&&this.mesh(e,P(r),this.mat.litPlatform),i.length&&this.mesh(e,P(i),this.mat.lamp),n.length&&this.mesh(e,P(n),this.mat.edgeLine),a.length&&this.mesh(e,P(a),this.mat.canopy,e.group,!0),o.length&&this.mesh(e,P(o),this.mat.lining);for(let[t,n]of s)this.mesh(e,P(n),t);for(let e of[...t,...r,...i,...n,...a,...o,...[...s.values()].flat()])e.dispose()}}sign(e,t){let n=`${e}|${t}`,r=this.signs.get(n);if(!r){let i=mi(512,160,n=>{n.fillStyle=`#f7f7f2`,n.fillRect(0,0,512,160),n.fillStyle=`#${t.toString(16).padStart(6,`0`)}`,n.fillRect(0,126,512,34),n.fillStyle=`#1b1d20`,n.font=`bold 84px 'Yu Gothic UI', Meiryo, sans-serif`,n.textAlign=`center`,n.textBaseline=`middle`,n.fillText(e,256,66,490)},!1);this.signs.set(n,r=new ae({map:i,color:14211288}))}return r}houses(e,t){let n={pos:[],nrm:[],uv:[],col:[]},r={pos:[],nrm:[],col:[]},i=[15262422,14273976,13620182,12568268,14997964,13154207,15789284,12571878,12167066],a=new d,o=0;for(let e of t){let t=[];for(let n=1;n<e.length;n++)t.push(e[n]/10);let s=t.length/2,c=1/0,u=0,d=0;for(let e=0;e<s;e++)u+=t[e*2]/s,d+=t[e*2+1]/s,c=Math.min(c,this.area.height(t[e*2],t[e*2+1]));if(this.removed.some(([e,t])=>Math.hypot(e-u,t-d)<1))continue;let f=c-.5,p=c+e[0]/10,m=!1,h=(e,t)=>this.around(e,t,3.4,({e,k:t})=>{e.y[t]<p&&e.y[t]+4.5>f&&(m=!0)});for(let e=0;e<s&&!m;e++){let n=(e+1)%s,r=Math.hypot(t[n*2]-t[e*2],t[n*2+1]-t[e*2+1]);for(let i=0;i<r;i+=3)h(t[e*2]+(t[n*2]-t[e*2])*i/r,t[e*2+1]+(t[n*2+1]-t[e*2+1])*i/r)}if(h(u,d),m)continue;o++,a.setHex(i[Math.abs(Math.round(u*7+d*13))%i.length]);let g=Math.max(1,Math.round((p-f)/3.2)),_=f;for(let e=0;e<s;e++){let n=(e+1)%s,r=Math.hypot(t[n*2]-t[e*2],t[n*2+1]-t[e*2+1]);for(let i=0;i<r;i+=8)_=Math.min(_,this.footing(t[e*2]+(t[n*2]-t[e*2])*i/r,t[e*2+1]+(t[n*2+1]-t[e*2+1])*i/r))}for(let e=0;e<s;e++){let r=(e+1)%s,i=t[e*2],o=t[e*2+1],c=t[r*2],l=t[r*2+1],u=Math.hypot(c-i,l-o);if(u<.1)continue;let d=(l-o)/u,m=-(c-i)/u,h=Math.max(1,Math.round(u/3.2))/8,v=g/8,y=this.overRoof(i,o,c,l,f)>_,b=y?Math.ceil(u/3):1;for(let e=0;e<b;e++){let t=e/b,r=(e+1)/b,s=i+(c-i)*t,u=o+(l-o)*t,g=i+(c-i)*r,x=o+(l-o)*r,S=y?Math.min(p,Math.max(_,this.overRoof(s,u,g,x,f))):_,C=-v*(f-S)/(p-f);for(let[e,i,o,c,l]of[[g,S,x,h*(1-r),C],[s,S,u,h*(1-t),C],[s,p,u,h*(1-t),v],[g,S,x,h*(1-r),C],[s,p,u,h*(1-t),v],[g,p,x,h*(1-r),v]])n.pos.push(e,i,o),n.nrm.push(d,0,m),n.uv.push(c,l),n.col.push(a.r,a.g,a.b)}}let v=[];for(let e=0;e<s;e++)v.push(new l(t[e*2],t[e*2+1]));for(let e of N.triangulateShape(v,[]))for(let n of[e[0],e[2],e[1]])r.pos.push(t[n*2],p,t[n*2+1]),r.nrm.push(0,1,0),r.col.push(a.r*.55,a.g*.55,a.b*.55)}if(!o)return;let s=e=>{let t=new k;return t.setAttribute(`position`,new T(e.pos,3)),t.setAttribute(`normal`,new T(e.nrm,3)),e.uv&&t.setAttribute(`uv`,new T(e.uv,2)),t.setAttribute(`color`,new T(e.col,3)),t};this.mesh(e,s(n),this.mat.facade,e.group,!0),this.mesh(e,s(r),this.mat.roof),this.buildings+=o}};export{P as A,he as C,j as D,F as E,g as M,u as N,w as O,I as S,ae as T,yn as _,Jr as a,_e as b,wr as c,q as d,Xn as f,bn as g,Cn as h,Qr as i,d as j,k,dr as l,Sn as m,Ci as n,Ar as o,xn as p,pi as r,ir as s,ji as t,Cr as u,hn as v,pe as w,L as x,de as y};