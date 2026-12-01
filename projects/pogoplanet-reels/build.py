import json,subprocess,sys
SRC="raw/gameplay.mp4"
REELS={
 "reel1_8th_to_1st":[(648.0,677.5)],
 "reel2_fails":[(487.5,491.0),(493.0,496.5),(503.0,506.5),(510.5,514.5),(520.5,523.5),(523.5,526.5),(540.0,544.0),(547.0,553.5)],
 "reel3_clutch_finish":[(152.0,176.5)],
}
for name,segs in REELS.items():
    json.dump({"source":SRC,"format":"1080x1920@30","layout":"center-crop 1088x1088 -> 1080x1080 @y420 over blurred fill",
      "segments":[{"start":a,"end":b} for a,b in segs],
      "_padding_params":{"type":"gameplay_no_audio","pre_pad":0.0,"post_pad":0.0,"note":"kein Ton -> keine Wort-Paddings/Re-Scribe noetig"}},
      open(f"{name}.edl.json","w"),indent=2)
    inp=[];f=[]
    for i,(a,b) in enumerate(segs):
        inp+=["-ss",str(a),"-t",str(b-a),"-i",SRC]
        f.append(f"[{i}:v]fps=30,setpts=PTS-STARTPTS,format=yuv420p[s{i}]")
    f.append("".join(f"[s{i}]" for i in range(len(segs)))+f"concat=n={len(segs)}:v=1:a=0,split[a][b]")
    f.append("[a]scale=-2:1920,crop=1080:1920,boxblur=30:3,eq=brightness=-0.15[bg]")
    f.append("[b]crop=1088:1088:(iw-1088)/2:0,scale=1080:1080[fg]")
    f.append("[bg][fg]overlay=0:420[v]")
    subprocess.run(["ffmpeg","-v","error","-y",*inp,"-filter_complex",";".join(f),"-map","[v]","-c:v","libx264","-crf","18","-preset","medium","-pix_fmt","yuv420p","-movflags","+faststart",f"renders/{name}.mp4"],check=True)
    print("ok",name)
