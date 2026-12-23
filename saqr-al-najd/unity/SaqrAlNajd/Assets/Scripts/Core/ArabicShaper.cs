// Unity's built-in Text neither joins Arabic letters nor orders them right to left.
// Shape() picks the joined letter forms. Visual() puts one line in display order.
using System.Collections.Generic;
using System.Text;

namespace Saqr
{
    public static class ArabicShaper
    {
        // letter -> first presentation form. Order there: isolated, final, initial, medial.
        static readonly Dictionary<char, int> Forms = new Dictionary<char, int>();
        static readonly HashSet<char> NoLeftJoin = new HashSet<char>("ءآأؤإاةدذرزوى");

        static ArabicShaper()
        {
            const string letters = "ءآأؤإئابةتثجحخدذرزسشصضطظعغفقكلمنهوىي";
            int cp = 0xFE80;
            foreach (char c in letters)
            {
                Forms[c] = cp;
                cp += c == 'ء' ? 1 : NoLeftJoin.Contains(c) ? 2 : 4;
            }
        }

        static bool IsMark(char c) { return c >= '\u064B' && c <= '\u0652'; }
        static bool JoinsNext(char c) { return Forms.ContainsKey(c) && !NoLeftJoin.Contains(c); }
        static bool JoinsPrev(char c) { return Forms.ContainsKey(c) && c != 'ء'; }

        public static string Shape(string s)
        {
            var src = new StringBuilder();
            foreach (char c in s) if (!IsMark(c)) src.Append(c);   // vowel marks would float out of place, so drop them
            var o = new StringBuilder();
            for (int i = 0; i < src.Length; i++)
            {
                char c = src[i]; int first;
                if (!Forms.TryGetValue(c, out first)) { o.Append(c); continue; }
                bool prev = i > 0 && JoinsNext(src[i - 1]) && JoinsPrev(c);
                char next = i + 1 < src.Length ? src[i + 1] : ' ';
                if (c == 'ل')
                {
                    int k = "آأإا".IndexOf(next);
                    if (k >= 0) { o.Append((char)(0xFEF5 + k * 2 + (prev ? 1 : 0))); i++; continue; }
                }
                bool joinNext = JoinsNext(c) && JoinsPrev(next);
                // the plain letter already looks isolated, and more fonts include it
                if (!prev && !joinNext) o.Append(c);
                else o.Append((char)(first + (prev ? joinNext ? 3 : 1 : 2)));
            }
            return o.ToString();
        }

        static bool Ltr(char c)
        {
            return c >= '0' && c <= '9' || c >= 'A' && c <= 'Z' || c >= 'a' && c <= 'z' || c >= '\u0660' && c <= '\u0669' || c == '+' || c == '#';
        }

        public static string Visual(string line)
        {
            var o = new StringBuilder();
            for (int i = line.Length - 1; i >= 0;)
            {
                if (!Ltr(line[i]))
                {
                    char c = line[i--];
                    o.Append(c == '(' ? ')' : c == ')' ? '(' : c);
                    continue;
                }
                int end = i;   // keep a number or Latin word, with its separators, in reading order
                while (i > 0 && (Ltr(line[i - 1]) || i > 1 && Ltr(line[i - 2]) && ",.\u066C".IndexOf(line[i - 1]) >= 0)) i--;
                o.Append(line, i, end - i + 1); i--;
            }
            return o.ToString();
        }
    }
}
