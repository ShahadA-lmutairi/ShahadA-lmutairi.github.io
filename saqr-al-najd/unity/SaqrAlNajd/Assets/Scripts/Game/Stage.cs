// Draws sprites in game units: x to the right, y down, 600 units tall, like the rules.
using System.Collections.Generic;
using UnityEngine;

namespace Saqr
{
    public sealed class Stage
    {
        // sprite name -> logical width, height, anchor x, anchor y
        static readonly Dictionary<string, float[]> Art = new Dictionary<string, float[]>
        {
            { "falcon_body", new float[] { 106, 48, 58, 22 } },
            { "falcon_wing", new float[] { 56, 70, 40, 63 } },
            { "eagle_body", new float[] { 106, 48, 58, 22 } },
            { "eagle_wing", new float[] { 62, 70, 46, 62 } },
            { "date", new float[] { 30, 38, 15, 20 } },
            { "pearl", new float[] { 56, 56, 28, 28 } },
            { "shield", new float[] { 40, 44, 20, 22 } },
            { "magnet", new float[] { 40, 42, 20, 21 } },
            { "devil", new float[] { 96, 104, 48, 52 } },
            { "heart", new float[] { 34, 32, 17, 16 } },
            { "star", new float[] { 40, 40, 20, 20 } },
            { "ring", new float[] { 120, 120, 60, 60 } },
            { "puff", new float[] { 24, 24, 12, 12 } },
            { "camp", new float[] { 370, 160, 0, 150 } },
            { "tower", new float[] { 80, 520, 3, 0 } },
            { "sky", new float[] { 64, 600, 0, 0 } },
            { "sun", new float[] { 300, 300, 150, 150 } },
            { "far", new float[] { 1200, 300, 0, 0 } },
            { "mid", new float[] { 1200, 260, 0, 0 } },
            { "near", new float[] { 1200, 110, 0, 0 } },
        };
        readonly Dictionary<string, Sprite> sprites = new Dictionary<string, Sprite>();
        readonly List<SpriteRenderer> pool = new List<SpriteRenderer>();
        readonly Transform root;
        int used;
        public float W = 900;
        public Vector2 Shake;

        public Stage(Transform root) { this.root = root; }

        static float[] Info(string name)
        {
            float[] a;
            return Art.TryGetValue(name, out a) ? a : Art[name.TrimEnd('0', '1', '2', '3')];
        }

        Sprite Get(string name)
        {
            Sprite s;
            if (sprites.TryGetValue(name, out s)) return s;
            var t = Resources.Load<Texture2D>("Sprites/" + name);
            if (t == null) { Debug.LogError("Missing sprite: " + name); return null; }
            t.wrapMode = TextureWrapMode.Clamp;
            var a = Info(name);
            s = Sprite.Create(t, new Rect(0, 0, t.width, t.height), new Vector2(a[2] / a[0], 1 - a[3] / a[1]), t.width / a[0], 0, SpriteMeshType.FullRect);
            return sprites[name] = s;
        }

        public void Begin(bool mirrored)
        {
            used = 0;
            root.localScale = new Vector3(mirrored ? -1 : 1, 1, 1);
            root.localPosition = Shake;
        }

        public void Put(string name, float x, float y, int order, float sx = 1, float sy = 1, float degrees = 0, Color? tint = null)
        {
            if (used == pool.Count)
            {
                var go = new GameObject("Sprite"); go.transform.SetParent(root, false);
                pool.Add(go.AddComponent<SpriteRenderer>());
            }
            var r = pool[used++];
            r.enabled = true; r.sprite = Get(name); r.sortingOrder = order; r.color = tint ?? Color.white;
            r.transform.localPosition = new Vector3(x - W / 2, 300 - y, 0);
            r.transform.localRotation = Quaternion.Euler(0, 0, -degrees);
            r.transform.localScale = new Vector3(sx, sy, 1);
        }

        public void End() { for (int i = used; i < pool.Count; i++) pool[i].enabled = false; }

        public void Tile(string name, float offset, float y, int order, Color tint)
        {
            float w = Info(name)[0];
            for (float x = -(offset % w); x < W; x += w) Put(name, x, y, order, tint.a < 1 ? 1 : 1.001f, 1, 0, tint);
        }

        public void Bird(string kind, float x, float y, float degrees, float flap, float size, int order, bool faceLeft = false)
        {
            float f = Mathf.Sin(flap), dir = faceLeft ? -1 : 1, a = degrees * Mathf.Deg2Rad, c = Mathf.Cos(a), s = Mathf.Sin(a);
            for (int i = 0; i < 3; i++)
            {
                bool wing = i != 1; float dx = (i == 0 ? 7 : i == 2 ? -2 : 0) * size * dir, dy = wing ? -4 * size : 0;
                float open = i == 0 ? f * .75f + .2f : i == 2 ? f * .85f + .12f : 1;
                Put(kind + (wing ? "_wing" : "_body"), x + dx * c - dy * s, y + dx * s + dy * c, order + i, size * dir, size * open, degrees);
            }
        }
    }
}
