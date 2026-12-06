#!/usr/bin/env python3
"""Generate 18 original crisp retro arcade WAV sound effects and 15 original chiptune-nautical music scores."""
import json
import math
import os
import random
import struct
import wave

REPO = "/home/antigravity/PopeyeBombMan"
SOUNDS_DIR = os.path.join(REPO, "assets/sounds")
MUSIC_DIR = os.path.join(REPO, "assets/music")
SR = 22050


def write_wav(filename: str, samples: list[float]):
    os.makedirs(SOUNDS_DIR, exist_ok=True)
    path = os.path.join(SOUNDS_DIR, filename)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        frames = bytearray()
        for s in samples:
            val = max(-1.0, min(1.0, s))
            frames += struct.pack("<h", int(val * 30000))
        wf.writeframes(bytes(frames))
    print(f"Generated sound: {filename} ({len(samples)/SR:.2f}s, {os.path.getsize(path):,} bytes)")


def pulse(phase, duty=0.5):
    return 1.0 if (phase % 1.0) < duty else -1.0


def tri(phase):
    p = phase % 1.0
    return 4.0 * p - 1.0 if p < 0.5 else 3.0 - 4.0 * p


def note_freq(midi: int) -> float:
    return 440.0 * (2.0 ** ((midi - 69) / 12.0))


def synth_tone_seq(notes, wave_fn=pulse, vol=0.45):
    """Synthesize a sequence of (freq_start, freq_end, duration_s, gain) segments."""
    out = []
    phase = 0.0
    for f0, f1, dur, gain in notes:
        n = int(SR * dur)
        for i in range(n):
            t = i / max(1, n - 1)
            f = f0 + (f1 - f0) * t
            phase += f / SR
            env = min(1.0, i / (SR * 0.006)) * (1.0 - t * 0.72)
            out.append(wave_fn(phase) * env * gain * vol)
    return out


def generate_sounds():
    rng = random.Random(1929)

    # 1. button_hover
    write_wav("button_hover.wav", synth_tone_seq([(660, 740, 0.045, 0.55)], tri))

    # 2. button_click
    write_wav("button_click.wav", synth_tone_seq([(520, 880, 0.05, 0.8), (1040, 960, 0.045, 0.65)], pulse))

    # 3. bomb_place (hollow nautical thud + wooden clack)
    s = []
    phase = 0.0
    for i in range(int(SR * 0.14)):
        t = i / (SR * 0.14)
        f = 220 * (1 - t * 0.65)
        phase += f / SR
        env = math.exp(-t * 6.0)
        s.append((tri(phase) * 0.6 + math.sin(phase * 2 * math.pi) * 0.4) * env * 0.7)
    write_wav("bomb_place.wav", s)

    # 4. bomb_fuse (short fizzing crackle loop clip)
    s = []
    for i in range(int(SR * 0.25)):
        t = i / (SR * 0.25)
        crackle = (rng.random() * 2 - 1) * (0.45 if (i // 80) % 3 == 0 else 0.18)
        s.append(crackle * 0.35 * (0.7 + 0.3 * math.sin(t * 25)))
    write_wav("bomb_fuse.wav", s)

    # 5. explosion (classic chunky retro NES boom!)
    s = []
    phase = 0.0
    lp = 0.0
    for i in range(int(SR * 0.48)):
        t = i / (SR * 0.48)
        f = 135 * math.exp(-t * 3.8) + 32
        phase += f / SR
        noise = rng.random() * 2 - 1
        lp = lp * 0.72 + noise * 0.28
        env = math.exp(-t * 4.4)
        s.append((lp * 0.72 + pulse(phase, 0.35) * 0.32) * env * 0.85)
    write_wav("explosion.wav", s)

    # 6. chain_explosion (brighter punchier twin-boom with harmonic shimmer)
    s = []
    phase = 0.0
    lp = 0.0
    for i in range(int(SR * 0.56)):
        t = i / (SR * 0.56)
        f = 190 * math.exp(-t * 3.2) + 40
        phase += f / SR
        noise = rng.random() * 2 - 1
        lp = lp * 0.65 + noise * 0.35
        env = math.exp(-t * 3.6)
        shimmer = math.sin(2 * math.pi * (420 - 220 * t) * (i / SR)) * 0.18
        s.append((lp * 0.65 + pulse(phase, 0.25) * 0.3 + shimmer) * env * 0.88)
    write_wav("chain_explosion.wav", s)

    # 7. crate_break (crisp woody crunch)
    s = []
    lp = 0.0
    for i in range(int(SR * 0.20)):
        t = i / (SR * 0.20)
        n = rng.random() * 2 - 1
        lp = lp * 0.45 + n * 0.55
        wood = math.sin(2 * math.pi * (310 - 160 * t) * (i / SR)) * 0.4
        env = math.exp(-t * 8.0) * (1.0 if i % 400 < 280 else 0.5)
        s.append((lp * 0.55 + wood) * env * 0.75)
    write_wav("crate_break.wav", s)

    # 8. enemy_defeat (joyful cartoon pop-zip upward!)
    write_wav(
        "enemy_defeat.wav",
        synth_tone_seq(
            [(360, 620, 0.07, 0.8), (620, 980, 0.09, 0.85), (980, 1320, 0.10, 0.7)],
            lambda p: pulse(p, 0.25),
            0.55,
        ),
    )

    # 9. enemy_spawn (whirring alert sweep)
    write_wav(
        "enemy_spawn.wav",
        synth_tone_seq([(240, 520, 0.11, 0.75), (320, 680, 0.12, 0.75)], tri, 0.6),
    )

    # 10. powerup (bright retro arpeggio chime!)
    arp = [523.25, 659.25, 783.99, 1046.50, 1318.51]
    write_wav(
        "powerup.wav",
        synth_tone_seq([(f, f * 1.01, 0.065, 0.85) for f in arp], lambda p: pulse(p, 0.25), 0.52),
    )

    # 11. spinach (heroic rising nautical brass-chiptune power surge!)
    sp_notes = [392.0, 493.88, 587.33, 783.99, 659.25, 783.99, 987.77, 1174.66]
    write_wav(
        "spinach.wav",
        synth_tone_seq([(f, f * 1.02, 0.075, 0.9) for f in sp_notes], lambda p: pulse(p, 0.5), 0.55),
    )

    # 12. extra_life (classic 1-UP shimmering cadence!)
    up_notes = [659.25, 783.99, 1318.51, 1046.50, 1174.66, 1567.98]
    write_wav(
        "extra_life.wav",
        synth_tone_seq([(f, f, 0.08, 0.9) for f in up_notes], lambda p: pulse(p, 0.25), 0.52),
    )

    # 13. player_damage (cartoon boing-oof)
    write_wav(
        "player_damage.wav",
        synth_tone_seq([(440, 190, 0.13, 0.9), (260, 120, 0.14, 0.8)], lambda p: pulse(p, 0.5), 0.58),
    )

    # 14. player_defeat (comedic classic descending cartoon spiral!)
    def_notes = [
        (587, 523, 0.09, 0.85),
        (523, 466, 0.09, 0.85),
        (466, 392, 0.11, 0.85),
        (392, 330, 0.12, 0.85),
        (330, 262, 0.14, 0.8),
        (262, 165, 0.28, 0.75),
    ]
    write_wav("player_defeat.wav", synth_tone_seq(def_notes, lambda p: pulse(p, 0.5), 0.52))

    # 15. exit_discover (sparkling mystery harbor bell!)
    write_wav(
        "exit_discover.wav",
        synth_tone_seq(
            [(784, 784, 0.07, 0.75), (988, 988, 0.07, 0.8), (1175, 1175, 0.14, 0.85)],
            tri,
            0.65,
        ),
    )

    # 16. exit_activate (open hatch glowing triumphant chime!)
    act = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5]
    write_wav(
        "exit_activate.wav",
        synth_tone_seq([(f, f, 0.075, 0.85) for f in act], lambda p: pulse(p, 0.25), 0.52),
    )

    # 17. level_complete (cheerful sailor victory jingle!)
    lc = [
        (523.25, 523.25, 0.09, 0.85),
        (659.25, 659.25, 0.09, 0.85),
        (783.99, 783.99, 0.09, 0.85),
        (1046.5, 1046.5, 0.16, 0.9),
        (880.0, 880.0, 0.10, 0.85),
        (1046.5, 1046.5, 0.28, 0.95),
    ]
    write_wav("level_complete.wav", synth_tone_seq(lc, lambda p: pulse(p, 0.35), 0.55))

    # 18. countdown_warn (urgent maritime bell/beep!)
    write_wav(
        "countdown_warn.wav",
        synth_tone_seq([(988, 988, 0.06, 0.85), (0, 0, 0.04, 0.0), (1318, 1318, 0.08, 0.9)], pulse, 0.5),
    )


def make_track(name, bpm, loop, lead, harmony, bass, drums, lead_wave="square", harm_wave="triangle"):
    return {
        "name": name,
        "bpm": bpm,
        "stepsPerBeat": 2,
        "loop": loop,
        "channels": {
            "lead": {"wave": lead_wave, "gain": 0.16, "notes": lead},
            "harmony": {"wave": harm_wave, "gain": 0.11, "notes": harmony},
            "bass": {"wave": "triangle", "gain": 0.20, "notes": bass},
            "drums": {"gain": 0.10, "pattern": drums},
        },
    }


def generate_music():
    os.makedirs(MUSIC_DIR, exist_ok=True)
    # 0 = rest, MIDI note numbers (60 = C4, 72 = C5). Original hornpipe & sea-shanty inspired chiptunes!
    tracks = {
        "main_menu": make_track(
            "Harbor Overture", 142, True,
            [72,0,76,79, 84,0,79,76, 77,79,81,77, 74,0,79,0,
             72,0,76,79, 84,83,81,79, 77,76,74,71, 72,0,0,0],
            [64,0,67,72, 76,0,72,67, 69,0,72,69, 67,0,71,0,
             64,0,67,72, 76,0,72,67, 65,0,67,62, 64,0,0,0],
            [48,0,55,0, 48,0,55,0, 53,0,57,0, 55,0,50,0,
             48,0,55,0, 48,0,55,0, 53,0,55,0, 48,0,48,0],
            "K.H.S.H.K.H.S.HK"*2,
        ),
        "world_1": make_track(
            "Sunny Harbor Jig", 148, True,
            [77,0,81,84, 86,84,81,77, 79,0,82,84, 81,0,77,0,
             77,81,84,86, 89,86,84,81, 79,81,82,79, 77,0,0,0],
            [69,0,72,77, 77,0,72,69, 70,0,74,70, 72,0,69,0,
             69,0,72,77, 81,0,77,72, 70,0,72,70, 69,0,0,0],
            [53,0,60,0, 53,0,60,0, 58,0,55,0, 53,0,60,0,
             53,0,60,0, 58,0,53,0, 55,0,60,0, 53,0,53,0],
            "K.H.S.H.K.H.S.H."*2,
        ),
        "world_2": make_track(
            "Fishing Village Reel", 144, True,
            [79,81,83,79, 86,0,83,81, 79,76,79,83, 81,0,74,0,
             79,81,83,86, 88,86,83,81, 79,76,78,81, 79,0,0,0],
            [71,0,74,71, 79,0,74,71, 72,0,76,72, 74,0,69,0,
             71,0,74,79, 81,0,79,74, 72,0,74,72, 71,0,0,0],
            [55,0,62,0, 55,0,62,0, 60,0,55,0, 62,0,57,0,
             55,0,62,0, 60,0,55,0, 57,0,62,0, 55,0,55,0],
            "K.H.S.H.K.H.S.HK"*2,
        ),
        "world_3": make_track(
            "Pirate Docks Shanty", 150, True,
            [74,0,77,81, 86,0,84,81, 82,81,79,77, 76,0,81,0,
             74,76,77,81, 86,84,82,81, 79,77,76,73, 74,0,0,0],
            [65,0,69,74, 77,0,76,74, 70,0,74,70, 69,0,73,0,
             65,0,69,74, 77,0,74,69, 70,0,69,64, 65,0,0,0],
            [50,0,57,0, 50,0,57,0, 58,0,53,0, 57,0,52,0,
             50,0,57,0, 58,0,50,0, 55,0,57,0, 50,0,50,0],
            "K.S.K.H.K.S.KHS."*2,
        ),
        "world_4": make_track(
            "Cargo Ship March", 146, True,
            [81,0,85,88, 86,85,83,81, 78,81,83,85, 83,0,76,0,
             81,83,85,88, 90,88,85,83, 81,78,76,80, 81,0,0,0],
            [73,0,76,81, 78,0,76,73, 74,0,76,78, 76,0,71,0,
             73,0,76,81, 83,0,81,76, 74,0,71,76, 73,0,0,0],
            [57,0,52,0, 57,0,64,0, 62,0,57,0, 52,0,59,0,
             57,0,52,0, 62,0,57,0, 59,0,52,0, 57,0,57,0],
            "K.H.S.H.KKH.S.H."*2,
        ),
        "world_5": make_track(
            "Tropical Island Breeze", 154, True,
            [76,0,80,83, 88,0,85,83, 81,83,85,81, 80,0,83,0,
             76,80,83,88, 90,88,85,83, 81,80,78,75, 76,0,0,0],
            [68,0,71,76, 80,0,76,71, 73,0,76,73, 71,0,75,0,
             68,0,71,76, 81,0,80,76, 73,0,71,68, 68,0,0,0],
            [52,0,59,0, 52,0,59,0, 57,0,61,0, 59,0,54,0,
             52,0,59,0, 57,0,52,0, 54,0,59,0, 52,0,52,0],
            "K.HK.HS.K.HK.HS."*2,
        ),
        "world_6": make_track(
            "Smuggler Caves Echo", 138, True,
            [76,0,79,83, 82,83,79,76, 74,76,79,76, 71,0,74,0,
             76,79,83,86, 88,86,83,79, 78,76,74,71, 76,0,0,0],
            [67,0,71,76, 75,0,71,67, 66,0,71,67, 67,0,66,0,
             67,0,71,76, 79,0,76,71, 69,0,66,63, 67,0,0,0],
            [52,0,59,0, 52,0,55,0, 50,0,54,0, 47,0,54,0,
             52,0,59,0, 55,0,52,0, 54,0,47,0, 52,0,52,0],
            "K...H.S.K...H.S."*2,
            "triangle", "sine",
        ),
        "world_7": make_track(
            "Haunted Shipwreck Waltz", 142, True,
            [72,0,75,79, 80,79,75,72, 74,75,79,74, 71,0,74,0,
             72,75,79,83, 84,80,79,75, 74,72,71,67, 72,0,0,0],
            [63,0,67,72, 68,0,67,63, 65,0,68,65, 62,0,67,0,
             63,0,67,72, 75,0,72,67, 65,0,62,67, 63,0,0,0],
            [48,0,55,0, 56,0,55,0, 53,0,56,0, 55,0,50,0,
             48,0,55,0, 56,0,48,0, 53,0,55,0, 48,0,48,0],
            "K.H.S.H.K.H.S..."*2,
            "sawtooth", "triangle",
        ),
        "world_8": make_track(
            "Frozen Harbor Chime", 146, True,
            [74,0,78,81, 86,85,81,78, 79,81,83,79, 78,0,81,0,
             74,78,81,86, 88,86,83,81, 79,78,76,73, 74,0,0,0],
            [66,0,69,74, 78,0,74,69, 71,0,74,71, 69,0,73,0,
             66,0,69,74, 79,0,78,74, 71,0,69,66, 66,0,0,0],
            [50,0,57,0, 50,0,57,0, 55,0,59,0, 57,0,52,0,
             50,0,57,0, 55,0,50,0, 52,0,57,0, 50,0,50,0],
            "K.H.S.H.K.HHS.H."*2,
            "triangle", "square",
        ),
        "world_9": make_track(
            "Industrial Shipyard Drive", 156, True,
            [71,71,74,78, 83,0,81,78, 79,78,76,74, 73,0,78,0,
             71,74,78,83, 86,83,81,78, 76,74,73,70, 71,0,0,0],
            [62,0,66,71, 74,0,73,71, 67,0,71,67, 66,0,70,0,
             62,0,66,71, 74,0,71,66, 67,0,66,61, 62,0,0,0],
            [47,47,54,0, 47,47,54,0, 55,0,50,0, 54,0,49,0,
             47,47,54,0, 55,0,47,0, 52,0,54,0, 47,0,47,0],
            "KKS.KKS.KKS.KHSH"*2,
            "sawtooth", "square",
        ),
        "world_10": make_track(
            "Pirate Fortress Finale", 162, True,
            [78,78,81,85, 90,0,88,85, 86,85,83,81, 80,81,85,0,
             78,81,85,90, 92,90,88,85, 83,81,80,77, 78,0,85,0],
            [69,0,73,78, 81,0,80,78, 74,0,78,74, 73,0,77,0,
             69,0,73,78, 81,0,78,73, 74,0,73,68, 69,0,73,0],
            [54,54,61,54, 54,54,61,54, 62,0,57,0, 61,0,56,0,
             54,54,61,54, 62,0,54,0, 59,0,61,0, 54,54,54,0],
            "KKS.KHS.KKS.KHSS"*2,
            "square", "sawtooth",
        ),
        "bonus": make_track(
            "Treasure Bonus Frenzy", 174, True,
            [75,79,82,87, 89,87,82,79, 80,82,84,80, 82,0,87,0,
             75,79,82,87, 91,89,87,84, 82,80,79,77, 75,0,82,0],
            [67,0,70,75, 79,0,75,70, 72,0,75,72, 74,0,79,0,
             67,0,70,75, 82,0,79,75, 72,0,74,70, 67,0,70,0],
            [51,0,58,0, 51,0,58,0, 56,0,60,0, 58,0,53,0,
             51,0,58,0, 56,0,51,0, 53,0,58,0, 51,0,51,0],
            "KHSHKHSHKHSHKHSK"*2,
        ),
        "victory": make_track(
            "Stage Cleared Fanfare", 160, False,
            [72,76,79,84, 0,81,84,0, 86,84,83,84, 88,0,0,0],
            [64,67,72,76, 0,72,76,0, 77,76,74,76, 79,0,0,0],
            [48,0,55,0, 48,0,53,0, 55,0,55,0, 48,0,0,0],
            "K.S.K.S.KKS.K...",
        ),
        "gameover": make_track(
            "All Hands Ashore", 108, False,
            [72,0,71,0, 70,0,69,0, 68,67,65,64, 62,0,60,0],
            [64,0,63,0, 62,0,61,0, 60,0,58,0, 55,0,52,0],
            [48,0,47,0, 46,0,45,0, 44,0,43,0, 43,0,36,0],
            "K...S...K...K...",
            "triangle", "triangle",
        ),
        "ending": make_track(
            "Grand Sailor Victory Anthem", 148, True,
            [79,0,83,86, 91,0,88,86, 84,86,88,84, 83,0,86,0,
             79,83,86,91, 93,91,88,86, 84,83,81,78, 79,0,91,0],
            [71,0,74,79, 83,0,79,74, 76,0,79,76, 74,0,79,0,
             71,0,74,79, 84,0,83,79, 76,0,74,71, 71,0,79,0],
            [55,0,62,0, 55,0,62,0, 60,0,64,0, 62,0,57,0,
             55,0,62,0, 60,0,55,0, 57,0,62,0, 55,0,55,0],
            "K.H.S.H.K.H.S.HK"*2,
        ),
    }

    for tid, data in tracks.items():
        path = os.path.join(MUSIC_DIR, f"{tid}.json")
        with open(path, "w") as f:
            json.dump(data, f, indent=2)
        print(f"Generated music score: {tid}.json ({data['name']}, {data['bpm']} BPM)")


if __name__ == "__main__":
    generate_sounds()
    generate_music()
    print("ALL 18 SOUNDS AND 15 MUSIC TRACKS GENERATED!")
