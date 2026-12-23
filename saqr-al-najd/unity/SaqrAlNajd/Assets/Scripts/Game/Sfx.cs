// Every sound is synthesised at start-up. The tunes use the notes of maqam Hijaz on D.
using System.Collections.Generic;
using UnityEngine;

namespace Saqr
{
    public sealed class Sfx
    {
        const int Rate = 44100;
        static readonly float[] Hijaz = { 293.7f, 311.1f, 370f, 392f, 440f, 466.2f, 523.3f, 587.3f };
        readonly Dictionary<string, AudioClip> clips = new Dictionary<string, AudioClip>();
        readonly AudioSource source;
        public bool On = true;

        public Sfx(AudioSource source)
        {
            this.source = source;
            Add("flap", 0, .1f, 420, 240, 't', .14f); Add("dive", 0, .3f, 1500, 260, 's', .09f);
            Add("date", 0, .1f, 880, 1320, 'o', .2f); Add("pearl", 0, .12f, 1046, 1046, 'o', .2f, .09f, .2f, 1568, 1568, 'o', .2f);
            Add("shield", 0, .1f, 587, 587, 'o', .24f, .08f, .16f, 880, 880, 'o', .24f); clips["magnet"] = clips["shield"];
            Add("block", 0, .2f, 700, 200, 'q', .1f); Add("hit", 0, .3f, 180, 60, 's', .3f);
            Add("strike", 0, .18f, 220, 90, 'q', .16f, .06f, .2f, 1174, 1760, 'o', .24f);
            Add("eagle", 0, .22f, 1500, 900, 's', .08f, .2f, .3f, 1300, 700, 's', .08f);
            Tune("stage", .12f, 0, 1, 2, 4); Tune("win", .14f, 0, 2, 3, 4, 7); Tune("lose", .18f, 4, 3, 1, 0);
        }

        public void Play(string name)
        {
            AudioClip c; if (On && clips.TryGetValue(name, out c)) source.PlayOneShot(c);
        }

        void Tune(string name, float gap, params int[] notes)
        {
            var n = new object[notes.Length * 6];
            for (int i = 0; i < notes.Length; i++) { n[i * 6] = i * gap; n[i * 6 + 1] = .28f; n[i * 6 + 2] = n[i * 6 + 3] = Hijaz[notes[i]]; n[i * 6 + 4] = 't'; n[i * 6 + 5] = .2f; }
            Add(name, n);
        }

        // each note: start, length, from Hz, to Hz, wave (o sine, t triangle, s saw, q square), volume
        void Add(string name, params object[] n)
        {
            float end = 0;
            for (int i = 0; i < n.Length; i += 6) end = Mathf.Max(end, F(n[i]) + F(n[i + 1]));
            var data = new float[(int)(end * Rate) + 1];
            for (int i = 0; i < n.Length; i += 6)
            {
                int start = (int)(F(n[i]) * Rate), len = (int)(F(n[i + 1]) * Rate); float a = F(n[i + 2]), b = F(n[i + 3]), vol = F(n[i + 5]), ph = 0; char w = (char)n[i + 4];
                for (int k = 0; k < len; k++)
                {
                    float u = k / (float)len; ph += a * Mathf.Pow(b / a, u) / Rate; ph -= Mathf.Floor(ph);
                    float v = w == 'o' ? Mathf.Sin(ph * Mathf.PI * 2) : w == 't' ? 1 - 4 * Mathf.Abs(ph - .5f) : w == 's' ? 2 * ph - 1 : ph < .5f ? 1 : -1;
                    data[start + k] += v * vol * Mathf.Pow(.005f, u) * Mathf.Min(1, k / 60f);
                }
            }
            var clip = AudioClip.Create(name, data.Length, 1, Rate, false); clip.SetData(data, 0); clips[name] = clip;
        }
        static float F(object o) { return System.Convert.ToSingle(o); }
    }
}
