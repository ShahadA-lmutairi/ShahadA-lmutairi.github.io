// Game rules only: no drawing, no sound, no text. web/sim.js is the same file in JavaScript.
using System;
using System.Collections.Generic;

namespace Saqr
{
    public sealed class Chapter { public double Length, Devils, Eagles; }
    public sealed class Tower { public double X, W, GapY, Gap; }
    public sealed class Item { public double X, Y; public string Kind; public bool Got; }
    public sealed class Devil { public double X, Y, BaseY, Amp, Phase, Speed; }
    public sealed class Eagle { public double X, Y; public bool Got; }
    public struct GameEvent { public string Type; public double X, Y; }

    public sealed class Sim
    {
        public const double H = 600, Ground = 70, Gravity = 1500, FlapSpeed = -470, StageLength = 600, Radius = 15;
        public static readonly Chapter[] Chapters =
        {
            new Chapter { Length = 700, Devils = 0, Eagles = 0 },
            new Chapter { Length = 850, Devils = .45, Eagles = 0 },
            new Chapter { Length = 950, Devils = .35, Eagles = .5 },
            new Chapter { Length = 1050, Devils = .45, Eagles = .55 },
        };

        public readonly bool Story;
        public readonly int ChapterIndex;
        public double W, Time, Dist, Cam, Inv, Magnet, Y = 260, VY, Dive, Cooldown;
        public int Bonus, Lives = 3, Stage, Dates, Pearls, Strikes, DatesSpawned;
        public bool Shield, Over, Won;
        public readonly List<Tower> Towers = new List<Tower>();
        public readonly List<Item> Items = new List<Item>();
        public readonly List<Devil> Devils = new List<Devil>();
        public readonly List<Eagle> Eagles = new List<Eagle>();
        public readonly List<GameEvent> Events = new List<GameEvent>();
        uint seed;
        double spawnT = 1.2, eagleT = 4;

        public Sim(bool story, int chapter, double width, uint seed)
        {
            Story = story; ChapterIndex = chapter; W = width; this.seed = seed;
        }

        Chapter Ch { get { return Chapters[ChapterIndex]; } }
        public double X { get { return Math.Min(W * .3, 260); } }
        public int Score { get { return (int)Math.Floor(Dist) + Bonus; } }
        public double Progress { get { return Story ? Math.Min(1, Dist / Ch.Length) : 0; } }
        public double Speed
        {
            get
            {
                return Story ? 215 + ChapterIndex * 24 + Math.Min(1, Dist / Ch.Length) * 20
                             : 210 + Math.Min(Stage, 10) * 28;
            }
        }
        public int Stars
        {
            get { return !Won ? 0 : 1 + (DatesSpawned > 0 && Dates / (double)DatesSpawned >= .5 ? 1 : 0) + (Lives == 3 ? 1 : 0); }
        }

        double Rand() { unchecked { seed = seed * 1664525u + 1013904223u; } return seed / 4294967296.0; }
        double Range(double a, double b) { return a + Rand() * (b - a); }
        void Emit(string type, double x, double y) { Events.Add(new GameEvent { Type = type, X = x, Y = y }); }

        public void Flap()
        {
            if (Over) return;
            Dive = 0; VY = FlapSpeed; Emit("flap", X, Y);
        }

        public void Stoop()
        {
            if (Over || Cooldown > 0) return;
            Dive = .3; Cooldown = 1.5; VY = 820; Emit("dive", X, Y);
        }

        void Hit()
        {
            if (Inv > 0 || Over) return;
            if (Shield) { Shield = false; Inv = 1; Emit("block", X, Y); return; }
            Lives--; Inv = 1.7; Emit("hit", X, Y);
            if (Lives <= 0) { Over = true; Emit("lose", X, Y); }
        }

        void Spawn()
        {
            int level = Story ? ChapterIndex : Stage;
            double gap = Math.Max(150, 215 - level * 11), x = W + 60;
            double gy = Range(80 + gap / 2, H - Ground - 80 - gap / 2);
            Towers.Add(new Tower { X = x, W = 74, GapY = gy, Gap = gap });
            double r = Rand();
            string kind = r < .07 ? "shield" : r < .13 ? "magnet" : r < .2 ? "pearl" : "date";
            Items.Add(new Item { X = x + 37, Y = gy, Kind = kind });
            if (kind == "date") DatesSpawned++;
            double devils = Story ? Ch.Devils : Stage >= 1 ? .5 + Stage * .05 : 0;
            if (Rand() < .55)
            {
                double by = Range(150, H - Ground - 150);
                for (int i = 0; i < 3; i++)
                {
                    Items.Add(new Item { X = x + 150 + i * 34, Y = by - Math.Sin(i / 2.0 * Math.PI) * 30, Kind = "date" });
                    DatesSpawned++;
                }
            }
            else if (Rand() < devils)
            {
                var d = new Devil { X = x + 175, Y = 300 };
                d.BaseY = Range(170, H - Ground - 150); d.Amp = Range(50, 90); d.Phase = Range(0, 6); d.Speed = Range(1.6, 2.6);
                Devils.Add(d);
            }
        }

        static bool Box(double cx, double cy, double r, double x, double y, double w, double h)
        {
            double nx = Math.Max(x, Math.Min(cx, x + w)), ny = Math.Max(y, Math.Min(cy, y + h));
            return (cx - nx) * (cx - nx) + (cy - ny) * (cy - ny) < r * r;
        }
        bool Near(double x, double y, double r) { return (x - X) * (x - X) + (y - Y) * (y - Y) < r * r; }

        public void Step(double dt)
        {
            Time += dt;
            if (Over) return;
            double sp = Speed, px = X;
            Cam += sp * dt; Dist += sp * dt / 10;
            if (!Story)
            {
                int s = (int)Math.Floor(Dist / StageLength);
                if (s > Stage) { Stage = s; Bonus += 100; Emit("stage", px, Y); }
            }
            else if (Dist >= Ch.Length) { Bonus += 150; Won = Over = true; Emit("win", px, Y); return; }

            Cooldown = Math.Max(0, Cooldown - dt);
            if (Dive > 0) { Dive -= dt; if (Dive <= 0) VY = 160; } else VY += Gravity * dt;
            Y += VY * dt;
            if (Y < 18) { Y = 18; VY = 0; }
            if (Y > H - Ground - 16) { Y = H - Ground - 16; Dive = 0; VY = -520; Hit(); if (Over) return; }
            Inv = Math.Max(0, Inv - dt); Magnet = Math.Max(0, Magnet - dt);

            bool nearEnd = Story && Dist > Ch.Length - 100;
            spawnT -= dt;
            if (spawnT <= 0 && !nearEnd) { Spawn(); spawnT = 350 / sp + Range(0, .25); }
            eagleT -= dt;
            if (eagleT <= 0 && !nearEnd)
            {
                eagleT = Range(3, 5.5);
                if (Rand() < (Story ? Ch.Eagles : Stage >= 2 ? .45 : 0))
                {
                    double y = Range(80, H - Ground - 90);
                    Eagles.Add(new Eagle { X = W + 80, Y = y }); Emit("eagle", W, y);
                }
            }
            foreach (var o in Towers)
            {
                o.X -= sp * dt;
                if (Box(px, Y, Radius, o.X, -400, o.W, 400 + o.GapY - o.Gap / 2) || Box(px, Y, Radius, o.X, o.GapY + o.Gap / 2, o.W, H)) Hit();
            }
            foreach (var d in Devils)
            {
                d.X -= sp * dt; d.Y = d.BaseY + Math.Sin(Time * d.Speed + d.Phase) * d.Amp;
                if (Near(d.X, d.Y, Radius + 22)) Hit();
            }
            foreach (var e in Eagles)
            {
                e.X -= sp * 1.55 * dt;
                if (e.X > px) { double dy = Y - e.Y; e.Y += Math.Sign(dy) * Math.Min(Math.Abs(dy), 95 * dt); }
                if (Dive > 0 && Near(e.X, e.Y, Radius + 34))
                {
                    e.Got = true; Strikes++; Bonus += 100; Dive = 0; VY = -380; Inv = Math.Max(Inv, .6);
                    Emit("strike", e.X, e.Y);
                }
                else if (Near(e.X, e.Y, Radius + 20)) Hit();
            }
            foreach (var i in Items)
            {
                i.X -= sp * dt;
                if (Magnet > 0 && i.Kind == "date")
                {
                    double dx = px - i.X, dy = Y - i.Y, d = Math.Sqrt(dx * dx + dy * dy);
                    if (d < 230 && d > 1) { i.X += dx / d * 520 * dt; i.Y += dy / d * 520 * dt; }
                }
                if (!Near(i.X, i.Y, 34)) continue;
                i.Got = true;
                if (i.Kind == "date") { Bonus += 10; Dates++; }
                else if (i.Kind == "pearl") { Bonus += 50; Pearls++; }
                else if (i.Kind == "shield") Shield = true;
                else Magnet = 8;
                Emit(i.Kind, i.X, i.Y);
            }
            Towers.RemoveAll(o => o.X <= -140); Devils.RemoveAll(o => o.X <= -90);
            Eagles.RemoveAll(o => o.Got || o.X <= -110); Items.RemoveAll(o => o.Got || o.X <= -40);
        }
    }
}
