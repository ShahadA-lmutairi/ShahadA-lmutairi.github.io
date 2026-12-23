// Starts itself in any scene, runs the rules at 60 steps a second and draws the result.
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;

namespace Saqr
{
    public sealed class SaqrGame : MonoBehaviour
    {
        enum Mode { Menu, Play, Pause, End }
        struct Dot { public float X, Y, VX, VY, Life, R; public Color C; }
        sealed class Pop { public Text T; public float X, Y, Life; }

        static readonly float[] SunY = { 330, 110, 365, 110 };
        const double StepTime = 1.0 / 60;

        Loc loc; Ui ui; Stage stage; Sfx sfx; Camera cam; Sim sim;
        Mode mode = Mode.Menu; bool story = true, mirror = true; int chapter, unlocked, best;
        float wing, angle, shake, menuCam, landed, bannerLife, endIn = -1, W = 900; double acc; bool record; Action reopen;
        readonly List<Dot> dots = new List<Dot>(); readonly List<Pop> pops = new List<Pop>();
        RectTransform screen, hud, bar, dive; Text score, sub, power, banner; Image diveImage; RawImage[] hearts;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot() { new GameObject("Saqr Al-Najd").AddComponent<SaqrGame>(); }

        void Awake()
        {
#if !ENABLE_LEGACY_INPUT_MANAGER
            Debug.LogError("Set Project Settings > Player > Active Input Handling to Both, then restart Unity.");
#endif
            Application.targetFrameRate = 60; Input.simulateMouseWithTouches = false;
            loc = new Loc(Resources.Load<TextAsset>("strings").text);
            loc.Arabic = PlayerPrefs.GetInt("lang", 1) == 1; loc.ArabicDigits = PlayerPrefs.GetInt("digits", 1) == 1; mirror = PlayerPrefs.GetInt("mirror", 1) == 1;
            unlocked = PlayerPrefs.GetInt("unlocked", 1); best = PlayerPrefs.GetInt("best", 0);
            cam = Camera.main; if (cam == null) { cam = new GameObject("Camera", typeof(Camera)).GetComponent<Camera>(); cam.gameObject.tag = "MainCamera"; }
            if (FindFirstListener() == null) cam.gameObject.AddComponent<AudioListener>();
            cam.orthographic = true; cam.orthographicSize = 300; cam.transform.position = new Vector3(0, 0, -100); cam.transform.rotation = Quaternion.identity;
            W = cam.aspect * 600; cam.nearClipPlane = 1; cam.farClipPlane = 200; cam.clearFlags = CameraClearFlags.SolidColor; cam.backgroundColor = Ui.Plum;
            var world = new GameObject("World").transform; world.SetParent(transform, false); stage = new Stage(world);
            sfx = new Sfx(gameObject.AddComponent<AudioSource>()); sfx.On = PlayerPrefs.GetInt("sound", 1) == 1;
            ui = new Ui(loc, transform);
            BuildHud(); ShowMenu();
        }
        AudioListener FindFirstListener() { return cam.GetComponent<AudioListener>(); }

        // ---------- screens ----------
        Card Open(Action again, bool dark = false)
        {
            CloseScreen(); reopen = again;
            screen = new GameObject("Screen", typeof(RectTransform)).GetComponent<RectTransform>(); screen.SetParent(ui.Root, false); Ui.Fill(screen);
            return new Card(ui, screen, dark);
        }
        void CloseScreen() { reopen = null; if (screen != null) Destroy(screen.gameObject); screen = null; }

        void ShowMenu()
        {
            mode = Mode.Menu; sim = null; dots.Clear();
            var c = Open(ShowMenu, true); if (W > 700) c.SetAnchor(loc.Arabic ? .27f : .73f);
            c.Title(loc.T("title"), 50, Ui.Gold); c.Text(loc.T("tagline"));
            c.Main(loc.T("story"), ShowChapters); c.Alt(loc.T("endless"), () => { story = false; Play(); }); c.Alt(loc.T("settings"), ShowSettings);
            c.Alt(loc.T("langOther"), FlipLanguage); c.Text(loc.T("hint"), 14);
        }
        void ShowChapters()
        {
            mode = Mode.Menu; sim = null;
            var c = Open(ShowChapters); c.Title(loc.T("chapters"));
            for (int i = 0; i < 4; i++) { int k = i; c.ChapterRow(loc.T("ch" + i), loc.T("locked"), PlayerPrefs.GetInt("stars" + i, 0), i < unlocked, () => ShowStory(k)); }
            c.Alt(loc.T("back"), ShowMenu);
        }
        void ShowStory(int i)
        {
            chapter = i; story = true;
            var c = Open(() => ShowStory(i)); c.Text(loc.T("chapterN", loc.Num(i + 1)), 16); c.Title(loc.T("ch" + i)); c.Text(loc.T("ch" + i + "s"), 18);
            c.Main(loc.T("start"), Play); c.Alt(loc.T("back"), ShowChapters);
        }
        void ShowSettings()
        {
            var c = Open(ShowSettings); c.Title(loc.T("settings"));
            c.Row(loc.T("lang"), loc.T("langV"), FlipLanguage);
            if (loc.Arabic) c.Row(loc.T("digits"), loc.T(loc.ArabicDigits ? "digArab" : "digLatn"), () => { loc.ArabicDigits = !loc.ArabicDigits; Save("digits", loc.ArabicDigits); });
            c.Row(loc.T("mirror"), loc.T(mirror ? "on" : "off"), () => { mirror = !mirror; Save("mirror", mirror); });
            c.Row(loc.T("sound"), loc.T(sfx.On ? "on" : "off"), () => { sfx.On = !sfx.On; Save("sound", sfx.On); sfx.Play("date"); });
            c.Main(loc.T("back"), ShowMenu);
        }
        void ShowEnd()
        {
            bool won = story && sim.Won, last = won && chapter == 3;
            var c = Open(ShowEnd); c.Title(loc.T(!story ? "over" : last ? "theEnd" : won ? "complete" : "failed"));
            if (won) c.Stars(sim.Stars);
            c.Title(loc.Num(sim.Score), 48);
            c.Text(loc.T("meters", loc.Num((int)sim.Dist)) + (loc.Arabic ? "، " : ", ") + loc.Plural("date", sim.Dates) + (loc.Arabic ? "، " : ", ") + loc.Plural("pearl", sim.Pearls), 16);
            c.Text(last ? loc.T("ending") : story ? "" : record ? loc.T("newrec") : loc.T("best", loc.Num(best)));
            if (last) { c.Main(loc.T("chapters"), ShowChapters); c.Alt(loc.T("menu"), ShowMenu); }
            else if (won) { c.Main(loc.T("next"), () => ShowStory(chapter + 1)); c.Alt(loc.T("chapters"), ShowChapters); }
            else { c.Main(loc.T("retry"), Play); if (story) c.Alt(loc.T("chapters"), ShowChapters); else c.Alt(loc.T("menu"), ShowMenu); }
        }
        void Pause(bool on)
        {
            if (on && mode == Mode.Play)
            {
                mode = Mode.Pause; var c = Open(null); c.Title(loc.T("paused")); c.Main(loc.T("resume"), () => Pause(false)); c.Alt(loc.T("menu"), ShowMenu);
            }
            else if (!on && mode == Mode.Pause) { CloseScreen(); mode = Mode.Play; }
        }
        void OnApplicationPause(bool paused) { if (paused) Pause(true); }

        void Save(string key, bool v) { PlayerPrefs.SetInt(key, v ? 1 : 0); PlayerPrefs.Save(); if (reopen != null) reopen(); }
        void FlipLanguage()
        {
            loc.Arabic = !loc.Arabic; var again = reopen; BuildHud(); reopen = again; Save("lang", loc.Arabic);
        }

        // ---------- play ----------
        void Play()
        {
            CloseScreen(); sim = new Sim(story, chapter, W, (uint)Environment.TickCount); dots.Clear();
            acc = 0; angle = 0; landed = 0; endIn = -1; mode = Mode.Play; sfx.Play("stage"); Banner(loc.T(story ? "ch" + chapter : "stage0"));
        }
        void Banner(string s) { ui.Set(banner, s); bannerLife = 1.8f; }

        void Finish()
        {
            mode = Mode.End; record = false; endIn = sim.Won && chapter == 3 ? 2.6f : .9f;
            if (story && sim.Won)
            {
                PlayerPrefs.SetInt("stars" + chapter, Mathf.Max(PlayerPrefs.GetInt("stars" + chapter, 0), sim.Stars));
                unlocked = Mathf.Max(unlocked, Mathf.Min(4, chapter + 2)); PlayerPrefs.SetInt("unlocked", unlocked);
            }
            if (!story && sim.Score > best) { best = sim.Score; record = true; PlayerPrefs.SetInt("best", best); }
            PlayerPrefs.Save();
        }

        void On(GameEvent e)
        {
            float x = (float)e.X, y = (float)e.Y; sfx.Play(e.Type);
            switch (e.Type)
            {
                case "flap": wing += 1.2f; for (int i = 0; i < 3; i++) dots.Add(new Dot { X = x - 14, Y = y + 8, VX = UnityEngine.Random.Range(-90f, -30f), VY = UnityEngine.Random.Range(20f, 90f), Life = .4f, R = 3, C = Color.white }); break;
                case "date": Burst(x, y, Ui.Gold, 7); PopText("+" + loc.Num(10), x, y, .6f, 22); break;
                case "pearl": Burst(x, y, Color.white, 16); PopText("+" + loc.Num(50), x, y, .8f, 24); break;
                case "shield": Burst(x, y, new Color(.49f, .78f, 1), 14); break;
                case "block": Burst(x, y, new Color(.49f, .78f, 1), 22); break;
                case "magnet": Burst(x, y, new Color(1, .42f, .42f), 14); break;
                case "hit": Burst(x, y, new Color(.63f, .32f, .18f), 20); shake = .35f; break;
                case "strike": Burst(x, y, Ui.Gold, 30); shake = .15f; PopText(loc.T("strike", loc.Num(100)), x, y, 1.1f, 30); break;
                case "stage": Banner((sim.Stage >= 4 ? loc.T("round", loc.Num(sim.Stage / 4 + 1)) + " " : "") + loc.T("stage" + sim.Stage % 4)); break;
                case "win": case "lose": Finish(); break;
            }
        }
        void Burst(float x, float y, Color c, int n)
        {
            for (int i = 0; i < n; i++)
            {
                float a = UnityEngine.Random.value * Mathf.PI * 2, v = UnityEngine.Random.Range(60f, 200f);
                dots.Add(new Dot { X = x, Y = y, VX = Mathf.Cos(a) * v, VY = Mathf.Sin(a) * v, Life = UnityEngine.Random.Range(.4f, .8f), R = UnityEngine.Random.Range(3f, 7f), C = c });
            }
        }
        void PopText(string s, float x, float y, float life, int size)
        {
            Pop p = pops.Find(q => q.Life <= 0);
            if (p == null) { p = new Pop { T = ui.Label(ui.Root, ui.Title, 22, Ui.Paper) }; Outline(p.T); pops.Add(p); }
            p.T.fontSize = size; ui.Set(p.T, s); p.X = x; p.Y = y; p.Life = life;
        }
        static void Outline(Text t) { var o = t.gameObject.AddComponent<Outline>(); o.effectColor = new Color(.17f, .06f, .15f, .8f); o.effectDistance = new Vector2(2, -2); }

        void ReadInput()
        {
            if (Input.GetKeyDown(KeyCode.P) || Input.GetKeyDown(KeyCode.Escape)) { Pause(mode == Mode.Play); return; }
            if (mode != Mode.Play) return;
            if (Input.GetKeyDown(KeyCode.Space) || Input.GetKeyDown(KeyCode.UpArrow)) sim.Flap();
            if (Input.GetKeyDown(KeyCode.DownArrow) || Input.GetKeyDown(KeyCode.S)) sim.Stoop();
            var es = EventSystem.current;
            if (Input.GetMouseButtonDown(0) && !es.IsPointerOverGameObject()) sim.Flap();
            for (int i = 0; i < Input.touchCount; i++)
            {
                var t = Input.GetTouch(i);
                if (t.phase == TouchPhase.Began && !es.IsPointerOverGameObject(t.fingerId)) sim.Flap();
            }
        }

        void Update()
        {
            float dt = Mathf.Min(.05f, Time.deltaTime);
            W = cam.aspect * 600; stage.W = W; if (sim != null) sim.W = Mathf.Max(W, 320);
            ReadInput();
            if (mode == Mode.Play)
            {
                acc += dt;
                while (acc >= StepTime && mode == Mode.Play)
                {
                    sim.Step(StepTime); acc -= StepTime;
                    var ev = sim.Events.ToArray(); sim.Events.Clear(); foreach (var e in ev) On(e);
                }
                float want = sim.Dive > 0 ? 60 : Mathf.Clamp((float)sim.VY / 800, -.45f, .75f) * Mathf.Rad2Deg;
                angle += (want - angle) * Mathf.Min(1, dt * 14); wing += dt * (sim.VY < 0 ? 20 : 4);
            }
            else if (mode != Mode.Pause)
            {
                menuCam += 60 * dt; wing += dt * (sim == null ? 5 : 9);
                if (sim != null && sim.Won) landed += dt;
                else if (sim != null) { sim.Y = Math.Min(Sim.H - Sim.Ground - 4, sim.Y + dt * 420); angle = Mathf.Min(70, angle + dt * 170); }
                if (mode == Mode.End && endIn > 0 && (endIn -= dt) <= 0) ShowEnd();
            }
            if (mode != Mode.Pause) Effects(dt);
            Draw(Time.time); DrawHud();
        }

        void Effects(float dt)
        {
            shake = Mathf.Max(0, shake - dt); bannerLife -= dt;
            stage.Shake = shake > 0 ? UnityEngine.Random.insideUnitCircle * shake * 16 : Vector2.zero;
            for (int i = dots.Count - 1; i >= 0; i--)
            {
                var d = dots[i]; d.X += d.VX * dt; d.Y += d.VY * dt; d.VY += 320 * dt; d.Life -= dt;
                if (d.Life <= 0) dots.RemoveAt(i); else dots[i] = d;
            }
            foreach (var p in pops) p.Life -= dt;
        }

        // ---------- drawing ----------
        void Backdrop(int i, float camX, float t, float alpha, int o)
        {
            var c = new Color(1, 1, 1, alpha);
            stage.Put("sky" + i, 0, 0, o, W / 64, 1, 0, c);
            if (i == 3) for (int k = 0; k < 70; k++) { float s = k % 9 == 0 ? .3f : .18f; stage.Put("puff", k * 137.5f % W, k * 71.3f % 300, o + 2, s, s, 0, new Color(1, 1, .92f, alpha * (.6f + .4f * Mathf.Sin(t * 2 + k * 1.7f)))); }
            stage.Put("sun" + i, W * .7f, SunY[i], o + 4, 1, 1, 0, c);
            stage.Tile("far" + i, camX * .1f, 212, o + 6, c); stage.Tile("mid" + i, camX * .35f, 330, o + 8, c);
        }

        void Draw(float t)
        {
            stage.Begin(mirror && loc.Arabic);
            float camX = sim != null ? (float)sim.Cam : menuCam, mix = 0; int a = 2, b = 2;
            if (sim != null && story) a = b = chapter;
            else if (sim != null) { float f = (float)(sim.Dist / Sim.StageLength); a = (int)f % 4; b = (a + 1) % 4; mix = Mathf.Max(0, (f % 1 - .85f) / .15f); }
            Backdrop(a, camX, t, 1, 0); if (mix > 0) Backdrop(b, camX, t, mix, 1);
            stage.Tile("near" + a, camX, 508, 24, Color.white); if (mix > 0) stage.Tile("near" + b, camX, 508, 25, new Color(1, 1, 1, mix));
            if (sim == null) { bool tall = W < 700; stage.Bird("falcon", W * (tall ? .5f : .25f), tall ? 70 : 250 + Mathf.Sin(t * 1.6f) * 14, Mathf.Sin(t * 1.6f) * 3, wing, tall ? 1.3f : 2.6f, 50); stage.End(); return; }

            string tower = "tower" + (mix > .5f ? b : a);
            foreach (var o in sim.Towers)
            {
                stage.Put(tower, (float)o.X, (float)(o.GapY + o.Gap / 2), 20); stage.Put(tower, (float)o.X, (float)(o.GapY - o.Gap / 2), 20, 1, -1);
            }
            float fx = (float)sim.X, fy = (float)sim.Y, rot = angle;
            if (story && chapter == 3)
            {
                float cx = fx + (float)(Sim.Chapters[3].Length - sim.Dist) * 10 + 50;
                if (cx < W + 60) { stage.Put("puff", cx + 112, 510, 28, 11, 11, 0, new Color(1, .7f, .36f, .4f + .06f * Mathf.Sin(t * 11))); stage.Put("camp", cx, 542, 29); }
                if (sim.Won) { float u = Mathf.SmoothStep(0, 1, landed / 1.5f); fx += (cx + 22 - fx) * u; fy += (461 - fy) * u; rot *= 1 - u; }
            }
            foreach (var i in sim.Items) stage.Put(i.Kind, (float)i.X, (float)i.Y + Mathf.Sin(t * 4 + (float)i.X * .02f) * 3, 30);
            foreach (var d in sim.Devils) stage.Put("devil", (float)d.X, (float)d.Y, 32, .62f * (1 + Mathf.Sin(t * 9) * .12f), .62f, Mathf.Sin(t * 5) * 3.4f);
            foreach (var e in sim.Eagles) stage.Bird("eagle", (float)e.X, (float)e.Y, 0, t * 12 + (float)e.X * .004f, 1.05f, 40, true);
            if (sim.Dive > 0) for (int q = -1; q < 2; q++) stage.Put("puff", fx - 25 + q * 11, fy - 55, 48, .2f, 3, -17, new Color(1, 1, 1, .7f));
            if (sim.Won || sim.Inv <= 0 || (int)(sim.Inv * 12) % 2 == 0) stage.Bird("falcon", fx, fy, rot, sim.Dive > 0 ? 1.5f : wing, .82f, 50);
            if (sim.Shield) stage.Put("ring", fx, fy, 54, .72f, .72f, 0, new Color(.55f, .82f, 1, .8f + .2f * Mathf.Sin(t * 6)));
            if (sim.Magnet > 0) { float s = 1.05f + .06f * Mathf.Sin(t * 8); stage.Put("ring", fx, fy, 54, s, s, 0, new Color(1, .42f, .42f, .6f)); }
            foreach (var p in dots) { var c = p.C; c.a = Mathf.Min(1, p.Life * 1.6f); stage.Put("puff", p.X, p.Y, 60, p.R / 9, p.R / 9, 0, c); }
            stage.End();
        }

        // ---------- score, hearts and buttons ----------
        void BuildHud()
        {
            if (hud != null) Destroy(hud.gameObject);
            hud = new GameObject("HUD", typeof(RectTransform)).GetComponent<RectTransform>(); hud.SetParent(ui.Root, false); hud.SetAsFirstSibling(); Ui.Fill(hud);
            float s = loc.Arabic ? 1 : 0, e = 1 - s, dir = loc.Arabic ? -1 : 1; var side = loc.Arabic ? TextAnchor.UpperRight : TextAnchor.UpperLeft;
            bar = ui.Box(hud, "Progress", Ui.Gold); bar.GetComponent<Image>().raycastTarget = false;
            score = ui.Label(hud, ui.Title, 34, Color.white, side); Ui.Place(score.rectTransform, new Vector2(s, 1), new Vector2(14 * dir, -10), new Vector2(200, 40)); Outline(score);
            sub = ui.Label(hud, ui.Body, 15, Color.white, side); Ui.Place(sub.rectTransform, new Vector2(s, 1), new Vector2(14 * dir, -50), new Vector2(200, 20)); Outline(sub);
            power = ui.Label(hud, ui.Body, 16, Color.white, loc.Arabic ? TextAnchor.LowerRight : TextAnchor.LowerLeft); Ui.Place(power.rectTransform, new Vector2(s, 0), new Vector2(14 * dir, 14), new Vector2(260, 24)); Outline(power);
            hearts = new RawImage[3]; var tex = Resources.Load<Texture2D>("Sprites/heart");
            for (int i = 0; i < 3; i++)
            {
                hearts[i] = new GameObject("Heart", typeof(RawImage)).GetComponent<RawImage>(); hearts[i].transform.SetParent(hud, false); hearts[i].texture = tex; hearts[i].raycastTarget = false;
                Ui.Place(hearts[i].rectTransform, new Vector2(.5f, 1), new Vector2((i - 1) * 32 * dir, -14), new Vector2(28, 26));
            }
            var pause = ui.Button(hud, "II", new Color(0, 0, 0, .5f), Color.white, 18, () => Pause(true)); Ui.Place((RectTransform)pause.transform, new Vector2(e, 1), new Vector2(-12 * dir, -12), new Vector2(46, 46));
            var b = ui.Button(hud, loc.T("dive"), Ui.Red, Color.white, 18, () => { }); dive = (RectTransform)b.transform; diveImage = b.GetComponent<Image>(); b.transition = Selectable.Transition.None;
            Ui.Place(dive, new Vector2(e, 0), new Vector2(-14 * dir, 14), new Vector2(104, 74));
            var press = new EventTrigger.Entry { eventID = EventTriggerType.PointerDown }; press.callback.AddListener(d => { if (mode == Mode.Play) sim.Stoop(); });
            b.gameObject.AddComponent<EventTrigger>().triggers.Add(press);
            banner = ui.Label(hud, ui.Title, 60, Ui.Paper); Ui.Place(banner.rectTransform, new Vector2(.5f, .68f), Vector2.zero, new Vector2(600, 80)); Outline(banner);
        }

        int shownScore = -1, shownSub = -1, shownPower = -1; Sim shownFor; bool shownArabic;
        void DrawHud()
        {
            bool on = sim != null && (mode == Mode.Play || mode == Mode.Pause); hud.gameObject.SetActive(on);
            bool flip = mirror && loc.Arabic; var size = ui.Root.rect.size;
            foreach (var p in pops)
            {
                p.T.gameObject.SetActive(on && p.Life > 0); if (!on || p.Life <= 0) continue;
                float x = p.X / W - .5f; p.T.rectTransform.anchoredPosition = new Vector2((flip ? -x : x) * size.x, (.5f - (p.Y - 20 - (1.1f - p.Life) * 30) / 600) * size.y);
                var c = p.T.color; c.a = Mathf.Min(1, p.Life * 2); p.T.color = c;
            }
            if (!on) return;
            if (shownFor != sim || shownArabic != loc.Arabic) { shownScore = shownSub = shownPower = -1; shownFor = sim; shownArabic = loc.Arabic; }
            if (shownScore != sim.Score) ui.Set(score, loc.Num(shownScore = sim.Score));
            int m = story ? 0 : (int)sim.Dist; if (shownSub != m) { shownSub = m; ui.Set(sub, story ? loc.T("ch" + chapter) : loc.T("meters", loc.Num(m))); }
            int pw = (sim.Shield ? 100 : 0) + (int)Math.Ceiling(sim.Magnet);
            if (shownPower != pw) { shownPower = pw; ui.Set(power, (sim.Shield ? loc.T("shield") + "   " : "") + (sim.Magnet > 0 ? loc.T("magnet", loc.Num(pw % 100)) : "")); }
            for (int i = 0; i < 3; i++) hearts[i].color = new Color(1, 1, 1, i < sim.Lives ? 1 : .25f);
            float dirX = loc.Arabic ? 1 : 0; Ui.Place(bar, new Vector2(dirX, 1), Vector2.zero, new Vector2(size.x * (float)sim.Progress, 6));
            diveImage.color = sim.Cooldown > 0 ? new Color(.35f, .15f, .2f, .8f) : Ui.Red;
            banner.gameObject.SetActive(mode == Mode.Play && bannerLife > 0); var bc = banner.color; bc.a = Mathf.Clamp01(bannerLife); banner.color = bc;
        }
    }
}
