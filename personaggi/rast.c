#include <math.h>
#include <string.h>
// buffer: mat(u8), z(float), nx,ny,nz(float), u,v(float)
void rast(int W,int H,int nt,const int*T,const float*P,const float*N,const float*UV,const unsigned char*M,unsigned char*mat,float*z,float*n,float*uv){
 for(int t=0;t<nt;t++){const float*a=P+3*T[3*t],*b=P+3*T[3*t+1],*c=P+3*T[3*t+2];
  float x0=fminf(a[0],fminf(b[0],c[0])),x1=fmaxf(a[0],fmaxf(b[0],c[0])),y0=fminf(a[1],fminf(b[1],c[1])),y1=fmaxf(a[1],fmaxf(b[1],c[1]));
  int X0=x0<0?0:(int)x0,X1=x1>=W-1?W-1:(int)x1+1,Y0=y0<0?0:(int)y0,Y1=y1>=H-1?H-1:(int)y1+1;
  float d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(fabsf(d)<1e-9f)continue;d=1/d;
  for(int y=Y0;y<=Y1;y++)for(int x=X0;x<=X1;x++){float px=x+.5f,py=y+.5f;float w0=((b[1]-c[1])*(px-c[0])+(c[0]-b[0])*(py-c[1]))*d,w1=((c[1]-a[1])*(px-c[0])+(a[0]-c[0])*(py-c[1]))*d,w2=1-w0-w1;
   if(w0<-1e-4f||w1<-1e-4f||w2<-1e-4f)continue;float zz=w0*a[2]+w1*b[2]+w2*c[2];int i=y*W+x;if(zz<=z[i])continue;z[i]=zz;mat[i]=M[t];
   for(int k=0;k<3;k++)n[3*i+k]=w0*N[3*T[3*t]+k]+w1*N[3*T[3*t+1]+k]+w2*N[3*T[3*t+2]+k];
   for(int k=0;k<2;k++)uv[2*i+k]=w0*UV[2*T[3*t]+k]+w1*UV[2*T[3*t+1]+k]+w2*UV[2*T[3*t+2]+k];}}}
