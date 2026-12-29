import base64,json,pathlib
d=pathlib.Path(__file__).parent
b=lambda n:base64.b64encode((d/n).read_bytes()).decode()
h=(d/'shell.html').read_text()
snd=json.dumps({f.stem:base64.b64encode(f.read_bytes()).decode() for f in sorted((d/'zvuky').glob('*.mp3'))})
for k,v in {'__SOUNDS__':snd,'__SHOW__':(d/'show.js').read_text(),'__SCENE__':(d/'scene.js').read_text(),'__MAIN__':(d/'main.js').read_text(),'__YESEVA__':b('yeseva.woff2'),'__JOST__':b('jost.woff2')}.items(): h=h.replace(k,v)
(d.parent/'index.html').write_text(h);print(len(h)//1024,'KB')
