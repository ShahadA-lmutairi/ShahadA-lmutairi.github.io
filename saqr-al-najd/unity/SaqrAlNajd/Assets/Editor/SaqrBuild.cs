// Menu: Saqr > Build for web. Puts a page you can upload to GitHub Pages in Builds/Web.
using UnityEditor;
using UnityEditor.Build.Reporting;
using UnityEngine;

public static class SaqrBuild
{
    static readonly string[] Scenes = { "Assets/Scenes/Main.unity" };

    [MenuItem("Saqr/Build for web")]
    public static void Web()
    {
        PlayerSettings.productName = "Saqr Al-Najd";
        PlayerSettings.WebGL.compressionFormat = WebGLCompressionFormat.Gzip;
        PlayerSettings.WebGL.decompressionFallback = true;   // GitHub Pages does not send the gzip header
        var report = BuildPipeline.BuildPlayer(Scenes, "Builds/Web", BuildTarget.WebGL, BuildOptions.None);
        if (report.summary.result == BuildResult.Succeeded) EditorUtility.RevealInFinder("Builds/Web/index.html");
        else Debug.LogError("Web build failed. Check that Web Build Support is installed in Unity Hub.");
    }
}
