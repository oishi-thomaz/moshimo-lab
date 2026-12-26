# ショットの組み立て（どの作品でも使う）：セットを1つ選び、人物を置き、カメラを動かし、口パク・まばたき・小さな動きを毎コマつける
#   エピソードの .py は CAST（人物の作り方）・SPEAK（声の記号→人物）・SHOTS（at→Shot）を書くだけ
import bpy, math, json, os, wave, hashlib
import numpy as np
from mathutils import Vector
from lib import *
from person import Person, srgb

FPS = 24

def ss(k):
    k = max(0.0, min(1.0, k)); return k * k * (3 - 2 * k)

def lerpv(a, b, k):
    return tuple(x + (y - x) * k for x, y in zip(a, b))

def noise(t, seed=0):
    """なめらかな1次元ノイズ（-1..1）"""
    f = math.floor(t); k = t - f
    h = lambda n: (math.sin((n + seed * 101.3) * 127.1) * 43758.5453) % 1.0 * 2 - 1
    u = k * k * (3 - 2 * k)
    return h(f) + (h(f + 1) - h(f)) * u

class Cam:
    """カメラ。a=(位置, 注視点, レンズ)。b があれば ショットの間に a→b へ動く（k0〜k1 の区間で ease）。focus=ピントを合わせる点（なければ注視点）"""
    def __init__(self, a, b=None, fstop=2.4, k0=0.0, k1=1.0, shake=0.0, focus=None, focus_b=None):
        self.a, self.b, self.fstop, self.k0, self.k1, self.shake = a, b, fstop, k0, k1, shake
        self.focus, self.focus_b = focus, focus_b

    def at(self, lt, D):
        k = ss((lt / max(D, 0.01) - self.k0) / max(self.k1 - self.k0, 0.01)) if self.b else 0.0
        a, b = self.a, self.b or self.a
        pos, tgt = lerpv(a[0], b[0], k), lerpv(a[1], b[1], k)
        lens = a[2] + (b[2] - a[2]) * k
        if self.shake:
            pos = (pos[0] + noise(lt * 7, 1) * self.shake, pos[1] + noise(lt * 6, 2) * self.shake * 0.5, pos[2] + noise(lt * 8, 3) * self.shake)
        foc = lerpv(self.focus or a[1], self.focus_b or self.focus or b[1], k)
        return pos, tgt, lens, foc

class Act:
    """人物の置き方。who=CAST の名前、pose=ポーズ、at=セットの原点からの位置、rot=向き（度。0で -y を向く）
    look=(下向き, 左右, かしげ) の度・または lt,D→(…) の関数。eyes=(開き, (左右, 上下)) または関数。lean=(前かがみ, ひねり)
    head=(x, y, z) を渡すと、頭の中心がそこに来るように置く（寝ている子など）。fn=毎コマ呼ぶ追加の動き fn(person, lt, D)"""
    def __init__(self, who, pose, at=(0, 0, 0), rot=0.0, look=(0, 0, 0), eyes=(0.85, (0, 0)), lean=(0, 0), head=None, glow=0.0, sway=1.0, fn=None, blink=True):
        self.who, self.pose, self.at, self.rot, self.look, self.eyes, self.lean = who, pose, at, rot, look, eyes, lean
        self.head, self.glow, self.sway, self.fn, self.blink = head, glow, sway, fn, blink

class Shot:
    """1つのショット。set=セットの名前、cam=Cam、acts=[Act]、lights={名前: 強さ}（セットの既定を上書き）、exposure=明るさ、fn=毎コマの追加 fn(stage, lt, D)"""
    def __init__(self, set, cam, acts=(), lights=None, exposure=0.0, fn=None, setup=None):
        self.set, self.cam, self.acts, self.lights, self.exposure, self.fn, self.setup = set, cam, list(acts), lights or {}, exposure, fn, setup

class Stage:
    def __init__(self, sets_mod, CAST, SPEAK, meta, tts_dir=None):
        self.S = sets_mod
        self.CAST, self.SPEAK, self.meta = CAST, SPEAK, meta
        self.people = {}   # (who, pose) → Person
        self.tempo = meta.get('tempo', 1.0)
        self.lines = [l for l in meta.get('lines', []) if l.get('who')]
        self.env = {}
        if tts_dir:
            for l in self.lines:
                p = os.path.join(tts_dir, l['id'] + '.wav')
                if os.path.exists(p):
                    self.env[l['id']] = self._envelope(p)
        cd = bpy.data.cameras.new('shotcam'); cd.sensor_width = 36; cd.sensor_fit = 'HORIZONTAL'; cd.dof.use_dof = True
        self.cam = link(bpy.data.objects.new('shotcam', cd))
        bpy.context.scene.camera = self.cam
        self.defaults = {}
        for n, info in self.S.SETS.items():
            for k, L in info.get('lights', {}).items():
                self.defaults[(n, k)] = L.data.energy
        self.cur = None

    @staticmethod
    def _envelope(path):
        with wave.open(path) as w:
            sr, n, ch, sw = w.getframerate(), w.getnframes(), w.getnchannels(), w.getsampwidth()
            raw = w.readframes(n)
        a = np.frombuffer(raw, dtype=np.int16 if sw == 2 else np.int32).astype(np.float32)
        if ch > 1: a = a.reshape(-1, ch).mean(axis=1)
        hop = sr // 100
        m = len(a) // hop
        rms = np.sqrt((a[:m * hop].reshape(m, hop) ** 2).mean(axis=1) + 1e-9)
        ref = np.percentile(rms, 92) + 1e-6
        e = np.clip(rms / ref, 0, 1.2)
        e = np.convolve(e, np.ones(4) / 4, mode='same')
        return e

    def mouth(self, code, t):
        for l in self.lines:
            if l['who'] == code and l['t0'] <= t <= l['t1']:
                e = self.env.get(l['id'])
                if e is None:
                    return 0.35 + 0.35 * abs(math.sin((t - l['t0']) * 13))
                i = int((t - l['t0']) * self.tempo * 100)
                return float(min(1.0, e[min(i, len(e) - 1)] ** 0.8)) if i >= 0 else 0.0
        return 0.0

    def person(self, who, pose):
        key = (who, pose)
        if key not in self.people:
            d = dict(self.CAST[who])
            p = Person(f'{who}{len(self.people)}', pose=pose, **d)
            p.who = who
            p.show(False)
            self.people[key] = p
        return self.people[key]

    def prepare(self, shot):
        self.S.use(shot.set)
        for p in self.people.values():
            p.show(False)
        info = self.S.SETS[shot.set]
        o = info['origin']
        for (n, k), e in self.defaults.items():
            if n == shot.set:
                info['lights'][k].data.energy = shot.lights.get(k, e)
        self.acts = []
        for a in shot.acts:
            p = self.person(a.who, a.pose)
            p.show(True)
            p.origin = o
            p.place(tuple(o + Vector(a.at)), a.rot)
            if a.head:
                d = (o + Vector(a.head)) - p.head_world()
                p.root.location = p.root.location + d
            if p.glow is not None and p.glow:
                p.glow.data.energy = a.glow
            self.acts.append((a, p))
        bpy.context.scene.view_settings.exposure = shot.exposure
        if shot.setup: shot.setup(self)
        self.cur = shot

    def update(self, shot, lt, D, t):
        o = self.S.SETS[shot.set]['origin']
        pos, tgt, lens, foc = shot.cam.at(lt, D)
        self.cam.location = o + Vector(pos)
        look_at(self.cam, o + Vector(tgt))
        self.cam.data.lens = lens
        self.cam.data.dof.aperture_fstop = shot.cam.fstop
        self.cam.data.dof.focus_distance = (o + Vector(foc) - self.cam.location).length
        for a, p in self.acts:
            seed = int(hashlib.md5(a.who.encode()).hexdigest()[:4], 16) % 97
            lk = a.look(lt, D) if callable(a.look) else a.look
            sw = a.sway
            p.look(lk[0] + noise(t * 0.7, seed) * 2.0 * sw, lk[1] + noise(t * 0.5, seed + 1) * 3.0 * sw, lk[2] + noise(t * 0.4, seed + 2) * 1.5 * sw)
            ln = a.lean
            p.lean(ln[0] + math.sin(t * 1.7 + seed) * 0.6 * sw, ln[1])
            ey = a.eyes(lt, D) if callable(a.eyes) else a.eyes
            op = ey[0]
            if a.blink and op > 0.3:
                ph = (t + seed * 0.37) % (3.1 + (seed % 5) * 0.4)
                if ph < 0.16: op = op * (1 - math.sin(ph / 0.16 * math.pi))
            p.set_eyes(op, ey[1])
            code = self.SPEAK.get(a.who)
            m = 0.0
            for c in (code if isinstance(code, (list, tuple)) else [code]):
                if c: m = max(m, self.mouth(c, t))
            p.set_mouth(m)
            if a.fn: a.fn(p, lt, D)
        if shot.fn: shot.fn(self, lt, D)

def render_setup_fast(w=720, h=1280, samples=16):
    render_setup(w=w, h=h, samples=samples, pct=100)
    s = bpy.context.scene
    s.cycles.max_bounces = 4
    s.cycles.diffuse_bounces = 2
    s.cycles.glossy_bounces = 1
    s.cycles.transmission_bounces = 2
    s.cycles.transparent_max_bounces = 4
    s.cycles.caustics_reflective = False
    s.cycles.caustics_refractive = False
    s.cycles.adaptive_threshold = 0.05
    s.cycles.denoiser = 'OPENIMAGEDENOISE'
    try: s.cycles.denoising_input_passes = 'RGB_ALBEDO_NORMAL'
    except Exception: pass
    s.render.image_settings.file_format = 'JPEG'
    s.render.image_settings.quality = 92
    s.render.fps = FPS
