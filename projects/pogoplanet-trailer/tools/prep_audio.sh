#!/usr/bin/env bash
# Music bed (PogoIDK.mp3 from 19.80 s -> drop lands at trailer 10.0 s) + game SFX.
set -euo pipefail
cd "$(dirname "$0")/../compositions"
A=/home/user/PogoStick/Assets/PogoGame/Audio
O=assets/audio; mkdir -p "$O"
TMP=$(mktemp --suffix=.wav); trap 'rm -f "$TMP"' EXIT
OFFSET=19.80; LEN=33.5; FADE_START=31.3; FADE_LEN=2.2
# pass 1: measure, pass 2: linear loudnorm to -14 LUFS / -1.5 dBTP
ffmpeg -v error -y -ss $OFFSET -t $LEN -i "$A/PogoIDK.mp3" -af "afade=t=in:d=0.35,afade=t=out:st=$FADE_START:d=$FADE_LEN" -ar 48000 -ac 2 "$TMP"
J=$(ffmpeg -hide_banner -i "$TMP" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
mi=$(echo "$J" | python3 -c 'import json,sys;d=json.load(sys.stdin);print(d["input_i"],d["input_tp"],d["input_lra"],d["input_thresh"],d["target_offset"])')
read I TP LRA TH OFF <<<"$mi"
ffmpeg -v error -y -i "$TMP" -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$I:measured_TP=$TP:measured_LRA=$LRA:measured_thresh=$TH:offset=$OFF:linear=true" -ar 48000 -c:a pcm_s16le $O/music.wav
# SFX: peak-normalise to -3 dBFS, mono->stereo 48k wav
sfx() { # src dst
  local pk; pk=$(ffmpeg -hide_banner -i "$1" -af volumedetect -f null - 2>&1 | sed -n 's/.*max_volume: \(-\?[0-9.]*\) dB/\1/p')
  ffmpeg -v error -y -i "$1" -af "volume=$(python3 -c "print(-3-($pk))")dB" -ar 48000 -ac 2 -c:a pcm_s16le "$O/$2.wav"
}
sfx "$A/boing.ogg" boing
sfx "$A/Perfect Tap.ogg" perfect
sfx "$A/PogoBoost.mp3" boost
sfx "$A/Sfx/PanelSlide/ESM_Animation_Whoosh3.ogg" whoosh
sfx "$A/ESM_Deep_Robotic_Hit_Futuristic_Mobile_App_Pick_Up_Sci_fi_Impact.ogg" impact
sfx "$A/EndPanel/HighscoreImpactSound.mp3" impact2
sfx "$A/EndPanel/MedalImpactSound.mp3" impact3
sfx "$A/ExplosionSkabooSound.mp3" explode
sfx "$A/Sfx/SkabooPop/ESM_Bubble_Pop_Cluster_2_Arcade_Cartoon_Quirky_Comedy_Comedic_Kid_Childish_Fun_Bouncy.ogg" pop
sfx "$A/Sfx/SkabooDeath/slime_squelch_01.ogg" squash
sfx "$A/PogoRevealSound.mp3" reveal
sfx "$A/PogoCoinSound.mp3" coin
sfx "$A/Sfx/SpinTick/SO_ARB_woodblock_single_hit_high.ogg" tick
sfx "$A/Sfx/SpinJackpot/music_box_small_1_chordrd_f5_03.ogg" jackpot
sfx "$A/Sfx/Equip/ESM_Cloth_Parachute_Movement_4_Release_Clothing_Textile_Texture_Source_Foley_Household.ogg" equip
sfx "$A/PlayerJump.ogg" jump
for f in $O/*.wav; do printf "%6.2fs  %s\n" "$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")" "$f"; done
ffmpeg -hide_banner -i $O/music.wav -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
