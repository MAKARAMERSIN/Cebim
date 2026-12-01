package com.makaramersin.cebim;

import android.hardware.biometrics.BiometricManager;
import android.hardware.biometrics.BiometricPrompt;
import android.os.Build;
import android.os.CancellationSignal;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.concurrent.Executor;
import java.util.concurrent.atomic.AtomicBoolean;

/** Parmak izi / yuz tanima ile kilit acma. Dogrulamayi Android yapar. */
@CapacitorPlugin(name = "Biyometri")
public class BiyometriPlugin extends Plugin {

    private boolean uygun() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return false;
        BiometricManager bm = getContext().getSystemService(BiometricManager.class);
        if (bm == null) return false;
        int s;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            s = bm.canAuthenticate(BiometricManager.Authenticators.BIOMETRIC_WEAK);
        } else {
            s = bm.canAuthenticate();
        }
        return s == BiometricManager.BIOMETRIC_SUCCESS;
    }

    @PluginMethod
    public void durum(PluginCall call) {
        boolean ok = uygun();
        JSObject r = new JSObject();
        r.put("var", ok);
        r.put("tur", ok ? "parmakizi" : "yok");
        call.resolve(r);
    }

    @PluginMethod
    public void dogrula(PluginCall call) {
        if (!uygun()) {
            sonuc(call, false, new AtomicBoolean(false));
            return;
        }
        final AtomicBoolean bitti = new AtomicBoolean(false);
        getActivity().runOnUiThread(() -> {
            try {
                Executor ex = getContext().getMainExecutor();
                BiometricPrompt.Builder b = new BiometricPrompt.Builder(getContext())
                    .setTitle("Cebim")
                    .setSubtitle(call.getString("neden", "Cebim'i açmak için doğrula"))
                    .setNegativeButton("PIN kullan", ex, (d, w) -> sonuc(call, false, bitti));
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                    b.setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_WEAK);
                }
                b.build().authenticate(new CancellationSignal(), ex, new BiometricPrompt.AuthenticationCallback() {
                    @Override
                    public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult result) {
                        sonuc(call, true, bitti);
                    }

                    @Override
                    public void onAuthenticationError(int code, CharSequence msg) {
                        sonuc(call, false, bitti);
                    }
                });
            } catch (Exception e) {
                sonuc(call, false, bitti);
            }
        });
    }

    private void sonuc(PluginCall call, boolean ok, AtomicBoolean bitti) {
        if (!bitti.compareAndSet(false, true)) return;
        JSObject r = new JSObject();
        r.put("ok", ok);
        call.resolve(r);
    }
}
