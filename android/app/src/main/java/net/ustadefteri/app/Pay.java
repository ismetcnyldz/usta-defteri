package net.ustadefteri.app;

import android.app.Activity;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import com.revenuecat.purchases.CustomerInfo;
import com.revenuecat.purchases.EntitlementInfo;
import com.revenuecat.purchases.Offering;
import com.revenuecat.purchases.Offerings;
import com.revenuecat.purchases.Package;
import com.revenuecat.purchases.PurchaseParams;
import com.revenuecat.purchases.Purchases;
import com.revenuecat.purchases.PurchasesConfiguration;
import com.revenuecat.purchases.PurchasesError;
import com.revenuecat.purchases.interfaces.LogInCallback;
import com.revenuecat.purchases.interfaces.PurchaseCallback;
import com.revenuecat.purchases.interfaces.ReceiveCustomerInfoCallback;
import com.revenuecat.purchases.interfaces.ReceiveOfferingsCallback;
import com.revenuecat.purchases.models.StoreTransaction;

import org.json.JSONObject;

import java.util.Date;

/** Sayfa ile Google Play aboneliği arasındaki köprü (window.UDPay.post). */
final class Pay {
    static final String ENTITLEMENT = "premium";
    private final Activity act;
    private final WebView web;

    Pay(Activity act, WebView web) {
        this.act = act;
        this.web = web;
        String key = BuildConfig.RC_KEY;
        if (key != null && !key.isEmpty() && !Purchases.isConfigured()) {
            Purchases.configure(new PurchasesConfiguration.Builder(act.getApplicationContext(), key).build());
        }
    }

    private boolean ready() { return Purchases.isConfigured(); }

    @JavascriptInterface
    public void post(String json) {
        act.runOnUiThread(() -> {
            try {
                JSONObject m = new JSONObject(json);
                String action = m.optString("action");
                if ("prices".equals(action)) { prices(); return; }
                if (!ready()) { done(false, false, 0, "Abonelik şu an kullanılamıyor"); return; }
                String uid = m.optString("uid");
                if (uid.isEmpty()) { done(false, false, 0, "Önce giriş yapın"); return; }
                login(uid, () -> {
                    if ("buy".equals(action)) buy(m.optString("plan"));
                    else if ("restore".equals(action)) restore();
                });
            } catch (Exception e) {
                done(false, false, 0, "Abonelik başlatılamadı");
            }
        });
    }

    private void login(String uid, Runnable next) {
        Purchases.getSharedInstance().logIn(uid, new LogInCallback() {
            @Override public void onReceived(CustomerInfo info, boolean created) { next.run(); }
            @Override public void onError(PurchasesError e) { done(false, false, 0, "Bağlantı hatası, tekrar deneyin"); }
        });
    }

    private void withOffering(java.util.function.Consumer<Offering> f) {
        Purchases.getSharedInstance().getOfferings(new ReceiveOfferingsCallback() {
            @Override public void onReceived(Offerings o) { f.accept(o.getCurrent()); }
            @Override public void onError(PurchasesError e) { f.accept(null); }
        });
    }

    private void prices() {
        if (!ready()) return;
        withOffering(o -> {
            if (o == null) return;
            try {
                JSONObject p = new JSONObject();
                if (o.getMonthly() != null) p.put("aylik", o.getMonthly().getProduct().getPrice().getFormatted());
                if (o.getAnnual() != null) p.put("yillik", o.getAnnual().getProduct().getPrice().getFormatted());
                js("window.udPrices&&window.udPrices(" + p + ")");
            } catch (Exception ignored) { }
        });
    }

    private void buy(String plan) {
        withOffering(o -> {
            Package pkg = o == null ? null : ("yillik".equals(plan) ? o.getAnnual() : o.getMonthly());
            if (pkg == null) { done(false, false, 0, "Abonelik paketleri yüklenemedi"); return; }
            Purchases.getSharedInstance().purchase(new PurchaseParams.Builder(act, pkg).build(), new PurchaseCallback() {
                @Override public void onCompleted(StoreTransaction t, CustomerInfo info) { report(info); }
                @Override public void onError(PurchasesError e, boolean cancelled) {
                    done(false, cancelled, 0, cancelled ? "" : "Satın alma tamamlanamadı");
                }
            });
        });
    }

    private void restore() {
        Purchases.getSharedInstance().restorePurchases(new ReceiveCustomerInfoCallback() {
            @Override public void onReceived(CustomerInfo info) { report(info); }
            @Override public void onError(PurchasesError e) { done(false, false, 0, "Geri yükleme yapılamadı"); }
        });
    }

    private void report(CustomerInfo info) {
        EntitlementInfo e = info.getEntitlements().get(ENTITLEMENT);
        if (e != null && e.isActive()) {
            Date exp = e.getExpirationDate();
            done(true, false, exp == null ? 4102444800000L : exp.getTime(), "");
        } else {
            done(true, false, 0, "");
        }
    }

    private void done(boolean ok, boolean cancelled, long until, String err) {
        try {
            JSONObject r = new JSONObject();
            r.put("ok", ok); r.put("cancelled", cancelled); r.put("until", until); r.put("error", err);
            js("window.udPayDone&&window.udPayDone(" + r + ")");
        } catch (Exception ignored) { }
    }

    private void js(String code) { act.runOnUiThread(() -> web.evaluateJavascript(code, null)); }
}
