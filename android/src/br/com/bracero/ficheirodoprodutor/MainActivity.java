package br.com.bracero.ficheirodoprodutor;

import android.app.Activity;
import android.app.PendingIntent;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.util.Log;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.lang.ref.WeakReference;

/** Shows the web app packaged in `assets/web` and does what a WebView cannot do with files. */
public class MainActivity extends Activity {
    private static final String TAG = "Ficheiro";
    /**
     * A reserved host that never reaches the network. The stored data belongs to this
     * address: changing it would hide everything the user has saved.
     */
    private static final String HOST = "appassets.androidplatform.net";
    private static final int PICK_FILE = 1;
    private static final int SAVE_FILE = 2;
    /** PendingIntent.FLAG_MUTABLE, so that the share sheet can report the chosen app. */
    private static final int FLAG_MUTABLE = 0x02000000;

    private static WeakReference<MainActivity> current = new WeakReference<>(null);

    private WebView webView;
    private ValueCallback<Uri[]> fileChooser;
    private String saveRequest;
    private byte[] saveContent;

    @Override
    protected void onCreate(Bundle savedState) {
        super.onCreate(savedState);
        current = new WeakReference<>(this);

        webView = new WebView(this);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        webView.setWebViewClient(new AssetClient());
        webView.setWebChromeClient(new FileChooserClient());
        webView.addJavascriptInterface(new NativeFiles(), "AndroidFiles");
        setContentView(webView);

        if (savedState == null || webView.restoreState(savedState) == null) {
            webView.loadUrl("https://" + HOST + "/index.html");
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        webView.saveState(state);
    }

    @Override
    public void onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        if (request == PICK_FILE && fileChooser != null) {
            fileChooser.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data));
            fileChooser = null;
        } else if (request == SAVE_FILE && saveRequest != null) {
            boolean isSaved = result == RESULT_OK && data != null && write(data.getData(), saveContent);
            answer(saveRequest, isSaved);
            saveRequest = null;
            saveContent = null;
        }
    }

    static void onShared(String requestId) {
        MainActivity activity = current.get();
        if (activity != null) {
            activity.answer(requestId, true);
        }
    }

    private void answer(String requestId, boolean isDone) {
        String id = requestId.replaceAll("[^0-9]", "");
        webView.evaluateJavascript(
                "window.onAndroidFileResult && window.onAndroidFileResult('" + id + "', " + isDone + ")",
                null);
    }

    private boolean write(Uri target, byte[] content) {
        try (OutputStream out = getContentResolver().openOutputStream(target, "wt")) {
            out.write(content);
            return true;
        } catch (IOException | RuntimeException error) {
            Log.e(TAG, "Could not save the file", error);
            return false;
        }
    }

    private void saveAs(String requestId, String name, String mimeType, byte[] content) {
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE)
                .setType(mimeType)
                .putExtra(Intent.EXTRA_TITLE, name);
        saveRequest = requestId;
        saveContent = content;
        try {
            startActivityForResult(intent, SAVE_FILE);
        } catch (ActivityNotFoundException error) {
            Log.e(TAG, "No file manager", error);
            answer(requestId, false);
        }
    }

    private void share(String requestId, String name, String mimeType, byte[] content) {
        File folder = SharedFileProvider.folder(this);
        File file = new File(folder, new File(name).getName());
        folder.mkdirs();
        try (OutputStream out = new FileOutputStream(file)) {
            out.write(content);
        } catch (IOException error) {
            Log.e(TAG, "Could not prepare the file", error);
            answer(requestId, false);
            return;
        }

        Uri uri = SharedFileProvider.uriFor(this, file);
        Intent send = new Intent(Intent.ACTION_SEND)
                .setType(mimeType)
                .putExtra(Intent.EXTRA_STREAM, uri)
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        send.setClipData(ClipData.newRawUri(name, uri));

        Intent chosen = new Intent(this, ShareReceiver.class).putExtra(ShareReceiver.REQUEST_ID, requestId);
        PendingIntent onChosen = PendingIntent.getBroadcast(
                this, 0, chosen, PendingIntent.FLAG_UPDATE_CURRENT | FLAG_MUTABLE);
        startActivity(Intent.createChooser(send, null, onChosen.getIntentSender()));
    }

    /** Called from the web app, outside the main thread. */
    private class NativeFiles {
        @JavascriptInterface
        public void save(final String requestId, final String name, final String mimeType, final String base64) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    saveAs(requestId, name, mimeType, Base64.decode(base64, Base64.DEFAULT));
                }
            });
        }

        @JavascriptInterface
        public void share(final String requestId, final String name, final String mimeType, final String base64) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    MainActivity.this.share(requestId, name, mimeType, Base64.decode(base64, Base64.DEFAULT));
                }
            });
        }
    }

    /** Serves the packaged files and keeps the app on them. */
    private class AssetClient extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri url = request.getUrl();
            if (!HOST.equals(url.getHost())) {
                return null;
            }
            String path = url.getPath();
            try {
                return new WebResourceResponse(mimeType(path), "utf-8", getAssets().open("web" + path));
            } catch (IOException missing) {
                return new WebResourceResponse(
                        "text/plain", "utf-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0]));
            }
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, String url) {
            return !HOST.equals(Uri.parse(url).getHost());
        }
    }

    /** JavaScript modules only run when served with their own type. */
    private static String mimeType(String path) {
        if (path.endsWith(".html")) return "text/html";
        if (path.endsWith(".js")) return "text/javascript";
        if (path.endsWith(".css")) return "text/css";
        if (path.endsWith(".png")) return "image/png";
        return "application/octet-stream";
    }

    /** Opens the file picker for `<input type="file">`, which a WebView ignores by default. */
    private class FileChooserClient extends WebChromeClient {
        @Override
        public boolean onShowFileChooser(
                WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
            if (fileChooser != null) {
                fileChooser.onReceiveValue(null);
            }
            fileChooser = callback;
            // Every type is listed: file managers disagree on the type of a .json file.
            Intent pick = new Intent(Intent.ACTION_GET_CONTENT)
                    .addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("*/*");
            try {
                startActivityForResult(pick, PICK_FILE);
            } catch (ActivityNotFoundException error) {
                Log.e(TAG, "No file picker", error);
                fileChooser = null;
                return false;
            }
            return true;
        }
    }
}
