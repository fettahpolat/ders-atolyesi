// Ders Atölyesi satranç bulmacası üreteci. Kendi kendine oynanan zayıf oyunlardan konum seçer; dışarıdan konum almaz.
// bulmaca TOHUM SANIYE > adaylar (satır: tur|t64|sira|rok|ep|hamleler|kazanc|parca|sah_sayisi|not)
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <string>
#include <vector>
#include <algorithm>
#include <random>
#include <chrono>
#include <set>
using namespace std;
typedef unsigned long long u64;
struct B { char t[64]; bool w; int r; int e; }; // r: 1 K,2 Q,4 k,8 q ; satir 0 = 8. yatay
struct M { unsigned char f, h; char p; bool operator==(const M&o)const{return f==o.f&&h==o.h&&p==o.p;} };
static inline bool beyaz(char c){return c>='A'&&c<='Z';}
static inline char up(char c){return c>='a'?c-32:c;}
static int DEG(char c){switch(up(c)){case 'P':return 100;case 'N':return 300;case 'B':return 300;case 'R':return 500;case 'Q':return 900;}return 0;}
static const int CY[4][2]={{-1,-1},{-1,1},{1,-1},{1,1}},DZ[4][2]={{-1,0},{1,0},{0,-1},{0,1}},AT[8][2]={{-2,-1},{-2,1},{-1,-2},{-1,2},{1,-2},{1,2},{2,-1},{2,1}};
static inline bool ic(int y,int x){return y>=0&&y<8&&x>=0&&x<8;}
bool saldiri(const char*t,int k,bool w){ // w renginin taşı k karesine saldırıyor mu
  int s=k>>3,x=k&7; int d=w?0:32; int y=s+(w?1:-1);
  if(ic(y,x-1)&&t[y*8+x-1]=='P'+d)return true; if(ic(y,x+1)&&t[y*8+x+1]=='P'+d)return true;
  for(auto&a:AT)if(ic(s+a[0],x+a[1])&&t[(s+a[0])*8+x+a[1]]=='N'+d)return true;
  for(int q=0;q<8;q++){const int*m=q<4?CY[q]:DZ[q-4];char u=(q<4?'B':'R')+d;int n=1;
    for(int a=s+m[0],b=x+m[1];ic(a,b);a+=m[0],b+=m[1],n++){char c=t[a*8+b];if(c!='.'){if(c==u||c=='Q'+d||(n==1&&c=='K'+d))return true;break;}}}
  return false;}
int sahK(const char*t,bool w){char c=w?'K':'k';for(int i=0;i<64;i++)if(t[i]==c)return i;return -1;}
bool sahta(const B&b,bool w){return saldiri(b.t,sahK(b.t,w),!w);}
B uygula(const B&b,M m){B n=b;char c=b.t[m.f],P=up(c);n.t[m.f]='.';n.t[m.h]=c;n.e=-1;n.w=!b.w;
  if(P=='P'){if((m.f&7)!=(m.h&7)&&b.t[m.h]=='.')n.t[(m.f&56)|(m.h&7)]='.';
    if(m.p)n.t[m.h]=b.w?m.p:m.p+32;
    if(abs(m.f-m.h)==16){char r=b.w?'p':'P';if(((m.h&7)>0&&n.t[m.h-1]==r)||((m.h&7)<7&&n.t[m.h+1]==r))n.e=(m.f+m.h)/2;}}
  if(P=='K'){if(m.h-m.f==2){n.t[m.f+1]=n.t[m.f+3];n.t[m.f+3]='.';}else if(m.f-m.h==2){n.t[m.f-1]=n.t[m.f-4];n.t[m.f-4]='.';}n.r&=b.w?~3:~12;}
  auto q=[&](int k,int v){if(m.f==k||m.h==k)n.r&=~v;};q(63,1);q(56,2);q(7,4);q(0,8);return n;}
void sozde(const B&b,vector<M>&l,bool yalnizAl=false){l.clear();const char*t=b.t;bool w=b.w;
  auto ek=[&](int f,int h){char c=up(t[f]);int s=h>>3;if(c=='P'&&(s==0||s==7)){for(char p:{'Q','R','B','N'})if(!yalnizAl||p=='Q')l.push_back({(unsigned char)f,(unsigned char)h,p});}else l.push_back({(unsigned char)f,(unsigned char)h,0});};
  for(int f=0;f<64;f++){char c=t[f];if(c=='.'||beyaz(c)!=w)continue;int s=f>>3,x=f&7;char P=up(c);
    auto de=[&](int y,int k){if(!ic(y,k))return false;int h=y*8+k;if(t[h]=='.'){if(!yalnizAl)ek(f,h);return true;}if(beyaz(t[h])!=w)ek(f,h);return false;};
    if(P=='P'){int y=s+(w?-1:1);if(!ic(y,x))continue;if(t[y*8+x]=='.'){if(!yalnizAl||y==0||y==7)ek(f,y*8+x);if(!yalnizAl&&s==(w?6:1)&&t[(2*y-s)*8+x]=='.')ek(f,(2*y-s)*8+x);}
      for(int k:{x-1,x+1})if(ic(y,k)){int h=y*8+k;if(h==b.e||(t[h]!='.'&&beyaz(t[h])!=w))ek(f,h);}}
    else if(P=='N'){for(auto&a:AT)de(s+a[0],x+a[1]);}
    else if(P=='K'){for(auto&a:CY)de(s+a[0],x+a[1]);for(auto&a:DZ)de(s+a[0],x+a[1]);
      if(!yalnizAl){if((b.r&(w?1:4))&&t[f+1]=='.'&&t[f+2]=='.'&&!saldiri(t,f,!w)&&!saldiri(t,f+1,!w))ek(f,f+2);
        if((b.r&(w?2:8))&&t[f-1]=='.'&&t[f-2]=='.'&&t[f-3]=='.'&&!saldiri(t,f,!w)&&!saldiri(t,f-1,!w))ek(f,f-2);}}
    else for(int q=0;q<8;q++){if(P=='B'&&q>3)break;if(P=='R'&&q<4)continue;const int*m=q<4?CY[q]:DZ[q-4];for(int a=s+m[0],d=x+m[1];de(a,d);a+=m[0],d+=m[1]);}}
}
void yasal(const B&b,vector<M>&l){vector<M>s;sozde(b,s);l.clear();for(auto&m:s){B n=uygula(b,m);if(!sahta(n,b.w))l.push_back(m);}}
bool matMi(const B&b){if(!sahta(b,b.w))return false;vector<M>l;yasal(b,l);return l.empty();}
int malz(const B&b){int s=0;for(int i=0;i<64;i++)if(b.t[i]!='.')s+=beyaz(b.t[i])?DEG(b.t[i]):-DEG(b.t[i]);return b.w?s:-s;}
/* oyun ıçin değerlendirme: malzeme + merkez/gelişim */
int deger(const B&b){int s=0;for(int i=0;i<64;i++){char c=b.t[i];if(c=='.')continue;int y=i>>3,x=i&7;bool w=beyaz(c);char P=up(c);int m=6-abs(2*x-7)/2-abs(2*y-7)/2,v=DEG(c);
    if(P=='P')v+=(w?6-y:y-1)*4+(x>2&&x<5?6:0);else if(P=='N'||P=='B')v+=m*4+((w?y!=7:y!=0)?12:0);else if(P=='K')v-=m*5;else v+=m;s+=w?v:-v;}return b.w?s:-s;}
long long DUGUM=0,SINIR=1LL<<60;bool saf=false; // saf: yalnız malzeme
int ara(const B&b,int d,int a,int z,int ply);
void sirala(const B&b,vector<M>&l){stable_sort(l.begin(),l.end(),[&](const M&x,const M&y){auto p=[&](const M&m){char c=b.t[m.h];return (c!='.'?DEG(c)*10-DEG(b.t[m.f]):-1000000)+(m.p=='Q'?9000:0);};return p(x)>p(y);});}
int dur(const B&b,int a,int z,int ply){DUGUM++;bool sh=sahta(b,b.w);vector<M>l;
  if(sh&&ply<40){yasal(b,l);if(l.empty())return -30000+ply;}
  else{int v=saf?malz(b):deger(b);if(v>=z)return v;if(v>a)a=v;sozde(b,l,true);}
  sirala(b,l);for(auto&m:l){B n=uygula(b,m);if(!sh&&sahta(n,b.w))continue;int v=-dur(n,-z,-a,ply+1);if(v>=z)return v;if(v>a)a=v;}return a;}
struct TT{u64 k;int v;short d;char fl;M m;};static vector<TT>tt(1<<20);static u64 Z[64][128],ZW,ZR[16],ZE[65];
u64 ozet(const B&b){u64 h=b.w?ZW:0;for(int i=0;i<64;i++)if(b.t[i]!='.')h^=Z[i][(int)b.t[i]];return h^ZR[b.r]^ZE[b.e+1]^(saf?0x9e3779b97f4a7c15ULL:0);}
int ara(const B&b,int d,int a,int z,int ply){if(d<=0)return dur(b,a,z,ply);if(++DUGUM>SINIR)return a;
  u64 k=ozet(b);TT&e=tt[k&(tt.size()-1)];M tm={0,0,0};if(e.k==k){tm=e.m;if(e.d==d&&abs(e.v)<29000){if(e.fl==0||(e.fl==1&&e.v>=z)||(e.fl==2&&e.v<=a))return e.v;}}
  vector<M>l;sozde(b,l);sirala(b,l);for(size_t i=1;i<l.size();i++)if(l[i]==tm){rotate(l.begin(),l.begin()+i,l.begin()+i+1);break;}
  int a0=a,iyi=-99999;M bm={0,0,0};bool var=false;
  for(auto&m:l){B n=uygula(b,m);if(sahta(n,b.w))continue;var=true;int v=-ara(n,d-1,-z,-a,ply+1);if(v>iyi){iyi=v;bm=m;}if(v>a)a=v;if(a>=z)break;}
  if(!var)return sahta(b,b.w)?-30000+ply:0;
  if(DUGUM<=SINIR)e={k,iyi,(short)d,(char)(iyi>=z?1:iyi<=a0?2:0),bm};return iyi;}
/* n hamlede zorunlu mat */
bool matVar(const B&b,int n,int*cok,vector<M>*hep){vector<M>l;yasal(b,l);int s=0;bool ok=false;
  stable_sort(l.begin(),l.end(),[&](const M&x,const M&y){return sahta(uygula(b,x),!b.w)>sahta(uygula(b,y),!b.w);});
  for(auto&m:l){B c=uygula(b,m);DUGUM++;bool sh=sahta(c,c.w);if(n==1&&!sh)continue;vector<M>r;yasal(c,r);bool iyi;
    if(r.empty())iyi=sh;else if(n==1)iyi=false;else{iyi=true;for(auto&q:r){B g=uygula(c,q);bool bul=false;for(int j=1;j<n&&!bul;j++)bul=matVar(g,j,nullptr,nullptr);if(!bul){iyi=false;break;}}}
    if(iyi){ok=true;s++;if(hep)hep->push_back(m);else if(!cok)return true;if(cok&&s>1&&!hep){*cok=s;return true;}}}
  if(cok)*cok=s;return ok;}
string ad(int i){string s;s+=char('a'+(i&7));s+=char('8'-(i>>3));return s;}
string yaz(M m){string s=ad(m.f)+ad(m.h);if(m.p)s+=char(m.p+32);return s;}
mt19937_64 R;
void cik(const char*tur,const B&b,const vector<M>&h,int kaz,const string&nt){int p=0;for(int i=0;i<64;i++)p+=b.t[i]!='.';vector<M>l;yasal(b,l);int sc=0;for(auto&m:l)sc+=sahta(uygula(b,m),!b.w);
  string r;if(b.r&1)r+='K';if(b.r&2)r+='Q';if(b.r&4)r+='k';if(b.r&8)r+='q';string hs;for(auto&m:h)hs+=(hs.empty()?"":" ")+yaz(m);
  printf("%s|%.64s|%c|%s|%d|%s|%d|%d|%d|%s\n",tur,b.t,b.w?'w':'b',r.c_str(),b.e,hs.c_str(),kaz,p,sc,nt.c_str());}
/* mat dizisi: her adımda tek doğru hamle; rakip en uzun dayanan ve cevabı tek olan savunmayı oynar */
bool matDizi(const B&b,int n,vector<M>&out){vector<M>h;matVar(b,n,nullptr,&h);if(h.size()!=1)return false;out.push_back(h[0]);B c=uygula(b,h[0]);if(n==1)return true;
  vector<M>r;yasal(c,r);shuffle(r.begin(),r.end(),R);for(auto&q:r){B g=uygula(c,q);bool kisa=false;for(int j=1;j<n-1&&!kisa;j++)kisa=matVar(g,j,nullptr,nullptr);if(kisa)continue;
    vector<M>o2;if(matDizi(g,n-1,o2)){out.push_back(q);out.insert(out.end(),o2.begin(),o2.end());return true;}}return false;}
/* malzeme: her kök hamlenin kazancı (d derinlik). */
vector<pair<int,M>> kok(const B&b,int d){vector<M>l;yasal(b,l);int m0=malz(b);vector<pair<int,M>>v;saf=true;for(auto&m:l)v.push_back({-ara(uygula(b,m),d-1,-32000,32000,1)-m0,m});saf=false;
  sort(v.begin(),v.end(),[](auto&x,auto&y){return x.first>y.first;});return v;}
bool tek(const B&b,int d,M&m,int&kaz,int enaz){auto v=kok(b,d);if(v.empty()||v[0].first<enaz||v[0].first>20000)return false;if(v.size()>1&&(v[1].first>100||v[0].first-v[1].first<200))return false;m=v[0].second;kaz=v[0].first;return true;}
bool saglam(const B&b,M&m,int&kaz,int enaz){M a;int k;if(!tek(b,2,m,kaz,enaz))return false;for(int d=3;d<=5;d++){if(!tek(b,d,a,k,enaz)||!(a==m))return false;kaz=k;}return true;}
/* taktik adı: ilk hamleden sonra taşın yaptığı iş */
string taktik(const B&b,M m,const B&c){int k=m.h;char P=up(c.t[k]);bool w=b.w;string s;vector<int>hed;
  for(int i=0;i<64;i++){char x=c.t[i];if(x=='.'||beyaz(x)==w)continue;B y=c;/* yalnız bu taşın saldırısı */char tt2[64];memcpy(tt2,c.t,64);for(int j=0;j<64;j++)if(j!=k&&tt2[j]!='.'&&beyaz(tt2[j])==w)tt2[j]=w?'X':'x';if(!saldiri(tt2,i,w))continue;
    bool kor=false;{char u3[64];memcpy(u3,c.t,64);u3[i]=w?'P':'p';kor=saldiri(u3,i,!w);}int dv=up(x)=='K'?10000:DEG(x);if(dv>=300&&(dv>DEG(P=='K'?'K':c.t[k])||!kor))hed.push_back(i);}
  if(hed.size()>=2){s="catal";}
  string isin;if(P=='B'||P=='R'||P=='Q')for(int q=0;q<8;q++){if(P=='B'&&q>3)break;if(P=='R'&&q<4)continue;const int*y=q<4?CY[q]:DZ[q-4];int A=-1;for(int a=(k>>3)+y[0],d=(k&7)+y[1];ic(a,d);a+=y[0],d+=y[1]){char x=c.t[a*8+d];if(x=='.')continue;if(beyaz(x)==w)break;if(A<0){A=a*8+d;continue;}
      int va=up(c.t[A])=='K'?10000:DEG(c.t[A]),vb=up(x)=='K'?10000:DEG(x);if(va>vb&&vb>=300)isin="sis";else if(vb>va&&vb>=900&&va>=300)isin="acmaz";break;}}
  if(!isin.empty())s=s.empty()?isin:s+"+"+isin;
  // açarak saldırı: oynayan taşın arkasından açılan hat
  for(int i=0;i<64;i++){char x=c.t[i];if(i==k||x=='.'||beyaz(x)!=w)continue;char Q=up(x);if(Q!='B'&&Q!='R'&&Q!='Q')continue;for(int q=0;q<8;q++){if(Q=='B'&&q>3)break;if(Q=='R'&&q<4)continue;const int*y=q<4?CY[q]:DZ[q-4];bool gec=false;for(int a=(i>>3)+y[0],d=(i&7)+y[1];ic(a,d);a+=y[0],d+=y[1]){int z=a*8+d;if(z==m.f)gec=true;char u=c.t[z];if(u=='.')continue;if(gec&&beyaz(u)!=w&&(up(u)=='K'||DEG(u)>=500))s=s.empty()?"acarak":s+"+acarak";break;}}}
  return s;}
int main(int ac,char**av){int seed=atoi(av[1]);double sure=atof(av[2]);R.seed(seed);{mt19937_64 q(77);for(auto&a:Z)for(auto&x:a)x=q();ZW=q();for(auto&x:ZR)x=q();for(auto&x:ZE)x=q();}
  auto t0=chrono::steady_clock::now();auto gec=[&]{return chrono::duration<double>(chrono::steady_clock::now()-t0).count();};
  if(ac>3){/* perft denemesi */B b;memcpy(b.t,av[3],64);b.w=av[4][0]=='w';b.r=atoi(av[5]);b.e=atoi(av[6]);int d=atoi(av[7]);struct{long long f(const B&b,int d){if(!d)return 1;vector<M>l;yasal(b,l);long long s=0;for(auto&m:l)s+=f(uygula(b,m),d-1);return s;}}p;printf("%lld\n",p.f(b,d));return 0;}
  if(!strcmp(av[1],"denet")){ // aday satırlarını daha derin arar, sağlam kalanı yazar: her adımda tek iyi hamle var mı (malzeme, 6 ve 7 yarım hamle + alışlar)
    char sat[600];while(fgets(sat,600,stdin)){string s=sat;while(!s.empty()&&s.back()<=' ')s.pop_back();vector<string>a;size_t p=0;for(;;){size_t q=s.find('|',p);a.push_back(s.substr(p,q-p));if(q==string::npos)break;p=q+1;}
      if(a.size()<10||a[1].size()!=64)continue;B b;memcpy(b.t,a[1].data(),64);b.w=a[2]=="w";b.r=0;for(char c:a[3])b.r|=c=='K'?1:c=='Q'?2:c=='k'?4:8;b.e=atoi(a[4].c_str());bool ok=true;int i=0;
      for(size_t q=0;q<a[5].size()&&ok;q+=(a[5][q+4]>='a'?6:5),i++){string u=a[5].substr(q,5);vector<M>l;yasal(b,l);M m={0,0,0};bool v=false;for(auto&x:l){string y=yaz(x);if(a[5].compare(q,y.size(),y)==0&&(q+y.size()==a[5].size()||a[5][q+y.size()]==' ')){m=x;v=true;}}if(!v){ok=false;break;}
        if(i%2==0){int m0=malz(b);saf=true;for(int d:{4,6,7}){int v1=-ara(uygula(b,m),d-1,-32000,32000,1)-m0;if(v1<(i?200:250)||v1>20000){ok=false;break;}
          int T=v1-150;if(!i&&T>120)T=120;for(auto&x:l){if(x==m)continue;int y=-ara(uygula(b,x),d-1,-(T+m0+1),-(T+m0),1)-m0;if(y>T){ok=false;break;}}if(!ok)break;}saf=false;}
        b=uygula(b,m);}
      if(ok){puts(s.c_str());fflush(stdout);}}return 0;}
  int oyun=0;while(gec()<sure){oyun++;B b;memcpy(b.t,"rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR",64);b.w=true;b.r=15;b.e=-1;
    int gur[2]={(int)(R()%130)+20,(int)(R()%130)+20};set<string>al;int sess=0;
    for(int ply=0;ply<130&&gec()<sure;ply++){vector<M>l;yasal(b,l);if(l.empty())break;int p=0;for(int i=0;i<64;i++)p+=b.t[i]!='.';if(p<4)break;
      M sec;if(ply<6&&R()%3)sec=l[R()%l.size()];else{int iyi=-99999;shuffle(l.begin(),l.end(),R);int g=gur[ply&1];for(auto&m:l){int v=-ara(uygula(b,m),1,-32000,32000,1)+(int)(R()%(2*g+1))-g;if(R()%40==0)v-=300;if(v>iyi){iyi=v;sec=m;}}}
      if(ply>=20&&getenv("MOD")&&getenv("MOD")[0]=='m'){
        if(p<=15&&l.size()<=30&&!al.count("m3")){int rk=sahK(b.t,!b.w),kac=0;for(int q=0;q<8;q++){const int*y=q<4?CY[q]:DZ[q-4];int a=(rk>>3)+y[0],d=(rk&7)+y[1];if(ic(a,d)){char x=b.t[a*8+d];if((x=='.'||beyaz(x)==b.w)&&!saldiri(b.t,a*8+d,b.w))kac++;}}
          if(kac<=2&&!matVar(b,1,nullptr,nullptr)&&!matVar(b,2,nullptr,nullptr)&&matVar(b,3,nullptr,nullptr)){vector<M>h;if(matDizi(b,3,h)){cik("m3",b,h,0,"");al.insert("m3");}}}}
      else if(ply>=8&&getenv("MOD")&&getenv("MOD")[0]=='t'){ // yalnız taktik
        bool var=false;if(!sahta(b,b.w)&&abs(malz(b))<=700)for(auto&m:l){if(b.t[m.h]!='.'||up(b.t[m.f])=='P'&&0)continue;B c=uygula(b,m);string tk=taktik(b,m,c);if(tk.empty()||al.count("t"+tk))continue;
          int kz;SINIR=1LL<<60;saf=true;int v=-ara(c,2,-32000,-malz(b)-200,1)-malz(b);saf=false;if(v<250||v>20000)continue;M m1;if(!saglam(b,m1,kz,250)||!(m1==m))break;if(matVar(b,1,nullptr,nullptr)||matVar(b,2,nullptr,nullptr))break;
          auto r=kok(c,4);for(auto&q:r){if(q.first<r[0].first-50)break;B g=uygula(c,q.second);auto v2=kok(g,3);if(v2.empty())break;if(v2[0].first<250||(v2.size()>1&&v2[0].first-v2[1].first<150))continue;M m2h=v2[0].second;if(g.t[m2h.h]=='.')continue;auto v3=kok(g,5);if(!(v3[0].second==m2h)||v3[0].first<250||(v3.size()>1&&v3[0].first-v3[1].first<150))continue;
            cik(("t-"+tk).c_str(),b,{m,q.second,m2h},kz,"");al.insert("t"+tk);break;}
          break;}
      }
      else if(ply>=8&&!getenv("MOD")){SINIR=1LL<<60;vector<M>h;bool m1=matVar(b,1,nullptr,nullptr);
        if(m1){if(!al.count("m1")&&matDizi(b,1,h)){cik("m1",b,h,0,"");al.insert("m1");}}
        else{bool m2=false;int ma=malz(b);
          if(R()%3==0||sahta(uygula(b,sec),!b.w)){m2=matVar(b,2,nullptr,nullptr);if(m2&&!al.count("m2")&&matDizi(b,2,h)){cik("m2",b,h,0,"");al.insert("m2");}}
          if(!m2&&p<=16&&R()%4==0&&!al.count("m3")&&ma>=-300){long long s0=DUGUM;if(l.size()<=32&&matVar(b,3,nullptr,nullptr)){h.clear();if(matDizi(b,3,h)){cik("m3",b,h,0,"");al.insert("m3");}}}
          if(!m2&&abs(ma)<=900){auto v=kok(b,2);if(!v.empty()&&v[0].first>=300&&v[0].first<20000&&(v.size()<2||(v[1].first<=100))){M m;int kz;if(saglam(b,m,kz,300)){B c=uygula(b,m);char alinan=b.t[m.h];
                if(alinan!='.'&&DEG(alinan)>=300){bool geri=saldiri(c.t,m.h,!b.w);if(!geri&&!al.count("bedava")){cik("bedava",b,{m},kz,"");al.insert("bedava");}}
                else if(!sahta(b,b.w)){string tk=taktik(b,m,c);if(!tk.empty()&&!al.count("t"+tk)){/* rakibin en iyi savunması */auto r=kok(c,4);for(auto&q:r){if(q.first<r[0].first-50)break;B g=uygula(c,q.second);M m2h;int k2;auto v2=kok(g,3);if(v2.empty())break;if(v2[0].first<250||(v2.size()>1&&v2[0].first-v2[1].first<150))continue;m2h=v2[0].second;if(g.t[m2h.h]=='.')continue;auto v3=kok(g,5);if(!(v3[0].second==m2h)||v3[0].first<250||(v3.size()>1&&v3[0].first-v3[1].first<150))continue;
                      cik(("t-"+tk).c_str(),b,{m,q.second,m2h},kz,"");al.insert("t"+tk);break;}}}}}}
        }}
      b=uygula(b,sec);}
  }
  fprintf(stderr,"oyun %d\n",oyun);}
