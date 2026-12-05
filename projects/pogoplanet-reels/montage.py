import random,json,subprocess
random.seed(16)
SRC="raw/gameplay.mp4"
ACTIVE=[(10,32),(44,166),(184,300),(314,438),(454,564),(582,662),(696,800)]
L=2.4
pool=[]
for a,b in ACTIVE:
    t=a
    while t+L<=b: pool.append(round(t,2)); t+=L+random.uniform(3,9)
random.shuffle(pool)
ENDS=[(672.5,677.8),(167.5,172.8),(171.6,175.2)]
for k in range(3):
    picks=pool[k*8:(k+1)*8]
    segs=[(s,s+L) for s in picks]+[ENDS[k]]
    name=f"montage_{k+1}"
    json.dump({"source":SRC,"format":"1080x1920@30","segments":[{"start":a,"end":round(b,2)} for a,b in segs],
      "_padding_params":{"type":"gameplay_no_audio","pre_pad":0.0,"post_pad":0.0,"note":"kein Ton"}},open(f"{name}.edl.json","w"),indent=2)
    inp=[];f=[]
    for i,(a,b) in enumerate(segs):
        inp+=["-ss",str(a),"-t",str(round(b-a,2)),"-i",SRC]
        f.append(f"[{i}:v]fps=30,setpts=PTS-STARTPTS,format=yuv420p[s{i}]")
    f.append("".join(f"[s{i}]" for i in range(len(segs)))+f"concat=n={len(segs)}:v=1:a=0,split[a][b]")
    f.append("[a]scale=-2:1920,crop=1080:1920,boxblur=30:3,eq=brightness=-0.15[bg]")
    f.append("[b]crop=1088:1088:(iw-1088)/2:0,scale=1080:1080[fg]")
    f.append("[bg][fg]overlay=0:420[v]")
    subprocess.run(["ffmpeg","-v","error","-y",*inp,"-filter_complex",";".join(f),"-map","[v]","-c:v","libx264","-crf","18","-pix_fmt","yuv420p","-movflags","+faststart",f"renders/{name}.mp4"],check=True)
    print(name,sorted(picks))
