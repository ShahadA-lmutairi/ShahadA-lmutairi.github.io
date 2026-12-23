// Small helpers that build the menus in code and show Arabic correctly in Unity's Text.
using System;
using System.Collections.Generic;
using System.Text;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;

namespace Saqr
{
    public sealed class Ui
    {
        public static readonly Color Plum = Hex(0x2b0f26), Red = Hex(0xd4483b), Sand = Hex(0xffd9a0), Paper = Hex(0xfff1dc), Tan = Hex(0xf6dcb8), Gold = Hex(0xffc163), Wine = Hex(0xa72f2b);
        public readonly RectTransform Root;
        public readonly Font Title, Body;
        public bool Arabic { get { return loc.Arabic; } }
        readonly Loc loc;
        readonly Sprite round;

        static Color Hex(int h) { return new Color((h >> 16 & 255) / 255f, (h >> 8 & 255) / 255f, (h & 255) / 255f); }

        public Ui(Loc loc, Transform parent)
        {
            this.loc = loc;
            Title = Resources.Load<Font>("Fonts/Lalezar"); Body = Resources.Load<Font>("Fonts/Tajawal");
            var go = new GameObject("Canvas", typeof(Canvas), typeof(CanvasScaler), typeof(GraphicRaycaster)); go.transform.SetParent(parent, false);
            go.GetComponent<Canvas>().renderMode = RenderMode.ScreenSpaceOverlay;
            var sc = go.GetComponent<CanvasScaler>(); sc.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize; sc.referenceResolution = new Vector2(900, 600); sc.matchWidthOrHeight = .5f;
            Root = (RectTransform)go.transform;
            if (EventSystem.current == null) new GameObject("EventSystem", typeof(EventSystem), typeof(StandaloneInputModule)).transform.SetParent(parent, false);
            var t = new Texture2D(48, 48, TextureFormat.RGBA32, false);
            for (int y = 0; y < 48; y++) for (int x = 0; x < 48; x++)
                {
                    float dx = Mathf.Max(0, Mathf.Abs(x - 23.5f) - 7.5f), dy = Mathf.Max(0, Mathf.Abs(y - 23.5f) - 7.5f);
                    t.SetPixel(x, y, new Color(1, 1, 1, Mathf.Clamp01(16.5f - Mathf.Sqrt(dx * dx + dy * dy))));
                }
            t.Apply();
            round = Sprite.Create(t, new Rect(0, 0, 48, 48), new Vector2(.5f, .5f), 100, 0, SpriteMeshType.FullRect, new Vector4(20, 20, 20, 20));
        }

        public RectTransform Box(Transform parent, string name, Color color)
        {
            var im = new GameObject(name, typeof(Image)).GetComponent<Image>(); im.transform.SetParent(parent, false);
            im.sprite = round; im.type = Image.Type.Sliced; im.color = color;
            im.pixelsPerUnitMultiplier = 1.4f;
            return im.rectTransform;
        }

        public Text Label(Transform parent, Font font, int size, Color color, TextAnchor align = TextAnchor.MiddleCenter)
        {
            var t = new GameObject("Text", typeof(Text)).GetComponent<Text>(); t.transform.SetParent(parent, false);
            t.font = font; t.fontSize = size; t.color = color; t.alignment = align; t.raycastTarget = false;
            t.horizontalOverflow = HorizontalWrapMode.Overflow; t.verticalOverflow = VerticalWrapMode.Overflow;
            return t;
        }

        static float Width(Text t, string s)
        {
            t.font.RequestCharactersInTexture(s, t.fontSize, t.fontStyle);
            float w = 0; CharacterInfo ci;
            foreach (char c in s) if (t.font.GetCharacterInfo(c, out ci, t.fontSize, t.fontStyle)) w += ci.advance;
            return w;
        }

        // Shape, wrap in reading order, then reorder each line. Returns the number of lines.
        public int Set(Text t, string s, float maxWidth = 0)
        {
            if (!t.font.HasCharacter('\u066C')) s = s.Replace('\u066C', ',');
            string shaped = loc.Arabic ? ArabicShaper.Shape(s) : s;
            var lines = new List<string>(); var line = new StringBuilder();
            foreach (string word in shaped.Split(' '))
            {
                if (maxWidth > 0 && line.Length > 0 && Width(t, line + " " + word) > maxWidth) { lines.Add(line.ToString()); line.Length = 0; }
                if (line.Length > 0) line.Append(' ');
                line.Append(word);
            }
            lines.Add(line.ToString());
            if (loc.Arabic) for (int i = 0; i < lines.Count; i++) lines[i] = ArabicShaper.Visual(lines[i]);
            t.text = string.Join("\n", lines.ToArray());
            return lines.Count;
        }

        public static void Place(RectTransform r, Vector2 anchor, Vector2 pos, Vector2 size)
        {
            r.anchorMin = r.anchorMax = r.pivot = anchor; r.anchoredPosition = pos; r.sizeDelta = size;
        }
        public static void Fill(RectTransform r)
        {
            r.anchorMin = Vector2.zero; r.anchorMax = Vector2.one; r.offsetMin = r.offsetMax = Vector2.zero;
        }

        public Button Button(Transform parent, string label, Color back, Color ink, int size, Action click)
        {
            var r = Box(parent, "Button", back); var b = r.gameObject.AddComponent<Button>(); b.targetGraphic = r.GetComponent<Image>();
            b.navigation = new Navigation { mode = Navigation.Mode.None };
            b.onClick.AddListener(() => click());
            var t = Label(r, Body, size, ink); Fill(t.rectTransform); Set(t, label);
            return b;
        }
    }

    // A centred card that stacks its contents from top to bottom.
    public sealed class Card
    {
        const float W = 380, Pad = 20;
        readonly Ui ui; readonly RectTransform box; readonly Color ink; float y = Pad;

        public Card(Ui ui, Transform parent, bool dark)
        {
            this.ui = ui; ink = dark ? Ui.Paper : Ui.Plum;
            var back = dark ? Ui.Plum : Ui.Paper; back.a = dark ? .86f : 1;
            box = ui.Box(parent, "Card", back); Ui.Place(box, new Vector2(.5f, .5f), Vector2.zero, new Vector2(W, 100));
        }
        public void SetAnchor(float x) { box.anchorMin = box.anchorMax = new Vector2(x, .5f); }

        void Put(RectTransform r, float h, float gap)
        {
            Ui.Place(r, new Vector2(.5f, 1), new Vector2(0, -y), new Vector2(W - Pad * 2, h)); y += h + gap;
            box.sizeDelta = new Vector2(W, y - gap + Pad);
        }
        public void Title(string s, int size = 40, Color? c = null) { var t = ui.Label(box, ui.Title, size, c ?? Ui.Wine); ui.Set(t, s); Put(t.rectTransform, size * 1.2f, 6); }
        public void Text(string s, int size = 17)
        {
            if (s.Length == 0) return;
            var t = ui.Label(box, ui.Body, size, ink); int n = ui.Set(t, s, W - Pad * 2); t.lineSpacing = 1.15f; Put(t.rectTransform, n * size * 1.45f, 8);
        }
        public void Stars(int n)
        {
            var row = new GameObject("Stars", typeof(RectTransform)).GetComponent<RectTransform>(); row.SetParent(box, false); Put(row, 40, 6);
            StarRow(row, n, 34, new Vector2(.5f, .5f), 0);
        }
        public static void StarRow(Transform parent, int n, float size, Vector2 anchor, float x)
        {
            var tex = Resources.Load<Texture2D>("Sprites/star");
            for (int i = 0; i < 3; i++)
            {
                var im = new GameObject("Star", typeof(RawImage)).GetComponent<RawImage>(); im.transform.SetParent(parent, false); im.texture = tex; im.raycastTarget = false;
                im.color = i < n ? new Color(.89f, .6f, .1f) : new Color(.3f, .15f, .1f, .25f);
                Ui.Place(im.rectTransform, anchor, new Vector2(x + (i - 1) * size * 1.1f, 0), new Vector2(size, size));
            }
        }
        public void Main(string s, Action a) { Put((RectTransform)ui.Button(box, s, Ui.Red, Color.white, 21, a).transform, 52, 10); }
        public void Alt(string s, Action a) { Put((RectTransform)ui.Button(box, s, Ui.Tan, Ui.Plum, 17, a).transform, 44, 10); }
        public void Row(string left, string value, Action a)
        {
            var row = new GameObject("Row", typeof(RectTransform)).GetComponent<RectTransform>(); row.SetParent(box, false); Put(row, 44, 8);
            Side(row, left, value, a, null);
        }
        public void ChapterRow(string name, string value, int stars, bool open, Action a)
        {
            var b = ui.Button(box, "", Ui.Tan, Ui.Plum, 17, a); b.interactable = open; Put((RectTransform)b.transform, 50, 8);
            Side((RectTransform)b.transform, name, open ? null : value, null, open ? (int?)stars : null);
        }
        void Side(RectTransform row, string name, string value, Action a, int? stars)
        {
            bool ar = ui.Arabic; float near = ar ? 1 : 0, far = 1 - near, dir = ar ? -1 : 1;
            var t = ui.Label(row, ui.Body, 18, Ui.Plum, ar ? TextAnchor.MiddleRight : TextAnchor.MiddleLeft); ui.Set(t, name);
            Ui.Place(t.rectTransform, new Vector2(near, .5f), new Vector2(14 * dir, 0), new Vector2(200, 40));
            if (stars.HasValue) StarRow(row, stars.Value, 22, new Vector2(far, .5f), -34 * dir - 11 * dir);
            else if (a != null) Ui.Place((RectTransform)ui.Button(row, value, Ui.Tan, Ui.Plum, 17, a).transform, new Vector2(far, .5f), Vector2.zero, new Vector2(116, 40));
            else { var v = ui.Label(row, ui.Body, 16, Ui.Wine); ui.Set(v, value); Ui.Place(v.rectTransform, new Vector2(far, .5f), new Vector2(-14 * dir, 0), new Vector2(70, 40)); }
        }
    }
}
