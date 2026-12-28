"""skript.json -> voice.wav + lines.json. Eine Zeile = eine Szene.
Felder: text (Untertitel), sprich (optional: Zahlen ausgeschrieben), pause (Sekunden danach).
Spricht mehrere Aufnahmen pro Zeile und nimmt die, die die Spracherkennung am besten versteht."""
import sherpa_onnx as s,numpy as np,json,soundfile as sf,difflib,re,sys
SID=5 # energiegeladene Männerstimme (Wunsch des Nutzers vom 28.12.2026), klar und ohne Rauschen
d='sherpa-onnx-supertonic-3-tts-int8-2026-05-11/'
t=s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(supertonic=s.OfflineTtsSupertonicModelConfig(d+'duration_predictor.int8.onnx',d+'text_encoder.int8.onnx',d+'vector_estimator.int8.onnx',d+'vocoder.int8.onnx',d+'tts.json',d+'unicode_indexer.bin',d+'voice.bin'),num_threads=2)))
w='sherpa-onnx-whisper-small/small-';rec=s.OfflineRecognizer.from_whisper(encoder=w+'encoder.int8.onnx',decoder=w+'decoder.int8.onnx',tokens=w+'tokens.txt',language='de',num_threads=2)
def hear(y,sr):
    q=rec.create_stream();q.accept_waveform(sr,np.concatenate([np.zeros(sr//4),y,np.zeros(sr//4)]).astype(np.float32));rec.decode_stream(q);return q.result.text.strip()
def gen(x,sp,st):
    g=s.GenerationConfig();g.sid=SID;g.speed=sp;g.num_steps=st;g.extra={'lang':'de'};a=t.generate(x,g);y=np.array(a.samples,dtype=np.float32);sr=a.sample_rate
    k=np.where(abs(y)>.01*abs(y).max())[0];return y[max(0,k[0]-int(.02*sr)):k[-1]+int(.06*sr)].copy(),sr
def melodie(y,sr): # Schwankung der Tonhöhe in Halbtönen: mehr = lebendiger
    import parselmouth
    p=parselmouth.Sound(y.astype(float),sr).to_pitch(pitch_floor=65,pitch_ceiling=420).selected_array['frequency'];p=p[p>0];return float(np.std(12*np.log2(p/np.median(p)))) if len(p) else 0
norm=lambda x:re.sub(r'[^a-zäöüß0-9 ]','',x.lower())
if sys.argv[1:]==['pruefen']: # nach fertig.sh: hört das fertige Video ab
    y,r=sf.read('fertig.wav')
    for l in json.load(open('lines.json')):
        k=hear(y[int(l['t0']*r):int(l['t1']*r)],r);print('OK ' if norm(k).split()==norm(l['text']).split() else 'PRÜFEN',l['text'],'|',k)
    sys.exit()
T=0;out=[];L=[]
for l in json.load(open('skript.json')):
    c=[]
    for sp in(1.17,1.24):
        for st in(16,24,32):
            y,sr=gen(l.get('sprich',l['text']),sp,st);k=hear(y,sr);c.append((difflib.SequenceMatcher(None,norm(l['text']),norm(k)).ratio(),k,y))
    g0=max(q[0] for q in c);b=max((q for q in c if q[0]>=g0-.005),key=lambda q:min(melodie(q[2],sr),6));y=b[2];n=int(.008*sr);y[:n]*=np.linspace(0,1,n);y[-n:]*=np.linspace(1,0,n);y*=.12/np.sqrt((y[abs(y)>.02]**2).mean())
    p=l.get('pause',.2);D=len(y)/sr;L.append(dict(text=l['text'],t0=T,t1=T+D,end=T+D+p));out+=[y,np.zeros(int(p*sr),np.float32)];T+=D+p
    print(f"{L[-1]['t0']:6.2f}-{L[-1]['t1']:6.2f} {b[0]:.2f} {l['text']} | {b[1]}")
sf.write('voice.wav',np.concatenate(out),sr,subtype='FLOAT');json.dump(L,open('lines.json','w'),ensure_ascii=False);print('Gesamt',round(T,2),'s')
