import Foundation
import UIKit
import WebKit
import RevenueCat

/// Sayfa ile App Store aboneliği arasındaki köprü (window.webkit.messageHandlers.udpay).
final class Pay: NSObject, WKScriptMessageHandler {
    static let entitlement = "premium"
    /// RevenueCat herkese açık iOS anahtarı (appl_...). Gizli değildir.
    static let apiKey = "appl_OjEPnWreRJIMRJWjOLWulnPtJLO"
    weak var web: WKWebView?

    override init() {
        super.init()
        if Pay.apiKey.hasPrefix("appl_") && !Purchases.isConfigured {
            Purchases.configure(withAPIKey: Pay.apiKey)
        }
    }

    func userContentController(_ c: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let m = message.body as? [String: Any], let action = m["action"] as? String else { return }
        if action == "prices" { prices(); return }
        guard Purchases.isConfigured else { done(ok: false, error: "Abonelik şu an kullanılamıyor"); return }
        guard let uid = m["uid"] as? String, !uid.isEmpty else { done(ok: false, error: "Önce giriş yapın"); return }
        logIn(uid) { [weak self] error in
            guard let self else { return }
            // Hesap eşleşmesi gecikirse satın almayı durdurma: satın alma bittikten sonra yeniden eşleştirilir.
            if action == "buy" { self.buy(plan: m["plan"] as? String ?? "aylik", uid: uid, linked: error == nil) }
            else if action == "restore" {
                if let error { self.fail("Bağlantı kurulamadı", step: "L", error: error); return }
                self.restore()
            }
        }
    }

    /// Abonelik hesabını eşleştirir; ağ hatasında bir kez daha dener.
    private func logIn(_ uid: String, retry: Bool = true, completion: @escaping (Error?) -> Void) {
        if Purchases.shared.appUserID == uid { completion(nil); return }
        Purchases.shared.logIn(uid) { [weak self] _, _, error in
            if error != nil && retry {
                DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) { self?.logIn(uid, retry: false, completion: completion) }
                return
            }
            completion(error)
        }
    }

    /// Mağazadaki ürün kodları. RevenueCat paketi gelmezse ürünler doğrudan bunlarla istenir.
    private static let productIds = ["aylik": "net.ustadefteri.aylik", "yillik": "net.ustadefteri.yillik"]
    private static let maxTries = 4

    /// Paketleri yükler. Önce RevenueCat teklifi, olmazsa doğrudan App Store ürünleri; ikisi de boşsa bekleyip yeniden dener.
    private func load(attempt: Int = 1, completion: @escaping ([String: StoreProduct], Int) -> Void) {
        Purchases.shared.getOfferings { [weak self] offerings, offerError in
            var found: [String: StoreProduct] = [:]
            if let m = offerings?.current?.monthly { found["aylik"] = m.storeProduct }
            if let y = offerings?.current?.annual { found["yillik"] = y.storeProduct }
            if found.count == Pay.productIds.count { completion(found, 0); return }
            Purchases.shared.getProducts(Array(Pay.productIds.values)) { products in
                for (plan, id) in Pay.productIds where found[plan] == nil {
                    if let p = products.first(where: { $0.productIdentifier == id }) { found[plan] = p }
                }
                let code = (offerError as NSError?)?.code ?? 0
                if !found.isEmpty || attempt >= Pay.maxTries { completion(found, code); return }
                DispatchQueue.main.asyncAfter(deadline: .now() + Double(attempt) * 1.5) {
                    guard let self else { return }
                    self.load(attempt: attempt + 1, completion: completion)
                }
            }
        }
    }

    private func prices() {
        guard Purchases.isConfigured else { return }
        load { [weak self] products, _ in
            guard !products.isEmpty else { return }
            let p = products.mapValues { $0.localizedPriceString }
            if let d = try? JSONSerialization.data(withJSONObject: p), let s = String(data: d, encoding: .utf8) {
                self?.js("window.udPrices&&window.udPrices(\(s))")
            }
        }
    }

    private func buy(plan: String, uid: String, linked: Bool) {
        load { [weak self] products, code in
            guard let self else { return }
            guard let product = products[plan == "yillik" ? "yillik" : "aylik"] else {
                self.fail("Abonelik paketi App Store'dan alınamadı", step: "P\(code)", error: nil); return
            }
            DispatchQueue.main.async { self.purchase(product, uid: uid, linked: linked) }
        }
    }

    private func purchase(_ product: StoreProduct, uid: String, linked: Bool) {
        var builder = PurchaseParams.Builder(product: product)
        if #available(iOS 17.0, *), let scene = web?.window?.windowScene { builder = builder.with(confirmInScene: scene) }
        Purchases.shared.purchase(builder.build()) { [weak self] _, info, error, cancelled in
            guard let self else { return }
            if cancelled { self.done(ok: false, cancelled: true); return }
            if let error { self.fail("Satın alma tamamlanamadı", step: "S", error: error); return }
            if linked { self.report(info); return }
            self.logIn(uid) { _ in
                Purchases.shared.syncPurchases { synced, _ in self.report(synced ?? info) }
            }
        }
    }

    /// Hatayı kapanana kadar ekranda tutar; kod, sorunun nerede olduğunu gösterir.
    private func fail(_ title: String, step: String, error: Error?) {
        var parts = [step]
        var detail = ""
        if let e = error as NSError? {
            parts.append("RC\(e.code)")
            var under = e.userInfo[NSUnderlyingErrorKey] as? NSError
            var depth = 0
            while let u = under, depth < 3 {
                parts.append("\(u.domain) \(u.code)")
                under = u.userInfo[NSUnderlyingErrorKey] as? NSError
                depth += 1
            }
            detail = e.localizedDescription
        }
        let message = "Biraz sonra tekrar deneyin. / Please try again.\n\n\(detail)\n\nKod / Code: \(parts.joined(separator: " · "))"
        DispatchQueue.main.async {
            self.done(ok: false, cancelled: true)      // düğmeleri yeniden aç
            var top = self.web?.window?.rootViewController
            while let next = top?.presentedViewController { top = next }
            let a = UIAlertController(title: title, message: message, preferredStyle: .alert)
            a.addAction(UIAlertAction(title: "Tamam", style: .default))
            top?.present(a, animated: true)
        }
    }

    private func restore() {
        Purchases.shared.restorePurchases { [weak self] info, error in
            if let error { self?.fail("Geri yükleme yapılamadı", step: "R", error: error); return }
            self?.report(info)
        }
    }

    private func report(_ info: CustomerInfo?) {
        if let e = info?.entitlements[Pay.entitlement], e.isActive {
            let ms = e.expirationDate.map { Int64($0.timeIntervalSince1970 * 1000) } ?? 4102444800000
            done(ok: true, until: ms)
        } else {
            done(ok: true, until: 0)
        }
    }

    private func done(ok: Bool, cancelled: Bool = false, until: Int64 = 0, error: String = "") {
        let r: [String: Any] = ["ok": ok, "cancelled": cancelled, "until": until, "error": error]
        if let d = try? JSONSerialization.data(withJSONObject: r), let s = String(data: d, encoding: .utf8) {
            js("window.udPayDone&&window.udPayDone(\(s))")
        }
    }

    private func js(_ code: String) {
        DispatchQueue.main.async { self.web?.evaluateJavaScript(code, completionHandler: nil) }
    }
}
