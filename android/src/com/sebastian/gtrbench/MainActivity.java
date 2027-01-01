package com.sebastian.gtrbench;

import android.app.*;
import android.content.*;
import android.content.res.Configuration;
import android.net.Uri;
import android.os.*;
import android.util.Base64;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.net.*;
import java.security.MessageDigest;
import java.util.*;
import org.json.JSONObject;

/** Shows the bundled 3D model in a full-screen view. Everything it needs is inside the app. */
public class MainActivity extends Activity {
  static final String HOST = "appassets.androidplatform.net", HOME = "https://" + HOST + "/index.html";
  static final String FEED = "https://sebastianreiserg-gif.github.io/GT-R-Bench/";
  static final int PICK = 7;
  WebView web;
  FrameLayout root;
  ValueCallback<Uri[]> pick;
  boolean fellBack, checking;
  long checked;
  SharedPreferences pref;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    pref = getSharedPreferences("update", MODE_PRIVATE);
    root = new FrameLayout(this);
    setContentView(root);
    open();
    bars(getResources().getConfiguration());
  }

  void open() {
    if (web != null) { root.removeView(web); web.destroy(); }
    web = new WebView(this);
    web.setBackgroundColor(0xFFCFCDC7);
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setTextZoom(100);
    s.setAllowFileAccess(false);
    web.addJavascriptInterface(new Bridge(), "NATIVE");
    web.setWebViewClient(new Client());
    web.setWebChromeClient(new Chrome());
    root.addView(web, new FrameLayout.LayoutParams(-1, -1));
    settle();
    web.loadUrl(fellBack ? "file:///android_asset/index.html" : HOME);
  }

  class Client extends WebViewClient {
    @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
      Uri u = r.getUrl();
      if (!HOST.equals(u.getHost())) return null;
      if ("/index.html".equals(u.getPath())) {
        try { return new WebResourceResponse("text/html", "utf-8", live().exists() ? new FileInputStream(live()) : getAssets().open("index.html")); } catch (IOException e) { /* fall through */ }
      }
      return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<String, String>(), new ByteArrayInputStream(new byte[0]));
    }
    boolean link(String url) {
      if (url.startsWith("https://" + HOST) || url.startsWith("file:///android_asset/")) return false;
      try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (ActivityNotFoundException e) { say("No app can open that link"); }
      return true;
    }
    public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return link(r.getUrl().toString()); }
    @Override @SuppressWarnings("deprecation") public boolean shouldOverrideUrlLoading(WebView v, String url) { return link(url); }
    @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
      if (r.isForMainFrame() && !fellBack) { fellBack = true; v.loadUrl("file:///android_asset/index.html"); }
    }
    // Android calls this if the 3D view runs out of memory. Start it again instead of closing the app. (API 26+, so no @Override here.)
    public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
      if (v == web) { root.post(new Runnable() { public void run() { say("The 3D view ran out of memory and restarted"); open(); } }); }
      return true;
    }
  }

  class Chrome extends WebChromeClient {
    @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
      if (pick != null) pick.onReceiveValue(null);
      pick = cb;
      Intent i = new Intent(Intent.ACTION_GET_CONTENT);
      i.addCategory(Intent.CATEGORY_OPENABLE);
      i.setType("image/*");
      try { startActivityForResult(i, PICK); } catch (ActivityNotFoundException e) { pick = null; cb.onReceiveValue(null); say("No photo picker on this phone"); }
      return true;
    }
  }

  @Override protected void onActivityResult(int q, int r, Intent d) {
    if (q != PICK || pick == null) return;
    pick.onReceiveValue(r == RESULT_OK && d != null && d.getData() != null ? new Uri[] {d.getData()} : null);
    pick = null;
  }

  /** What the page can ask the phone to do: save a file, share a file, copy text. */
  class Bridge {
    final Map<String, File> tmp = new HashMap<String, File>();
    final Map<String, String> names = new HashMap<String, String>();

    @JavascriptInterface public synchronized String begin(String name) {
      String id = UUID.randomUUID().toString();
      tmp.put(id, new File(getCacheDir(), id));
      names.put(id, name.replaceAll("[\\\\/:*?\"<>|\\p{Cntrl}]", " ").trim());
      return id;
    }

    @JavascriptInterface public synchronized void chunk(String id, String part) {
      File f = tmp.get(id);
      if (f == null) return;
      try (FileOutputStream o = new FileOutputStream(f, true)) { o.write(Base64.decode(part, Base64.DEFAULT)); }
      catch (IOException e) { f.delete(); tmp.remove(id); }
    }

    /** Returns an empty string when it worked, or the reason it did not. */
    @JavascriptInterface public synchronized String finish(String id, boolean share, String text) {
      File f = tmp.remove(id);
      final String name = names.remove(id);
      if (f == null) return "Storage is full";
      Uri to = null;
      ContentResolver cr = getContentResolver();
      try {
        final String mime = mime(name);
        ContentValues v = new ContentValues();
        v.put("_display_name", name);
        v.put("mime_type", mime);
        v.put("relative_path", "Download/GT-R Bench");
        v.put("is_pending", 1);
        to = cr.insert(Uri.parse("content://media/external/downloads"), v);
        if (to == null) return "Downloads is not available";
        try (InputStream in = new FileInputStream(f); OutputStream out = cr.openOutputStream(to)) {
          byte[] buf = new byte[65536];
          for (int n; (n = in.read(buf)) > 0; ) out.write(buf, 0, n);
        }
        v.clear();
        v.put("is_pending", 0);
        cr.update(to, v, null, null);
        if (share) send(to, mime, text); else say("Saved in Downloads, GT-R Bench folder");
        return "";
      } catch (Exception e) {
        if (to != null) try { cr.delete(to, null, null); } catch (Exception x) { /* nothing to clean up */ }
        return String.valueOf(e.getMessage());
      } finally { f.delete(); }
    }

    /** The page started, so this version is good. */
    @JavascriptInterface public void ready() { pref.edit().putInt("tries", 0).apply(); }

    @JavascriptInterface public void copy(final String t) {
      runOnUiThread(new Runnable() { public void run() {
        ((ClipboardManager) getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("GT-R Bench", t));
      }});
    }
  }

  /* ---- updates: a newer page is downloaded from GitHub, checked, and used from then on ---- */

  File live() { return new File(getFilesDir(), "index.html"); }

  /** Build number that came inside the app. */
  int packed() {
    try (InputStream in = getAssets().open("version.json")) { return new JSONObject(new String(read(in, 1 << 16, null), "UTF-8")).getInt("build"); }
    catch (Exception e) { return 0; }
  }

  int current() { return live().exists() ? pref.getInt("build", 0) : packed(); }

  /** Before loading: drop a downloaded page that is older than the app, or that failed to start three times in a row. */
  void settle() {
    if (!live().exists()) return;
    int b = pref.getInt("build", 0), tries = pref.getInt("tries", 0);
    if (b <= packed() || tries >= 3) {
      if (tries >= 3) pref.edit().putInt("bad", b).apply();
      live().delete();
      pref.edit().putInt("tries", 0).apply();
    } else pref.edit().putInt("tries", tries + 1).commit();
  }

  /** At most once an hour, whenever the app comes to the front. Silent when offline. */
  void check() {
    long now = SystemClock.elapsedRealtime();
    if (checking || (checked > 0 && now - checked < 3600000L)) return;
    checking = true;
    new Thread(new Runnable() { public void run() {
      try { look(); checked = SystemClock.elapsedRealtime(); } catch (Exception e) { android.util.Log.w("GTRBench", "update check", e); }
      checking = false;
    }}).start();
  }

  void look() throws Exception {
    JSONObject v = new JSONObject(new String(get("version.json?t=" + System.currentTimeMillis(), 1 << 16, null), "UTF-8"));
    final int b = v.getInt("build");
    if (b > current() && b != pref.getInt("bad", 0)) {
      File tmp = new File(getFilesDir(), "next.html");
      MessageDigest md = MessageDigest.getInstance("SHA-256");
      try {
        try (OutputStream o = new FileOutputStream(tmp)) { o.write(get("index.html?b=" + b, 40 << 20, md)); }
        StringBuilder hex = new StringBuilder();
        for (byte x : md.digest()) hex.append(String.format("%02x", x & 255));
        if (!hex.toString().equals(v.getString("sha256"))) throw new IOException("download did not match");
        if (!tmp.renameTo(live())) throw new IOException("could not store the update");
        pref.edit().putInt("build", b).putInt("tries", 0).commit();
      } finally { tmp.delete(); }
      ask("Update ready", v.optString("notes") + "\n\nOpen it now, or it will be there next time you start the app.", "Open now", new Runnable() { public void run() { fellBack = false; open(); } });
    }
    int have = (int) getPackageManager().getPackageInfo(getPackageName(), 0).versionCode;
    final int app = v.optInt("app");
    final String apk = v.optString("apk");
    if (app > have && app != pref.getInt("told", 0) && apk.startsWith("https://github.com/")) {
      pref.edit().putInt("told", app).apply();
      ask("New app version", "This one changes the app itself, so Android needs you to install it. Your saved data stays.", "Download", new Runnable() { public void run() {
        try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(apk))); } catch (ActivityNotFoundException e) { say("No browser found"); }
      }});
    }
  }

  static byte[] get(String path, int max, MessageDigest md) throws IOException {
    HttpURLConnection c = (HttpURLConnection) new URL(FEED + path).openConnection();
    c.setConnectTimeout(15000);
    c.setReadTimeout(30000);
    c.setUseCaches(false);
    try {
      if (c.getResponseCode() != 200) throw new IOException("HTTP " + c.getResponseCode());
      try (InputStream in = c.getInputStream()) { return read(in, max, md); }
    } finally { c.disconnect(); }
  }

  static byte[] read(InputStream in, int max, MessageDigest md) throws IOException {
    ByteArrayOutputStream o = new ByteArrayOutputStream();
    byte[] buf = new byte[65536];
    for (int n; (n = in.read(buf)) > 0; ) {
      o.write(buf, 0, n);
      if (md != null) md.update(buf, 0, n);
      if (o.size() > max) throw new IOException("file too large");
    }
    return o.toByteArray();
  }

  void ask(final String title, final String text, final String yes, final Runnable go) {
    runOnUiThread(new Runnable() { public void run() {
      if (isFinishing() || isDestroyed()) return;
      new AlertDialog.Builder(MainActivity.this).setTitle(title).setMessage(text.trim()).setNegativeButton("Later", null)
        .setPositiveButton(yes, new DialogInterface.OnClickListener() { public void onClick(DialogInterface d, int w) { go.run(); } }).show();
    }});
  }

  static String mime(String n) {
    n = n.toLowerCase(Locale.US);
    if (n.endsWith(".pdf")) return "application/pdf";
    if (n.endsWith(".zip")) return "application/zip";
    return "application/octet-stream"; // keeps .dxf, .stl and .step names as they are
  }

  void send(final Uri u, final String mime, final String text) {
    runOnUiThread(new Runnable() { public void run() {
      Intent i = new Intent(Intent.ACTION_SEND);
      i.setType(mime);
      i.putExtra(Intent.EXTRA_STREAM, u);
      if (text.length() > 0) i.putExtra(Intent.EXTRA_TEXT, text);
      i.setClipData(ClipData.newRawUri("", u));
      i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
      startActivity(Intent.createChooser(i, null));
    }});
  }

  void say(final String t) {
    runOnUiThread(new Runnable() { public void run() { Toast.makeText(MainActivity.this, t, Toast.LENGTH_LONG).show(); }});
  }

  /** Full screen when the phone is on its side. */
  void bars(Configuration c) {
    boolean side = c.orientation == Configuration.ORIENTATION_LANDSCAPE && c.smallestScreenWidthDp < 600;
    getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR
      | (side ? View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION : 0));
  }

  @Override public void onConfigurationChanged(Configuration c) { super.onConfigurationChanged(c); bars(c); }
  @Override protected void onPause() { web.onPause(); super.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); check(); }
  @Override protected void onDestroy() { root.removeView(web); web.destroy(); super.onDestroy(); }

  @Override public void onBackPressed() {
    web.evaluateJavascript("window.APPBACK?APPBACK():false", new ValueCallback<String>() {
      public void onReceiveValue(String v) { if (!"true".equals(v)) moveTaskToBack(true); }
    });
  }
}
