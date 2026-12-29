# Вирізає звуки з записів zvuky-syri, пом'якшує й вирівнює: пік -3 дБ
import subprocess,re,os
S='zvuky-syri/';FW=S+'fireworks-s0831.mp3'
def run(*a):
    r=subprocess.run(['ffmpeg','-v','info','-y',*a],capture_output=True,text=True)
    if r.returncode:raise SystemExit(r.stderr[-900:])
    return r
IR='zvuky/_ir.wav'
run('-f','lavfi','-i',"aevalsrc='(random(0)*2-1)*exp(-t*3.4)':d=2:s=44100",'-af','lowpass=f=1800',IR)
def make(name,src,ss,d,af,rev=0,pad=0):
    t='zvuky/_t.wav';o='zvuky/_o.wav'
    run('-ss',str(ss),'-t',str(d),'-i',src,'-af',f'aformat=channel_layouts=mono,aresample=44100,{af}'+(f',apad=pad_dur={pad}' if pad else ''),'-ar','44100','-ac','1',t)
    if rev:
        run('-i',t,'-i',IR,'-filter_complex',f'[0]asplit[a][b];[b][1]afir=irnorm=-1:irgain=1[w];[w]volume=0.045[w2];[a][w2]amix=inputs=2:weights=1 {rev}:normalize=0',o)
    else: os.replace(t,o)
    m=float(re.search(r'max_volume: (-?[\d.]+)',run('-i',o,'-af','volumedetect','-f','null','-').stderr)[1])
    r=run('-i',o,'-af',f'volume={-3-m}dB','-b:a','128k',f'zvuky/{name}.mp3')
    print(name,'raw peak',m,os.path.getsize(f'zvuky/{name}.mp3')//1024,'KB')
soft='highpass=f=35,lowpass=f=1500,lowpass=f=2600,afade=t=in:d=0.012,afade=t=out:st={:.2f}:d={:.2f}'
for i,(a,b) in enumerate([(6.72,7.70),(8.88,9.34),(10.28,10.72),(16.64,16.96),(17.90,18.60),(23.72,24.00)],1):
    d=b-a;make(f'feier-{i}',FW,a-.01,d,soft.format(d*.35,d*.65),.5,1.9)
d=.98;make('feier-velykyi',FW,6.71,d,f'asetrate=27342,aresample=44100,highpass=f=28,lowpass=f=1100,afade=t=in:d=0.012,afade=t=out:st=0.7:d=0.85',.8,2.2)
make('iskry',S+'sparkling-candle-1-s1278.mp3',10,4.5,'highpass=f=1500,lowpass=f=7000,afade=t=in:d=0.6,afade=t=out:st=2:d=2.5')
make('korok',S+'champagne-cork-2-s0648.mp3',.215,.6,'lowpass=f=6000,afade=t=out:st=0.3:d=0.3')
for i,n in enumerate(['1-s1335','2-s1336','3-s1337'],1): make(f'kelykhy-{i}',S+f'cheers-champagne-flute-{n}.mp3',.02,.7,'lowpass=f=7500,afade=t=out:st=0.35:d=0.35')
for i,a in enumerate([2.21,3.21],1): make(f'tik-{i}',S+'clock-s0007.mp3',a,.35,'lowpass=f=5000,afade=t=out:st=0.2:d=0.15')
make('raketa',S+'whoosh.wav',0,2,'lowpass=f=2500')
for f in('_ir','_o','_t'):
    if os.path.exists(f'zvuky/{f}.wav'):os.remove(f'zvuky/{f}.wav')
