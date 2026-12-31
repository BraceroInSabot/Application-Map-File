package br.com.bracero.ficheirodoprodutor;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Hears from the share sheet once the user picks an app. */
public class ShareReceiver extends BroadcastReceiver {
    static final String REQUEST_ID = "requestId";

    @Override
    public void onReceive(Context context, Intent intent) {
        MainActivity.onShared(intent.getStringExtra(REQUEST_ID));
    }
}
