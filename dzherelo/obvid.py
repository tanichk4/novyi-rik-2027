import subprocess,sys,array,math,glob
for f in sorted(glob.glob('zvuky/*.mp3')):
    a=array.array('h',subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','22050','-f','s16le','-'],capture_output=True).stdout)
    n=2205;print(f[6:-4].ljust(15),round(len(a)/22050,2),'s ',' '.join(str(round(20*math.log10(math.sqrt(sum(x*x for x in a[i:i+n])/n)/32768+1e-6))) for i in range(0,len(a)-n,n)))
