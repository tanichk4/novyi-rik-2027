import subprocess,sys,array,math
f=sys.argv[1];th=float(sys.argv[2]);W=float(sys.argv[3]) if len(sys.argv)>3 else .02
sr=22050;a=array.array('h',subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(sr),'-f','s16le','-'],capture_output=True).stdout)
n=int(sr*W);e=[]
for i in range(0,len(a)-n,n):e.append(20*math.log10(math.sqrt(sum(x*x for x in a[i:i+n])/n)/32768+1e-9))
s=sorted(e);print(f,'floor',round(s[len(s)//10]),'med',round(s[len(s)//2]),'max',round(s[-1]))
last=-9;out=[]
for i in range(3,len(e)):
    base=sum(e[max(0,i-8):i])/len(e[max(0,i-8):i])
    if e[i]-base>th and i*W-last>.12: last=i*W;out.append(f'{last:.2f}({e[i]:.0f},+{e[i]-base:.0f})')
print(' '.join(out[:90]))
