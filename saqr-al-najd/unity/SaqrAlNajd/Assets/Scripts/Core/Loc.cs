// Text table, plural rules and digits. Reads Resources/strings.csv (key, ar, en).
using System.Collections.Generic;
using System.Text;

namespace Saqr
{
    public sealed class Loc
    {
        readonly Dictionary<string, string[]> table = new Dictionary<string, string[]>();
        public bool Arabic = true, ArabicDigits = true;

        public Loc(string csv)
        {
            var rows = ParseCsv(csv);
            for (int i = 1; i < rows.Count; i++)
                if (rows[i].Count >= 3) table[rows[i][0]] = new[] { rows[i][1], rows[i][2] };
        }

        public static List<List<string>> ParseCsv(string s)
        {
            var rows = new List<List<string>>(); var row = new List<string>(); var cell = new StringBuilder(); bool quoted = false;
            for (int i = 0; i < s.Length; i++)
            {
                char c = s[i];
                if (quoted)
                {
                    if (c != '"') cell.Append(c);
                    else if (i + 1 < s.Length && s[i + 1] == '"') { cell.Append('"'); i++; }
                    else quoted = false;
                }
                else if (c == '"') quoted = true;
                else if (c == ',') { row.Add(cell.ToString()); cell.Length = 0; }
                else if (c == '\n') { row.Add(cell.ToString()); cell.Length = 0; rows.Add(row); row = new List<string>(); }
                else if (c != '\r' && c != '\uFEFF') cell.Append(c);
            }
            if (cell.Length > 0 || row.Count > 0) { row.Add(cell.ToString()); rows.Add(row); }
            return rows;
        }

        public IEnumerable<string> Keys { get { return table.Keys; } }
        public string T(string key)
        {
            string[] v; return table.TryGetValue(key, out v) ? v[Arabic ? 0 : 1] : key;
        }
        public string T(string key, string n) { return T(key).Replace("{n}", n); }

        public string Num(int n)
        {
            string raw = n.ToString(System.Globalization.CultureInfo.InvariantCulture);
            var sb = new StringBuilder(); bool east = Arabic && ArabicDigits;
            for (int i = 0; i < raw.Length; i++)
            {
                if (i > 0 && (raw.Length - i) % 3 == 0) sb.Append(east ? '\u066C' : ',');
                sb.Append(east ? (char)('\u0660' + raw[i] - '0') : raw[i]);
            }
            return sb.ToString();
        }

        // Arabic has six plural forms (CLDR rules); English has two.
        public static string PluralForm(bool arabic, int n)
        {
            if (!arabic) return n == 1 ? "one" : "other";
            if (n == 0) return "zero"; if (n == 1) return "one"; if (n == 2) return "two";
            int m = n % 100;
            return m >= 3 && m <= 10 ? "few" : m >= 11 ? "many" : "other";
        }
        public string Plural(string noun, int n) { return T(noun + "." + PluralForm(Arabic, n), Num(n)); }
    }
}
